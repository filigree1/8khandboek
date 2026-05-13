import Link from "next/link";
import { requireAuth } from "@/lib/supabase/profile";
import { CHAPTERS } from "@/content/chapters";

export const metadata = { title: "Tools" };

const TOOLS_MVP = [
  {
    chapter: "h04",
    href: "/tools/cashflow",
    title: "Cashflow-projectie",
    body: "Bereken hoeveel maanden runway je nog hebt. Zone-diagnose op basis van vaste kosten en omzet.",
  },
  {
    chapter: "h13",
    href: "/tools/schulden",
    title: "Schulden prioriteren",
    body: "Sorteer schuldeisers op prioriteit. Per schuld een advies wat te doen.",
  },
  {
    chapter: "h02",
    href: "/tools/route",
    title: "Route-bepaling",
    body: "Doorgaan, WHOA, surseance, doorstart of aanvragen. Welke route past bij jouw situatie.",
  },
];

const TOOLS_FACTOR_BASED = [
  {
    chapter: "h12",
    href: "/tools/waardeberekening",
    title: "Waardeberekening",
    body: "Drie scenario's voor wat je onderneming waard is, plus een richtbod-range voor doorstart.",
  },
  {
    chapter: null as string | null,
    href: "/tools/pauliana-scanner",
    title: "Pauliana-scanner",
    body: "Loop je transacties van de afgelopen periode langs vier factoren — gelieerde partij, tijd, bedrag, soort.",
  },
  {
    chapter: "h14",
    href: "/tools/aansprakelijkheid-check",
    title: "Aansprakelijkheid-quickcheck",
    body: "Zes categorieën, kort doorvragen. Aan het eind welke factoren op jouw situatie van toepassing zijn.",
  },
];

export default async function ToolsPage() {
  await requireAuth();
  const allTools = CHAPTERS.filter((c) => c.has_tool);
  const mvpChapters = new Set([
    ...TOOLS_MVP.map((t) => t.chapter),
    ...TOOLS_FACTOR_BASED.map((t) => t.chapter).filter((c): c is string => c !== null),
  ]);

  return (
    <div className="max-w-4xl">
      <p className="text-eyebrow text-muted-foreground">Tools</p>
      <h1 className="mt-2 text-3xl md:text-4xl font-semibold tracking-display">
        Interactieve tools
      </h1>
      <p className="mt-3 text-muted-foreground max-w-2xl">
        Zes tools beschikbaar bij lancering. De rest volgt eind mei en mid-juni.
      </p>

      <section className="mt-10">
        <p className="text-eyebrow text-primary mb-6">Beschikbaar nu</p>
        <div className="grid md:grid-cols-3 gap-4">
          {TOOLS_MVP.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="rounded-2xl border border-border bg-card p-6 hover:border-primary transition-colors block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <h3 className="text-lg font-semibold tracking-display">
                {tool.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">{tool.body}</p>
              <p className="mt-4 text-xs text-muted-foreground">
                Bij hoofdstuk {tool.chapter.replace("h0", "").replace("h", "")}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <p className="text-eyebrow text-primary mb-2">Nieuw</p>
        <p className="text-sm text-muted-foreground mb-6 max-w-2xl">
          Factor-gebaseerde tools — geen verdict, geen score. Aanwezige
          factoren met juridische context, om mee naar een advocaat te nemen.
        </p>
        <div className="grid md:grid-cols-3 gap-4">
          {TOOLS_FACTOR_BASED.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="rounded-2xl border border-primary/30 bg-card p-6 hover:border-primary transition-colors block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <h3 className="text-lg font-semibold tracking-display">
                {tool.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">{tool.body}</p>
              {tool.chapter ? (
                <p className="mt-4 text-xs text-muted-foreground">
                  Bij hoofdstuk {tool.chapter.replace("h0", "").replace("h", "")}
                </p>
              ) : (
                <p className="mt-4 text-xs text-muted-foreground">
                  Cross-chapter tool
                </p>
              )}
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <p className="text-eyebrow text-primary mb-6">Komt later</p>
        <div className="grid md:grid-cols-2 gap-3">
          {allTools
            .filter((c) => !mvpChapters.has(c.id))
            .map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-dashed border-border bg-card p-5 flex items-baseline justify-between"
              >
                <span className="text-sm text-muted-foreground">
                  Hoofdstuk {c.number}: {c.title}
                </span>
                <span className="text-xs uppercase tracking-wider text-muted-foreground/70">
                  binnenkort
                </span>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}

