import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { createServerClient } from "@supabase/ssr";
import { getStripe } from "@/lib/stripe/server";
import { env } from "@/lib/env";
import { sendEmail } from "@/lib/resend/send";
import { purchaseConfirmationEmail } from "@/lib/resend/templates";

export const runtime = "nodejs";

/**
 * Stripe webhook handler.
 * Bypassed van auth proxy (zie proxy.ts matcher). Verifieert signature,
 * dan fulfillment per product_key.
 */
export async function POST(req: NextRequest) {
  const stripe = getStripe();
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "invalid";
    return NextResponse.json({ error: `Bad signature: ${msg}` }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true, ignored: event.type });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  if (session.payment_status !== "paid") {
    return NextResponse.json({ received: true, unpaid: true });
  }

  const productKey = session.metadata?.product_key as string | undefined;
  const userId = session.metadata?.user_id || null;
  const email = session.customer_details?.email || session.customer_email;
  if (!productKey || !email) {
    console.error("[stripe.webhook] missing metadata", {
      sessionId: session.id,
      hasProductKey: !!productKey,
      hasEmail: !!email,
    });
    // 400 = permanent — Stripe will not retry. Correct: missing metadata
    // means our checkout flow was misconfigured; retrying won't help.
    return NextResponse.json({ error: "Missing metadata" }, { status: 400 });
  }

  // Service-role client voor server-side mutaties (bypass RLS waar nodig)
  const admin = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY,
    {
      cookies: {
        getAll: () => [],
        setAll: () => {
          /* no-op */
        },
      },
    },
  );

  try {
    await fulfillPurchase({
      admin,
      productKey,
      userId,
      email,
      session,
    });
  } catch (err) {
    // 500 → Stripe will retry the webhook with backoff. This is what we
    // want for transient DB/network errors so we never lose a paid session.
    console.error("[stripe.webhook] fulfillment failed", {
      sessionId: session.id,
      productKey,
      userId,
      err: err instanceof Error ? err.message : String(err),
    });
    return NextResponse.json({ error: "fulfillment_failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

function assertOk<T extends { error: { message: string } | null }>(
  res: T,
  step: string,
): T {
  if (res.error) {
    throw new Error(`${step}: ${res.error.message}`);
  }
  return res;
}

async function fulfillPurchase(args: {
  admin: ReturnType<typeof createServerClient>;
  productKey: string;
  userId: string | null;
  email: string;
  session: Stripe.Checkout.Session;
}) {
  const { admin, productKey, userId, email, session } = args;

  const amountCents = session.amount_total ?? 0;
  const stripeSessionId = session.id;
  const stripePaymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : (session.payment_intent?.id ?? null);

  // Tier purchases: idempotently record purchase row.
  if (productKey === "tier_basis" || productKey === "tier_premium") {
    assertOk(
      await admin.from("purchases").upsert(
        {
          user_id: userId,
          product_type: productKey,
          amount_cents: amountCents,
          stripe_session_id: stripeSessionId,
          stripe_payment_intent_id: stripePaymentIntentId,
          status: "paid",
        },
        { onConflict: "stripe_session_id" },
      ),
      "purchases.upsert(tier)",
    );

    // If a userId is set (account already created), update profile.tier.
    if (userId) {
      const tier = productKey === "tier_premium" ? "premium" : "basis";
      const chatLimit = tier === "premium" ? 500 : 100;
      assertOk(
        await admin
          .from("profiles")
          .update({ tier, chat_questions_limit: chatLimit })
          .eq("id", userId),
        "profiles.update(tier)",
      );
    }
    // Otherwise account is created in /welkom flow; purchase row will be
    // re-linked there by stripe_session_id.

    // Ontvangstbevestiging (best-effort — een mislukte mail mag de
    // fulfillment nooit laten falen, anders retry't Stripe onnodig).
    try {
      const tier = productKey === "tier_premium" ? "premium" : "basis";
      const mail = purchaseConfirmationEmail({
        email,
        tier,
        amountCents,
        loginUrl: `${env.NEXT_PUBLIC_APP_URL}/dashboard`,
      });
      await sendEmail({ to: email, ...mail });
    } catch (err) {
      console.error("[stripe.webhook] receipt email failed", {
        sessionId: stripeSessionId,
        err: err instanceof Error ? err.message : String(err),
      });
    }
    return;
  }

  if (productKey === "tier_upgrade" && userId) {
    assertOk(
      await admin.from("purchases").upsert(
        {
          user_id: userId,
          product_type: "tier_upgrade",
          amount_cents: amountCents,
          stripe_session_id: stripeSessionId,
          stripe_payment_intent_id: stripePaymentIntentId,
          status: "paid",
        },
        { onConflict: "stripe_session_id" },
      ),
      "purchases.upsert(upgrade)",
    );
    assertOk(
      await admin
        .from("profiles")
        .update({ tier: "premium", chat_questions_limit: 500 })
        .eq("id", userId),
      "profiles.update(upgrade)",
    );
    return;
  }

  if (productKey.startsWith("chat_bundle_") && userId) {
    const questions = Number(productKey.split("_")[3]);
    if (!Number.isFinite(questions) || questions <= 0) {
      throw new Error(`invalid chat_bundle product_key: ${productKey}`);
    }
    assertOk(
      await admin.from("purchases").upsert(
        {
          user_id: userId,
          product_type: "chat_bundle",
          amount_cents: amountCents,
          questions_purchased: questions,
          stripe_session_id: stripeSessionId,
          stripe_payment_intent_id: stripePaymentIntentId,
          status: "paid",
        },
        { onConflict: "stripe_session_id" },
      ),
      "purchases.upsert(bundle)",
    );
    // Increment extra questions
    const { data: prof, error: selErr } = await admin
      .from("profiles")
      .select("chat_extra_questions_purchased")
      .eq("id", userId)
      .single();
    if (selErr) throw new Error(`profiles.select(extra): ${selErr.message}`);
    const current = (prof?.chat_extra_questions_purchased as number | undefined) ?? 0;
    assertOk(
      await admin
        .from("profiles")
        .update({ chat_extra_questions_purchased: current + questions })
        .eq("id", userId),
      "profiles.update(extra)",
    );
    return;
  }

  // Unknown product_key — log loudly so we notice misconfigured prices.
  console.warn("[stripe.webhook] unknown product_key", {
    productKey,
    sessionId: stripeSessionId,
    userId,
  });
}
