import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getStripe } from "@/lib/stripe/server";
import { ensureStripeProduct, type ProductKey } from "@/lib/stripe/products";
import { createClient } from "@/lib/supabase/server";
import { env } from "@/lib/env";
import { CHAT_BUNDLES } from "@/lib/config";

const validKeys: ProductKey[] = [
  "tier_basis",
  "tier_premium",
  "tier_upgrade",
  ...CHAT_BUNDLES.flatMap(
    (b) =>
      [
        `chat_bundle_basis_${b.questions}`,
        `chat_bundle_premium_${b.questions}`,
      ] as ProductKey[],
  ),
];

const Body = z.object({
  product_key: z.enum(validKeys as [ProductKey, ...ProductKey[]]),
  /** Customer email — optional, prefilled in Stripe for anon checkout */
  email: z.string().email().optional(),
});

export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { product_key, email } = parsed.data;

  const stripe = getStripe();
  const { price } = await ensureStripeProduct(product_key);

  // Determine if user is already logged in (for upgrade + chat-bundle flows)
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isPostPurchaseFlow =
    product_key === "tier_upgrade" || product_key.startsWith("chat_bundle_");

  if (isPostPurchaseFlow && !user) {
    return NextResponse.json(
      { error: "Login vereist voor upgrade of chat-bundle aankoop." },
      { status: 401 },
    );
  }

  const baseUrl = env.NEXT_PUBLIC_APP_URL;
  const successUrl = isPostPurchaseFlow
    ? `${baseUrl}/dashboard?purchase=success`
    : `${baseUrl}/welkom?session_id={CHECKOUT_SESSION_ID}`;
  const cancelUrl = isPostPurchaseFlow
    ? `${baseUrl}/dashboard?purchase=cancelled`
    : `${baseUrl}/pricing?cancelled=1`;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [{ price: price.id, quantity: 1 }],
    payment_method_types: ["card", "ideal"],
    locale: "nl",
    customer_email: email ?? user?.email ?? undefined,
    automatic_tax: { enabled: true },
    tax_id_collection: { enabled: true },
    billing_address_collection: "required",
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      product_key,
      user_id: user?.id ?? "",
    },
  });

  return NextResponse.json({ url: session.url });
}
