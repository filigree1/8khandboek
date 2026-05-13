/**
 * Pauliana-scanner — factor-presence detection per transactie.
 *
 * V1-aanpak (per Andre, 2026-05-13): geen risico-categorisering naar
 * laag/medium/hoog. Per transactie wordt slechts vastgesteld welke factoren
 * aanwezig zijn (gelieerde partij ja/nee, tijdspanne in dagen, bedrag,
 * soort transactie). De juridische context per factor staat als
 * [LEGAL_PLACEHOLDER] in /content/legal-factors/pauliana.json en wordt
 * door advocaat-tekst ingevuld voor V2.
 *
 * Pure logic. Geen React, geen side-effects.
 */

export type PaulianaFlow = "preventief" | "reactief" | "neutraal";

export type GelieerdePartijType =
  | "partner_familie"
  | "holding_bv_eigen"
  | "eigen_prive_vennootschap"
  | "mede_bestuurder"
  | "werknemer_management"
  | "bevriend_ondernemer"
  | "geen";

export const GELIEERDE_PARTIJ_TYPES: { id: GelieerdePartijType; label: string }[] = [
  { id: "partner_familie", label: "Partner / familie" },
  { id: "holding_bv_eigen", label: "Eigen holding-BV" },
  { id: "eigen_prive_vennootschap", label: "Eigen privé-vennootschap" },
  { id: "mede_bestuurder", label: "Mede-bestuurder" },
  { id: "werknemer_management", label: "Werknemer in management" },
  { id: "bevriend_ondernemer", label: "Bevriende ondernemer (>5 jaar relatie)" },
  { id: "geen", label: "Geen — neutrale derde" },
];

export type SoortTransactie =
  | "betaling"
  | "verrekening"
  | "schenking"
  | "vooruitbetaling"
  | "selectieve_betaling"
  | "onverplichte_rechtshandeling"
  | "anders";

export const SOORT_TRANSACTIE_TYPES: { id: SoortTransactie; label: string }[] = [
  { id: "betaling", label: "Reguliere betaling" },
  { id: "verrekening", label: "Verrekening" },
  { id: "schenking", label: "Schenking" },
  { id: "vooruitbetaling", label: "Vooruitbetaling" },
  { id: "selectieve_betaling", label: "Selectieve betaling" },
  { id: "onverplichte_rechtshandeling", label: "Onverplichte rechtshandeling" },
  { id: "anders", label: "Anders" },
];

export interface PaulianaTransaction {
  id: string;
  /** ISO date string yyyy-mm-dd. */
  date: string;
  bedrag: number;
  ontvanger: string;
  gelieerdeType: GelieerdePartijType;
  soortTransactie: SoortTransactie;
  omschrijving: string;
}

export interface PaulianaInputs {
  flow: PaulianaFlow;
  /** Voor preventief: vandaag. Voor reactief: faillissementsdatum. ISO yyyy-mm-dd. */
  referenceDate: string;
  transactions: PaulianaTransaction[];
}

export interface DetectedFactors {
  gelieerdePartij: {
    present: boolean;
    type: GelieerdePartijType;
    typeLabel: string;
  };
  tijdspanne: {
    dagen: number;
    binnen1Jaar: boolean;
    binnen3Jaar: boolean;
  };
  bedrag: {
    value: number;
  };
  soortTransactie: {
    value: SoortTransactie;
    label: string;
  };
}

export interface PaulianaRow {
  transaction: PaulianaTransaction;
  factors: DetectedFactors;
}

export interface PaulianaResult {
  transactionsAnalyzed: number;
  hasAnyGelieerd: boolean;
  /** Auto-expansion-flag voor de UI om uit te leggen waarom de scope-periode
   *  is opgerekt van 1 naar 3 jaar terug. */
  periodExpandedTo3Years: boolean;
  rows: PaulianaRow[];
}

function dagenTussen(laterIso: string, eerderIso: string): number {
  const later = new Date(laterIso + "T00:00:00Z");
  const eerder = new Date(eerderIso + "T00:00:00Z");
  const diffMs = later.getTime() - eerder.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

export function detectFactors(
  t: PaulianaTransaction,
  referenceDate: string,
): DetectedFactors {
  const dagen = dagenTussen(referenceDate, t.date);
  const partijLabel =
    GELIEERDE_PARTIJ_TYPES.find((g) => g.id === t.gelieerdeType)?.label ?? t.gelieerdeType;
  const soortLabel =
    SOORT_TRANSACTIE_TYPES.find((s) => s.id === t.soortTransactie)?.label ??
    t.soortTransactie;
  return {
    gelieerdePartij: {
      present: t.gelieerdeType !== "geen",
      type: t.gelieerdeType,
      typeLabel: partijLabel,
    },
    tijdspanne: {
      dagen,
      binnen1Jaar: dagen >= 0 && dagen <= 365,
      binnen3Jaar: dagen >= 0 && dagen <= 365 * 3,
    },
    bedrag: { value: t.bedrag },
    soortTransactie: { value: t.soortTransactie, label: soortLabel },
  };
}

export function computePauliana(inputs: PaulianaInputs): PaulianaResult {
  const rows: PaulianaRow[] = inputs.transactions.map((t) => ({
    transaction: t,
    factors: detectFactors(t, inputs.referenceDate),
  }));
  const hasAnyGelieerd = rows.some((r) => r.factors.gelieerdePartij.present);
  return {
    transactionsAnalyzed: inputs.transactions.length,
    hasAnyGelieerd,
    periodExpandedTo3Years: hasAnyGelieerd,
    rows,
  };
}

/**
 * Default scope-periode in dagen: 365 (1 jaar). Wordt 1095 (3 jaar) wanneer
 * een gelieerde-partij-transactie aanwezig is.
 */
export function scopePeriodDays(inputs: PaulianaInputs): number {
  return computePauliana(inputs).periodExpandedTo3Years ? 365 * 3 : 365;
}

// CSV-IMPORT — minimal, no external dep.

export const CSV_TEMPLATE_HEADER =
  "datum,bedrag,ontvanger,gelieerde_partij,soort_transactie,omschrijving";
export const CSV_TEMPLATE_EXAMPLE =
  "2026-01-15,2500,Voorbeeld BV,geen,betaling,Maandelijkse softwarelicentie";

export const CSV_TEMPLATE = `${CSV_TEMPLATE_HEADER}\n${CSV_TEMPLATE_EXAMPLE}\n`;

export interface CsvParseResult {
  ok: boolean;
  rows: PaulianaTransaction[];
  errors: string[];
}

/**
 * Minimale CSV-parser: comma-separated, supports quoted strings with commas.
 * Geen RFC-4180-compleet — voldoende voor het template-formaat dat we shippen.
 */
export function parsePaulianaCsv(text: string): CsvParseResult {
  const errors: string[] = [];
  const rows: PaulianaTransaction[] = [];
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) {
    return { ok: false, rows: [], errors: ["Bestand is leeg."] };
  }
  const headerLine = lines[0].toLowerCase().replace(/\s+/g, "");
  const expectedHeader = CSV_TEMPLATE_HEADER.toLowerCase().replace(/\s+/g, "");
  if (headerLine !== expectedHeader) {
    return {
      ok: false,
      rows: [],
      errors: [
        `Header komt niet overeen met het template. Verwacht: "${CSV_TEMPLATE_HEADER}". Gevonden: "${lines[0]}".`,
      ],
    };
  }

  const partijIds = new Set(GELIEERDE_PARTIJ_TYPES.map((p) => p.id));
  const soortIds = new Set(SOORT_TRANSACTIE_TYPES.map((s) => s.id));

  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i]);
    if (cells.length < 6) {
      errors.push(`Rij ${i + 1}: te weinig kolommen (${cells.length} van 6).`);
      continue;
    }
    const [date, bedragRaw, ontvanger, gelieerd, soort, ...rest] = cells;
    const omschrijving = rest.join(",");

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      errors.push(`Rij ${i + 1}: datum "${date}" niet in yyyy-mm-dd formaat.`);
      continue;
    }
    const bedrag = Number(bedragRaw.replace(",", "."));
    if (Number.isNaN(bedrag)) {
      errors.push(`Rij ${i + 1}: bedrag "${bedragRaw}" is geen getal.`);
      continue;
    }
    if (!partijIds.has(gelieerd as GelieerdePartijType)) {
      errors.push(
        `Rij ${i + 1}: gelieerde_partij "${gelieerd}" onbekend. Verwacht een van: ${[
          ...partijIds,
        ].join(", ")}.`,
      );
      continue;
    }
    if (!soortIds.has(soort as SoortTransactie)) {
      errors.push(
        `Rij ${i + 1}: soort_transactie "${soort}" onbekend. Verwacht een van: ${[
          ...soortIds,
        ].join(", ")}.`,
      );
      continue;
    }
    rows.push({
      id: `csv-${i}`,
      date,
      bedrag,
      ontvanger: ontvanger.trim(),
      gelieerdeType: gelieerd as GelieerdePartijType,
      soortTransactie: soort as SoortTransactie,
      omschrijving: omschrijving.trim(),
    });
  }

  return { ok: errors.length === 0, rows, errors };
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        cells.push(cur);
        cur = "";
      } else {
        cur += ch;
      }
    }
  }
  cells.push(cur);
  return cells;
}

export function makeEmptyTransaction(id: string, date: string): PaulianaTransaction {
  return {
    id,
    date,
    bedrag: 0,
    ontvanger: "",
    gelieerdeType: "geen",
    soortTransactie: "betaling",
    omschrijving: "",
  };
}
