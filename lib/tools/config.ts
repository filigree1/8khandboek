/**
 * Per-tool config: beta-feedback toggle.
 *
 * Default ON voor factor-presence tools (Pauliana, Aansprakelijkheid) waar
 * gebruikers-feedback ons informeert wanneer V2-weging verantwoord is.
 * Default OFF voor pure-berekening tools (Waardeberekening, Cashflow, etc).
 *
 * Toggle hier — geen DB-driven config in V1 (overkill voor één boolean).
 */
export const TOOL_FEEDBACK_ENABLED: Record<string, boolean> = {
  waardeberekening: false,
  "pauliana-scanner": true,
  "aansprakelijkheid-check": true,
  cashflow: false,
  schulden: false,
  route: false,
};

export function isFeedbackEnabledFor(toolSlug: string): boolean {
  return TOOL_FEEDBACK_ENABLED[toolSlug] === true;
}
