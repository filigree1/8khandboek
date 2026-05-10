import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { createServerClient } from "@supabase/ssr";
import { getStripe } from "@/lib/stripe/server";
import { env } from "@/lib/env";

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

  await fulfillPurchase({
    admin,
    productKey,
    userId,
    email,
    session,
  });

  return NextResponse.json({ received: true });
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
    );

    // If a userId is set (account already created), update profile.tier.
    if (userId) {
      const tier = productKey === "tier_premium" ? "premium" : "basis";
      const chatLimit = tier === "premium" ? 500 : 100;
      await admin
        .from("profiles")
        .update({ tier, chat_questions_limit: chatLimit })
        .eq("id", userId);
    }
    // Otherwise account is created in /welkom flow; purchase row will be
    // re-linked there by stripe_session_id.
    return;
  }

  if (productKey === "tier_upgrade" && userId) {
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
    );
    await admin
      .from("profiles")
      .update({ tier: "premium", chat_questions_limit: 500 })
      .eq("id", userId);
    return;
  }

  if (productKey.startsWith("chat_bundle_") && userId) {
    const questions = Number(productKey.split("_")[3]);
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
    );
    // Increment extra questions
    const { data: prof } = await admin
      .from("profiles")
      .select("chat_extra_questions_purchased")
      .eq("id", userId)
      .single();
    const current = (prof?.chat_extra_questions_purchased as number | undefined) ?? 0;
    await admin
      .from("profiles")
      .update({ chat_extra_questions_purchased: current + questions })
      .eq("id", userId);
  }
}
