/**
 * Per-tool samenvatting voor de historie-lijst. Pure functies — geen
 * "use server", veilig importeerbaar in client-componenten.
 *
 * Leest het `outputs`-jsonb van een opgeslagen run en geeft één korte
 * regel terug. Onbekende tool-slug of ontbrekende velden → neutrale
 * fallback, nooit een throw.
 */

function eur(n: unknown): string {
  if (typeof n !== "number" || !Number.isFinite(n)) return "—";
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
}

function num(n: unknown): number | null {
  return typeof n === "number" && Number.isFinite(n) ? n : null;
}

type Outputs = Record<string, unknown>;

export function summariseToolResult(
  toolName: string,
  outputs: Outputs,
): string {
  switch (toolName) {
    case "waardeberekening": {
      const fair = outputs.doorstart_fair;
      const distress = outputs.scenario_distress;
      if (num(fair) !== null) return `Richtbod doorstart (fair): ${eur(fair)}`;
      if (num(distress) !== null) return `Distress-scenario: ${eur(distress)}`;
      return "Waardeberekening opgeslagen";
    }
    case "pauliana-scanner": {
      const count = num(outputs.transactions_analyzed);
      const gelieerd = outputs.has_any_gelieerd === true;
      if (count !== null) {
        const t = `${count} transactie${count === 1 ? "" : "s"} geanalyseerd`;
        return gelieerd ? `${t} · gelieerde partij aanwezig` : t;
      }
      return "Pauliana-scan opgeslagen";
    }
    case "aansprakelijkheid-check": {
      const yes = num(outputs.total_factors_yes);
      const unknown = num(outputs.total_factors_unknown);
      if (yes !== null) {
        const u =
          unknown !== null && unknown > 0 ? ` · ${unknown} onbekend` : "";
        return `${yes} factor${yes === 1 ? "" : "en"} aanwezig${u}`;
      }
      return "Aansprakelijkheid-check opgeslagen";
    }
    default:
      return "Resultaat opgeslagen";
  }
}
