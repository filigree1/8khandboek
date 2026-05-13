"use client";

import { useState } from "react";

export function DeleteAccountButton() {
  const [state, setState] = useState<"idle" | "confirm" | "deleting" | "error">(
    "idle",
  );
  const [error, setError] = useState<string | null>(null);

  async function performDelete() {
    setState("deleting");
    setError(null);
    try {
      const res = await fetch("/api/account/delete", { method: "POST" });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as {
          failed?: string[];
        };
        throw new Error(
          body.failed?.length
            ? `Niet alle data kon worden verwijderd: ${body.failed.join(", ")}. Mail andre@8khandboek.nl.`
            : "Verwijderen mislukt. Probeer het opnieuw of mail andre@8khandboek.nl.",
        );
      }
      window.location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Onbekende fout.");
      setState("error");
    }
  }

  if (state === "idle") {
    return (
      <button
        type="button"
        onClick={() => setState("confirm")}
        className="text-sm text-destructive hover:underline underline-offset-4"
      >
        Account verwijderen
      </button>
    );
  }

  return (
    <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 space-y-3">
      <p className="text-sm font-medium">
        Weet je zeker dat je je account wilt verwijderen?
      </p>
      <p className="text-sm text-muted-foreground">
        Alle voortgang, reflecties en chat-historie worden permanent gewist.
        Aankoopgegevens blijven 7 jaar bewaard (boekhoudplicht), zonder
        koppeling aan jouw persoon. Deze actie kan niet ongedaan worden gemaakt.
      </p>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={performDelete}
          disabled={state === "deleting"}
          className="px-4 py-2 rounded-full bg-destructive text-destructive-foreground text-sm font-medium disabled:opacity-60"
        >
          {state === "deleting" ? "Bezig..." : "Ja, verwijder"}
        </button>
        <button
          type="button"
          onClick={() => {
            setState("idle");
            setError(null);
          }}
          disabled={state === "deleting"}
          className="px-4 py-2 rounded-full border border-border text-sm hover:bg-accent disabled:opacity-60"
        >
          Annuleren
        </button>
      </div>
    </div>
  );
}
