"use client";

import { useMemo, useState, useTransition } from "react";
import { Plus, X } from "lucide-react";
import {
  prioritize,
  CREDITOR_TYPE_LABEL,
  type Creditor,
  type CreditorType,
} from "@/lib/tools/schulden";
import { saveToolResult } from "@/lib/tools/save";
import { cn } from "@/lib/utils";

function formatEur(n: number) {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
}

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

const CATEGORY_LABEL = {
  kritiek: "Kritiek",
  belangrijk: "Belangrijk",
  later: "Later",
};

const CATEGORY_STYLE = {
  kritiek: "text-destructive border-destructive/30 bg-destructive/5",
  belangrijk: "text-primary border-primary/30 bg-primary/5",
  later: "text-muted-foreground border-border bg-card",
};

export function SchuldenTool() {
  const [creditors, setCreditors] = useState<Creditor[]>([
    { id: uid(), name: "", amountEur: 0, type: "overig", personalGuarantee: false },
  ]);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [, startTransition] = useTransition();

  const prioritized = useMemo(
    () => prioritize(creditors.filter((c) => c.name.trim() && c.amountEur > 0)),
    [creditors],
  );

  function update(id: string, patch: Partial<Creditor>) {
    setCreditors((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }
  function add() {
    setCreditors((cs) => [
      ...cs,
      { id: uid(), name: "", amountEur: 0, type: "overig", personalGuarantee: false },
    ]);
  }
  function remove(id: string) {
    setCreditors((cs) => cs.filter((c) => c.id !== id));
  }

  function save() {
    setSaved("saving");
    startTransition(async () => {
      const res = await saveToolResult(
        "schulden",
        { creditors },
        { prioritized },
      );
      setSaved(res.ok ? "saved" : "error");
      if (res.ok) window.setTimeout(() => setSaved("idle"), 2000);
    });
  }

  const totalAmount = creditors.reduce((s, c) => s + (c.amountEur || 0), 0);

  return (
    <div className="space-y-10">
      <section>
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-semibold tracking-display">
            Schuldeisers
          </h2>
          {totalAmount > 0 && (
            <span className="text-sm text-muted-foreground">
              Totaal: <strong>{formatEur(totalAmount)}</strong>
            </span>
          )}
        </div>
        <div className="mt-4 space-y-3">
          {creditors.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-border bg-card p-4 grid sm:grid-cols-[1.4fr_1fr_1.4fr_auto_auto] gap-3 items-center"
            >
              <input
                type="text"
                placeholder="Naam"
                value={c.name}
                onChange={(e) => update(c.id, { name: e.target.value })}
                className="px-3 py-2 rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <input
                type="number"
                inputMode="numeric"
                placeholder="Bedrag"
                value={c.amountEur || ""}
                onChange={(e) =>
                  update(c.id, { amountEur: Number(e.target.value) || 0 })
                }
                className="px-3 py-2 rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <select
                value={c.type}
                onChange={(e) =>
                  update(c.id, { type: e.target.value as CreditorType })
                }
                className="px-3 py-2 rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {Object.entries(CREDITOR_TYPE_LABEL).map(([v, label]) => (
                  <option key={v} value={v}>
                    {label}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  checked={c.personalGuarantee}
                  onChange={(e) =>
                    update(c.id, { personalGuarantee: e.target.checked })
                  }
                  className="size-4"
                />
                Privé-borg
              </label>
              <button
                type="button"
                onClick={() => remove(c.id)}
                aria-label="Verwijder"
                className="p-2 text-muted-foreground hover:text-destructive"
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={add}
          className="mt-4 inline-flex items-center gap-2 px-5 py-2 rounded-full border border-border hover:bg-accent transition text-sm"
        >
          <Plus size={14} /> Schuldeiser toevoegen
        </button>
      </section>

      {prioritized.length > 0 && (
        <section>
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-xl font-semibold tracking-display">
              Prioriteits-volgorde
            </h2>
            <button
              type="button"
              onClick={save}
              className="inline-flex items-center px-5 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition disabled:opacity-60"
            >
              {saved === "saving"
                ? "Opslaan..."
                : saved === "saved"
                ? "Opgeslagen"
                : "Bewaar overzicht"}
            </button>
          </div>

          <ul className="space-y-3">
            {prioritized.map((c, i) => (
              <li
                key={c.id}
                className={cn(
                  "rounded-xl border p-5",
                  CATEGORY_STYLE[c.category],
                )}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <div className="text-eyebrow opacity-80">
                      #{i + 1} · {CATEGORY_LABEL[c.category]}
                    </div>
                    <div className="mt-1 font-semibold tracking-display text-foreground">
                      {c.name}
                    </div>
                    <div className="mt-0.5 text-sm text-muted-foreground">
                      {CREDITOR_TYPE_LABEL[c.type]}
                      {c.personalGuarantee && " · privé-borg"}
                    </div>
                  </div>
                  <div className="shrink-0 font-semibold tracking-display text-foreground">
                    {formatEur(c.amountEur)}
                  </div>
                </div>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  {c.advice}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
