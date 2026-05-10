import type Stripe from "stripe";
import { getStripe } from "./server";
import { TIERS, TIER_UPGRADE_PRICE_CENTS, CHAT_BUNDLES } from "@/lib/config";

/**
 * Mappings from our internal product identifiers to Stripe metadata.
 * We don't pre-create products in Stripe dashboard — we look up/create
 * them by metadata at checkout time. Idempotent.
 */
const PRODUCT_METADATA = {
  tier_basis: { name: "Het €8K Handboek — Basis", priceCents: TIERS.basis.priceCents },
  tier_premium: { name: "Het €8K Handboek — Premium", priceCents: TIERS.premium.priceCents },
  tier_upgrade: { name: "Upgrade naar Premium", priceCents: TIER_UPGRADE_PRICE_CENTS },
} as const;

export type ProductKey =
  | keyof typeof PRODUCT_METADATA
  | `chat_bundle_${"basis" | "premium"}_${number}`;

interface ProductSpec {
  key: ProductKey;
  name: string;
  priceCents: number;
  metadata: Record<string, string>;
}

function specFor(key: ProductKey): ProductSpec {
  if (key.startsWith("chat_bundle_")) {
    const tier = key.split("_")[2]; // "basis" | "premium"
    const qParam = key.split("_")[3]; // "10" | "25" | "50"
    const questions = Number(qParam);
    const bundle = CHAT_BUNDLES.find((b) => b.questions === questions);
    if (!bundle) throw new Error(`Unknown chat bundle: ${key}`);
    const priceCents =
      tier === "premium" ? bundle.priceCentsPremium : bundle.priceCentsBasis;
    return {
      key,
      name: `+${questions} chat-vragen (${tier === "premium" ? "Premium" : "Basis"})`,
      priceCents,
      metadata: { product_key: key, questions: String(questions), tier },
    };
  }
  const meta = PRODUCT_METADATA[key as keyof typeof PRODUCT_METADATA];
  return {
    key,
    name: meta.name,
    priceCents: meta.priceCents,
    metadata: { product_key: key },
  };
}

/**
 * Find-or-create a Stripe Product + Price for a given key.
 * Uses Product metadata.product_key for idempotent lookup.
 */
export async function ensureStripeProduct(
  key: ProductKey,
): Promise<{ product: Stripe.Product; price: Stripe.Price }> {
  const stripe = getStripe();
  const spec = specFor(key);

  // Find existing product by metadata.product_key
  const search = await stripe.products.search({
    query: `metadata['product_key']:'${spec.key}'`,
    limit: 1,
  });

  let product = search.data[0];
  if (!product) {
    product = await stripe.products.create({
      name: spec.name,
      metadata: spec.metadata,
    });
  }

  // Find or create Price matching priceCents
  const prices = await stripe.prices.list({ product: product.id, limit: 100 });
  let price = prices.data.find(
    (p) =>
      p.active &&
      p.currency === "eur" &&
      p.unit_amount === spec.priceCents &&
      p.type === "one_time",
  );

  if (!price) {
    price = await stripe.prices.create({
      product: product.id,
      currency: "eur",
      unit_amount: spec.priceCents,
      tax_behavior: "inclusive",
    });
  }

  return { product, price };
}
