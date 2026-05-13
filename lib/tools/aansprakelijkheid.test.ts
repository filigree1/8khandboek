/**
 * Aansprakelijkheid factor-detection tests.
 * Run met: node --experimental-strip-types --test lib/tools/aansprakelijkheid.test.ts
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  detectAansprakelijkheid,
  makeDefaultAansprakelijkheidInputs,
  type AansprakelijkheidInputs,
} from "./aansprakelijkheid.ts";

function inputs(over: Partial<AansprakelijkheidInputs> = {}): AansprakelijkheidInputs {
  return { ...makeDefaultAansprakelijkheidInputs(), ...over };
}

function ids(arr: { id: string }[]): string[] {
  return arr.map((f) => f.id);
}

test("defaults: geen factoren in geen enkele categorie", () => {
  const r = detectAansprakelijkheid(makeDefaultAansprakelijkheidInputs());
  for (const cat of Object.values(r.byCategory)) {
    assert.equal(cat.length, 0);
  }
});

test("BD: ja op BTW + geen melding → btw_open + melding_niet_gedaan beide present", () => {
  const r = detectAansprakelijkheid(inputs({ btwOpen: "ja" }));
  assert.ok(ids(r.byCategory.belastingdienst).includes("btw_open"));
  assert.ok(ids(r.byCategory.belastingdienst).includes("melding_niet_gedaan"));
});

test("BD: ja op BTW + melding <=14d → melding_tijdig", () => {
  const r = detectAansprakelijkheid(
    inputs({
      btwOpen: "ja",
      bdMelding: {
        verschuldigdDatum: "2026-01-01",
        meldingDatum: "2026-01-10",
      },
    }),
  );
  assert.ok(ids(r.byCategory.belastingdienst).includes("melding_tijdig"));
  assert.ok(!ids(r.byCategory.belastingdienst).includes("melding_te_laat"));
});

test("BD: ja op BTW + melding >14d → melding_te_laat met dagen", () => {
  const r = detectAansprakelijkheid(
    inputs({
      btwOpen: "ja",
      bdMelding: {
        verschuldigdDatum: "2026-01-01",
        meldingDatum: "2026-02-20",
      },
    }),
  );
  const teLaat = r.byCategory.belastingdienst.find((f) => f.id === "melding_te_laat");
  assert.ok(teLaat, "melding_te_laat moet aanwezig zijn");
  assert.ok(teLaat?.valueDisplay?.includes("dagen"));
});

test("BD: geen belastingschuld → geen melding-factor", () => {
  const r = detectAansprakelijkheid(inputs({}));
  assert.ok(!ids(r.byCategory.belastingdienst).includes("melding_niet_gedaan"));
  assert.ok(!ids(r.byCategory.belastingdienst).includes("melding_tijdig"));
  assert.ok(!ids(r.byCategory.belastingdienst).includes("melding_te_laat"));
});

test("BD: weet_niet op BTW → factor met state 'unknown'", () => {
  const r = detectAansprakelijkheid(inputs({ btwOpen: "weet_niet" }));
  const btw = r.byCategory.belastingdienst.find((f) => f.id === "btw_open");
  assert.equal(btw?.state, "unknown");
});

test("Borgstelling: ja → factor met euro-display", () => {
  const r = detectAansprakelijkheid(
    inputs({ borgstellingenAfgegeven: "ja", borgstellingenTotaal: 50_000 }),
  );
  const f = r.byCategory.borgstellingen.find((x) => x.id === "borgstelling_aanwezig");
  assert.equal(f?.state, "yes");
  assert.ok(f?.valueDisplay?.includes("50"));
});

test("Borgstelling: ja + opeisbaar ja → beide factoren", () => {
  const r = detectAansprakelijkheid(
    inputs({ borgstellingenAfgegeven: "ja", borgstellingenOpeisbaar: "ja" }),
  );
  assert.ok(ids(r.byCategory.borgstellingen).includes("borgstelling_aanwezig"));
  assert.ok(ids(r.byCategory.borgstellingen).includes("borgstelling_opeisbaar"));
});

test("Onbehoorlijk bestuur: nee op jaarrekeningTijdig → factor present (notation flip)", () => {
  const r = detectAansprakelijkheid(inputs({ jaarrekeningTijdig: "nee" }));
  assert.ok(ids(r.byCategory.onbehoorlijk_bestuur).includes("jaarrekening_niet_tijdig"));
});

test("Onbehoorlijk bestuur: ja op administratie → geen factor (positive answer)", () => {
  const r = detectAansprakelijkheid(inputs({ administratieOpOrde: "ja" }));
  assert.ok(!ids(r.byCategory.onbehoorlijk_bestuur).includes("administratie_niet_op_orde"));
});

test("Pensioen: zonder werknemers met pensioen → geen factoren", () => {
  const r = detectAansprakelijkheid(
    inputs({ werknemersMetPensioen: "nee", pensioenAchterstallig: "ja" }),
  );
  assert.equal(r.byCategory.pensioenpremies.length, 0);
});

test("Pensioen: met werknemers + achterstand → factor met maand-display", () => {
  const r = detectAansprakelijkheid(
    inputs({
      werknemersMetPensioen: "ja",
      pensioenAchterstallig: "ja",
      pensioenMaandenAchterstand: 3,
    }),
  );
  const f = r.byCategory.pensioenpremies.find((x) => x.id === "pensioen_achterstallig");
  assert.equal(f?.state, "yes");
  assert.equal(f?.valueDisplay, "3 maanden achterstand");
});

test("Hoofdelijk: ja → factor met exposure-display", () => {
  const r = detectAansprakelijkheid(
    inputs({ hoofdelijkVerklaard: "ja", hoofdelijkExposure: 75_000 }),
  );
  const f = r.byCategory.hoofdelijke_aansprakelijkheid.find(
    (x) => x.id === "hoofdelijk_aanwezig",
  );
  assert.equal(f?.state, "yes");
  assert.ok(f?.valueDisplay?.includes("75"));
});

test("Sociale UWV: zonder werknemers → geen factoren", () => {
  const r = detectAansprakelijkheid(
    inputs({
      werknemersInDienst: "nee",
      socialeAchterstallig: "ja",
    }),
  );
  assert.equal(r.byCategory.sociale_premies_uwv.length, 0);
});

test("Sociale UWV: met werknemers + achterstand + niet gemeld → beide factoren", () => {
  const r = detectAansprakelijkheid(
    inputs({
      werknemersInDienst: "ja",
      socialeAchterstallig: "ja",
      uwvMeldingGedaan: "nee",
      socialeMaandenAchterstand: 2,
    }),
  );
  const ids_ = ids(r.byCategory.sociale_premies_uwv);
  assert.ok(ids_.includes("sociale_premies_achterstallig"));
  assert.ok(ids_.includes("uwv_melding_niet_gedaan"));
});

test("Sociale UWV: zonder achterstand → geen melding-factor", () => {
  const r = detectAansprakelijkheid(
    inputs({
      werknemersInDienst: "ja",
      socialeAchterstallig: "nee",
      uwvMeldingGedaan: "nee",
    }),
  );
  assert.ok(!ids(r.byCategory.sociale_premies_uwv).includes("uwv_melding_niet_gedaan"));
});

test("Het V1-resultaat heeft GEEN score en GEEN totaal-veld", () => {
  const r = detectAansprakelijkheid(makeDefaultAansprakelijkheidInputs());
  // Per Andre 2026-05-13: factor-presence only, no scoring
  assert.equal(Object.keys(r).length, 1);
  assert.ok("byCategory" in r);
  assert.equal((r as unknown as { score?: number }).score, undefined);
  assert.equal((r as unknown as { total?: number }).total, undefined);
});
