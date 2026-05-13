/**
 * Chapter-page skeleton. MDX-loading + DB-lookup duurt soms 100-400ms
 * (cold), dus user ziet de chapter-shape al staan ipv blanco.
 */
export default function ChapterLoading() {
  return (
    <article className="max-w-3xl animate-pulse" aria-hidden="true">
      <div className="space-y-3">
        <div className="h-3 w-32 rounded bg-muted/70" />
        <div className="h-10 w-3/4 rounded bg-muted" />
        <div className="h-3 w-24 rounded bg-muted/60" />
      </div>

      <div className="mt-10 space-y-4">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-3 rounded bg-muted/50"
            style={{ width: `${88 + (i % 3) * 4}%` }}
          />
        ))}
      </div>

      <div className="mt-12 grid grid-cols-2 gap-3">
        <div className="h-10 rounded-full bg-muted/60" />
        <div className="h-10 rounded-full bg-muted/60" />
      </div>

      <span className="sr-only">Hoofdstuk wordt geladen…</span>
    </article>
  );
}
