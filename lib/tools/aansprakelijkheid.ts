/**
 * Aansprakelijkheid-quickcheck — factor-presence detection per categorie.
 *
 * V1 (per Andre, 2026-05-13): geen 0-100 score, geen radial gauge, geen
 * categorisering naar laag/medium/hoog. Per categorie wordt vastgesteld
 * welke factoren aanwezig zijn op basis van Q&A-antwoorden. Juridische
 * context per factor staat als [LEGAL_PLACEHOLDER] in
 * /content/legal-factors/aansprakelijkheid.json.
 *
 * Pure logic. Geen React, geen side-effects.
 */

export type Answer = "ja" | "nee" | "weet_niet";

export const ANSWER_LABELS: Record<Answer, string> = {
  ja: "Ja",
  nee: "Nee",
  weet_niet: "Weet niet / deels",
};

export interface BdMeldingInputs {
  /** Datum waarop belasting verschuldigd was. ISO yyyy-mm-dd, of undefined. */
  verschuldigdDatum: string | undefined;
  /** Datum waarop betalingsonmacht is gemeld. ISO yyyy-mm-dd, undefined = nog niet gemeld. */
  meldingDatum: string | undefined;
}

export interface AansprakelijkheidInputs {
  // Categorie 1 — Belastingdienst
  btwOpen: Answer;
  loonheffingOpen: Answer;
  andereBelastingOpen: Answer;
  andereBelastingType: string;
  bdMelding: BdMeldingInputs;

  // Categorie 2 — Persoonlijke borgstellingen
  borgstellingenAfgegeven: Answer;
  borgstellingenPartijen: string[];
  borgstellingenTotaal: number;
  borgstellingenOpeisbaar: Answer;

  // Categorie 3 — Onbehoorlijk bestuur
  jaarrekeningTijdig: Answer;
  administratieOpOrde: Answer;
  risicovolleBeslissing: Answer;
  betalingAanZelf: Answer;

  // Categorie 4 — Pensioenpremies
  werknemersMetPensioen: Answer;
  pensioenAchterstallig: Answer;
  pensioenMaandenAchterstand: number;

  // Categorie 5 — Hoofdelijke aansprakelijkheid
  hoofdelijkVerklaard: Answer;
  hoofdelijkContracten: string[];
  hoofdelijkExposure: number;

  // Categorie 6 — Sociale premies UWV
  werknemersInDienst: Answer;
  socialeAchterstallig: Answer;
  uwvMeldingGedaan: Answer;
  socialeMaandenAchterstand: number;
}

export type CategoryId =
  | "belastingdienst"
  | "borgstellingen"
  | "onbehoorlijk_bestuur"
  | "pensioenpremies"
  | "hoofdelijke_aansprakelijkheid"
  | "sociale_premies_uwv";

export interface FactorPresence {
  /** Factor-id zoals in aansprakelijkheid.json. */
  id: string;
  /** State: "yes" = duidelijk aanwezig op basis van antwoorden, "unknown" = gebruiker antwoordde weet niet / deels. */
  state: "yes" | "unknown";
  /** Optionele waarde-tekst (bv. "92 dagen", "€10.000"). */
  valueDisplay?: string;
}

export interface DetectionResult {
  /** Per categorie: lijst van factor-id + state. */
  byCategory: Record<CategoryId, FactorPresence[]>;
}

function isYes(a: Answer): boolean {
  return a === "ja";
}
function isUnknown(a: Answer): boolean {
  return a === "weet_niet";
}

function daysBetween(laterIso: string, eerderIso: string): number {
  const later = new Date(laterIso + "T00:00:00Z");
  const eerder = new Date(eerderIso + "T00:00:00Z");
  return Math.floor((later.getTime() - eerder.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * BD-meldingsplicht sub-flow:
 *   - Als geen melding gedaan → factor "melding_niet_gedaan" aanwezig
 *   - Als melding ≤14 dagen na verschuldigd → "melding_tijdig" aanwezig
 *   - Als melding >14 dagen na verschuldigd → "melding_te_laat" aanwezig
 *   - Onbekende datums → factor met state "unknown"
 *
 * Daarnaast: als BD-melding-flow überhaupt relevant is alleen wanneer ten
 * minste één belasting-categorie "ja" is.
 */
function detectBdFactors(inputs: AansprakelijkheidInputs): FactorPresence[] {
  const factors: FactorPresence[] = [];

  if (isYes(inputs.btwOpen)) {
    factors.push({ id: "btw_open", state: "yes" });
  } else if (isUnknown(inputs.btwOpen)) {
    factors.push({ id: "btw_open", state: "unknown" });
  }
  if (isYes(inputs.loonheffingOpen)) {
    factors.push({ id: "loonheffing_open", state: "yes" });
  } else if (isUnknown(inputs.loonheffingOpen)) {
    factors.push({ id: "loonheffing_open", state: "unknown" });
  }
  if (isYes(inputs.andereBelastingOpen)) {
    factors.push({
      id: "andere_belasting_open",
      state: "yes",
      valueDisplay: inputs.andereBelastingType || undefined,
    });
  } else if (isUnknown(inputs.andereBelastingOpen)) {
    factors.push({ id: "andere_belasting_open", state: "unknown" });
  }

  const heeftBelastingschuld =
    isYes(inputs.btwOpen) ||
    isYes(inputs.loonheffingOpen) ||
    isYes(inputs.andereBelastingOpen);

  if (heeftBelastingschuld) {
    const { verschuldigdDatum, meldingDatum } = inputs.bdMelding;
    if (!meldingDatum) {
      factors.push({
        id: "melding_niet_gedaan",
        state: "yes",
      });
    } else if (verschuldigdDatum) {
      const dagen = daysBetween(meldingDatum, verschuldigdDatum);
      if (dagen <= 14) {
        factors.push({
          id: "melding_tijdig",
          state: "yes",
          valueDisplay: `${Math.max(0, dagen)} dagen`,
        });
      } else {
        factors.push({
          id: "melding_te_laat",
          state: "yes",
          valueDisplay: `${dagen} dagen`,
        });
      }
    } else {
      // Melding gedaan, maar verschuldigd-datum onbekend → kunnen niet bepalen tijdigheid
      factors.push({ id: "melding_tijdig", state: "unknown" });
      factors.push({ id: "melding_te_laat", state: "unknown" });
    }
  }

  return factors;
}

function detectBorgstellingFactors(inputs: AansprakelijkheidInputs): FactorPresence[] {
  const factors: FactorPresence[] = [];
  if (isYes(inputs.borgstellingenAfgegeven)) {
    factors.push({
      id: "borgstelling_aanwezig",
      state: "yes",
      valueDisplay:
        inputs.borgstellingenTotaal > 0
          ? formatEur(inputs.borgstellingenTotaal)
          : undefined,
    });
    if (isYes(inputs.borgstellingenOpeisbaar)) {
      factors.push({ id: "borgstelling_opeisbaar", state: "yes" });
    } else if (isUnknown(inputs.borgstellingenOpeisbaar)) {
      factors.push({ id: "borgstelling_opeisbaar", state: "unknown" });
    }
  } else if (isUnknown(inputs.borgstellingenAfgegeven)) {
    factors.push({ id: "borgstelling_aanwezig", state: "unknown" });
  }
  return factors;
}

function detectOnbehoorlijkFactors(inputs: AansprakelijkheidInputs): FactorPresence[] {
  const factors: FactorPresence[] = [];
  // Voor jaarrekening: 'ja' = wel tijdig gedeponeerd (geen factor), 'nee' = factor present
  if (inputs.jaarrekeningTijdig === "nee") {
    factors.push({ id: "jaarrekening_niet_tijdig", state: "yes" });
  } else if (isUnknown(inputs.jaarrekeningTijdig)) {
    factors.push({ id: "jaarrekening_niet_tijdig", state: "unknown" });
  }
  // Administratie: 'ja' = op orde (geen factor), 'nee' = factor present
  if (inputs.administratieOpOrde === "nee") {
    factors.push({ id: "administratie_niet_op_orde", state: "yes" });
  } else if (isUnknown(inputs.administratieOpOrde)) {
    factors.push({ id: "administratie_niet_op_orde", state: "unknown" });
  }
  if (isYes(inputs.risicovolleBeslissing)) {
    factors.push({ id: "risicovolle_beslissing", state: "yes" });
  } else if (isUnknown(inputs.risicovolleBeslissing)) {
    factors.push({ id: "risicovolle_beslissing", state: "unknown" });
  }
  if (isYes(inputs.betalingAanZelf)) {
    factors.push({ id: "betaling_aan_zelf", state: "yes" });
  } else if (isUnknown(inputs.betalingAanZelf)) {
    factors.push({ id: "betaling_aan_zelf", state: "unknown" });
  }
  return factors;
}

function detectPensioenFactors(inputs: AansprakelijkheidInputs): FactorPresence[] {
  const factors: FactorPresence[] = [];
  if (!isYes(inputs.werknemersMetPensioen)) {
    // Geen werknemers met pensioenregeling → categorie irrelevant
    return factors;
  }
  if (isYes(inputs.pensioenAchterstallig)) {
    factors.push({
      id: "pensioen_achterstallig",
      state: "yes",
      valueDisplay:
        inputs.pensioenMaandenAchterstand > 0
          ? `${inputs.pensioenMaandenAchterstand} maand${
              inputs.pensioenMaandenAchterstand === 1 ? "" : "en"
            } achterstand`
          : undefined,
    });
  } else if (isUnknown(inputs.pensioenAchterstallig)) {
    factors.push({ id: "pensioen_achterstallig", state: "unknown" });
  }
  return factors;
}

function detectHoofdelijkFactors(inputs: AansprakelijkheidInputs): FactorPresence[] {
  const factors: FactorPresence[] = [];
  if (isYes(inputs.hoofdelijkVerklaard)) {
    factors.push({
      id: "hoofdelijk_aanwezig",
      state: "yes",
      valueDisplay:
        inputs.hoofdelijkExposure > 0 ? formatEur(inputs.hoofdelijkExposure) : undefined,
    });
  } else if (isUnknown(inputs.hoofdelijkVerklaard)) {
    factors.push({ id: "hoofdelijk_aanwezig", state: "unknown" });
  }
  return factors;
}

function detectSocialeFactors(inputs: AansprakelijkheidInputs): FactorPresence[] {
  const factors: FactorPresence[] = [];
  if (!isYes(inputs.werknemersInDienst)) {
    return factors;
  }
  if (isYes(inputs.socialeAchterstallig)) {
    factors.push({
      id: "sociale_premies_achterstallig",
      state: "yes",
      valueDisplay:
        inputs.socialeMaandenAchterstand > 0
          ? `${inputs.socialeMaandenAchterstand} maand${
              inputs.socialeMaandenAchterstand === 1 ? "" : "en"
            } achterstand`
          : undefined,
    });
  } else if (isUnknown(inputs.socialeAchterstallig)) {
    factors.push({ id: "sociale_premies_achterstallig", state: "unknown" });
  }
  // UWV-melding alleen relevant bij achterstand
  if (isYes(inputs.socialeAchterstallig)) {
    if (inputs.uwvMeldingGedaan === "nee") {
      factors.push({ id: "uwv_melding_niet_gedaan", state: "yes" });
    } else if (isUnknown(inputs.uwvMeldingGedaan)) {
      factors.push({ id: "uwv_melding_niet_gedaan", state: "unknown" });
    }
  }
  return factors;
}

export function detectAansprakelijkheid(inputs: AansprakelijkheidInputs): DetectionResult {
  return {
    byCategory: {
      belastingdienst: detectBdFactors(inputs),
      borgstellingen: detectBorgstellingFactors(inputs),
      onbehoorlijk_bestuur: detectOnbehoorlijkFactors(inputs),
      pensioenpremies: detectPensioenFactors(inputs),
      hoofdelijke_aansprakelijkheid: detectHoofdelijkFactors(inputs),
      sociale_premies_uwv: detectSocialeFactors(inputs),
    },
  };
}

function formatEur(n: number): string {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(Math.round(n));
}

export function makeDefaultAansprakelijkheidInputs(): AansprakelijkheidInputs {
  return {
    btwOpen: "nee",
    loonheffingOpen: "nee",
    andereBelastingOpen: "nee",
    andereBelastingType: "",
    bdMelding: { verschuldigdDatum: undefined, meldingDatum: undefined },
    borgstellingenAfgegeven: "nee",
    borgstellingenPartijen: [],
    borgstellingenTotaal: 0,
    borgstellingenOpeisbaar: "nee",
    jaarrekeningTijdig: "ja",
    administratieOpOrde: "ja",
    risicovolleBeslissing: "nee",
    betalingAanZelf: "nee",
    werknemersMetPensioen: "nee",
    pensioenAchterstallig: "nee",
    pensioenMaandenAchterstand: 0,
    hoofdelijkVerklaard: "nee",
    hoofdelijkContracten: [],
    hoofdelijkExposure: 0,
    werknemersInDienst: "nee",
    socialeAchterstallig: "nee",
    uwvMeldingGedaan: "nee",
    socialeMaandenAchterstand: 0,
  };
}

export function categoryHeeftRelevant(inputs: AansprakelijkheidInputs, cat: CategoryId): boolean {
  const r = detectAansprakelijkheid(inputs);
  return r.byCategory[cat].length > 0;
}
