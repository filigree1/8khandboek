"use client";

import { useMemo, useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  QUESTIONS,
  type AnswerValue,
  type Question,
  type Responses,
  type SingleChoice,
  type MultiChoice,
  type NumberInput,
} from "@/lib/intake/schema";
import {
  visibleQuestions,
  progressPercent,
} from "@/lib/intake/engine";
import { cn } from "@/lib/utils";
import { saveIntakeAction } from "./actions";

export function IntakeFlow() {
  const [responses, setResponses] = useState<Responses>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const visible = useMemo(() => visibleQuestions(responses), [responses]);
  const current: Question | undefined = visible[currentIdx];
  const isLast = currentIdx === visible.length - 1;

  function setAnswer(id: string, value: AnswerValue) {
    setResponses((r) => ({ ...r, [id]: value }));
  }

  function canAdvance(): boolean {
    if (!current) return false;
    if (!current.required) return true;
    const v = responses[current.id];
    if (current.type === "multi") return Array.isArray(v) && v.length > 0;
    if (v === undefined || v === null || v === "") return false;
    return true;
  }

  function next() {
    if (!canAdvance()) return;
    if (isLast) {
      submit();
    } else {
      setCurrentIdx((i) => Math.min(i + 1, visible.length - 1));
    }
  }

  function prev() {
    setCurrentIdx((i) => Math.max(0, i - 1));
  }

  function submit() {
    setError(null);
    startTransition(async () => {
      const res = await saveIntakeAction(responses);
      if (!res.ok) setError(res.error ?? "Opslaan mislukt.");
    });
  }

  if (!current) {
    return (
      <div className="text-center text-muted-foreground">
        Geen vragen om te tonen.
      </div>
    );
  }

  const pct = progressPercent(responses, current.id);

  return (
    <div>
      <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
        <span>
          Vraag {currentIdx + 1} van {visible.length}
        </span>
        <span>{pct}%</span>
      </div>
      <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-primary"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
          className="mt-10 md:mt-14"
        >
          <h2 className="text-2xl md:text-3xl font-semibold tracking-display">
            {current.prompt}
          </h2>
          {current.hint && (
            <p className="mt-3 text-muted-foreground">{current.hint}</p>
          )}
          <div className="mt-8">
            <QuestionInput
              question={current}
              value={responses[current.id]}
              onChange={(v) => setAnswer(current.id, v)}
            />
          </div>
        </motion.div>
      </AnimatePresence>

      {error && (
        <p className="mt-6 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <div className="mt-10 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={prev}
          disabled={currentIdx === 0 || pending}
          className={cn(
            "inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border transition",
            currentIdx === 0
              ? "opacity-30 cursor-not-allowed"
              : "hover:bg-accent",
          )}
        >
          <ArrowLeft size={16} /> Vorige
        </button>
        <button
          type="button"
          onClick={next}
          disabled={!canAdvance() || pending}
          className={cn(
            "inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary text-primary-foreground font-medium transition",
            (!canAdvance() || pending) && "opacity-60",
          )}
        >
          {pending ? "Bezig..." : isLast ? "Klaar" : "Volgende"}
          {!pending && <ArrowRight size={16} />}
        </button>
      </div>
    </div>
  );
}

function QuestionInput({
  question,
  value,
  onChange,
}: {
  question: Question;
  value: AnswerValue;
  onChange: (v: AnswerValue) => void;
}) {
  if (question.type === "single") return <SingleInput q={question} value={value as string} onChange={onChange} />;
  if (question.type === "multi") return <MultiInput q={question} value={(value as string[]) ?? []} onChange={onChange} />;
  if (question.type === "number") return <NumberFieldInput q={question} value={value as number | undefined} onChange={onChange} />;
  return null;
}

function SingleInput({
  q,
  value,
  onChange,
}: {
  q: SingleChoice;
  value: string | undefined;
  onChange: (v: string) => void;
}) {
  return (
    <div role="radiogroup" className="space-y-3">
      {q.options.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.value)}
            className={cn(
              "w-full text-left p-5 rounded-xl border transition",
              selected
                ? "border-primary bg-primary/5"
                : "border-border bg-card hover:border-foreground/40",
            )}
          >
            <div className="font-medium">{opt.label}</div>
            {opt.description && (
              <div className="mt-1 text-sm text-muted-foreground">
                {opt.description}
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}

function MultiInput({
  q,
  value,
  onChange,
}: {
  q: MultiChoice;
  value: string[];
  onChange: (v: string[]) => void;
}) {
  function toggle(v: string) {
    if (value.includes(v)) onChange(value.filter((x) => x !== v));
    else onChange([...value, v]);
  }
  return (
    <div className="space-y-3">
      {q.options.map((opt) => {
        const selected = value.includes(opt.value);
        return (
          <button
            key={opt.value}
            type="button"
            role="checkbox"
            aria-checked={selected}
            onClick={() => toggle(opt.value)}
            className={cn(
              "w-full text-left p-4 rounded-xl border transition",
              selected
                ? "border-primary bg-primary/5"
                : "border-border bg-card hover:border-foreground/40",
            )}
          >
            <div className="flex items-center gap-3">
              <span
                aria-hidden
                className={cn(
                  "size-5 rounded border-2 grid place-items-center transition",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border",
                )}
              >
                {selected ? "✓" : ""}
              </span>
              <span className="font-medium">{opt.label}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function NumberFieldInput({
  q,
  value,
  onChange,
}: {
  q: NumberInput;
  value: number | undefined;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-baseline gap-3 max-w-xs">
      <input
        type="number"
        inputMode="numeric"
        min={q.min}
        max={q.max}
        value={value ?? ""}
        onChange={(e) => {
          const n = e.target.value === "" ? Number.NaN : Number(e.target.value);
          onChange(Number.isNaN(n) ? (null as unknown as number) : n);
        }}
        className="flex-1 px-4 py-3 text-2xl font-semibold tracking-display rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
      />
      {q.unit && (
        <span className="text-muted-foreground">{q.unit}</span>
      )}
    </div>
  );
}
