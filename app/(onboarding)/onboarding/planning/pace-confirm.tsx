"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  PACE_LABELS,
  PACE_DESCRIPTIONS,
  type Pace,
} from "@/lib/intake/engine";
import { confirmPlanAction } from "../intake/actions";

const paces: Pace[] = ["snelheid", "verdieping", "reflectie"];

export function PaceConfirm({ suggested }: { suggested: Pace }) {
  const [pace, setPace] = useState<Pace>(suggested);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    const res = await confirmPlanAction(formData);
    if (!res.ok) {
      setError(res.error ?? "Opslaan mislukt.");
      setLoading(false);
    }
  }

  return (
    <form action={onSubmit}>
      <input type="hidden" name="pace" value={pace} />
      <div className="grid md:grid-cols-3 gap-3">
        {paces.map((p) => {
          const isSuggested = p === suggested;
          const isSelected = p === pace;
          return (
            <button
              key={p}
              type="button"
              onClick={() => setPace(p)}
              className={cn(
                "text-left p-5 rounded-xl border transition relative",
                isSelected
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:border-foreground/40",
              )}
            >
              {isSuggested && (
                <span className="absolute top-3 right-3 text-xs uppercase tracking-wider text-primary">
                  Voorgesteld
                </span>
              )}
              <div className="font-medium">{PACE_LABELS[p]}</div>
              <p className="mt-2 text-sm text-muted-foreground">
                {PACE_DESCRIPTIONS[p]}
              </p>
            </button>
          );
        })}
      </div>

      {error && (
        <p className="mt-4 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-8 inline-flex items-center px-7 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition disabled:opacity-60"
      >
        {loading ? "Bezig..." : "Begin met het programma"}
      </button>
    </form>
  );
}
