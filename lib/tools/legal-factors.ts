/**
 * Type-laag boven /content/legal-factors/*.json.
 *
 * Andre vult de JSON-files met juridisch onderbouwde teksten binnen 24h na
 * launch-build. Tot die tijd staat elk `context`-veld op een
 * [LEGAL_PLACEHOLDER]-marker met een brief (`contentBrief`) die beschrijft
 * wat de tekst moet bevatten, lengte en toon. De UI valt terug op een
 * neutrale "tekst volgt binnenkort"-string als context leeg of placeholder is.
 */

import pauliana from "@/content/legal-factors/pauliana.json";
import aansprakelijkheid from "@/content/legal-factors/aansprakelijkheid.json";

/** Markeert tekst die nog door Andre / advocaat geleverd moet worden. */
export const LEGAL_PLACEHOLDER_MARKER = "[LEGAL_PLACEHOLDER]";

export interface PreToolGate {
  title: string;
  body: string;
  acceptLabel: string;
  /** Description of what content is needed for Andre/legal review. */
  contentBrief: string;
}

export interface FactorDef {
  id: string;
  label: string;
  /** Het actuele juridische context-blok. Wanneer dit gelijk is aan
   *  LEGAL_PLACEHOLDER_MARKER toont de UI een fallback-string. */
  context: string;
  /** Beschrijving voor Andre/advocaat: wat hier moet komen. */
  contentBrief: string;
  /** Suggested length: 'short' (1-2 sentences) | 'medium' (paragraph) | 'long' (multi-paragraph). */
  suggestedLength: "short" | "medium" | "long";
  /** Suggested tone: 'informational' | 'warning' | 'call-to-action'. */
  suggestedTone: "informational" | "warning" | "call-to-action";
}

export interface PaulianaFactorsConfig {
  tool: "pauliana-scanner";
  preTool: PreToolGate;
  postResult: {
    disclaimer: PreToolGate;
  };
  factors: Record<string, FactorDef>;
  gelieerdePartijExplain: Record<string, FactorDef>;
}

export interface AansprakelijkheidCategory {
  id: string;
  label: string;
  intro: FactorDef;
  factors: Record<string, FactorDef>;
}

export interface AansprakelijkheidFactorsConfig {
  tool: "aansprakelijkheid-check";
  preTool: PreToolGate;
  postResult: {
    disclaimer: PreToolGate;
  };
  categories: Record<string, AansprakelijkheidCategory>;
}

export const PAULIANA_CONFIG = pauliana as unknown as PaulianaFactorsConfig;
export const AANSPRAKELIJKHEID_CONFIG = aansprakelijkheid as unknown as AansprakelijkheidFactorsConfig;

/**
 * Returns the human-displayable text for a factor's context. If the JSON
 * still has the LEGAL_PLACEHOLDER marker, returns a neutral fallback so the
 * UI does not show "[LEGAL_PLACEHOLDER]" to end users.
 */
export function factorContext(factor: FactorDef): string {
  if (!factor.context || factor.context.includes(LEGAL_PLACEHOLDER_MARKER)) {
    return "Toelichting wordt binnenkort toegevoegd.";
  }
  return factor.context;
}

/**
 * Returns true if a config block is still using the placeholder marker —
 * used by the legal-placeholders-needed report builder.
 */
export function isStillPlaceholder(node: { context?: string; body?: string }): boolean {
  const text = node.context ?? node.body ?? "";
  return text.includes(LEGAL_PLACEHOLDER_MARKER) || text.trim() === "";
}
