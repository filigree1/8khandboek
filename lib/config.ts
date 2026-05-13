/**
 * Centrale config voor pricing, metering en tier-features.
 * Eén bron van waarheid die zowel landing als checkout als chat-API gebruikt.
 */

export const TIERS = {
  basis: {
    id: "basis" as const,
    name: "Basis",
    priceCents: 29700, // €297
    priceDisplay: "€297",
    chatQuestionsLimit: 100,
    dailyChatCap: 5,
    extraQuestionPriceCents: 50, // €0.50
    features: [
      "Volledig programma met 18 hoofdstukken",
      "Slimme intake-vragenlijst",
      "Persoonlijke planning",
      "Drie interactieve tools",
      "AI-chatbot: 100 vragen (max 5 per dag)",
      "Levenslange toegang",
      "Updates wanneer wetgeving verandert",
    ],
  },
  premium: {
    id: "premium" as const,
    name: "Premium",
    priceCents: 79700, // €797
    priceDisplay: "€797",
    chatQuestionsLimit: 500,
    dailyChatCap: 20,
    extraQuestionPriceCents: 30, // €0.30
    features: [
      "Alles uit Basis",
      "AI-chatbot: 500 vragen (max 20 per dag)",
      "60 minuten 1-op-1 sparring met Andre",
      "Privé email-toegang voor vragen tussendoor",
      "Eerste toegang tot nieuwe tools",
    ],
  },
} as const;

export const TIER_UPGRADE_PRICE_CENTS =
  TIERS.premium.priceCents - TIERS.basis.priceCents; // €500

export const CHAT_BUNDLES = [
  { questions: 10, priceCentsBasis: 500, priceCentsPremium: 300 },
  { questions: 25, priceCentsBasis: 1250, priceCentsPremium: 750 },
  { questions: 50, priceCentsBasis: 2500, priceCentsPremium: 1500 },
] as const;

export type TierId = keyof typeof TIERS;
export type Tier = (typeof TIERS)[TierId];

export const COMPARISON_PRICE = "€8.250"; // wat Andre zelf betaalde
export const ADVIESGESPREK_PRICE = "€375"; // één los adviesgesprek bij gespecialiseerd traject
export const FAILLISSEMENT_DATE = "15 april 2026";
export const ANTHROPIC_MONTHLY_BUDGET_EUR = 500;
