"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export type ToolCard = {
  href: string;
  title: string;
  body: string;
  chapterLabel: string | null;
  status: "live" | "beta";
};

export type UpcomingTool = {
  id: string;
  label: string;
};

/**
 * Client-side tools-index: zoekveld filtert de beschikbare tools (live +
 * beta) op titel/omschrijving. Groepering: Live → Beta → Binnenkort.
 * "Binnenkort" telt niet mee in de zoekfilter — dat zijn nog-niet-gebouwde
 * hoofdstuk-tools, geen doorklikbare bestemmingen.
 */
export function ToolsIndex({
  tools,
  upcoming,
}: {
  tools: ToolCard[];
  upcoming: UpcomingTool[];
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tools;
    return tools.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.body.toLowerCase().includes(q) ||
        (t.chapterLabel?.toLowerCase().includes(q) ?? false),
    );
  }, [tools, query]);

  const live = filtered.filter((t) => t.status === "live");
  const beta = filtered.filter((t) => t.status === "beta");
  const noMatches = query.trim() !== "" && filtered.length === 0;

  return (
    <div>
      <div className="mt-8 max-w-md">
        <label htmlFor="tools-search" className="sr-only">
          Zoek een tool
        </label>
        <input
          id="tools-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Zoek op naam of onderwerp…"
          className="w-full rounded-full border border-border bg-background px-4 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      {noMatches && (
        <p className="mt-8 text-sm text-muted-foreground">
          Geen tool gevonden voor &ldquo;{query}&rdquo;. Probeer een ander
          woord, of bekijk hieronder wat er nog aankomt.
        </p>
      )}

      {live.length > 0 && (
        <section className="mt-10">
          <p className="text-eyebrow text-primary mb-6">Beschikbaar nu</p>
          <div className="grid md:grid-cols-3 gap-4">
            {live.map((tool) => (
              <ToolGridCard key={tool.href} tool={tool} />
            ))}
          </div>
        </section>
      )}

      {beta.length > 0 && (
        <section className="mt-12">
          <p className="text-eyebrow text-primary mb-2">Beta</p>
          <p className="text-sm text-muted-foreground mb-6 max-w-2xl">
            Factor-gebaseerde tools — geen verdict, geen score. Aanwezige
            factoren met juridische context, om mee naar een advocaat te
            nemen. De juridische teksten worden post-launch gevalideerd.
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            {beta.map((tool) => (
              <ToolGridCard key={tool.href} tool={tool} />
            ))}
          </div>
        </section>
      )}

      {upcoming.length > 0 && (
        <section className="mt-16">
          <p className="text-eyebrow text-primary mb-6">Binnenkort</p>
          <div className="grid md:grid-cols-2 gap-3">
            {upcoming.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-dashed border-border bg-card p-5 flex items-baseline justify-between gap-4"
              >
                <span className="text-sm text-muted-foreground">
                  {c.label}
                </span>
                <span className="text-xs uppercase tracking-wider text-muted-foreground/70 shrink-0">
                  binnenkort
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ToolGridCard({ tool }: { tool: ToolCard }) {
  const isBeta = tool.status === "beta";
  return (
    <Link
      href={tool.href}
      className={`rounded-2xl border bg-card p-6 transition-colors block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        isBeta
          ? "border-primary/30 hover:border-primary"
          : "border-border hover:border-primary"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold tracking-display">{tool.title}</h3>
        {isBeta && (
          <span className="shrink-0 inline-flex items-center rounded-full bg-primary/10 text-primary text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5">
            Beta
          </span>
        )}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{tool.body}</p>
      <p className="mt-4 text-xs text-muted-foreground">
        {tool.chapterLabel ?? "Cross-chapter tool"}
      </p>
    </Link>
  );
}
