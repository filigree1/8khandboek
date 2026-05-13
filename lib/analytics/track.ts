/**
 * Plausible custom-event helper. Wrap in try/catch zodat een ontbrekende
 * window.plausible (bv. dev-mode of ad-blocker) nooit een UI-flow breekt.
 *
 * Funnel-events (zie DECISIONS.md analytics-sectie):
 *   - `Pricing CTA click` (props: tier)
 *   - `Checkout start` (props: tier, amount_eur)
 *   - `Checkout complete` (props: tier, amount_eur)
 *   - `Signup` (props: tier)
 *   - `Newsletter signup` (props: source)
 *   - `Chat opened`
 *   - `Tool started` (props: tool)
 *   - `Chapter completed` (props: chapter_id)
 */
type PlausibleProps = Record<string, string | number | boolean>;

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: PlausibleProps }) => void;
  }
}

export function track(event: string, props?: PlausibleProps) {
  if (typeof window === "undefined") return;
  try {
    window.plausible?.(event, props ? { props } : undefined);
  } catch {
    /* analytics failures must never break the app */
  }
}
