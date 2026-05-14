"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  BRANCHES,
  ACTIVA_CATEGORIES,
  computeWaarde,
  makeDefaultWaardeInputs,
  type BrancheId,
  type WaardeInputs,
} from "@/lib/tools/waardeberekening";
import { saveToolResult } from "@/lib/tools/save";
import { downloadToolPdf } from "@/lib/tools/download-pdf";

type Step = 1 | 2 | 3 | 4 | "result";

const STEP_LABELS: Record<Exclude<Step, "result">, string> = {
  1: "Context",
  2: "Financiën",
  3: "Materiële activa",
  4: "Brand, IP & markt",
};

function formatEur(n: number): string {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(Math.round(n));
}

export function WaardeberekeningTool({
  initialInputs,
}: {
  initialInputs?: WaardeInputs;
}) {
  const [inputs, setInputs] = useState<WaardeInputs>(
    () => initialInputs ?? makeDefaultWaardeInputs(),
  );
  const [step, setStep] = useState<Step>(1);

  function patch<K extends keyof WaardeInputs>(key: K, value: WaardeInputs[K]) {
    setInputs((s) => ({ ...s, [key]: value }));
  }

  function next() {
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
    else if (step === 3) setStep(4);
    else if (step === 4) setStep("result");
  }

  function prev() {
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
    else if (step === 4) setStep(3);
    else if (step === "result") setStep(4);
  }

  return (
    <div>
      {step !== "result" && <StepIndicator current={step} />}

      <div className="mt-8">
        {step === 1 && <Step1Context inputs={inputs} patch={patch} />}
        {step === 2 && <Step2Financien inputs={inputs} patch={patch} />}
        {step === 3 && <Step3Activa inputs={inputs} setInputs={setInputs} />}
        {step === 4 && <Step4BrandIp inputs={inputs} setInputs={setInputs} />}
        {step === "result" && <ResultView inputs={inputs} onEdit={() => setStep(1)} />}
      </div>

      {step !== "result" && (
        <div className="mt-10 flex items-center justify-between">
          <button
            type="button"
            onClick={prev}
            disabled={step === 1}
            className="text-sm font-medium text-muted-foreground hover:text-foreground disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md px-2 py-1"
          >
            ← Vorige
          </button>
          <button
            type="button"
            onClick={next}
            className="inline-flex items-center px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {step === 4 ? "Toon resultaat" : "Volgende"}
          </button>
        </div>
      )}
    </div>
  );
}

function StepIndicator({ current }: { current: Exclude<Step, "result"> }) {
  return (
    <ol className="flex items-center gap-2 text-xs">
      {[1, 2, 3, 4].map((n) => {
        const active = n === current;
        const done = n < current;
        return (
          <li key={n} className="flex items-center gap-2 flex-1">
            <span
              className={[
                "inline-flex h-7 w-7 items-center justify-center rounded-full font-medium",
                active
                  ? "bg-primary text-primary-foreground"
                  : done
                  ? "bg-muted text-foreground"
                  : "bg-muted text-muted-foreground",
              ].join(" ")}
              aria-current={active ? "step" : undefined}
            >
              {n}
            </span>
            <span
              className={[
                "hidden sm:inline-block text-sm",
                active ? "font-medium text-foreground" : "text-muted-foreground",
              ].join(" ")}
            >
              {STEP_LABELS[n as Exclude<Step, "result">]}
            </span>
            {n < 4 && <span className="flex-1 h-px bg-border ml-2" />}
          </li>
        );
      })}
    </ol>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium mb-2">{label}</span>
      {children}
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </label>
  );
}

function NumberInput({
  value,
  onChange,
  prefix,
  min = 0,
  step,
}: {
  value: number;
  onChange: (n: number) => void;
  prefix?: string;
  min?: number;
  step?: number;
}) {
  return (
    <div className="flex items-center gap-2">
      {prefix && <span className="text-muted-foreground">{prefix}</span>}
      <input
        type="number"
        inputMode="decimal"
        value={Number.isFinite(value) ? value : ""}
        min={min}
        step={step}
        onChange={(e) => {
          const n = e.target.value === "" ? 0 : Number(e.target.value);
          onChange(Number.isNaN(n) ? 0 : n);
        }}
        className="flex-1 px-4 py-2.5 rounded-md border border-input bg-background text-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
    </div>
  );
}

function Select<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      className="w-full px-4 py-2.5 rounded-md border border-input bg-background text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function RangeSlider({
  value,
  onChange,
  min,
  max,
  step = 1,
  labels,
}: {
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step?: number;
  labels?: [string, string];
}) {
  return (
    <div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[color:var(--color-primary)]"
      />
      {labels && (
        <div className="mt-1 flex justify-between text-xs text-muted-foreground">
          <span>{labels[0]}</span>
          <span>{labels[1]}</span>
        </div>
      )}
    </div>
  );
}

function Step1Context({
  inputs,
  patch,
}: {
  inputs: WaardeInputs;
  patch: <K extends keyof WaardeInputs>(key: K, value: WaardeInputs[K]) => void;
}) {
  return (
    <div className="space-y-6 max-w-2xl">
      <Field label="Branche">
        <Select<BrancheId>
          value={inputs.branche}
          onChange={(v) => patch("branche", v)}
          options={BRANCHES.map((b) => ({ value: b.id, label: b.label }))}
        />
      </Field>
      <Field label="Jaaromzet" hint="Omzet van laatste boekjaar.">
        <NumberInput
          value={inputs.jaaromzet}
          onChange={(n) => patch("jaaromzet", n)}
          prefix="€"
        />
      </Field>
      <Field label="Jaren actief">
        <NumberInput
          value={inputs.jarenActief}
          onChange={(n) => patch("jarenActief", n)}
        />
      </Field>
      <Field label="Aantal FTE">
        <NumberInput
          value={inputs.fte}
          onChange={(n) => patch("fte", n)}
          step={0.5}
        />
      </Field>
    </div>
  );
}

function Step2Financien({
  inputs,
  patch,
}: {
  inputs: WaardeInputs;
  patch: <K extends keyof WaardeInputs>(key: K, value: WaardeInputs[K]) => void;
}) {
  return (
    <div className="space-y-6 max-w-2xl">
      <Field
        label="EBITDA"
        hint="Mag negatief zijn. Andere componenten blijven dan meetellen."
      >
        <NumberInput
          value={inputs.ebitda}
          onChange={(n) => patch("ebitda", n)}
          prefix="€"
          min={-1_000_000_000}
        />
      </Field>
      <Field label="Aantal klanten">
        <NumberInput
          value={inputs.klanten}
          onChange={(n) => patch("klanten", n)}
        />
      </Field>
      <Field
        label="Gemiddelde klantwaarde per jaar"
        hint="Wat een gemiddelde klant je per jaar oplevert (omzet)."
      >
        <NumberInput
          value={inputs.klantwaardePerJaar}
          onChange={(n) => patch("klantwaardePerJaar", n)}
          prefix="€"
        />
      </Field>
      <Field
        label={`Klant-retentie: ${inputs.retentiePct}%`}
        hint="Schatting: welk percentage klanten blijft komend jaar?"
      >
        <RangeSlider
          value={inputs.retentiePct}
          onChange={(n) => patch("retentiePct", n)}
          min={0}
          max={100}
          labels={["0%", "100%"]}
        />
      </Field>
    </div>
  );
}

function Step3Activa({
  inputs,
  setInputs,
}: {
  inputs: WaardeInputs;
  setInputs: React.Dispatch<React.SetStateAction<WaardeInputs>>;
}) {
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground max-w-2xl">
        Vul per categorie de boekwaarde in. De discount-slider laat zien wat
        je in een verkoop onder druk verliest — hoe hoger de discount, hoe
        kleiner de opbrengst. Standaardwaardes zijn gangbare richtgetallen.
      </p>
      <div className="space-y-5">
        {ACTIVA_CATEGORIES.map((cat) => {
          const v = inputs.activa[cat.id];
          return (
            <div
              key={cat.id}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-baseline justify-between mb-3">
                <h3 className="text-base font-medium">{cat.label}</h3>
                <span className="text-xs text-muted-foreground">
                  bereik discount {cat.discountMinPct}–{cat.discountMaxPct}%
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Boekwaarde">
                  <NumberInput
                    value={v.boekwaarde}
                    onChange={(n) =>
                      setInputs((s) => ({
                        ...s,
                        activa: {
                          ...s.activa,
                          [cat.id]: { ...s.activa[cat.id], boekwaarde: n },
                        },
                      }))
                    }
                    prefix="€"
                  />
                </Field>
                <Field label={`Discount: ${v.discountPct}%`}>
                  <RangeSlider
                    value={v.discountPct}
                    onChange={(n) =>
                      setInputs((s) => ({
                        ...s,
                        activa: {
                          ...s.activa,
                          [cat.id]: { ...s.activa[cat.id], discountPct: n },
                        },
                      }))
                    }
                    min={cat.discountMinPct}
                    max={cat.discountMaxPct}
                    labels={[`${cat.discountMinPct}%`, `${cat.discountMaxPct}%`]}
                  />
                </Field>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Step4BrandIp({
  inputs,
  setInputs,
}: {
  inputs: WaardeInputs;
  setInputs: React.Dispatch<React.SetStateAction<WaardeInputs>>;
}) {
  return (
    <div className="space-y-8 max-w-2xl">
      <Field
        label={`Brand-sterkte: ${inputs.brandStrength} / 5`}
        hint="1 = onbekend, 5 = sterk merk met loyaliteit. Maps naar 0,1–1,5× jaaromzet."
      >
        <RangeSlider
          value={inputs.brandStrength}
          onChange={(n) => setInputs((s) => ({ ...s, brandStrength: n }))}
          min={1}
          max={5}
          labels={["Onbekend", "Sterk merk"]}
        />
      </Field>

      <div>
        <p className="text-sm font-medium mb-3">IP-assets</p>
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-4">
            <label className="flex items-baseline justify-between gap-4">
              <span className="text-sm">Software / code</span>
              <span className="text-xs text-muted-foreground">
                ingeschatte dev-kosten
              </span>
            </label>
            <div className="mt-2">
              <NumberInput
                value={inputs.ip.softwareDevCost}
                onChange={(n) =>
                  setInputs((s) => ({
                    ...s,
                    ip: { ...s.ip, softwareDevCost: n },
                  }))
                }
                prefix="€"
              />
            </div>
          </div>

          <IpCountField
            label="Patenten"
            checked={inputs.ip.patenten.has}
            count={inputs.ip.patenten.count}
            onToggle={(has) =>
              setInputs((s) => ({
                ...s,
                ip: { ...s.ip, patenten: { has, count: has ? s.ip.patenten.count : 0 } },
              }))
            }
            onCount={(count) =>
              setInputs((s) => ({
                ...s,
                ip: { ...s.ip, patenten: { ...s.ip.patenten, count } },
              }))
            }
          />

          <IpCountField
            label="Geregistreerde merken"
            checked={inputs.ip.merken.has}
            count={inputs.ip.merken.count}
            onToggle={(has) =>
              setInputs((s) => ({
                ...s,
                ip: { ...s.ip, merken: { has, count: has ? s.ip.merken.count : 0 } },
              }))
            }
            onCount={(count) =>
              setInputs((s) => ({
                ...s,
                ip: { ...s.ip, merken: { ...s.ip.merken, count } },
              }))
            }
          />

          <div className="rounded-lg border border-border bg-card p-4">
            <Field label="Aantal domeinnamen">
              <NumberInput
                value={inputs.ip.domeinnamen}
                onChange={(n) =>
                  setInputs((s) => ({ ...s, ip: { ...s.ip, domeinnamen: n } }))
                }
              />
            </Field>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
          Patenten, geregistreerde merken en domeinnamen worden in deze stap
          geregistreerd en meegenomen als IP-component in de waarde-schatting,
          maar krijgen geen automatische individuele waardering. Een formele
          IP-waardering vereist gespecialiseerde expertise (octrooi-gemachtigde,
          merken-expert) die per asset de marktwaarde bepaalt op basis van
          licentie-vergelijkingen, vervangingskosten of toekomstige
          royalty-inkomsten. Voor een serieus verkooptraject of doorstart-bod
          is een dergelijke aparte IP-waardering aanbevolen.
        </p>
      </div>

      <Field
        label={`Markt-positie: ${inputs.marktPositie} / 5`}
        hint="1 = volger, 5 = marktleider. Maps naar 0,05–0,25× jaaromzet."
      >
        <RangeSlider
          value={inputs.marktPositie}
          onChange={(n) => setInputs((s) => ({ ...s, marktPositie: n }))}
          min={1}
          max={5}
          labels={["Volger", "Marktleider"]}
        />
      </Field>
    </div>
  );
}

function IpCountField({
  label,
  checked,
  count,
  onToggle,
  onCount,
}: {
  label: string;
  checked: boolean;
  count: number;
  onToggle: (has: boolean) => void;
  onCount: (n: number) => void;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <label className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onToggle(e.target.checked)}
          className="h-4 w-4 accent-[color:var(--color-primary)]"
        />
        <span className="text-sm">{label}</span>
      </label>
      {checked && (
        <div className="mt-3">
          <Field label="Aantal">
            <NumberInput value={count} onChange={onCount} />
          </Field>
        </div>
      )}
    </div>
  );
}

function ResultView({
  inputs,
  onEdit,
}: {
  inputs: WaardeInputs;
  onEdit: () => void;
}) {
  const result = useMemo(() => computeWaarde(inputs), [inputs]);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [pdfStatus, setPdfStatus] = useState<"idle" | "loading" | "error">("idle");
  const [, startTransition] = useTransition();
  const autoSavedRef = useRef(false);

  // Auto-save: elke keer dat de result-view mount, bewaren we de run in
  // de historie. De ref voorkomt dubbele insert door React strict-mode.
  useEffect(() => {
    if (autoSavedRef.current) return;
    autoSavedRef.current = true;
    setSaved("saving");
    startTransition(async () => {
      const res = await saveToolResult(
        "waardeberekening",
        inputs,
        {
          goodwill_total: result.goodwill.total,
          scenario_liquidatie: result.scenarios.liquidatie.total,
          scenario_distress: result.scenarios.distressSale.total,
          scenario_healthy: result.scenarios.healthyExit.total,
          doorstart_min: result.doorstartBod.min,
          doorstart_fair: result.doorstartBod.fair,
          doorstart_max: result.doorstartBod.max,
        },
        { toolVersion: "v1" },
      );
      setSaved(res.ok ? "saved" : "error");
    });
  }, [inputs, result]);

  return (
    <div className="space-y-8">
      <section>
        <p className="text-eyebrow text-muted-foreground mb-4">Drie scenario&apos;s</p>
        <div className="grid md:grid-cols-3 gap-4">
          <ScenarioCard
            label="Liquidatie"
            sub="Alleen materiële activa, hoogste discount"
            total={result.scenarios.liquidatie.total}
            activa={result.scenarios.liquidatie.materieleActiva}
            goodwill={result.scenarios.liquidatie.goodwillContribution}
            tone="muted"
          />
          <ScenarioCard
            label="Distress-verkoop"
            sub="Activa met huidige discount + 30% goodwill"
            total={result.scenarios.distressSale.total}
            activa={result.scenarios.distressSale.materieleActiva}
            goodwill={result.scenarios.distressSale.goodwillContribution}
            tone="default"
          />
          <ScenarioCard
            label="Gezonde exit"
            sub="Activa met laagste discount + volledige goodwill"
            total={result.scenarios.healthyExit.total}
            activa={result.scenarios.healthyExit.materieleActiva}
            goodwill={result.scenarios.healthyExit.goodwillContribution}
            tone="accent"
          />
        </div>
      </section>

      <section className="rounded-2xl border border-primary/30 bg-card p-6">
        <p className="text-eyebrow text-primary mb-3">Doorstart-bod range</p>
        <div className="grid grid-cols-3 gap-4">
          <BodTier label="Minimum" value={result.doorstartBod.min} sub="20% van distress" />
          <BodTier label="Fair" value={result.doorstartBod.fair} sub="50% van distress" highlight />
          <BodTier label="Maximum" value={result.doorstartBod.max} sub="100% van distress" />
        </div>
      </section>

      <details className="rounded-2xl border border-border bg-card p-6">
        <summary className="cursor-pointer text-sm font-medium select-none">
          Opbouw van de goodwill
        </summary>
        <dl className="mt-4 grid sm:grid-cols-2 gap-y-3 gap-x-8 text-sm">
          <BreakdownRow label="EBITDA-component" value={result.goodwill.ebitdaBased} />
          <BreakdownRow label="Klant-component" value={result.goodwill.klantBased} />
          <BreakdownRow label="Brand-component" value={result.goodwill.brandBased} />
          <BreakdownRow label="IP-component" value={result.goodwill.ipBased} />
          <BreakdownRow label="Markt-component" value={result.goodwill.marktBased} />
          <BreakdownRow
            label="Goodwill totaal"
            value={result.goodwill.total}
            emphasis
          />
        </dl>
      </details>

      <div className="rounded-xl border border-dashed border-border bg-muted/40 p-5">
        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
          Disclaimer
        </p>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Deze waarde-schatting is een richtgetal op basis van de door jou
          opgegeven inputs en algemene branche-multipliers. Het is geen
          onafhankelijke bedrijfswaardering en geen formele taxatie. Werkelijke
          verkoopprijzen of doorstart-biedingen kunnen significant afwijken
          door factoren die deze tool niet meeneemt: specifieke klant-relaties,
          lopende contracten, marktomstandigheden, koper-specifieke synergie,
          en de financiële conditie op moment van verkoop.
        </p>
        <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
          Voor een onderbouwd verkoop-traject of het opstellen van een
          doorstart-bod is een gespecialiseerde waarderings-deskundige of
          accountant aanbevolen. Aan deze tool kunnen geen rechten worden
          ontleend.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onEdit}
          className="px-5 py-2.5 rounded-full border border-border text-sm font-medium hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          ← Bewerk inputs
        </button>
        <button
          type="button"
          disabled={pdfStatus === "loading"}
          onClick={() => {
            setPdfStatus("loading");
            startTransition(async () => {
              const r = await downloadToolPdf("waardeberekening", inputs);
              setPdfStatus(r.ok ? "idle" : "error");
            });
          }}
          className="px-5 py-2.5 rounded-full border border-border text-sm font-medium hover:bg-muted transition disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {pdfStatus === "loading" ? "PDF maken…" : "Download PDF"}
        </button>
        {pdfStatus === "error" && (
          <span role="status" className="text-xs text-destructive">
            PDF-export mislukt. Probeer het opnieuw.
          </span>
        )}
      </div>

      <p role="status" className="text-xs text-muted-foreground">
        {saved === "saving" && "Opslaan in je historie…"}
        {saved === "saved" && (
          <>
            ✓ Automatisch opgeslagen in je{" "}
            <Link
              href="/tools/waardeberekening/historie"
              className="underline hover:text-foreground"
            >
              historie
            </Link>
          </>
        )}
        {saved === "error" &&
          "Opslaan in historie mislukt — je resultaat blijft hier wel zichtbaar."}
      </p>
    </div>
  );
}

function ScenarioCard({
  label,
  sub,
  total,
  activa,
  goodwill,
  tone,
}: {
  label: string;
  sub: string;
  total: number;
  activa: number;
  goodwill: number;
  tone: "muted" | "default" | "accent";
}) {
  const border =
    tone === "accent"
      ? "border-primary/40"
      : tone === "muted"
      ? "border-border"
      : "border-border";
  return (
    <div className={`rounded-2xl border ${border} bg-card p-6`}>
      <p className="text-eyebrow text-muted-foreground">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-display">
        {formatEur(total)}
      </p>
      <p className="mt-2 text-xs text-muted-foreground">{sub}</p>
      <hr className="my-4 border-border" />
      <dl className="space-y-1 text-xs">
        <div className="flex justify-between text-muted-foreground">
          <dt>Materiële activa</dt>
          <dd>{formatEur(activa)}</dd>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <dt>Goodwill</dt>
          <dd>{formatEur(goodwill)}</dd>
        </div>
      </dl>
    </div>
  );
}

function BodTier({
  label,
  value,
  sub,
  highlight = false,
}: {
  label: string;
  value: number;
  sub: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={[
        "rounded-xl p-4",
        highlight ? "bg-primary/10" : "bg-muted/50",
      ].join(" ")}
    >
      <p className="text-xs uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold tracking-display">
        {formatEur(value)}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
    </div>
  );
}

function BreakdownRow({
  label,
  value,
  emphasis = false,
}: {
  label: string;
  value: number;
  emphasis?: boolean;
}) {
  return (
    <div
      className={`flex justify-between ${
        emphasis ? "font-semibold border-t border-border pt-2 sm:col-span-2" : ""
      }`}
    >
      <dt className={emphasis ? "" : "text-muted-foreground"}>{label}</dt>
      <dd>{formatEur(value)}</dd>
    </div>
  );
}

