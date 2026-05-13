/**
 * Waardeberekening — goodwill + materiële activa.
 * Pure calculation engine. Geen React, geen side-effects.
 *
 * Inputs komen uit een 4-stap wizard. Output = 3 scenarios (liquidatie,
 * distress sale, healthy exit) + een doorstart-bod range. Branche-multipliers
 * en discount-ranges zijn richtgetallen op basis van de spec en horen niet
 * voor concrete deals te worden gebruikt zonder onafhankelijke waardering.
 */

export type BrancheId =
  | "saas"
  | "b2b_services"
  | "ecommerce"
  | "productie"
  | "retail"
  | "horeca"
  | "bouw"
  | "zorg"
  | "overig";

export interface BrancheConfig {
  id: BrancheId;
  label: string;
  ebitdaMultiplierLow: number;
  ebitdaMultiplierHigh: number;
}

export const BRANCHES: BrancheConfig[] = [
  { id: "saas", label: "SaaS", ebitdaMultiplierLow: 4, ebitdaMultiplierHigh: 6 },
  { id: "b2b_services", label: "B2B-services", ebitdaMultiplierLow: 3, ebitdaMultiplierHigh: 5 },
  { id: "ecommerce", label: "E-commerce", ebitdaMultiplierLow: 2, ebitdaMultiplierHigh: 4 },
  { id: "productie", label: "Productie", ebitdaMultiplierLow: 2, ebitdaMultiplierHigh: 4 },
  { id: "retail", label: "Retail", ebitdaMultiplierLow: 1, ebitdaMultiplierHigh: 3 },
  { id: "horeca", label: "Horeca", ebitdaMultiplierLow: 1, ebitdaMultiplierHigh: 2 },
  { id: "bouw", label: "Bouw", ebitdaMultiplierLow: 1, ebitdaMultiplierHigh: 3 },
  { id: "zorg", label: "Zorg", ebitdaMultiplierLow: 2, ebitdaMultiplierHigh: 4 },
  { id: "overig", label: "Overig", ebitdaMultiplierLow: 2, ebitdaMultiplierHigh: 4 },
];

export type ActivaCategoryId = "inventaris" | "voertuigen" | "voorraad" | "apparatuur" | "overig";

export interface ActivaCategoryConfig {
  id: ActivaCategoryId;
  label: string;
  discountMinPct: number;
  discountMaxPct: number;
  discountDefaultPct: number;
}

export const ACTIVA_CATEGORIES: ActivaCategoryConfig[] = [
  { id: "inventaris", label: "Inventaris", discountMinPct: 60, discountMaxPct: 80, discountDefaultPct: 70 },
  { id: "voertuigen", label: "Voertuigen", discountMinPct: 30, discountMaxPct: 50, discountDefaultPct: 40 },
  { id: "voorraad", label: "Voorraad", discountMinPct: 40, discountMaxPct: 70, discountDefaultPct: 55 },
  { id: "apparatuur", label: "Apparatuur", discountMinPct: 50, discountMaxPct: 80, discountDefaultPct: 65 },
  { id: "overig", label: "Overig", discountMinPct: 50, discountMaxPct: 70, discountDefaultPct: 60 },
];

export interface ActivaInput {
  boekwaarde: number;
  /** User-set discount within category min/max range (0-100 percent). */
  discountPct: number;
}

export interface IpInput {
  /** Estimated cost to rebuild software/code from scratch. Used directly as IP value. */
  softwareDevCost: number;
  patenten: { has: boolean; count: number };
  merken: { has: boolean; count: number };
  /** Aantal domeinnamen — wel geregistreerd, niet automatisch gewaardeerd in V1. */
  domeinnamen: number;
}

export interface WaardeInputs {
  // Step 1 — Context
  branche: BrancheId;
  jaaromzet: number;
  jarenActief: number;
  fte: number;

  // Step 2 — Financiën
  ebitda: number;
  klanten: number;
  klantwaardePerJaar: number;
  /** 0-100 percent. */
  retentiePct: number;

  // Step 3 — Materiële activa
  activa: Record<ActivaCategoryId, ActivaInput>;

  // Step 4 — Brand / IP / Markt
  /** 1-5 slider → maps to 0.1-1.5x jaaromzet. */
  brandStrength: number;
  ip: IpInput;
  /** 1-5 slider → maps to 0.05-0.25x jaaromzet. */
  marktPositie: number;
}

export interface GoodwillBreakdown {
  ebitdaBased: number;
  klantBased: number;
  brandBased: number;
  ipBased: number;
  marktBased: number;
  total: number;
}

export interface ScenarioResult {
  materieleActiva: number;
  goodwillContribution: number;
  total: number;
}

export interface DoorstartBodRange {
  min: number;
  fair: number;
  max: number;
}

export interface WaardeResult {
  goodwill: GoodwillBreakdown;
  scenarios: {
    liquidatie: ScenarioResult;
    distressSale: ScenarioResult;
    healthyExit: ScenarioResult;
  };
  doorstartBod: DoorstartBodRange;
}

/**
 * Linear map: slider 1..5 → factor minFactor..maxFactor.
 */
function sliderToFactor(slider: number, minFactor: number, maxFactor: number): number {
  const clamped = Math.max(1, Math.min(5, slider));
  const t = (clamped - 1) / 4;
  return minFactor + t * (maxFactor - minFactor);
}

function brandFactor(slider: number): number {
  return sliderToFactor(slider, 0.1, 1.5);
}

function marktFactor(slider: number): number {
  return sliderToFactor(slider, 0.05, 0.25);
}

function getBranche(id: BrancheId): BrancheConfig {
  const b = BRANCHES.find((x) => x.id === id);
  if (!b) throw new Error(`Onbekende branche: ${id}`);
  return b;
}

function getActivaCategory(id: ActivaCategoryId): ActivaCategoryConfig {
  const c = ACTIVA_CATEGORIES.find((x) => x.id === id);
  if (!c) throw new Error(`Onbekende activa-categorie: ${id}`);
  return c;
}

/**
 * Materiële activa-waarde berekenen voor een gegeven discount-strategy.
 *
 * - "max": per categorie de maximale discount (hoogste verlies) → liquidatie-scenario
 * - "min": per categorie de minimale discount (laagste verlies) → healthy-exit-scenario
 * - "user": de discount die de gebruiker via de slider heeft gezet → distress-scenario
 */
function activaWaarde(
  activa: Record<ActivaCategoryId, ActivaInput>,
  strategy: "max" | "min" | "user",
): number {
  let total = 0;
  for (const cat of ACTIVA_CATEGORIES) {
    const input = activa[cat.id];
    if (!input || input.boekwaarde <= 0) continue;
    let discountPct: number;
    if (strategy === "max") discountPct = cat.discountMaxPct;
    else if (strategy === "min") discountPct = cat.discountMinPct;
    else discountPct = Math.max(cat.discountMinPct, Math.min(cat.discountMaxPct, input.discountPct));
    total += input.boekwaarde * (1 - discountPct / 100);
  }
  return total;
}

function computeGoodwill(inputs: WaardeInputs): GoodwillBreakdown {
  const branche = getBranche(inputs.branche);
  const ebitdaMultiplier = (branche.ebitdaMultiplierLow + branche.ebitdaMultiplierHigh) / 2;

  // EBITDA-based: negative EBITDA contributes 0, other components still calculate.
  const ebitdaBased = Math.max(0, inputs.ebitda * ebitdaMultiplier);

  // Klant-based: aantal klanten * waarde per klant per jaar * retentie * 3 jaar horizon.
  const retentie = Math.max(0, Math.min(100, inputs.retentiePct)) / 100;
  const klantBased = Math.max(
    0,
    inputs.klanten * inputs.klantwaardePerJaar * retentie * 3,
  );

  // Brand-based: jaaromzet * brand_factor (slider 1-5 → 0.1-1.5).
  const brandBased = Math.max(0, inputs.jaaromzet * brandFactor(inputs.brandStrength));

  // IP-based in V1: alleen software dev-cost telt mee als directe inschatting.
  // Patenten / merken / domeinnamen worden getoond maar niet automatisch gewaardeerd
  // (zie [LEGAL_PLACEHOLDER] op de result-pagina — vraagt aparte expert-waardering).
  const ipBased = Math.max(0, inputs.ip.softwareDevCost);

  // Markt-positie: jaaromzet * markt_factor (slider 1-5 → 0.05-0.25).
  const marktBased = Math.max(0, inputs.jaaromzet * marktFactor(inputs.marktPositie));

  const total = ebitdaBased + klantBased + brandBased + ipBased + marktBased;
  return { ebitdaBased, klantBased, brandBased, ipBased, marktBased, total };
}

export function computeWaarde(inputs: WaardeInputs): WaardeResult {
  const goodwill = computeGoodwill(inputs);

  const activaMax = activaWaarde(inputs.activa, "max");
  const activaUser = activaWaarde(inputs.activa, "user");
  const activaMin = activaWaarde(inputs.activa, "min");

  const liquidatie: ScenarioResult = {
    materieleActiva: activaMax,
    goodwillContribution: 0,
    total: activaMax,
  };

  const distressSale: ScenarioResult = {
    materieleActiva: activaUser,
    goodwillContribution: goodwill.total * 0.3,
    total: activaUser + goodwill.total * 0.3,
  };

  const healthyExit: ScenarioResult = {
    materieleActiva: activaMin,
    goodwillContribution: goodwill.total,
    total: activaMin + goodwill.total,
  };

  const doorstartBod: DoorstartBodRange = {
    min: distressSale.total * 0.2,
    fair: distressSale.total * 0.5,
    max: distressSale.total,
  };

  return {
    goodwill,
    scenarios: { liquidatie, distressSale, healthyExit },
    doorstartBod,
  };
}

/**
 * Reasonable defaults voor wizard-init zodat gebruikers niet met een leeg
 * formulier worden geconfronteerd. Discounts staan op category-default.
 */
export function makeDefaultWaardeInputs(): WaardeInputs {
  const activa: Record<ActivaCategoryId, ActivaInput> = {
    inventaris: { boekwaarde: 0, discountPct: 70 },
    voertuigen: { boekwaarde: 0, discountPct: 40 },
    voorraad: { boekwaarde: 0, discountPct: 55 },
    apparatuur: { boekwaarde: 0, discountPct: 65 },
    overig: { boekwaarde: 0, discountPct: 60 },
  };
  return {
    branche: "b2b_services",
    jaaromzet: 0,
    jarenActief: 0,
    fte: 0,
    ebitda: 0,
    klanten: 0,
    klantwaardePerJaar: 0,
    retentiePct: 80,
    activa,
    brandStrength: 3,
    ip: {
      softwareDevCost: 0,
      patenten: { has: false, count: 0 },
      merken: { has: false, count: 0 },
      domeinnamen: 0,
    },
    marktPositie: 3,
  };
}
