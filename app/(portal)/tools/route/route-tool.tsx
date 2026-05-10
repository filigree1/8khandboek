"use client";

import { useState, useTransition } from "react";
import {
  computeRoute,
  ROUTE_LABEL_MAP,
  type RouteAnswers,
  type RouteResult,
} from "@/lib/tools/route";
import { saveToolResult } from "@/lib/tools/save";
import { cn } from "@/lib/utils";

interface Q {
  id: keyof RouteAnswers;
  prompt: string;
  type: "number" | "single";
  options?: { value: string; label: string }[];
}

const QUESTIONS: Q[] = [
  {
    id: "runway_months",
    prompt: "Hoeveel maanden runway heb je nog?",
    type: "number",
  },
  {
    id: "levensvatbaar",
    prompt: "Is de kern van het bedrijf levensvatbaar (zonder de schulden van vandaag)?",
    type: "single",
    options: [
      { value: "ja", label: "Ja" },
      { value: "twijfel", label: "Twijfel" },
      { value: "nee", label: "Nee" },
    ],
  },
  {
    id: "schulden_zwaar",
    prompt: "Zijn de schulden zwaar in verhouding tot wat het bedrijf kan dragen?",
    type: "single",
    options: [
      { value: "ja", label: "Ja" },
      { value: "nee", label: "Nee" },
    ],
  },
  {
    id: "team_blijft",
    prompt: "Zou je team blijven als je opnieuw zou beginnen?",
    type: "single",
    options: [
      { value: "ja", label: "Ja, het grootste deel" },
      { value: "deels", label: "Een deel" },
      { value: "nee", label: "Nee" },
    ],
  },
  {
    id: "klanten_blijven",
    prompt: "Zouden je top-klanten meegaan in een doorstart?",
    type: "single",
    options: [
      { value: "ja", label: "Ja" },
      { value: "deels", label: "Een deel" },
      { value: "nee", label: "Nee" },
    ],
  },
  {
    id: "doorstart_kapitaal",
    prompt: "Heb je kapitaal of investeerders voor een doorstart-bod?",
    type: "single",
    options: [
      { value: "ja", label: "Ja" },
      { value: "misschien", label: "Misschien" },
      { value: "nee", label: "Nee" },
    ],
  },
  {
    id: "tijd_voor_whoa",
    prompt: "Heb je 2-4 maanden de tijd voor een WHOA-traject?",
    type: "single",
    options: [
      { value: "ja", label: "Ja" },
      { value: "nee", label: "Nee" },
    ],
  },
  {
    id: "prive_aansprakelijkheid_groot",
    prompt: "Is persoonlijke aansprakelijkheid een grote zorg?",
    type: "single",
    options: [
      { value: "ja", label: "Ja" },
      { value: "nee", label: "Nee" },
    ],
  },
];

export function RouteTool() {
  const [answers, setAnswers] = useState<Partial<RouteAnswers>>({});
  const [result, setResult] = useState<RouteResult | null>(null);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [, startTransition] = useTransition();

  const allAnswered = QUESTIONS.every((q) => answers[q.id] !== undefined);

  function set<K extends keyof RouteAnswers>(id: K, value: RouteAnswers[K]) {
    setAnswers((a) => ({ ...a, [id]: value }));
  }

  function compute() {
    if (!allAnswered) return;
    setResult(computeRoute(answers as RouteAnswers));
  }

  function save() {
    if (!result) return;
    setSaved("saving");
    startTransition(async () => {
      const res = await saveToolResult("route", answers, {
        recommended_route: result.route,
        reasoning: result.reasoning,
        warnings: result.warnings,
      });
      setSaved(res.ok ? "saved" : "error");
      if (res.ok) window.setTimeout(() => setSaved("idle"), 2000);
    });
  }

  return (
    <div className="space-y-10">
      <ol className="space-y-8">
        {QUESTIONS.map((q, i) => (
          <li key={q.id}>
            <p className="text-eyebrow text-muted-foreground mb-2">
              Vraag {i + 1} van {QUESTIONS.length}
            </p>
            <h3 className="text-xl font-semibold tracking-display">
              {q.prompt}
            </h3>
            <div className="mt-4">
              {q.type === "number" ? (
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={60}
                  value={(answers[q.id] as number | undefined) ?? ""}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    set(q.id, (Number.isNaN(n) ? 0 : n) as never);
                  }}
                  className="w-32 px-4 py-2 rounded-md border border-input bg-background text-lg focus:outline-none focus:ring-2 focus:ring-ring"
                />
              ) : (
                <div className="grid sm:grid-cols-3 gap-2">
                  {q.options!.map((opt) => {
                    const selected = answers[q.id] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => set(q.id, opt.value as never)}
                        className={cn(
                          "p-3 rounded-xl border text-sm transition",
                          selected
                            ? "border-primary bg-primary/5 text-foreground"
                            : "border-border bg-card hover:border-foreground/40",
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>

      <button
        type="button"
        onClick={compute}
        disabled={!allAnswered}
        className={cn(
          "px-7 py-3 rounded-full font-medium transition",
          allAnswered
            ? "bg-primary text-primary-foreground hover:bg-primary/90"
            : "bg-muted text-muted-foreground cursor-not-allowed",
        )}
      >
        Bereken aanbeveling
      </button>

      {result && (
        <section className="mt-12 rounded-2xl border border-border bg-card p-8">
          <p className="text-eyebrow text-primary mb-3">Aanbeveling</p>
          <h2 className="text-3xl font-semibold tracking-display">
            {result.label}
          </h2>

          {result.reasoning.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-medium mb-2">Onderbouwing</p>
              <ul className="space-y-2 text-muted-foreground">
                {result.reasoning.map((r, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="text-primary">·</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.warnings.length > 0 && (
            <div className="mt-6 p-4 rounded-xl border border-destructive/30 bg-destructive/5">
              <p className="text-sm font-medium text-destructive mb-2">Let op</p>
              <ul className="space-y-2 text-sm text-foreground">
                {result.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8">
            <p className="text-sm text-muted-foreground mb-3">Scores</p>
            <ul className="space-y-2">
              {(Object.keys(result.scores) as Array<keyof typeof ROUTE_LABEL_MAP>).map(
                (r) => (
                  <li key={r} className="flex items-center gap-3">
                    <span className="w-48 text-sm">
                      {ROUTE_LABEL_MAP[r]}
                    </span>
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary/40"
                        style={{
                          width: `${Math.max(0, Math.min(100, result.scores[r]))}%`,
                        }}
                      />
                    </div>
                    <span className="w-10 text-right text-sm text-muted-foreground">
                      {result.scores[r]}
                    </span>
                  </li>
                ),
              )}
            </ul>
          </div>

          <button
            type="button"
            onClick={save}
            className="mt-8 inline-flex items-center px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition disabled:opacity-60"
          >
            {saved === "saving"
              ? "Opslaan..."
              : saved === "saved"
              ? "Opgeslagen"
              : "Bewaar deze aanbeveling"}
          </button>
        </section>
      )}
    </div>
  );
}
