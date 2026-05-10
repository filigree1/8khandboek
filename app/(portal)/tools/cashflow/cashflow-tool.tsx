"use client";

import { useMemo, useState, useTransition } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { computeCashflow, type CashflowInputs } from "@/lib/tools/cashflow";
import { saveToolResult } from "@/lib/tools/save";

function formatEur(n: number) {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
}

export function CashflowTool() {
  const [inputs, setInputs] = useState<CashflowInputs>({
    cashOnBank: 50000,
    monthlyFixedCosts: 35000,
    monthlyRevenue: 20000,
  });
  const [saved, setSaved] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [, startTransition] = useTransition();

  const result = useMemo(() => computeCashflow(inputs), [inputs]);

  function update<K extends keyof CashflowInputs>(key: K, value: number) {
    setInputs((i) => ({ ...i, [key]: value }));
  }

  function save() {
    setSaved("saving");
    startTransition(async () => {
      const res = await saveToolResult("cashflow", inputs, {
        burn_per_month: result.burnPerMonth,
        runway_months: result.runwayMonths,
        zone: result.zone,
      });
      setSaved(res.ok ? "saved" : "error");
      if (res.ok) window.setTimeout(() => setSaved("idle"), 2000);
    });
  }

  const zoneColor =
    result.zone === "zone_1"
      ? "text-destructive"
      : result.zone === "zone_2"
      ? "text-primary"
      : "text-foreground";

  return (
    <div className="grid lg:grid-cols-[1fr_1.4fr] gap-8">
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium mb-2">
            Cash op de bank vandaag
          </label>
          <NumberInput
            value={inputs.cashOnBank}
            onChange={(n) => update("cashOnBank", n)}
            suffix="€"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Vaste kosten per maand
          </label>
          <NumberInput
            value={inputs.monthlyFixedCosts}
            onChange={(n) => update("monthlyFixedCosts", n)}
            suffix="€"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Gemiddelde van laatste 3 maanden. Inclusief huur, salaris, abonnementen, leasing.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Omzet per maand
          </label>
          <NumberInput
            value={inputs.monthlyRevenue}
            onChange={(n) => update("monthlyRevenue", n)}
            suffix="€"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Werkelijk ontvangen, niet wat je hoopt. Gemiddelde van laatste 3 maanden.
          </p>
        </div>

        <button
          type="button"
          onClick={save}
          className="mt-4 inline-flex items-center px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition disabled:opacity-60"
        >
          {saved === "saving" ? "Opslaan..." : saved === "saved" ? "Opgeslagen" : "Bewaar deze projectie"}
        </button>
      </div>

      <div className="space-y-6">
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <p className="text-eyebrow text-muted-foreground">Runway</p>
              <p className={`mt-2 text-4xl font-semibold tracking-display ${zoneColor}`}>
                {result.runwayMonths >= 60
                  ? "60+"
                  : result.runwayMonths.toFixed(1)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">maanden</p>
            </div>
            <div>
              <p className="text-eyebrow text-muted-foreground">
                {result.burnPerMonth > 0 ? "Burn" : "Marge"}
              </p>
              <p className="mt-2 text-4xl font-semibold tracking-display">
                {formatEur(Math.abs(result.burnPerMonth))}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">per maand</p>
            </div>
          </div>
          <hr className="my-5 border-border" />
          <p className={`text-sm font-medium ${zoneColor}`}>
            {result.zoneLabel}
          </p>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            {result.zoneAdvice}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="text-eyebrow text-muted-foreground mb-4">
            Cash-positie over 12 maanden
          </p>
          <div className="h-64 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={result.projection}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.89 0.005 85)" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12 }}
                  label={{
                    value: "maanden",
                    position: "insideBottom",
                    offset: -4,
                    fontSize: 12,
                  }}
                />
                <YAxis
                  tickFormatter={(v) => `€${(v / 1000).toFixed(0)}k`}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip
                  formatter={(v) => formatEur(Number(v))}
                  labelFormatter={(l) => `Maand ${l}`}
                />
                <ReferenceLine y={0} stroke="oklch(0.55 0.22 25)" strokeWidth={1.5} />
                <Line
                  type="monotone"
                  dataKey="cash"
                  stroke="oklch(0.55 0.165 39)"
                  strokeWidth={2}
                  dot={false}
                  name="Verwacht"
                />
                <Line
                  type="monotone"
                  dataKey="cashStressed"
                  stroke="oklch(0.55 0.22 25)"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  dot={false}
                  name="Stress (omzet -20%, kosten +10%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Doorgetrokken lijn = projectie met huidige inputs. Streep = stress-scenario.
          </p>
        </div>
      </div>
    </div>
  );
}

function NumberInput({
  value,
  onChange,
  suffix,
}: {
  value: number;
  onChange: (n: number) => void;
  suffix?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      {suffix && (
        <span className="text-muted-foreground">{suffix}</span>
      )}
      <input
        type="number"
        inputMode="numeric"
        value={Number.isNaN(value) ? "" : value}
        onChange={(e) => {
          const n = Number(e.target.value);
          onChange(Number.isNaN(n) ? 0 : n);
        }}
        className="flex-1 px-4 py-2.5 rounded-md border border-input bg-background text-lg focus:outline-none focus:ring-2 focus:ring-ring"
      />
    </div>
  );
}
