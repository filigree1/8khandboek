import { requireAdmin } from "@/lib/supabase/admin";
import type { ToolFeedback } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin · Tool-feedback",
  robots: { index: false, follow: false },
};

type FeedbackRow = ToolFeedback & {
  profiles: { email: string | null } | null;
};

export default async function AdminFeedbackPage({
  searchParams,
}: {
  searchParams: Promise<{ tool?: string }>;
}) {
  const { serviceClient } = await requireAdmin();
  const params = await searchParams;
  const toolFilter = params.tool?.trim() || null;

  let query = serviceClient
    .from("tool_feedback")
    .select("*, profiles(email)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (toolFilter) query = query.eq("tool_slug", toolFilter);

  const { data, error } = await query;
  const rows = (data ?? []) as FeedbackRow[];

  // Tool-slug breakdown voor filter-links
  const slugCounts: Record<string, number> = {};
  for (const r of rows) {
    slugCounts[r.tool_slug] = (slugCounts[r.tool_slug] ?? 0) + 1;
  }

  const avgRating =
    rows.length === 0
      ? null
      : (
          rows.reduce((acc, r) => acc + (r.rating ?? 0), 0) / rows.length
        ).toFixed(1);

  return (
    <main className="container mx-auto max-w-5xl py-10 px-4">
      <header className="mb-8">
        <p className="text-eyebrow text-primary mb-1">Admin</p>
        <h1 className="text-3xl font-semibold tracking-display">
          Tool-feedback
        </h1>
        <p className="text-sm text-muted-foreground mt-2">
          Toont laatste 200 feedback-rijen, nieuwste eerst.
          {toolFilter ? (
            <>
              {" "}
              Filter actief:{" "}
              <code className="text-foreground">{toolFilter}</code>.{" "}
              <a href="/admin/feedback" className="underline">
                Reset
              </a>
            </>
          ) : null}
        </p>
      </header>

      {error && (
        <p className="text-sm text-destructive mb-6" role="alert">
          Fout bij laden: {error.message}
        </p>
      )}

      <section className="grid sm:grid-cols-3 gap-4 mb-8">
        <Stat label="Totaal rijen" value={String(rows.length)} />
        <Stat
          label="Gemiddelde score"
          value={avgRating ?? "—"}
          sub={avgRating ? "van 5" : "geen feedback"}
        />
        <Stat
          label="Tools met feedback"
          value={String(Object.keys(slugCounts).length)}
        />
      </section>

      {Object.keys(slugCounts).length > 0 && (
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">Filter:</span>
          <a
            href="/admin/feedback"
            className={`px-3 py-1 rounded-full border ${
              toolFilter === null
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border hover:bg-muted"
            }`}
          >
            Alle
          </a>
          {Object.entries(slugCounts).map(([slug, count]) => (
            <a
              key={slug}
              href={`/admin/feedback?tool=${encodeURIComponent(slug)}`}
              className={`px-3 py-1 rounded-full border ${
                toolFilter === slug
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border hover:bg-muted"
              }`}
            >
              {slug} ({count})
            </a>
          ))}
        </nav>
      )}

      <section className="space-y-3">
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">
            Geen feedback ontvangen{toolFilter ? " voor dit filter" : ""}.
          </p>
        ) : (
          rows.map((r) => <FeedbackCard key={r.id} row={r} />)
        )}
      </section>
    </main>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="text-eyebrow text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-display">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

function FeedbackCard({ row }: { row: FeedbackRow }) {
  const date = new Date(row.created_at).toLocaleString("nl-NL", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const userEmail = row.profiles?.email ?? row.contact_email ?? "—";
  return (
    <article className="rounded-2xl border border-border bg-card p-5">
      <header className="flex items-baseline justify-between gap-4 flex-wrap mb-2">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center justify-center min-w-9 h-9 rounded-full bg-primary text-primary-foreground text-sm font-semibold">
            {row.rating}
          </span>
          <span className="text-sm font-medium">{row.tool_slug}</span>
          <span className="text-xs text-muted-foreground">
            {row.tool_version}
          </span>
        </div>
        <span className="text-xs text-muted-foreground">{date}</span>
      </header>
      {row.comment && (
        <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap mb-2">
          {row.comment}
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        Gebruiker: {userEmail}
        {row.contact_email && row.profiles?.email !== row.contact_email
          ? ` · Contact: ${row.contact_email}`
          : null}
      </p>
    </article>
  );
}
