/**
 * Cashflow-projectie logic. Pure functions, geen React.
 */

export interface CashflowInputs {
  cashOnBank: number;
  monthlyFixedCosts: number;
  monthlyRevenue: number;
  /** Optional: stress test multipliers */
  revenueDeltaPct?: number; // bv -20 = 20% lager
  costsDeltaPct?: number; // bv +10 = 10% hoger
}

export interface CashflowProjection {
  month: number;
  cash: number;
  cashStressed: number;
}

export interface CashflowResult {
  burnPerMonth: number;
  runwayMonths: number;
  zone: "zone_1" | "zone_2" | "zone_3";
  zoneLabel: string;
  zoneAdvice: string;
  projection: CashflowProjection[];
}

export function computeCashflow(inputs: CashflowInputs): CashflowResult {
  const {
    cashOnBank,
    monthlyFixedCosts,
    monthlyRevenue,
    revenueDeltaPct = -20,
    costsDeltaPct = 10,
  } = inputs;

  const burn = monthlyFixedCosts - monthlyRevenue;
  const burnPerMonth = burn; // positive = bleeding, negative = profitable

  let runwayMonths: number;
  if (burn <= 0) runwayMonths = 60; // cap at 60 — bedrijf is profitable
  else runwayMonths = Math.max(0, cashOnBank / burn);

  const zone: CashflowResult["zone"] =
    runwayMonths <= 2 ? "zone_1" : runwayMonths <= 6 ? "zone_2" : "zone_3";

  const zoneLabel = {
    zone_1: "Zone 1 — acute crisis",
    zone_2: "Zone 2 — stress, manoeuvreer-ruimte",
    zone_3: "Zone 3 — vroege signalen of gezond",
  }[zone];

  const zoneAdvice = {
    zone_1:
      "Stop met alles wat niet over runway-verlenging gaat. Gesprekken met advocaat, top-klanten en grote schuldeisers nu. Lees hoofdstuk 2 (route-bepaling) en hoofdstuk 13 (schulden) als eerste.",
    zone_2:
      "Je hebt manoeuvreer-ruimte maar het signaal is duidelijk. Kies een route, reduceer vaste kosten waar dat kan, en als financiering een optie is — start binnen 2 weken.",
    zone_3:
      "Structureel werk: concentratie-risico verlagen, marges verbeteren, kostenstructuur herzien. Lees hoofdstuk 3 als eerste.",
  }[zone];

  const projection: CashflowProjection[] = [];
  const stressedRevenue = monthlyRevenue * (1 + revenueDeltaPct / 100);
  const stressedCosts = monthlyFixedCosts * (1 + costsDeltaPct / 100);
  const stressedBurn = stressedCosts - stressedRevenue;

  for (let m = 0; m <= 12; m++) {
    projection.push({
      month: m,
      cash: cashOnBank - burn * m,
      cashStressed: cashOnBank - stressedBurn * m,
    });
  }

  return {
    burnPerMonth,
    runwayMonths,
    zone,
    zoneLabel,
    zoneAdvice,
    projection,
  };
}
