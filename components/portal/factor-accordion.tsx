"use client";

import { factorContext, type FactorDef } from "@/lib/tools/legal-factors";

export interface FactorItem {
  /** Stable id for keying. */
  id: string;
  /** Factor metadata + legal context (from JSON config). */
  def: FactorDef;
  /** Optional value to render next to the label (e.g. "92 dagen", "€2.400"). */
  valueDisplay?: string;
  /** When true, the factor is rendered in a more prominent (terracotta-edge) state. */
  emphasis?: boolean;
}

export function FactorAccordion({ items }: { items: FactorItem[] }) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground italic">
        Geen factoren gedetecteerd op basis van de inputs.
      </p>
    );
  }
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.id}>
          <details
            className={[
              "group rounded-xl border bg-card overflow-hidden",
              item.emphasis ? "border-primary/40" : "border-border",
            ].join(" ")}
          >
            <summary className="list-none cursor-pointer select-none px-5 py-4 flex items-baseline justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl">
              <span className="flex items-baseline gap-3">
                <span
                  aria-hidden
                  className={[
                    "inline-block h-2 w-2 rounded-full",
                    item.emphasis ? "bg-primary" : "bg-muted-foreground/40",
                  ].join(" ")}
                />
                <span className="text-sm font-medium">{item.def.label}</span>
                {item.valueDisplay && (
                  <span className="text-xs text-muted-foreground">
                    {item.valueDisplay}
                  </span>
                )}
              </span>
              <span
                aria-hidden
                className="text-xs text-muted-foreground group-open:rotate-90 transition-transform"
              >
                ›
              </span>
            </summary>
            <div className="px-5 pb-5 -mt-1 text-sm text-muted-foreground leading-relaxed">
              {factorContext(item.def)
                .split(/\n\n+/)
                .map((para, i) => (
                  <p key={i} className={i > 0 ? "mt-3" : undefined}>
                    {para}
                  </p>
                ))}
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
