import Script from "next/script";

const DOMAIN = "8khandboek.nl";

/**
 * Plausible analytics — cookie-free, EU-hosted, GDPR-compliant out of the
 * box. Default to `script.tagged-events.js` zodat we via window.plausible
 * custom events kunnen sturen voor conversion-funnel.
 *
 * Niet geladen in development om lokaal testen niet te vervuilen.
 */
export function PlausibleScript() {
  if (process.env.NODE_ENV !== "production") return null;
  return (
    <Script
      defer
      data-domain={DOMAIN}
      src="https://plausible.io/js/script.tagged-events.js"
      strategy="afterInteractive"
    />
  );
}
