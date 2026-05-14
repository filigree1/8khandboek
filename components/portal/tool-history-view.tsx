"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { deleteToolResult } from "@/lib/tools/save";
import { summariseToolResult } from "@/lib/tools/history-summary";
import type { ToolResult } from "@/types/database";

/**
 * Gedeelde historie-lijst voor tool-resultaten. Eén client-component die
 * elke per-tool /historie-pagina rendert. Delete gaat via server action
 * (RLS + user_id-filter dubbel afgeschermd); na succes verdwijnt de rij
 * lokaal zonder full reload.
 *
 * "Opnieuw doen" linkt naar `${toolHref}?restore=${id}` — de tool-server
 * leest die param en hydrateert de wizard met de opgeslagen inputs.
 */
export function ToolHistoryView({
  toolName,
  toolLabel,
  toolHref,
  initialResults,
}: {
  toolName: string;
  toolLabel: string;
  toolHref: string;
  initialResults: ToolResult[];
}) {
  const [results, setResults] = useState(initialResults);

  if (results.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-muted/40 p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Je hebt nog geen {toolLabel.toLowerCase()} opgeslagen. Zodra je de
          tool gebruikt, verschijnt elke run hier automatisch.
        </p>
        <Link
          href={toolHref}
          className="mt-4 inline-flex items-center px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Start de tool
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {results.map((r) => (
        <HistoryRow
          key={r.id}
          result={r}
          toolName={toolName}
          toolHref={toolHref}
          onDeleted={(id) => setResults((rs) => rs.filter((x) => x.id !== id))}
        />
      ))}
    </ul>
  );
}

function HistoryRow({
  result,
  toolName,
  toolHref,
  onDeleted,
}: {
  result: ToolResult;
  toolName: string;
  toolHref: string;
  onDeleted: (id: string) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [state, setState] = useState<"idle" | "deleting" | "error">("idle");
  const [, startTransition] = useTransition();

  const date = new Date(result.created_at).toLocaleString("nl-NL", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const summary = summariseToolResult(toolName, result.outputs);

  function remove() {
    setState("deleting");
    startTransition(async () => {
      const res = await deleteToolResult(result.id);
      if (res.ok) {
        onDeleted(result.id);
      } else {
        setState("error");
      }
    });
  }

  return (
    <li className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-sm font-medium">{summary}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {date}
            {result.tool_version ? ` · ${result.tool_version}` : null}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`${toolHref}?restore=${result.id}`}
            className="px-4 py-2 rounded-full border border-border text-sm font-medium hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Opnieuw doen
          </Link>
          {confirming ? (
            <>
              <button
                type="button"
                onClick={remove}
                disabled={state === "deleting"}
                className="px-4 py-2 rounded-full bg-destructive text-white text-sm font-medium hover:bg-destructive/90 transition disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {state === "deleting" ? "Verwijderen…" : "Bevestig"}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="px-3 py-2 rounded-full text-sm text-muted-foreground hover:text-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Annuleer
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="px-4 py-2 rounded-full text-sm text-muted-foreground hover:text-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Verwijderen
            </button>
          )}
        </div>
      </div>
      {state === "error" && (
        <p className="mt-3 text-sm text-destructive" role="alert">
          Verwijderen mislukt. Probeer het opnieuw.
        </p>
      )}
    </li>
  );
}
