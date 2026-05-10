/**
 * Route-bepaling beslissingsboom.
 * 8 vragen, scoring per route, output is aanbevolen route met onderbouwing.
 */

export type Route =
  | "doorgaan"
  | "whoa"
  | "surseance"
  | "doorstart"
  | "aanvragen";

export interface RouteAnswers {
  runway_months: number;
  levensvatbaar: "ja" | "twijfel" | "nee";
  schulden_zwaar: "ja" | "nee";
  team_blijft: "ja" | "deels" | "nee";
  klanten_blijven: "ja" | "deels" | "nee";
  doorstart_kapitaal: "ja" | "misschien" | "nee";
  tijd_voor_whoa: "ja" | "nee";
  prive_aansprakelijkheid_groot: "ja" | "nee";
}

export interface RouteResult {
  route: Route;
  label: string;
  reasoning: string[];
  warnings: string[];
  scores: Record<Route, number>;
}

const ROUTE_LABEL: Record<Route, string> = {
  doorgaan: "Doorgaan op eigen kracht",
  whoa: "WHOA — onderhands akkoord",
  surseance: "Surseance van betaling",
  doorstart: "Doorstart via faillissement",
  aanvragen: "Faillissement zelf aanvragen",
};

export function computeRoute(a: RouteAnswers): RouteResult {
  const scores: Record<Route, number> = {
    doorgaan: 0,
    whoa: 0,
    surseance: 0,
    doorstart: 0,
    aanvragen: 0,
  };
  const reasoning: string[] = [];
  const warnings: string[] = [];

  // Runway driver
  if (a.runway_months >= 6) {
    scores.doorgaan += 30;
    if (a.levensvatbaar === "ja") {
      reasoning.push(
        `Runway van ${a.runway_months} maanden is ruim genoeg om door te gaan zonder formele actie.`,
      );
    }
  } else if (a.runway_months >= 3) {
    scores.whoa += 25;
    scores.doorgaan += 10;
    reasoning.push(
      `Runway van ${a.runway_months} maanden is genoeg voor een WHOA-traject als de kern levensvatbaar is.`,
    );
  } else if (a.runway_months >= 1) {
    scores.doorstart += 20;
    scores.aanvragen += 15;
    scores.whoa += 10;
    reasoning.push(
      `Runway van ${a.runway_months} maanden geeft beperkte ruimte. Voorbereiding voor doorstart of aanvraag wordt urgent.`,
    );
  } else {
    scores.aanvragen += 30;
    scores.doorstart += 20;
    reasoning.push(
      "Runway is op of negatief. Acute keuzes nodig: doorstart of eigen aanvraag.",
    );
  }

  // Levensvatbaar
  if (a.levensvatbaar === "ja") {
    scores.doorgaan += 20;
    scores.whoa += 25;
    scores.doorstart += 20;
  } else if (a.levensvatbaar === "twijfel") {
    scores.whoa += 5;
    scores.doorstart += 5;
    scores.aanvragen += 10;
  } else {
    scores.aanvragen += 30;
    scores.doorstart -= 10;
    warnings.push(
      "Je gaf aan dat je niet gelooft dat de kern levensvatbaar is. Een doorstart of WHOA werken zelden zonder dat geloof.",
    );
  }

  // Schulden zwaar
  if (a.schulden_zwaar === "ja") {
    scores.doorgaan -= 15;
    scores.whoa += 10;
  }

  // Team / klanten
  if (a.team_blijft === "ja" && a.klanten_blijven === "ja") {
    scores.doorstart += 15;
    scores.whoa += 10;
    reasoning.push("Team en klanten zouden meegaan — dat verhoogt de slagings-kans van een doorstart of WHOA.");
  }
  if (a.team_blijft === "nee" || a.klanten_blijven === "nee") {
    scores.doorstart -= 15;
    scores.aanvragen += 10;
    warnings.push(
      "Zonder team of klanten die meegaan is een doorstart kansloos. Aanvraag of WHOA zijn realistischer.",
    );
  }

  // Doorstart kapitaal
  if (a.doorstart_kapitaal === "ja") {
    scores.doorstart += 15;
  } else if (a.doorstart_kapitaal === "nee") {
    scores.doorstart -= 20;
    warnings.push(
      "Een doorstart vereist persoonlijk of geïnvesteerd kapitaal. Zonder financiering is dit geen route.",
    );
  }

  // WHOA-tijd
  if (a.tijd_voor_whoa === "nee") {
    scores.whoa -= 15;
  } else {
    scores.whoa += 5;
  }

  // Privé-aansprakelijkheid
  if (a.prive_aansprakelijkheid_groot === "ja") {
    warnings.push(
      "Je hebt aangegeven dat persoonlijke aansprakelijkheid een grote zorg is. Bespreek elke route — vooral aanvraag en doorstart — met een gespecialiseerd advocaat.",
    );
  }

  // Surseance score — meestal nooit eerste keus
  scores.surseance = Math.min(
    scores.whoa - 10,
    scores.aanvragen - 5,
  );

  // Pick max
  const route = (Object.keys(scores) as Route[]).reduce<Route>(
    (best, k) => (scores[k] > scores[best] ? k : best),
    "doorgaan",
  );

  // Tweaks for clarity in the recommendation
  if (route === "surseance") {
    reasoning.push(
      "Surseance van betaling wordt door de praktijk vaak gezien als opstap naar faillissement. Overweeg WHOA als de kern levensvatbaar is.",
    );
  }
  if (route === "doorgaan") {
    reasoning.push(
      "Doorgaan vereist dat je het herstel-plan zelf kunt onderbouwen. Niet hopen — onderbouwen.",
    );
  }
  if (route === "doorstart") {
    reasoning.push(
      "Een serieuze doorstart vraagt voorbereiding op meerdere fronten: financiering, juridische begeleiding, klant- en team-conversaties.",
    );
  }

  return { route, label: ROUTE_LABEL[route], reasoning, warnings, scores };
}

export const ROUTE_LABEL_MAP = ROUTE_LABEL;
