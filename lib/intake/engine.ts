import { QUESTIONS, type Question, type Responses } from "./schema";
import { CHAPTERS, type Chapter } from "@/content/chapters";

/* ---------- Branching ---------- */

export function visibleQuestions(responses: Responses): Question[] {
  return QUESTIONS.filter((q) => !q.showIf || q.showIf(responses));
}

export function nextQuestion(
  responses: Responses,
  currentId: string | null,
): Question | null {
  const visible = visibleQuestions(responses);
  if (currentId === null) return visible[0] ?? null;
  const idx = visible.findIndex((q) => q.id === currentId);
  if (idx === -1) return visible[0] ?? null;
  return visible[idx + 1] ?? null;
}

export function previousQuestion(
  responses: Responses,
  currentId: string,
): Question | null {
  const visible = visibleQuestions(responses);
  const idx = visible.findIndex((q) => q.id === currentId);
  if (idx <= 0) return null;
  return visible[idx - 1];
}

export function progressPercent(
  responses: Responses,
  currentId: string,
): number {
  const visible = visibleQuestions(responses);
  const idx = visible.findIndex((q) => q.id === currentId);
  if (idx === -1) return 0;
  return Math.round(((idx + 1) / visible.length) * 100);
}

/* ---------- Zone diagnosis ---------- */

export type Zone = "zone_1" | "zone_2" | "zone_3";

export const ZONE_LABELS: Record<Zone, string> = {
  zone_1: "Zone 1 — acute crisis",
  zone_2: "Zone 2 — stress, ruimte om te sturen",
  zone_3: "Zone 3 — vroege signalen of nasleep",
};

export const ZONE_DESCRIPTIONS: Record<Zone, string> = {
  zone_1:
    "Je hebt weinig tot geen runway, of er loopt een acute juridische actie. De volgorde van hoofdstukken die we voorstellen is: route bepalen, gesprekken voorbereiden, schulden, curator. Snel kunnen handelen is hier het belangrijkst.",
  zone_2:
    "Je hebt nog manoeuvreer-ruimte, maar het signaal is duidelijk. We beginnen met cashflow zonder illusies en concentratie-risico, daarna route-bepaling. Genoeg tijd om grondig te zijn.",
  zone_3:
    "Je staat aan het begin van de reis of net na het einde. We bouwen het programma op met ademruimte: zelfdiagnose, het verhaal verwerken, visie voor wat hierna komt.",
};

export function computeZone(responses: Responses): Zone {
  const situation = responses.situation as string | undefined;
  if (situation === "crisis") {
    const runway = (responses.runway_months as number | undefined) ?? 99;
    if (runway <= 2) return "zone_1";
    if (runway <= 6) return "zone_2";
    return "zone_3";
  }
  if (situation === "faillissement") {
    return "zone_1";
  }
  if (situation === "signalen") {
    const runway = (responses.runway_months as number | undefined) ?? 99;
    if (runway <= 3) return "zone_2";
    return "zone_3";
  }
  // nasleep / opnieuw
  return "zone_3";
}

/* ---------- Pace suggestion ---------- */

export type Pace = "snelheid" | "verdieping" | "reflectie";

export const PACE_LABELS: Record<Pace, string> = {
  snelheid: "Snelheid — 1 week",
  verdieping: "Verdieping — 2 weken",
  reflectie: "Reflectie — 1 maand",
};

export const PACE_DESCRIPTIONS: Record<Pace, string> = {
  snelheid:
    "Focus op kritieke hoofdstukken voor acute situaties. We slaan reflectie-momenten in en zetten ze later open zodra de scherpste rand eraf is.",
  verdieping:
    "Standaard route door alle relevante hoofdstukken. Ruimte om dingen te laten landen, maar niet stilstaan.",
  reflectie:
    "Alle hoofdstukken plus extra reflectie-momenten. Voor wie het rustiger wil aanpakken of net door het zwaarste deel is.",
};

export function suggestPace(responses: Responses, zone: Zone): Pace {
  const voorkeur = responses.voorkeur_diepgang as string | undefined;
  const uren = responses.uren_per_week as string | undefined;
  const mental = responses.mental_state as string | undefined;

  // Strong user signal wins
  if (voorkeur === "snel" || uren === "veel") {
    if (zone === "zone_3" && mental === "zwaar") return "reflectie";
    return "snelheid";
  }
  if (voorkeur === "reflectief" || mental === "zwaar" || mental === "crisis") {
    return "reflectie";
  }
  if (voorkeur === "grondig") return "verdieping";

  // Zone-driven fallback
  if (zone === "zone_1") return "snelheid";
  if (zone === "zone_3") return "reflectie";
  return "verdieping";
}

/* ---------- Chapter recommendation ---------- */

export interface PlanItem {
  chapterId: string;
  rank: number;
  reason: string;
}

const PRIORITY_BY_FIRST_PRIORITY: Record<string, string[]> = {
  cashflow: ["h04", "h03", "h02", "h01"],
  route: ["h02", "h04", "h05", "h13"],
  gesprekken: ["h06", "h07", "h08"],
  schulden: ["h13", "h12", "h14", "h15"],
  curator: ["h10", "h12", "h11", "h13"],
  doorstart: ["h16", "h14", "h12", "h02"],
  verder: ["h17", "h18", "h15"],
};

/**
 * Pick a recommended ordered chapter list based on responses + zone + pace.
 * Snelheid: 6 hoofdstukken. Verdieping: 12. Reflectie: alles.
 */
export function buildPlan(
  responses: Responses,
  zone: Zone,
  pace: Pace,
): { chapterIds: string[]; planItems: PlanItem[] } {
  const firstPriority = responses.first_priority as string | undefined;
  const situation = responses.situation as string | undefined;

  const seed = firstPriority
    ? PRIORITY_BY_FIRST_PRIORITY[firstPriority] ?? []
    : [];

  // Add critical chapters per zone
  const zoneCritical: Record<Zone, string[]> = {
    zone_1: ["h02", "h13", "h10", "h09"],
    zone_2: ["h04", "h03", "h02", "h05"],
    zone_3: ["h01", "h17", "h18"],
  };
  const phaseCritical: Record<string, string[]> = {
    signalen: ["h01", "h03"],
    crisis: ["h02", "h04", "h05", "h06", "h07", "h08"],
    faillissement: ["h09", "h10", "h11", "h12", "h13", "h14"],
    nasleep: ["h15", "h16", "h14"],
    opnieuw: ["h17", "h18"],
  };

  const merged = new Set<string>([
    ...seed,
    ...zoneCritical[zone],
    ...phaseCritical[situation ?? "crisis"],
  ]);

  // Personeel-vragen alleen tonen als personeel
  if (responses.has_personeel === "geen") {
    merged.delete("h07");
  }
  // Geen partner-gesprek als geen partner
  if (responses.has_partner_thuis === "nee") {
    merged.delete("h06");
  }
  // Aansprakelijkheid hoofdstuk alleen bij BV/anders
  if (
    responses.rechtsvorm !== "bv" &&
    responses.rechtsvorm !== "anders" &&
    responses.aansprakelijkheid_zorg !== "ja"
  ) {
    merged.delete("h14");
  }
  // Doorstart alleen als overwogen
  if (responses.doorstart_overweegt === "nee") {
    merged.delete("h16");
  }

  let ordered: string[] = [];
  if (pace === "snelheid") {
    ordered = Array.from(merged).slice(0, 6);
  } else if (pace === "verdieping") {
    // Add all remaining chapters in numeric order after the merged set
    const orderedAll = CHAPTERS.map((c) => c.id);
    const visited = new Set<string>();
    for (const id of [...merged, ...orderedAll]) {
      if (!visited.has(id)) {
        visited.add(id);
        ordered.push(id);
      }
      if (ordered.length >= 12) break;
    }
  } else {
    // Reflectie: alle hoofdstukken
    const orderedAll = CHAPTERS.map((c) => c.id);
    const visited = new Set<string>();
    for (const id of [...merged, ...orderedAll]) {
      if (!visited.has(id)) {
        visited.add(id);
        ordered.push(id);
      }
    }
  }

  const planItems: PlanItem[] = ordered.map((id, i) => {
    const chapter = CHAPTERS.find((c) => c.id === id) as Chapter | undefined;
    return {
      chapterId: id,
      rank: i + 1,
      reason: chapter ? chapterReason(chapter, zone, responses) : "",
    };
  });

  return { chapterIds: ordered, planItems };
}

function chapterReason(
  chapter: Chapter,
  zone: Zone,
  responses: Responses,
): string {
  const first = responses.first_priority;
  if (first === "cashflow" && chapter.id === "h04")
    return "Past direct bij wat je het belangrijkst noemde.";
  if (first === "route" && chapter.id === "h02")
    return "Eerste stap voor jouw situatie: kies de juiste route.";
  if (zone === "zone_1" && chapter.id === "h13")
    return "Schulden prioriteren is acuut relevant.";
  if (zone === "zone_3" && chapter.id === "h17")
    return "Helpt richting bepalen voor wat hierna komt.";
  return "Past bij de fase waar je nu in zit.";
}
