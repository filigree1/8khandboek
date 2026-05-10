import { TIERS, COMPARISON_PRICE, FAILLISSEMENT_DATE } from "@/lib/config";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-12">
      <div className="max-w-2xl text-center space-y-6">
        <p className="text-eyebrow text-muted-foreground">
          Het €8K Handboek
        </p>
        <h1 className="text-display text-5xl">
          Project setup compleet
        </h1>
        <p className="text-lg text-muted-foreground">
          FASE 0 voltooid. Volgende fase: landing page met alle secties.
        </p>
        <div className="text-sm text-muted-foreground pt-4 border-t border-border space-y-1">
          <p>
            Basis: {TIERS.basis.priceDisplay} · Premium:{" "}
            {TIERS.premium.priceDisplay}
          </p>
          <p>
            Vergelijking: {COMPARISON_PRICE} · Faillissement:{" "}
            {FAILLISSEMENT_DATE}
          </p>
        </div>
      </div>
    </main>
  );
}
