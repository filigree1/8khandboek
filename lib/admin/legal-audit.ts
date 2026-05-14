/**
 * Audit van de juridische placeholder-tekst in content/legal-factors/*.json.
 *
 * Andre (of een advocaat) vult elk `context`/`body`-veld dat nu nog op
 * `[LEGAL_PLACEHOLDER]` staat. Deze module loopt de JSON-configs door en
 * levert per tekst-slot de status + de bijbehorende content-brief, zodat
 * /admin/legal-review precies laat zien wat er nog moet gebeuren.
 *
 * Bewust import-gebaseerd (geen runtime fs-scan): de JSON-files zijn deel
 * van de bundle en dus betrouwbaar beschikbaar, ook serverless.
 */

import pauliana from "@/content/legal-factors/pauliana.json";
import aansprakelijkheid from "@/content/legal-factors/aansprakelijkheid.json";
import { LEGAL_PLACEHOLDER_MARKER } from "@/lib/tools/legal-factors";

export type LegalSlotStatus = "placeholder" | "ingevuld";

export type LegalSlot = {
  file: string;
  /** Dotted pad binnen het JSON-bestand. */
  path: string;
  /** Leesbaar label (uit node.label / node.title / de sleutel). */
  label: string;
  /** Welk veld de juridische tekst draagt. */
  field: "body" | "context" | "acceptLabel";
  status: LegalSlotStatus;
  contentBrief: string;
  suggestedLength: string | null;
  suggestedTone: string | null;
};

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function classify(text: string): LegalSlotStatus {
  return text.includes(LEGAL_PLACEHOLDER_MARKER) || text.trim() === ""
    ? "placeholder"
    : "ingevuld";
}

/**
 * Recursief: elk object met een string-`context`, `body` of `acceptLabel`
 * is een juridisch tekst-slot. Verzamelt ze met hun pad.
 */
function walk(
  node: unknown,
  file: string,
  path: string,
  keyName: string,
  out: LegalSlot[],
): void {
  if (!isRecord(node)) return;

  for (const field of ["body", "context", "acceptLabel"] as const) {
    const value = node[field];
    if (typeof value === "string") {
      const label =
        (typeof node.label === "string" && node.label) ||
        (typeof node.title === "string" && node.title) ||
        keyName;
      out.push({
        file,
        path,
        label,
        field,
        status: classify(value),
        contentBrief:
          typeof node.contentBrief === "string"
            ? node.contentBrief
            : "(geen content-brief opgegeven)",
        suggestedLength:
          typeof node.suggestedLength === "string"
            ? node.suggestedLength
            : null,
        suggestedTone:
          typeof node.suggestedTone === "string" ? node.suggestedTone : null,
      });
    }
  }

  for (const [key, child] of Object.entries(node)) {
    if (isRecord(child)) {
      walk(child, file, path ? `${path} › ${key}` : key, key, out);
    }
  }
}

export type LegalAuditResult = {
  slots: LegalSlot[];
  total: number;
  pending: number;
  done: number;
};

export function auditLegalFactors(): LegalAuditResult {
  const slots: LegalSlot[] = [];
  walk(pauliana, "pauliana.json", "", "pauliana", slots);
  walk(aansprakelijkheid, "aansprakelijkheid.json", "", "aansprakelijkheid", slots);

  const pending = slots.filter((s) => s.status === "placeholder").length;
  return {
    slots,
    total: slots.length,
    pending,
    done: slots.length - pending,
  };
}
