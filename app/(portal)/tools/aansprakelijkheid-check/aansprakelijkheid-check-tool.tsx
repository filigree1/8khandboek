"use client";

import { useEffect, useId, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  detectAansprakelijkheid,
  makeDefaultAansprakelijkheidInputs,
  ANSWER_LABELS,
  type AansprakelijkheidInputs,
  type Answer,
  type CategoryId,
  type FactorPresence,
} from "@/lib/tools/aansprakelijkheid";
import { saveToolResult } from "@/lib/tools/save";
import { downloadToolPdf } from "@/lib/tools/download-pdf";
import { LegalGate } from "@/components/portal/legal-gate";
import { FactorAccordion, type FactorItem } from "@/components/portal/factor-accordion";
import { FeedbackWidget } from "@/components/portal/feedback-widget";
import { isFeedbackEnabledFor } from "@/lib/tools/config";
import {
  AANSPRAKELIJKHEID_CONFIG,
  factorContext,
} from "@/lib/tools/legal-factors";

type Step = 1 | 2 | 3 | 4 | 5 | 6 | "result";

const STEPS: { n: Exclude<Step, "result">; label: string; cat: CategoryId }[] = [
  { n: 1, label: "Belastingdienst", cat: "belastingdienst" },
  { n: 2, label: "Borgstellingen", cat: "borgstellingen" },
  { n: 3, label: "Onbehoorlijk bestuur", cat: "onbehoorlijk_bestuur" },
  { n: 4, label: "Pensioen", cat: "pensioenpremies" },
  { n: 5, label: "Hoofdelijk", cat: "hoofdelijke_aansprakelijkheid" },
  { n: 6, label: "Sociale premies", cat: "sociale_premies_uwv" },
];

export function AansprakelijkheidCheckTool({
  initialInputs,
}: {
  initialInputs?: AansprakelijkheidInputs;
}) {
  return (
    <LegalGate toolSlug="aansprakelijkheid-check" gate={AANSPRAKELIJKHEID_CONFIG.preTool}>
      <AansprakelijkheidCheckInner initialInputs={initialInputs} />
    </LegalGate>
  );
}

function AansprakelijkheidCheckInner({
  initialInputs,
}: {
  initialInputs?: AansprakelijkheidInputs;
}) {
  const [inputs, setInputs] = useState<AansprakelijkheidInputs>(
    () => initialInputs ?? makeDefaultAansprakelijkheidInputs(),
  );
  const [step, setStep] = useState<Step>(1);

  function patch<K extends keyof AansprakelijkheidInputs>(
    key: K,
    value: AansprakelijkheidInputs[K],
  ) {
    setInputs((s) => ({ ...s, [key]: value }));
  }

  function next() {
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
    else if (step === 3) setStep(4);
    else if (step === 4) setStep(5);
    else if (step === 5) setStep(6);
    else if (step === 6) setStep("result");
  }
  function prev() {
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
    else if (step === 4) setStep(3);
    else if (step === 5) setStep(4);
    else if (step === 6) setStep(5);
    else if (step === "result") setStep(6);
  }

  return (
    <div>
      {step !== "result" && <StepIndicator current={step} />}

      <div className="mt-8">
        {step === 1 && <Step1Belasting inputs={inputs} patch={patch} setInputs={setInputs} />}
        {step === 2 && <Step2Borgstelling inputs={inputs} patch={patch} setInputs={setInputs} />}
        {step === 3 && <Step3Onbehoorlijk inputs={inputs} patch={patch} />}
        {step === 4 && <Step4Pensioen inputs={inputs} patch={patch} />}
        {step === 5 && <Step5Hoofdelijk inputs={inputs} patch={patch} setInputs={setInputs} />}
        {step === 6 && <Step6Sociale inputs={inputs} patch={patch} />}
        {step === "result" && (
          <ResultView inputs={inputs} onEdit={() => setStep(1)} />
        )}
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
            {step === 6 ? "Toon factoren" : "Volgende"}
          </button>
        </div>
      )}
    </div>
  );
}

function StepIndicator({ current }: { current: Exclude<Step, "result"> }) {
  return (
    <ol className="flex items-center gap-1 sm:gap-2 text-xs flex-wrap">
      {STEPS.map((s, i) => {
        const active = s.n === current;
        const done = s.n < current;
        return (
          <li key={s.n} className="flex items-center gap-1.5 sm:gap-2">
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
              {s.n}
            </span>
            <span
              className={[
                "hidden md:inline text-sm",
                active ? "font-medium text-foreground" : "text-muted-foreground",
              ].join(" ")}
            >
              {s.label}
            </span>
            {i < STEPS.length - 1 && <span className="w-3 sm:w-6 h-px bg-border" />}
          </li>
        );
      })}
    </ol>
  );
}

function CategoryIntro({ cat }: { cat: CategoryId }) {
  const def = AANSPRAKELIJKHEID_CONFIG.categories[cat]?.intro;
  if (!def) return null;
  return (
    <details className="mb-6 rounded-xl border border-border bg-muted/30 px-5 py-4">
      <summary className="cursor-pointer text-sm font-medium select-none">
        Waarom deze vragen?
      </summary>
      <p className="mt-3 text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
        {factorContext(def)}
      </p>
    </details>
  );
}

function RadioGroup({
  label,
  value,
  onChange,
  options = [
    { id: "ja", label: ANSWER_LABELS.ja },
    { id: "nee", label: ANSWER_LABELS.nee },
    { id: "weet_niet", label: ANSWER_LABELS.weet_niet },
  ],
  helper,
}: {
  label: string;
  value: Answer;
  onChange: (a: Answer) => void;
  options?: { id: Answer; label: string }[];
  helper?: string;
}) {
  const groupId = useId();
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium mb-1">{label}</legend>
      {helper && (
        <p className="text-xs text-muted-foreground -mt-1 mb-2">{helper}</p>
      )}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const active = value === o.id;
          return (
            <label
              key={o.id}
              className={[
                "cursor-pointer px-4 py-2 rounded-full text-sm border",
                active
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground border-border hover:border-primary/60",
              ].join(" ")}
            >
              <input
                type="radio"
                name={groupId}
                value={o.id}
                checked={active}
                onChange={() => onChange(o.id)}
                className="sr-only"
              />
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function NumberField({
  label,
  value,
  onChange,
  prefix,
  helper,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  prefix?: string;
  helper?: string;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium mb-2">{label}</span>
      <div className="flex items-center gap-2">
        {prefix && <span className="text-muted-foreground">{prefix}</span>}
        <input
          type="number"
          inputMode="decimal"
          value={Number.isFinite(value) ? value : ""}
          onChange={(e) => {
            const n = e.target.value === "" ? 0 : Number(e.target.value);
            onChange(Number.isNaN(n) ? 0 : n);
          }}
          className="flex-1 px-4 py-2.5 rounded-md border border-input bg-background text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
      {helper && <p className="mt-1 text-xs text-muted-foreground">{helper}</p>}
    </label>
  );
}

function DateField({
  label,
  value,
  onChange,
  helper,
  max,
}: {
  label: string;
  value: string | undefined;
  onChange: (s: string | undefined) => void;
  helper?: string;
  max?: string;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium mb-2">{label}</span>
      <input
        type="date"
        value={value ?? ""}
        max={max}
        onChange={(e) => onChange(e.target.value || undefined)}
        className="px-4 py-2.5 rounded-md border border-input bg-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      {helper && <p className="mt-1 text-xs text-muted-foreground">{helper}</p>}
    </label>
  );
}

function Step1Belasting({
  inputs,
  patch,
  setInputs,
}: {
  inputs: AansprakelijkheidInputs;
  patch: <K extends keyof AansprakelijkheidInputs>(key: K, value: AansprakelijkheidInputs[K]) => void;
  setInputs: React.Dispatch<React.SetStateAction<AansprakelijkheidInputs>>;
}) {
  const heeftSchuld =
    inputs.btwOpen === "ja" ||
    inputs.loonheffingOpen === "ja" ||
    inputs.andereBelastingOpen === "ja";

  return (
    <div className="space-y-6">
      <CategoryIntro cat="belastingdienst" />
      <RadioGroup
        label="Heb je openstaande BTW-schulden?"
        value={inputs.btwOpen}
        onChange={(v) => patch("btwOpen", v)}
      />
      <RadioGroup
        label="Heb je openstaande loonheffing-schulden?"
        value={inputs.loonheffingOpen}
        onChange={(v) => patch("loonheffingOpen", v)}
      />
      <RadioGroup
        label="Andere belastingschulden?"
        value={inputs.andereBelastingOpen}
        onChange={(v) => patch("andereBelastingOpen", v)}
      />
      {inputs.andereBelastingOpen === "ja" && (
        <label className="block">
          <span className="block text-sm font-medium mb-2">
            Welke andere belastingschulden?
          </span>
          <input
            type="text"
            value={inputs.andereBelastingType}
            onChange={(e) => patch("andereBelastingType", e.target.value)}
            className="w-full px-4 py-2.5 rounded-md border border-input bg-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            placeholder="Bijv. Vpb, dividendbelasting"
          />
        </label>
      )}

      {heeftSchuld && (
        <div className="rounded-2xl border border-primary/30 bg-card p-5 space-y-5">
          <div>
            <p className="text-eyebrow text-primary mb-2">Meldingsplicht</p>
            <p className="text-sm text-muted-foreground">
              Omdat je hebt aangegeven dat er belastingschulden openstaan, zijn deze data relevant.
            </p>
          </div>
          <DateField
            label="Wanneer had je dit moeten betalen?"
            value={inputs.bdMelding.verschuldigdDatum}
            onChange={(s) =>
              setInputs((cur) => ({
                ...cur,
                bdMelding: { ...cur.bdMelding, verschuldigdDatum: s },
              }))
            }
            helper="Datum waarop de schuld verschuldigd werd."
          />
          <div>
            <DateField
              label="Wanneer heb je betalingsonmacht gemeld?"
              value={inputs.bdMelding.meldingDatum}
              onChange={(s) =>
                setInputs((cur) => ({
                  ...cur,
                  bdMelding: { ...cur.bdMelding, meldingDatum: s },
                }))
              }
              helper={`Leeg laten als je nog geen melding hebt gedaan.`}
            />
            {inputs.bdMelding.meldingDatum && (
              <button
                type="button"
                onClick={() =>
                  setInputs((cur) => ({
                    ...cur,
                    bdMelding: { ...cur.bdMelding, meldingDatum: undefined },
                  }))
                }
                className="mt-2 text-xs text-muted-foreground underline hover:text-foreground"
              >
                Wis melding-datum (nog geen melding gedaan)
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Step2Borgstelling({
  inputs,
  patch,
  setInputs,
}: {
  inputs: AansprakelijkheidInputs;
  patch: <K extends keyof AansprakelijkheidInputs>(key: K, value: AansprakelijkheidInputs[K]) => void;
  setInputs: React.Dispatch<React.SetStateAction<AansprakelijkheidInputs>>;
}) {
  const aanwezig = inputs.borgstellingenAfgegeven === "ja";
  const partijOptions = [
    "Bank",
    "Leverancier(s)",
    "Verhuurder",
    "Investeerder / privé-lening",
    "Anders",
  ];
  function togglePartij(p: string) {
    setInputs((cur) => {
      const has = cur.borgstellingenPartijen.includes(p);
      return {
        ...cur,
        borgstellingenPartijen: has
          ? cur.borgstellingenPartijen.filter((x) => x !== p)
          : [...cur.borgstellingenPartijen, p],
      };
    });
  }
  return (
    <div className="space-y-6">
      <CategoryIntro cat="borgstellingen" />
      <RadioGroup
        label="Heb je persoonlijke borgstellingen afgegeven?"
        value={inputs.borgstellingenAfgegeven}
        onChange={(v) => patch("borgstellingenAfgegeven", v)}
      />
      {aanwezig && (
        <>
          <fieldset>
            <legend className="text-sm font-medium mb-2">
              Bij welke partijen?
            </legend>
            <div className="flex flex-wrap gap-2">
              {partijOptions.map((p) => {
                const active = inputs.borgstellingenPartijen.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => togglePartij(p)}
                    className={[
                      "px-3 py-1.5 rounded-full text-sm border",
                      active
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card border-border hover:border-primary/60",
                    ].join(" ")}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <NumberField
            label="Totaal bedrag borgstellingen"
            value={inputs.borgstellingenTotaal}
            onChange={(n) => patch("borgstellingenTotaal", n)}
            prefix="€"
          />
          <RadioGroup
            label="Zijn deze borgstellingen opeisbaar?"
            value={inputs.borgstellingenOpeisbaar}
            onChange={(v) => patch("borgstellingenOpeisbaar", v)}
          />
        </>
      )}
    </div>
  );
}

function Step3Onbehoorlijk({
  inputs,
  patch,
}: {
  inputs: AansprakelijkheidInputs;
  patch: <K extends keyof AansprakelijkheidInputs>(key: K, value: AansprakelijkheidInputs[K]) => void;
}) {
  return (
    <div className="space-y-6">
      <CategoryIntro cat="onbehoorlijk_bestuur" />
      <RadioGroup
        label="Heb je de jaarrekening tijdig gedeponeerd (laatste 3 jaar)?"
        value={inputs.jaarrekeningTijdig}
        onChange={(v) => patch("jaarrekeningTijdig", v)}
      />
      <RadioGroup
        label="Is je administratie op orde (in een oogopslag inzichtelijk)?"
        value={inputs.administratieOpOrde}
        onChange={(v) => patch("administratieOpOrde", v)}
      />
      <RadioGroup
        label="Zijn er grote of risicovolle beslissingen genomen in de laatste 3 jaar?"
        value={inputs.risicovolleBeslissing}
        onChange={(v) => patch("risicovolleBeslissing", v)}
      />
      <RadioGroup
        label="Zijn er recent betalingen aan jezelf gedaan boven een redelijk niveau?"
        value={inputs.betalingAanZelf}
        onChange={(v) => patch("betalingAanZelf", v)}
      />
    </div>
  );
}

function Step4Pensioen({
  inputs,
  patch,
}: {
  inputs: AansprakelijkheidInputs;
  patch: <K extends keyof AansprakelijkheidInputs>(key: K, value: AansprakelijkheidInputs[K]) => void;
}) {
  const heeftPensioen = inputs.werknemersMetPensioen === "ja";
  return (
    <div className="space-y-6">
      <CategoryIntro cat="pensioenpremies" />
      <RadioGroup
        label="Heb je werknemers met een pensioenregeling?"
        value={inputs.werknemersMetPensioen}
        onChange={(v) => patch("werknemersMetPensioen", v)}
      />
      {heeftPensioen && (
        <>
          <RadioGroup
            label="Zijn pensioenpremies achterstallig?"
            value={inputs.pensioenAchterstallig}
            onChange={(v) => patch("pensioenAchterstallig", v)}
          />
          {inputs.pensioenAchterstallig === "ja" && (
            <NumberField
              label="Hoeveel maanden achterstand?"
              value={inputs.pensioenMaandenAchterstand}
              onChange={(n) => patch("pensioenMaandenAchterstand", n)}
            />
          )}
        </>
      )}
    </div>
  );
}

function Step5Hoofdelijk({
  inputs,
  patch,
  setInputs,
}: {
  inputs: AansprakelijkheidInputs;
  patch: <K extends keyof AansprakelijkheidInputs>(key: K, value: AansprakelijkheidInputs[K]) => void;
  setInputs: React.Dispatch<React.SetStateAction<AansprakelijkheidInputs>>;
}) {
  const aanwezig = inputs.hoofdelijkVerklaard === "ja";
  const contractOptions = [
    "Huurcontract",
    "Lease-overeenkomst",
    "Leveranciers-contract",
    "Krediet-overeenkomst",
    "Anders",
  ];
  function toggleContract(c: string) {
    setInputs((cur) => {
      const has = cur.hoofdelijkContracten.includes(c);
      return {
        ...cur,
        hoofdelijkContracten: has
          ? cur.hoofdelijkContracten.filter((x) => x !== c)
          : [...cur.hoofdelijkContracten, c],
      };
    });
  }
  return (
    <div className="space-y-6">
      <CategoryIntro cat="hoofdelijke_aansprakelijkheid" />
      <RadioGroup
        label="Ben je ergens hoofdelijk aansprakelijk verklaard?"
        value={inputs.hoofdelijkVerklaard}
        onChange={(v) => patch("hoofdelijkVerklaard", v)}
      />
      {aanwezig && (
        <>
          <fieldset>
            <legend className="text-sm font-medium mb-2">
              Bij welke contracten?
            </legend>
            <div className="flex flex-wrap gap-2">
              {contractOptions.map((c) => {
                const active = inputs.hoofdelijkContracten.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleContract(c)}
                    className={[
                      "px-3 py-1.5 rounded-full text-sm border",
                      active
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card border-border hover:border-primary/60",
                    ].join(" ")}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <NumberField
            label="Totale exposure"
            value={inputs.hoofdelijkExposure}
            onChange={(n) => patch("hoofdelijkExposure", n)}
            prefix="€"
          />
        </>
      )}
    </div>
  );
}

function Step6Sociale({
  inputs,
  patch,
}: {
  inputs: AansprakelijkheidInputs;
  patch: <K extends keyof AansprakelijkheidInputs>(key: K, value: AansprakelijkheidInputs[K]) => void;
}) {
  const heeftWerknemers = inputs.werknemersInDienst === "ja";
  return (
    <div className="space-y-6">
      <CategoryIntro cat="sociale_premies_uwv" />
      <RadioGroup
        label="Heb je werknemers in dienst (gehad)?"
        value={inputs.werknemersInDienst}
        onChange={(v) => patch("werknemersInDienst", v)}
      />
      {heeftWerknemers && (
        <>
          <RadioGroup
            label="Zijn sociale premies achterstallig?"
            value={inputs.socialeAchterstallig}
            onChange={(v) => patch("socialeAchterstallig", v)}
          />
          {inputs.socialeAchterstallig === "ja" && (
            <>
              <RadioGroup
                label="Heb je betalingsonmacht gemeld bij UWV?"
                value={inputs.uwvMeldingGedaan}
                onChange={(v) => patch("uwvMeldingGedaan", v)}
              />
              <NumberField
                label="Hoeveel maanden achterstand?"
                value={inputs.socialeMaandenAchterstand}
                onChange={(n) => patch("socialeMaandenAchterstand", n)}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}

function ResultView({
  inputs,
  onEdit,
}: {
  inputs: AansprakelijkheidInputs;
  onEdit: () => void;
}) {
  const detection = useMemo(() => detectAansprakelijkheid(inputs), [inputs]);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [pdfStatus, setPdfStatus] = useState<"idle" | "loading" | "error">("idle");
  const [, startTransition] = useTransition();
  const autoSavedRef = useRef(false);

  const totalFactorsYes = useMemo(
    () =>
      Object.values(detection.byCategory).reduce(
        (acc, list) => acc + list.filter((f) => f.state === "yes").length,
        0,
      ),
    [detection],
  );
  const totalUnknown = useMemo(
    () =>
      Object.values(detection.byCategory).reduce(
        (acc, list) => acc + list.filter((f) => f.state === "unknown").length,
        0,
      ),
    [detection],
  );

  // Auto-save: bij het tonen van de result-view wordt de run in de historie
  // bewaard. De ref voorkomt dubbele insert door React strict-mode.
  useEffect(() => {
    if (autoSavedRef.current) return;
    autoSavedRef.current = true;
    setSaved("saving");
    startTransition(async () => {
      const factorCounts: Record<string, number> = {};
      for (const [cat, list] of Object.entries(detection.byCategory)) {
        factorCounts[cat] = list.filter((f) => f.state === "yes").length;
      }
      const res = await saveToolResult(
        "aansprakelijkheid-check",
        inputs,
        {
          total_factors_yes: totalFactorsYes,
          total_factors_unknown: totalUnknown,
          per_category: factorCounts,
        },
        { toolVersion: "v1" },
      );
      setSaved(res.ok ? "saved" : "error");
    });
  }, [inputs, detection, totalFactorsYes, totalUnknown]);

  return (
    <div className="space-y-8">
      <section className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-eyebrow text-muted-foreground">Aanwezige factoren</p>
          <p className="mt-2 text-3xl font-semibold tracking-display">
            {totalFactorsYes}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            duidelijk van toepassing op basis van je antwoorden
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-eyebrow text-muted-foreground">Onbekend</p>
          <p className="mt-2 text-3xl font-semibold tracking-display">
            {totalUnknown}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            antwoord was &quot;weet niet / deels&quot; — uit te zoeken
          </p>
        </div>
      </section>

      <section className="space-y-6">
        {STEPS.map((s) => {
          const list = detection.byCategory[s.cat];
          return (
            <CategoryResultBlock
              key={s.cat}
              catId={s.cat}
              label={AANSPRAKELIJKHEID_CONFIG.categories[s.cat]?.label ?? s.label}
              factors={list}
            />
          );
        })}
      </section>

      <div className="rounded-xl border border-dashed border-border bg-muted/40 p-5">
        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
          Disclaimer
        </p>
        <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
          {/* [LEGAL_PLACEHOLDER ref: aansprakelijkheid.json#postResult.disclaimer] */}
          {AANSPRAKELIJKHEID_CONFIG.postResult.disclaimer.body.includes("LEGAL_PLACEHOLDER")
            ? "Aanwezigheid van factoren is geen verdict over aansprakelijkheid. Iedere casus is anders en de juridische beoordeling vraagt een gesprek met een advocaat. Deze tool helpt dat gesprek scherper te maken — niet vervangen."
            : AANSPRAKELIJKHEID_CONFIG.postResult.disclaimer.body}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onEdit}
          className="px-5 py-2.5 rounded-full border border-border text-sm font-medium hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          ← Bewerk antwoorden
        </button>
        <button
          type="button"
          disabled={pdfStatus === "loading"}
          onClick={() => {
            setPdfStatus("loading");
            startTransition(async () => {
              const r = await downloadToolPdf("aansprakelijkheid-check", inputs);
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
              href="/tools/aansprakelijkheid-check/historie"
              className="underline hover:text-foreground"
            >
              historie
            </Link>
          </>
        )}
        {saved === "error" &&
          "Opslaan in historie mislukt — je resultaat blijft hier wel zichtbaar."}
      </p>

      {isFeedbackEnabledFor("aansprakelijkheid-check") && (
        <FeedbackWidget toolSlug="aansprakelijkheid-check" />
      )}
    </div>
  );
}

function CategoryResultBlock({
  catId,
  label,
  factors,
}: {
  catId: CategoryId;
  label: string;
  factors: FactorPresence[];
}) {
  const catConfig = AANSPRAKELIJKHEID_CONFIG.categories[catId];
  const factorDefs = catConfig?.factors ?? {};

  const items: FactorItem[] = factors.flatMap((f) => {
    const def = factorDefs[f.id];
    if (!def) return [];
    return [
      {
        id: `${catId}-${f.id}`,
        def,
        valueDisplay:
          f.state === "unknown" ? "Onbekend / weet niet" : f.valueDisplay,
        emphasis: f.state === "yes",
      } satisfies FactorItem,
    ];
  });

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h3 className="text-lg font-semibold tracking-display">{label}</h3>
        <span className="text-xs text-muted-foreground">
          {factors.filter((f) => f.state === "yes").length} aanwezig
          {factors.some((f) => f.state === "unknown") &&
            ` · ${factors.filter((f) => f.state === "unknown").length} onbekend`}
        </span>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground italic">
          Geen factoren gedetecteerd voor deze categorie op basis van je antwoorden.
        </p>
      ) : (
        <FactorAccordion items={items} />
      )}
    </div>
  );
}
