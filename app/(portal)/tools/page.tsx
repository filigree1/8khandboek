import { requireAuth } from "@/lib/supabase/profile";
import { CHAPTERS } from "@/content/chapters";
import {
  ToolsIndex,
  type ToolCard,
  type UpcomingTool,
} from "@/components/portal/tools-index";

export const metadata = { title: "Tools" };

/**
 * Alle gebouwde tools met hun status. "live" = afgerond + stabiel,
 * "beta" = factor-presence V1 met juridische placeholders in review.
 * chapter = id uit content/chapters.ts (of null voor cross-chapter tools).
 */
const TOOLS: { chapter: string | null; tool: Omit<ToolCard, "chapterLabel"> }[] =
  [
    {
      chapter: "h04",
      tool: {
        href: "/tools/cashflow",
        title: "Cashflow-projectie",
        body: "Bereken hoeveel maanden runway je nog hebt. Zone-diagnose op basis van vaste kosten en omzet.",
        status: "live",
      },
    },
    {
      chapter: "h13",
      tool: {
        href: "/tools/schulden",
        title: "Schulden prioriteren",
        body: "Sorteer schuldeisers op prioriteit. Per schuld een advies wat te doen.",
        status: "live",
      },
    },
    {
      chapter: "h02",
      tool: {
        href: "/tools/route",
        title: "Route-bepaling",
        body: "Doorgaan, WHOA, surseance, doorstart of aanvragen. Welke route past bij jouw situatie.",
        status: "live",
      },
    },
    {
      chapter: "h12",
      tool: {
        href: "/tools/waardeberekening",
        title: "Waardeberekening",
        body: "Drie scenario's voor wat je onderneming waard is, plus een richtbod-range voor doorstart.",
        status: "live",
      },
    },
    {
      chapter: "h13",
      tool: {
        href: "/tools/pauliana-scanner",
        title: "Pauliana-scanner",
        body: "Loop je transacties van de afgelopen periode langs vier factoren — gelieerde partij, tijd, bedrag, soort.",
        status: "beta",
      },
    },
    {
      chapter: "h14",
      tool: {
        href: "/tools/aansprakelijkheid-check",
        title: "Aansprakelijkheid-quickcheck",
        body: "Zes categorieën, kort doorvragen. Aan het eind welke factoren op jouw situatie van toepassing zijn.",
        status: "beta",
      },
    },
  ];

export default async function ToolsPage() {
  await requireAuth();

  const chapterById = new Map(CHAPTERS.map((c) => [c.id, c]));

  const tools: ToolCard[] = TOOLS.map(({ chapter, tool }) => {
    const ch = chapter ? chapterById.get(chapter) : undefined;
    return {
      ...tool,
      chapterLabel: ch ? `Bij hoofdstuk ${ch.number}` : null,
    };
  });

  const coveredChapters = new Set(
    TOOLS.map((t) => t.chapter).filter((c): c is string => c !== null),
  );

  const upcoming: UpcomingTool[] = CHAPTERS.filter(
    (c) => c.has_tool && !coveredChapters.has(c.id),
  ).map((c) => ({
    id: c.id,
    label: `Hoofdstuk ${c.number}: ${c.title}`,
  }));

  const liveCount = tools.filter((t) => t.status === "live").length;
  const betaCount = tools.filter((t) => t.status === "beta").length;

  return (
    <div className="max-w-4xl">
      <p className="text-eyebrow text-muted-foreground">Tools</p>
      <h1 className="mt-2 text-3xl md:text-4xl font-semibold tracking-display">
        Interactieve tools
      </h1>
      <p className="mt-3 text-muted-foreground max-w-2xl">
        {tools.length === 0
          ? "Er zijn nu geen tools beschikbaar. Ze verschijnen hier zodra ze klaar zijn."
          : `${liveCount + betaCount} tools beschikbaar — ${liveCount} stabiel, ${betaCount} in beta. De rest volgt eind mei en mid-juni.`}
      </p>

      <ToolsIndex tools={tools} upcoming={upcoming} />
    </div>
  );
}
