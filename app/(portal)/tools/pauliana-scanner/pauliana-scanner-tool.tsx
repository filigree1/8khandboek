"use client";

import { useEffect, useMemo, useState, useTransition, useRef } from "react";
import Link from "next/link";
import {
  GELIEERDE_PARTIJ_TYPES,
  SOORT_TRANSACTIE_TYPES,
  computePauliana,
  makeEmptyTransaction,
  parsePaulianaCsv,
  CSV_TEMPLATE,
  type GelieerdePartijType,
  type PaulianaFlow,
  type PaulianaInputs,
  type PaulianaTransaction,
  type SoortTransactie,
} from "@/lib/tools/pauliana";
import { saveToolResult } from "@/lib/tools/save";
import { downloadToolPdf } from "@/lib/tools/download-pdf";
import { LegalGate } from "@/components/portal/legal-gate";
import { FactorAccordion, type FactorItem } from "@/components/portal/factor-accordion";
import { FeedbackWidget } from "@/components/portal/feedback-widget";
import { isFeedbackEnabledFor } from "@/lib/tools/config";
import { PAULIANA_CONFIG } from "@/lib/tools/legal-factors";

type Stage = "setup" | "result";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatEur(n: number): string {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(Math.round(n));
}

export function PaulianaScannerTool({
  initialInputs,
}: {
  initialInputs?: PaulianaInputs;
}) {
  return (
    <LegalGate toolSlug="pauliana-scanner" gate={PAULIANA_CONFIG.preTool}>
      <PaulianaScannerInner initialInputs={initialInputs} />
    </LegalGate>
  );
}

function PaulianaScannerInner({
  initialInputs,
}: {
  initialInputs?: PaulianaInputs;
}) {
  const [flow, setFlow] = useState<PaulianaFlow | null>(
    initialInputs?.flow ?? null,
  );
  const [referenceDate, setReferenceDate] = useState<string>(
    initialInputs?.referenceDate ?? todayIso(),
  );
  const [transactions, setTransactions] = useState<PaulianaTransaction[]>(
    initialInputs?.transactions ?? [],
  );
  const [stage, setStage] = useState<Stage>("setup");

  if (!flow) {
    return (
      <FlowSelector
        onSelect={(f) => {
          setFlow(f);
          if (f === "preventief") setReferenceDate(todayIso());
        }}
      />
    );
  }

  return (
    <div>
      {stage === "setup" && (
        <SetupView
          flow={flow}
          referenceDate={referenceDate}
          setReferenceDate={setReferenceDate}
          transactions={transactions}
          setTransactions={setTransactions}
          onAnalyze={() => setStage("result")}
          onResetFlow={() => setFlow(null)}
        />
      )}
      {stage === "result" && (
        <ResultView
          inputs={{ flow, referenceDate, transactions }}
          onEdit={() => setStage("setup")}
        />
      )}
    </div>
  );
}

function FlowSelector({ onSelect }: { onSelect: (f: PaulianaFlow) => void }) {
  const options: { id: PaulianaFlow; title: string; body: string }[] = [
    {
      id: "preventief",
      title: "Ik wil preventief checken",
      body: "Geen faillissement uitgesproken — je wilt zien hoe transacties van de afgelopen periode er uitzien.",
    },
    {
      id: "reactief",
      title: "Mijn faillissement is uitgesproken",
      body: "Je gebruikt de faillissementsdatum als referentie en kijkt terug.",
    },
    {
      id: "neutraal",
      title: "Ik weet het niet zeker",
      body: "Je oriënteert je. Zelfde tool, neutrale framing.",
    },
  ];
  return (
    <div className="space-y-3 max-w-2xl">
      <p className="text-eyebrow text-muted-foreground">Kies een ingang</p>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onSelect(o.id)}
          className="w-full text-left rounded-2xl border border-border bg-card p-5 hover:border-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <h3 className="text-base font-semibold tracking-display">{o.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{o.body}</p>
        </button>
      ))}
    </div>
  );
}

function SetupView({
  flow,
  referenceDate,
  setReferenceDate,
  transactions,
  setTransactions,
  onAnalyze,
  onResetFlow,
}: {
  flow: PaulianaFlow;
  referenceDate: string;
  setReferenceDate: (s: string) => void;
  transactions: PaulianaTransaction[];
  setTransactions: React.Dispatch<React.SetStateAction<PaulianaTransaction[]>>;
  onAnalyze: () => void;
  onResetFlow: () => void;
}) {
  const [inputMethod, setInputMethod] = useState<"handmatig" | "csv">("handmatig");
  const flowLabel: Record<PaulianaFlow, string> = {
    preventief: "Preventief checken",
    reactief: "Faillissement uitgesproken",
    neutraal: "Oriënterend",
  };

  function addRow() {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setTransactions((prev) => [...prev, makeEmptyTransaction(id, todayIso())]);
  }
  function updateRow(id: string, patch: Partial<PaulianaTransaction>) {
    setTransactions((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }
  function removeRow(id: string) {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }
  function clearAll() {
    setTransactions([]);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Gekozen ingang: <span className="font-medium text-foreground">{flowLabel[flow]}</span>
        </p>
        <button
          type="button"
          onClick={onResetFlow}
          className="text-xs text-muted-foreground underline hover:text-foreground"
        >
          Andere ingang kiezen
        </button>
      </div>

      <section>
        <label className="block text-sm font-medium mb-2">
          Referentie-datum
        </label>
        <input
          type="date"
          value={referenceDate}
          max={todayIso()}
          onChange={(e) => setReferenceDate(e.target.value)}
          className="px-4 py-2.5 rounded-md border border-input bg-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <p className="mt-1 text-xs text-muted-foreground">
          {flow === "reactief"
            ? "Datum waarop het faillissement is uitgesproken."
            : "Datum vanaf waarop je terugkijkt (standaard: vandaag)."}
        </p>
      </section>

      <section>
        <div className="flex items-center gap-2 mb-4 text-sm">
          <button
            type="button"
            onClick={() => setInputMethod("handmatig")}
            className={`px-3 py-1.5 rounded-full ${
              inputMethod === "handmatig"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
          >
            Handmatig invoeren
          </button>
          <button
            type="button"
            onClick={() => setInputMethod("csv")}
            className={`px-3 py-1.5 rounded-full ${
              inputMethod === "csv"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
          >
            CSV importeren
          </button>
        </div>

        {inputMethod === "handmatig" && (
          <HandmatigeInput
            transactions={transactions}
            updateRow={updateRow}
            removeRow={removeRow}
            addRow={addRow}
          />
        )}
        {inputMethod === "csv" && (
          <CsvImport
            onImport={(rows, replace) =>
              setTransactions((prev) => (replace ? rows : [...prev, ...rows]))
            }
            currentCount={transactions.length}
          />
        )}
      </section>

      <div className="flex items-center justify-between border-t border-border pt-6">
        <div className="text-sm text-muted-foreground">
          {transactions.length} {transactions.length === 1 ? "transactie" : "transacties"} ingevoerd
        </div>
        <div className="flex items-center gap-3">
          {transactions.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="text-xs text-muted-foreground underline hover:text-foreground"
            >
              Alles wissen
            </button>
          )}
          <button
            type="button"
            onClick={onAnalyze}
            disabled={transactions.length === 0}
            className="inline-flex items-center px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Toon factoren
          </button>
        </div>
      </div>
    </div>
  );
}

function HandmatigeInput({
  transactions,
  updateRow,
  removeRow,
  addRow,
}: {
  transactions: PaulianaTransaction[];
  updateRow: (id: string, patch: Partial<PaulianaTransaction>) => void;
  removeRow: (id: string) => void;
  addRow: () => void;
}) {
  return (
    <div className="space-y-3">
      {transactions.map((t) => (
        <div
          key={t.id}
          className="rounded-xl border border-border bg-card p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <Field label="Datum">
            <input
              type="date"
              value={t.date}
              max={todayIso()}
              onChange={(e) => updateRow(t.id, { date: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </Field>
          <Field label="Bedrag">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">€</span>
              <input
                type="number"
                inputMode="decimal"
                value={Number.isFinite(t.bedrag) ? t.bedrag : ""}
                onChange={(e) => updateRow(t.id, { bedrag: Number(e.target.value) || 0 })}
                className="flex-1 px-3 py-2 rounded-md border border-input bg-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </Field>
          <Field label="Ontvanger">
            <input
              type="text"
              value={t.ontvanger}
              onChange={(e) => updateRow(t.id, { ontvanger: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Naam ontvanger"
            />
          </Field>
          <Field label="Type relatie">
            <select
              value={t.gelieerdeType}
              onChange={(e) =>
                updateRow(t.id, { gelieerdeType: e.target.value as GelieerdePartijType })
              }
              className="w-full px-3 py-2 rounded-md border border-input bg-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {GELIEERDE_PARTIJ_TYPES.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Soort transactie">
            <select
              value={t.soortTransactie}
              onChange={(e) =>
                updateRow(t.id, { soortTransactie: e.target.value as SoortTransactie })
              }
              className="w-full px-3 py-2 rounded-md border border-input bg-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {SOORT_TRANSACTIE_TYPES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Omschrijving (optioneel)">
            <input
              type="text"
              value={t.omschrijving}
              onChange={(e) => updateRow(t.id, { omschrijving: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Korte beschrijving"
            />
          </Field>
          <div className="md:col-span-2 flex justify-end">
            <button
              type="button"
              onClick={() => removeRow(t.id)}
              className="text-xs text-destructive underline hover:opacity-80"
            >
              Verwijder rij
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={addRow}
        className="w-full rounded-xl border border-dashed border-border bg-card py-4 text-sm text-muted-foreground hover:border-primary hover:text-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        + Voeg transactie toe
      </button>
    </div>
  );
}

function CsvImport({
  onImport,
  currentCount,
}: {
  onImport: (rows: PaulianaTransaction[], replace: boolean) => void;
  currentCount: number;
}) {
  const [preview, setPreview] = useState<PaulianaTransaction[] | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(file: File | null) {
    if (!file) return;
    const text = await file.text();
    const result = parsePaulianaCsv(text);
    setPreview(result.rows);
    setErrors(result.errors);
  }

  function downloadTemplate() {
    const blob = new Blob([CSV_TEMPLATE], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pauliana-template.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-baseline justify-between gap-4 flex-wrap">
          <div>
            <p className="text-sm font-medium">CSV-template</p>
            <p className="text-xs text-muted-foreground mt-1">
              Kolommen: datum (yyyy-mm-dd), bedrag, ontvanger, gelieerde_partij, soort_transactie, omschrijving
            </p>
          </div>
          <button
            type="button"
            onClick={downloadTemplate}
            className="text-sm underline hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          >
            Download template
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-dashed border-border bg-card p-5">
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => onFile(e.target.files?.[0] ?? null)}
          className="block text-sm"
        />
      </div>

      {errors.length > 0 && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
          <p className="font-medium text-destructive mb-2">Fouten in CSV:</p>
          <ul className="list-disc pl-5 space-y-1 text-destructive/80">
            {errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      {preview && preview.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm font-medium mb-3">
            Voorbeeld — {preview.length} {preview.length === 1 ? "rij" : "rijen"} succesvol gelezen
          </p>
          <div className="max-h-64 overflow-auto border border-border rounded-md">
            <table className="w-full text-xs">
              <thead className="bg-muted">
                <tr>
                  <th className="text-left p-2">Datum</th>
                  <th className="text-left p-2">Bedrag</th>
                  <th className="text-left p-2">Ontvanger</th>
                  <th className="text-left p-2">Relatie</th>
                  <th className="text-left p-2">Soort</th>
                </tr>
              </thead>
              <tbody>
                {preview.slice(0, 20).map((t) => (
                  <tr key={t.id} className="border-t border-border">
                    <td className="p-2">{t.date}</td>
                    <td className="p-2">{formatEur(t.bedrag)}</td>
                    <td className="p-2">{t.ontvanger}</td>
                    <td className="p-2">{t.gelieerdeType}</td>
                    <td className="p-2">{t.soortTransactie}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {preview.length > 20 && (
              <p className="text-xs text-muted-foreground p-2">
                … en nog {preview.length - 20} rijen.
              </p>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onImport(preview, true);
                setPreview(null);
                if (fileRef.current) fileRef.current.value = "";
              }}
              className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {currentCount > 0
                ? "Vervang bestaande transacties"
                : "Importeer alle rijen"}
            </button>
            {currentCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  onImport(preview, false);
                  setPreview(null);
                  if (fileRef.current) fileRef.current.value = "";
                }}
                className="px-4 py-2 rounded-full border border-border text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Toevoegen aan bestaande {currentCount}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setPreview(null);
                if (fileRef.current) fileRef.current.value = "";
              }}
              className="px-4 py-2 rounded-full text-sm text-muted-foreground hover:text-foreground"
            >
              Annuleer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">
        {label}
      </span>
      {children}
    </label>
  );
}

function ResultView({
  inputs,
  onEdit,
}: {
  inputs: PaulianaInputs;
  onEdit: () => void;
}) {
  const result = useMemo(() => computePauliana(inputs), [inputs]);
  const [filter, setFilter] = useState<GelieerdePartijType | "all">("all");
  const [saved, setSaved] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [pdfStatus, setPdfStatus] = useState<"idle" | "loading" | "error">("idle");
  const [, startTransition] = useTransition();
  const autoSavedRef = useRef(false);

  const filteredRows = useMemo(() => {
    if (filter === "all") return result.rows;
    return result.rows.filter((r) => r.factors.gelieerdePartij.type === filter);
  }, [result.rows, filter]);

  // Auto-save: bij het tonen van de result-view wordt de scan in de historie
  // bewaard. De ref voorkomt dubbele insert door React strict-mode.
  useEffect(() => {
    if (autoSavedRef.current) return;
    autoSavedRef.current = true;
    setSaved("saving");
    startTransition(async () => {
      const res = await saveToolResult(
        "pauliana-scanner",
        inputs,
        {
          transactions_analyzed: result.transactionsAnalyzed,
          has_any_gelieerd: result.hasAnyGelieerd,
          period_expanded_to_3_years: result.periodExpandedTo3Years,
        },
        { toolVersion: "v1" },
      );
      setSaved(res.ok ? "saved" : "error");
    });
  }, [inputs, result]);

  return (
    <div className="space-y-8">
      <section className="grid sm:grid-cols-3 gap-4">
        <SummaryStat
          label="Transacties geanalyseerd"
          value={String(result.transactionsAnalyzed)}
        />
        <SummaryStat
          label="Met gelieerde partij"
          value={
            result.rows.filter((r) => r.factors.gelieerdePartij.present).length +
            ""
          }
        />
        <SummaryStat
          label="Scope-periode"
          value={result.periodExpandedTo3Years ? "3 jaar" : "1 jaar"}
          sub={
            result.periodExpandedTo3Years
              ? "Verbreed vanwege gelieerde partij"
              : "Standaard"
          }
        />
      </section>

      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-4 flex-wrap">
          <p className="text-eyebrow text-muted-foreground">Per transactie — gedetecteerde factoren</p>
          <FilterChips filter={filter} setFilter={setFilter} />
        </div>

        {filteredRows.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">
            Geen transacties matchen dit filter.
          </p>
        ) : (
          <ul className="space-y-4">
            {filteredRows.map((row) => (
              <TransactionResultCard key={row.transaction.id} row={row} />
            ))}
          </ul>
        )}
      </section>

      <div className="rounded-xl border border-dashed border-border bg-muted/40 p-5">
        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
          Disclaimer
        </p>
        <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
          {/* [LEGAL_PLACEHOLDER ref: pauliana.json#postResult.disclaimer] */}
          {PAULIANA_CONFIG.postResult.disclaimer.body.includes("LEGAL_PLACEHOLDER")
            ? "Aanwezigheid van factoren betekent niet automatisch dat een transactie paulianeus is. Een curator weegt alle omstandigheden samen. Bespreek concrete transacties met een gespecialiseerde advocaat."
            : PAULIANA_CONFIG.postResult.disclaimer.body}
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
              const r = await downloadToolPdf("pauliana-scanner", inputs);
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
              href="/tools/pauliana-scanner/historie"
              className="underline hover:text-foreground"
            >
              historie
            </Link>
          </>
        )}
        {saved === "error" &&
          "Opslaan in historie mislukt — je resultaat blijft hier wel zichtbaar."}
      </p>

      {isFeedbackEnabledFor("pauliana-scanner") && (
        <FeedbackWidget toolSlug="pauliana-scanner" />
      )}
    </div>
  );
}

function SummaryStat({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="text-eyebrow text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-display">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

function FilterChips({
  filter,
  setFilter,
}: {
  filter: GelieerdePartijType | "all";
  setFilter: (f: GelieerdePartijType | "all") => void;
}) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <button
        type="button"
        onClick={() => setFilter("all")}
        className={`px-3 py-1 rounded-full text-xs ${
          filter === "all"
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-muted-foreground hover:text-foreground"
        }`}
      >
        Alles
      </button>
      {GELIEERDE_PARTIJ_TYPES.map((g) => (
        <button
          key={g.id}
          type="button"
          onClick={() => setFilter(g.id)}
          className={`px-3 py-1 rounded-full text-xs ${
            filter === g.id
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          {g.label}
        </button>
      ))}
    </div>
  );
}

function TransactionResultCard({
  row,
}: {
  row: { transaction: PaulianaTransaction; factors: ReturnType<typeof computePauliana>["rows"][number]["factors"] };
}) {
  const { transaction: t, factors } = row;

  const factorItems: FactorItem[] = [
    {
      id: "gelieerde_partij",
      def: PAULIANA_CONFIG.factors.gelieerde_partij,
      valueDisplay: factors.gelieerdePartij.present
        ? factors.gelieerdePartij.typeLabel
        : "Nee — neutrale derde",
      emphasis: factors.gelieerdePartij.present,
    },
    {
      id: "tijdspanne",
      def: PAULIANA_CONFIG.factors.tijdspanne_tot_faillissement,
      valueDisplay: `${factors.tijdspanne.dagen} dagen (${
        factors.tijdspanne.binnen1Jaar
          ? "binnen 1 jaar"
          : factors.tijdspanne.binnen3Jaar
          ? "binnen 3 jaar"
          : "ouder dan 3 jaar"
      })`,
    },
    {
      id: "bedrag",
      def: PAULIANA_CONFIG.factors.bedrag,
      valueDisplay: formatEur(factors.bedrag.value),
    },
    {
      id: "soort_transactie",
      def: PAULIANA_CONFIG.factors.soort_transactie,
      valueDisplay: factors.soortTransactie.label,
    },
  ];

  return (
    <li className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
        <div>
          <p className="text-base font-medium">
            {t.ontvanger || "(geen ontvanger ingevuld)"}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t.date} · {formatEur(t.bedrag)}
          </p>
        </div>
        <span className="text-xs text-muted-foreground italic max-w-md text-right">
          {t.omschrijving}
        </span>
      </div>
      <FactorAccordion items={factorItems} />
    </li>
  );
}
