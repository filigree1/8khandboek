import Script from "next/script";

/**
 * Plausible analytics — nieuwe scriptvariant (2025) met uniek per-site
 * script-URL. Cookie-free, EU-hosted, GDPR-compliant out of the box.
 *
 * Optional measurements (outbound links, file downloads, form submissions)
 * zitten server-side in het script-bestand gebakken bij het genereren —
 * geen extra config in de client nodig.
 *
 * De inline-init zet de `window.plausible` queue-stub op, zodat custom
 * events via lib/analytics/track.ts ook werken vóórdat het externe script
 * geladen is (calls worden gequeued in plausible.q en daarna gedraind).
 *
 * Niet geladen in development zodat lokaal testen de stats niet vervuilt.
 */
const PLAUSIBLE_SRC =
  "https://plausible.io/js/pa-8_41gfJE5W-0-un0PWWYN.js";

export function PlausibleScript() {
  if (process.env.NODE_ENV !== "production") return null;
  return (
    <>
      <Script src={PLAUSIBLE_SRC} strategy="afterInteractive" />
      <Script id="plausible-init" strategy="afterInteractive">
        {`window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};plausible.init()`}
      </Script>
    </>
  );
}
