/**
 * Pauliana-scanner unit tests.
 * Run met: node --experimental-strip-types --test lib/tools/pauliana.test.ts
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  GELIEERDE_PARTIJ_TYPES,
  SOORT_TRANSACTIE_TYPES,
  computePauliana,
  detectFactors,
  parsePaulianaCsv,
  scopePeriodDays,
  CSV_TEMPLATE,
  type PaulianaInputs,
  type PaulianaTransaction,
} from "./pauliana.ts";

function tx(over: Partial<PaulianaTransaction> = {}): PaulianaTransaction {
  return {
    id: "t1",
    date: "2026-01-01",
    bedrag: 1000,
    ontvanger: "Test BV",
    gelieerdeType: "geen",
    soortTransactie: "betaling",
    omschrijving: "",
    ...over,
  };
}

test("GELIEERDE_PARTIJ_TYPES has 7 entries incl. 'geen'", () => {
  assert.equal(GELIEERDE_PARTIJ_TYPES.length, 7);
  assert.ok(GELIEERDE_PARTIJ_TYPES.some((g) => g.id === "geen"));
});

test("SOORT_TRANSACTIE_TYPES covers all spec types", () => {
  const ids = new Set(SOORT_TRANSACTIE_TYPES.map((s) => s.id));
  for (const expected of [
    "betaling",
    "verrekening",
    "schenking",
    "vooruitbetaling",
    "selectieve_betaling",
    "onverplichte_rechtshandeling",
    "anders",
  ]) {
    assert.ok(ids.has(expected as never), `Mist soort ${expected}`);
  }
});

test("detectFactors: gelieerde partij present when type !== 'geen'", () => {
  const f1 = detectFactors(tx({ gelieerdeType: "partner_familie" }), "2026-06-01");
  assert.equal(f1.gelieerdePartij.present, true);
  assert.equal(f1.gelieerdePartij.type, "partner_familie");

  const f2 = detectFactors(tx({ gelieerdeType: "geen" }), "2026-06-01");
  assert.equal(f2.gelieerdePartij.present, false);
});

test("detectFactors: tijdspanne in dagen tussen transactiedatum en referencedate", () => {
  const f = detectFactors(tx({ date: "2026-01-01" }), "2026-02-01");
  assert.equal(f.tijdspanne.dagen, 31);
});

test("detectFactors: binnen1Jaar en binnen3Jaar flags", () => {
  const f1 = detectFactors(tx({ date: "2026-01-01" }), "2026-06-01");
  assert.equal(f1.tijdspanne.binnen1Jaar, true);
  assert.equal(f1.tijdspanne.binnen3Jaar, true);

  const f2 = detectFactors(tx({ date: "2024-01-01" }), "2026-06-01");
  assert.equal(f2.tijdspanne.binnen1Jaar, false);
  assert.equal(f2.tijdspanne.binnen3Jaar, true);

  const f3 = detectFactors(tx({ date: "2022-01-01" }), "2026-06-01");
  assert.equal(f3.tijdspanne.binnen1Jaar, false);
  assert.equal(f3.tijdspanne.binnen3Jaar, false);
});

test("computePauliana: hasAnyGelieerd reflects presence", () => {
  const inputs: PaulianaInputs = {
    flow: "preventief",
    referenceDate: "2026-06-01",
    transactions: [
      tx({ id: "a", gelieerdeType: "geen" }),
      tx({ id: "b", gelieerdeType: "partner_familie" }),
    ],
  };
  const r = computePauliana(inputs);
  assert.equal(r.hasAnyGelieerd, true);
  assert.equal(r.periodExpandedTo3Years, true);
  assert.equal(r.transactionsAnalyzed, 2);
  assert.equal(r.rows.length, 2);
});

test("computePauliana: no gelieerd → no 3-year expansion", () => {
  const inputs: PaulianaInputs = {
    flow: "preventief",
    referenceDate: "2026-06-01",
    transactions: [tx({ id: "a", gelieerdeType: "geen" })],
  };
  const r = computePauliana(inputs);
  assert.equal(r.hasAnyGelieerd, false);
  assert.equal(r.periodExpandedTo3Years, false);
});

test("scopePeriodDays: 365 default, 1095 als gelieerd aanwezig", () => {
  const base: PaulianaInputs = {
    flow: "preventief",
    referenceDate: "2026-06-01",
    transactions: [tx({ id: "a", gelieerdeType: "geen" })],
  };
  assert.equal(scopePeriodDays(base), 365);

  const withGelieerd: PaulianaInputs = {
    ...base,
    transactions: [tx({ id: "a", gelieerdeType: "holding_bv_eigen" })],
  };
  assert.equal(scopePeriodDays(withGelieerd), 365 * 3);
});

test("parsePaulianaCsv: parses valid template", () => {
  const r = parsePaulianaCsv(CSV_TEMPLATE);
  assert.equal(r.ok, true);
  assert.equal(r.rows.length, 1);
  assert.equal(r.rows[0].ontvanger, "Voorbeeld BV");
  assert.equal(r.rows[0].bedrag, 2500);
});

test("parsePaulianaCsv: rejects wrong header", () => {
  const r = parsePaulianaCsv("foo,bar\n1,2");
  assert.equal(r.ok, false);
  assert.ok(r.errors[0].includes("Header"));
});

test("parsePaulianaCsv: rejects invalid date format", () => {
  const csv = `${
    "datum,bedrag,ontvanger,gelieerde_partij,soort_transactie,omschrijving"
  }\n01-02-2026,1000,X,geen,betaling,test`;
  const r = parsePaulianaCsv(csv);
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes("datum")));
});

test("parsePaulianaCsv: rejects unknown gelieerde_partij", () => {
  const csv = `${
    "datum,bedrag,ontvanger,gelieerde_partij,soort_transactie,omschrijving"
  }\n2026-01-01,1000,X,onbekend,betaling,test`;
  const r = parsePaulianaCsv(csv);
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes("gelieerde_partij")));
});

test("parsePaulianaCsv: handles quoted descriptions with commas", () => {
  const csv = `${
    "datum,bedrag,ontvanger,gelieerde_partij,soort_transactie,omschrijving"
  }\n2026-01-15,2500,Voorbeeld BV,geen,betaling,"Betaling, gefactureerd januari"`;
  const r = parsePaulianaCsv(csv);
  assert.equal(r.ok, true);
  assert.equal(r.rows[0].omschrijving, "Betaling, gefactureerd januari");
});

test("parsePaulianaCsv: empty input fails gracefully", () => {
  const r = parsePaulianaCsv("");
  assert.equal(r.ok, false);
  assert.ok(r.errors[0].includes("leeg"));
});
