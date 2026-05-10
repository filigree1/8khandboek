import Link from "next/link";
import { ArrowRight } from "lucide-react";

const TOOL_FOR_CHAPTER: Record<string, { href: string; label: string; description: string }> = {
  h02: {
    href: "/tools/route",
    label: "Route-bepaling",
    description: "Doorgaan, WHOA, surseance, doorstart of aanvragen — welke past bij jou.",
  },
  h04: {
    href: "/tools/cashflow",
    label: "Cashflow-projectie",
    description: "Bereken je runway met vaste kosten, omzet en cash op de bank.",
  },
  h13: {
    href: "/tools/schulden",
    label: "Schulden prioriteren",
    description: "Lijst schuldeisers op met prioriteit en advies per schuld.",
  },
};

export function ToolSlot({ chapterId }: { chapterId: string }) {
  const tool = TOOL_FOR_CHAPTER[chapterId];
  if (!tool) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">
          De tool voor dit hoofdstuk komt in een latere ronde beschikbaar.
        </p>
      </div>
    );
  }
  return (
    <Link
      href={tool.href}
      className="block rounded-2xl border border-border bg-card p-6 hover:border-primary transition group"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-lg font-semibold tracking-display">
          {tool.label}
        </h3>
        <ArrowRight
          size={18}
          className="text-muted-foreground group-hover:text-primary transition"
        />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {tool.description}
      </p>
    </Link>
  );
}
