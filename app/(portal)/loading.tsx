/**
 * Skeleton voor alle portal-routes. Layout (PortalShell) blijft staan
 * tussen navigaties; deze fallback vult alleen de content-area zodat
 * de shift naar de echte pagina niet voelt als een herlaadt.
 */
export default function PortalLoading() {
  return (
    <div className="max-w-5xl animate-pulse" aria-hidden="true">
      <div className="space-y-3">
        <div className="h-3 w-24 rounded bg-muted/70" />
        <div className="h-9 w-72 rounded bg-muted" />
      </div>

      <div className="mt-10 rounded-2xl border border-border bg-card p-6 space-y-4">
        <div className="h-4 w-40 rounded bg-muted/70" />
        <div className="h-2 w-full rounded-full bg-muted/60" />
        <div className="grid grid-cols-3 gap-4 pt-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-3 w-12 rounded bg-muted/70" />
              <div className="h-6 w-16 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10 grid md:grid-cols-2 gap-4">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-border bg-card p-6 space-y-3"
          >
            <div className="h-5 w-32 rounded bg-muted" />
            <div className="h-3 w-full rounded bg-muted/60" />
            <div className="h-3 w-3/4 rounded bg-muted/60" />
          </div>
        ))}
      </div>

      <span className="sr-only">Bezig met laden…</span>
    </div>
  );
}
