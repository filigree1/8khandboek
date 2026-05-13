/**
 * Verification harness voor waardeberekening — runt met
 *   node --experimental-strip-types lib/tools/waardeberekening.test.ts
 * (Node 22+, gebruikt geen externe test-runner.)
 *
 * Geschreven in describe/it stijl zodat een latere vitest-wiring triviaal is.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BRANCHES,
  ACTIVA_CATEGORIES,
  computeWaarde,
  makeDefaultWaardeInputs,
  type WaardeInputs,
} from "./waardeberekening.ts";

function withInputs(overrides: Partial<WaardeInputs>): WaardeInputs {
  return { ...makeDefaultWaardeInputs(), ...overrides };
}

function approxEq(actual: number, expected: number, msg?: string) {
  assert.ok(
    Math.abs(actual - expected) < 0.01,
    msg ?? `expected ${expected}, got ${actual} (diff ${Math.abs(actual - expected)})`,
  );
}

test("defaults produce all-zero output", () => {
  const r = computeWaarde(makeDefaultWaardeInputs());
  assert.equal(r.goodwill.total, 0);
  assert.equal(r.scenarios.liquidatie.total, 0);
  assert.equal(r.scenarios.distressSale.total, 0);
  assert.equal(r.scenarios.healthyExit.total, 0);
  assert.equal(r.doorstartBod.min, 0);
});

test("SaaS branche EBITDA-multiplier is 5 (midpoint of 4-6)", () => {
  const r = computeWaarde(withInputs({ branche: "saas", ebitda: 100_000 }));
  assert.equal(r.goodwill.ebitdaBased, 500_000);
});

test("Retail branche EBITDA-multiplier is 2 (midpoint of 1-3)", () => {
  const r = computeWaarde(withInputs({ branche: "retail", ebitda: 100_000 }));
  assert.equal(r.goodwill.ebitdaBased, 200_000);
});

test("Horeca branche EBITDA-multiplier is 1.5 (midpoint of 1-2)", () => {
  const r = computeWaarde(withInputs({ branche: "horeca", ebitda: 100_000 }));
  assert.equal(r.goodwill.ebitdaBased, 150_000);
});

test("negative EBITDA → ebitdaBased = 0, but other components still calculate", () => {
  const r = computeWaarde(
    withInputs({
      ebitda: -50_000,
      klanten: 100,
      klantwaardePerJaar: 1_000,
      retentiePct: 80,
      brandStrength: 3,
      marktPositie: 3,
      jaaromzet: 200_000,
    }),
  );
  assert.equal(r.goodwill.ebitdaBased, 0);
  assert.equal(r.goodwill.klantBased, 100 * 1_000 * 0.8 * 3); // 240_000
  assert.ok(r.goodwill.brandBased > 0);
  assert.ok(r.goodwill.marktBased > 0);
});

test("klant-based goodwill = klanten * klantwaarde * retentie * 3", () => {
  const r = computeWaarde(
    withInputs({
      klanten: 50,
      klantwaardePerJaar: 2_000,
      retentiePct: 90,
    }),
  );
  assert.equal(r.goodwill.klantBased, 50 * 2_000 * 0.9 * 3); // 270_000
});

test("brand slider boundaries map to 0.1x and 1.5x jaaromzet", () => {
  const r1 = computeWaarde(withInputs({ brandStrength: 1, jaaromzet: 100_000 }));
  assert.equal(r1.goodwill.brandBased, 10_000); // 0.1 * 100k

  const r5 = computeWaarde(withInputs({ brandStrength: 5, jaaromzet: 100_000 }));
  assert.equal(r5.goodwill.brandBased, 150_000); // 1.5 * 100k

  const r3 = computeWaarde(withInputs({ brandStrength: 3, jaaromzet: 100_000 }));
  assert.equal(r3.goodwill.brandBased, 80_000); // 0.1 + 2/4 * 1.4 = 0.8
});

test("markt slider boundaries map to 0.05x and 0.25x jaaromzet", () => {
  const r1 = computeWaarde(withInputs({ marktPositie: 1, jaaromzet: 100_000 }));
  assert.equal(r1.goodwill.marktBased, 5_000);

  const r5 = computeWaarde(withInputs({ marktPositie: 5, jaaromzet: 100_000 }));
  assert.equal(r5.goodwill.marktBased, 25_000);
});

test("IP-based goodwill in V1 = software dev cost only (patents/merken/domains tracked but not auto-valued)", () => {
  const r = computeWaarde(
    withInputs({
      ip: {
        softwareDevCost: 80_000,
        patenten: { has: true, count: 3 },
        merken: { has: true, count: 5 },
        domeinnamen: 12,
      },
    }),
  );
  assert.equal(r.goodwill.ipBased, 80_000);
});

test("activa: liquidatie uses MAX discount, healthy uses MIN discount", () => {
  const inputs = withInputs({
    activa: {
      inventaris: { boekwaarde: 10_000, discountPct: 70 },
      voertuigen: { boekwaarde: 0, discountPct: 40 },
      voorraad: { boekwaarde: 0, discountPct: 55 },
      apparatuur: { boekwaarde: 0, discountPct: 65 },
      overig: { boekwaarde: 0, discountPct: 60 },
    },
  });
  const r = computeWaarde(inputs);
  // Inventaris: min 60, max 80, user 70
  approxEq(r.scenarios.liquidatie.materieleActiva, 2_000); // max discount 80% → 20% remains
  approxEq(r.scenarios.distressSale.materieleActiva, 3_000); // user 70% → 30% remains
  approxEq(r.scenarios.healthyExit.materieleActiva, 4_000); // min discount 60% → 40% remains
});

test("scenarios: healthy > distress > liquidatie when activa > 0 and goodwill > 0", () => {
  const r = computeWaarde(
    withInputs({
      branche: "b2b_services",
      ebitda: 50_000,
      jaaromzet: 200_000,
      brandStrength: 3,
      marktPositie: 3,
      activa: {
        inventaris: { boekwaarde: 50_000, discountPct: 70 },
        voertuigen: { boekwaarde: 0, discountPct: 40 },
        voorraad: { boekwaarde: 0, discountPct: 55 },
        apparatuur: { boekwaarde: 0, discountPct: 65 },
        overig: { boekwaarde: 0, discountPct: 60 },
      },
    }),
  );
  assert.ok(r.scenarios.liquidatie.total < r.scenarios.distressSale.total);
  assert.ok(r.scenarios.distressSale.total < r.scenarios.healthyExit.total);
});

test("liquidatie scenario excludes goodwill entirely", () => {
  const r = computeWaarde(
    withInputs({
      branche: "saas",
      ebitda: 200_000,
      jaaromzet: 1_000_000,
      brandStrength: 5,
    }),
  );
  assert.equal(r.scenarios.liquidatie.goodwillContribution, 0);
});

test("doorstart-bod range: min=20%, fair=50%, max=100% van distress sale", () => {
  const inputs = withInputs({
    branche: "saas",
    ebitda: 100_000,
    activa: {
      inventaris: { boekwaarde: 20_000, discountPct: 70 },
      voertuigen: { boekwaarde: 0, discountPct: 40 },
      voorraad: { boekwaarde: 0, discountPct: 55 },
      apparatuur: { boekwaarde: 0, discountPct: 65 },
      overig: { boekwaarde: 0, discountPct: 60 },
    },
  });
  const r = computeWaarde(inputs);
  assert.equal(r.doorstartBod.min, r.scenarios.distressSale.total * 0.2);
  assert.equal(r.doorstartBod.fair, r.scenarios.distressSale.total * 0.5);
  assert.equal(r.doorstartBod.max, r.scenarios.distressSale.total);
});

test("user discount clamped to category min/max range", () => {
  const r = computeWaarde(
    withInputs({
      activa: {
        inventaris: { boekwaarde: 10_000, discountPct: 200 }, // boven max 80
        voertuigen: { boekwaarde: 0, discountPct: 40 },
        voorraad: { boekwaarde: 0, discountPct: 55 },
        apparatuur: { boekwaarde: 0, discountPct: 65 },
        overig: { boekwaarde: 0, discountPct: 60 },
      },
    }),
  );
  // Clamped naar 80 → 10_000 * 0.2
  approxEq(r.scenarios.distressSale.materieleActiva, 2_000);
});

test("retentie wordt geclamped op 0-100", () => {
  const rNeg = computeWaarde(withInputs({ klanten: 10, klantwaardePerJaar: 1_000, retentiePct: -20 }));
  assert.equal(rNeg.goodwill.klantBased, 0);
  const rHigh = computeWaarde(withInputs({ klanten: 10, klantwaardePerJaar: 1_000, retentiePct: 200 }));
  assert.equal(rHigh.goodwill.klantBased, 10 * 1_000 * 1.0 * 3); // 30_000
});

test("BRANCHES en ACTIVA_CATEGORIES exports kloppen", () => {
  assert.equal(BRANCHES.length, 9);
  assert.equal(ACTIVA_CATEGORIES.length, 5);
});
