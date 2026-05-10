import Link from "next/link";
import { Check } from "lucide-react";
import { TIERS, COMPARISON_PRICE } from "@/lib/config";
import { Reveal } from "./reveal";

export function PricingCards({ ctaHrefBasis = "/pricing", ctaHrefPremium = "/pricing" }: {
  ctaHrefBasis?: string;
  ctaHrefPremium?: string;
} = {}) {
  return (
    <div className="grid md:grid-cols-2 gap-6 md:gap-8">
      <Reveal>
        <article className="h-full rounded-3xl border border-border bg-card p-10 flex flex-col">
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl font-semibold tracking-display">
              {TIERS.basis.name}
            </h3>
            <span className="text-3xl font-semibold tracking-display">
              {TIERS.basis.priceDisplay}
            </span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Eenmalige aankoop. Levenslange toegang.
          </p>
          <ul className="mt-8 space-y-3 text-base">
            {TIERS.basis.features.map((f) => (
              <li key={f} className="flex gap-3">
                <Check className="shrink-0 mt-1 text-primary" size={16} />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <Link
            href={ctaHrefBasis}
            className="mt-10 inline-flex justify-center items-center px-6 py-3.5 rounded-full bg-foreground text-background font-medium hover:bg-foreground/90 transition-colors"
          >
            Toegang krijgen
          </Link>
        </article>
      </Reveal>

      <Reveal delay={0.1}>
        <article className="h-full rounded-3xl border border-foreground bg-foreground text-background p-10 flex flex-col">
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl font-semibold tracking-display">
              {TIERS.premium.name}
            </h3>
            <span className="text-3xl font-semibold tracking-display">
              {TIERS.premium.priceDisplay}
            </span>
          </div>
          <p className="mt-3 text-sm text-background/60">
            10x goedkoper dan een gespecialiseerd traject ({COMPARISON_PRICE}).
            Plus persoonlijke sparring.
          </p>
          <ul className="mt-8 space-y-3 text-base">
            {TIERS.premium.features.map((f) => (
              <li key={f} className="flex gap-3">
                <Check className="shrink-0 mt-1 text-primary" size={16} />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <Link
            href={ctaHrefPremium}
            className="mt-10 inline-flex justify-center items-center px-6 py-3.5 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
          >
            Premium toegang
          </Link>
        </article>
      </Reveal>
    </div>
  );
}
