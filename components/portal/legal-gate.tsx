"use client";

import { useEffect, useId, useState } from "react";
import { LEGAL_PLACEHOLDER_MARKER, type PreToolGate } from "@/lib/tools/legal-factors";

/**
 * Pre-tool legal-acceptance gate. Blokkeert tool-content tot user de
 * checkbox aanvinkt. Acceptatie wordt per-tool gepersisteerd in localStorage
 * zodat herhaalde bezoeken aan dezelfde tool de modal niet steeds opnieuw
 * tonen. Pre-render (SSR) toont een neutrale "laden"-state om hydratie-flash
 * te vermijden.
 *
 * Tekst in `gate` komt uit /content/legal-factors/*.json. Wanneer de body
 * of acceptLabel nog `[LEGAL_PLACEHOLDER]` is, toont de UI een neutrale
 * fallback-string — geen prompt-injectie van placeholder-tekst aan eindgebruiker.
 */

const STORAGE_PREFIX = "8khb:legal-gate:";

function storageKey(toolSlug: string) {
  return `${STORAGE_PREFIX}${toolSlug}`;
}

function isPlaceholder(s: string): boolean {
  return !s || s.includes(LEGAL_PLACEHOLDER_MARKER);
}

function safeText(s: string, fallback: string): string {
  return isPlaceholder(s) ? fallback : s;
}

export function LegalGate({
  toolSlug,
  gate,
  children,
}: {
  toolSlug: string;
  gate: PreToolGate;
  children: React.ReactNode;
}) {
  const [accepted, setAccepted] = useState<"unknown" | "yes" | "no">("unknown");
  const [checked, setChecked] = useState(false);
  const checkboxId = useId();

  useEffect(() => {
    const stored = window.localStorage.getItem(storageKey(toolSlug));
    setAccepted(stored ? "yes" : "no");
  }, [toolSlug]);

  if (accepted === "unknown") {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 animate-pulse">
        <div className="h-4 w-1/3 bg-muted rounded" />
        <div className="mt-4 h-3 w-2/3 bg-muted rounded" />
      </div>
    );
  }

  if (accepted === "yes") {
    return <>{children}</>;
  }

  function accept() {
    window.localStorage.setItem(storageKey(toolSlug), new Date().toISOString());
    setAccepted("yes");
  }

  return (
    <div className="rounded-2xl border border-primary/30 bg-card p-6 md:p-8 max-w-3xl">
      <p className="text-eyebrow text-primary mb-3">Voor je begint</p>
      <h2 className="text-2xl font-semibold tracking-display">
        {safeText(gate.title, "Lees dit eerst")}
      </h2>
      <div className="mt-4 text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
        {safeText(
          gate.body,
          "Toelichting wordt binnenkort toegevoegd. Tot die tijd: deze tool geeft signalen voor verdere bespreking met een advocaat, geen juridisch advies.",
        )}
      </div>
      <div className="mt-6 flex items-start gap-3">
        <input
          id={checkboxId}
          type="checkbox"
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
          className="mt-1 h-4 w-4 accent-[color:var(--color-primary)]"
        />
        <label htmlFor={checkboxId} className="text-sm leading-relaxed cursor-pointer">
          {safeText(
            gate.acceptLabel,
            "Ik begrijp dat dit geen juridisch advies is en dat ik voor mijn specifieke situatie een advocaat raadpleeg.",
          )}
        </label>
      </div>
      <div className="mt-6">
        <button
          type="button"
          disabled={!checked}
          onClick={accept}
          className="inline-flex items-center px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Doorgaan naar de tool
        </button>
      </div>
    </div>
  );
}

/** Reset acceptance for a tool — exposed for testing / "reset"-button. */
export function resetLegalGate(toolSlug: string) {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(storageKey(toolSlug));
}
