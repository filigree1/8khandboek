"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { submitToolFeedback } from "@/lib/tools/feedback";

/**
 * Beta-feedback widget — floating bottom-right button op tool result-pages.
 * Open een modal met rating (1-5 sterren), comment, en optioneel email.
 *
 * Mount alleen wanneer `lib/tools/config.ts → isFeedbackEnabledFor(slug)` true is.
 *
 * Submit gaat via `submitToolFeedback` server action. RLS forceert dat de
 * geauthenticeerde user enkel eigen rijen kan inserten.
 */
export function FeedbackWidget({
  toolSlug,
  toolVersion = "v1",
}: {
  toolSlug: string;
  toolVersion?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Feedback geven over deze tool"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-4 py-2.5 text-sm font-medium shadow-lg hover:bg-primary/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span aria-hidden>💬</span>
        <span>Feedback</span>
      </button>
      {open && (
        <FeedbackDialog
          toolSlug={toolSlug}
          toolVersion={toolVersion}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

function FeedbackDialog({
  toolSlug,
  toolVersion,
  onClose,
}: {
  toolSlug: string;
  toolVersion: string;
  onClose: () => void;
}) {
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [state, setState] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const commentId = useId();
  const emailId = useId();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function submit() {
    if (rating === null) {
      setError("Geef eerst een score.");
      return;
    }
    setError(null);
    setState("submitting");
    startTransition(async () => {
      const res = await submitToolFeedback({
        toolSlug,
        toolVersion,
        rating,
        comment,
        contactEmail,
      });
      if (res.ok) {
        setState("done");
        window.setTimeout(onClose, 1800);
      } else {
        setState("error");
        setError(res.error ?? "Versturen mislukt. Probeer opnieuw.");
      }
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Tool-feedback"
    >
      <button
        type="button"
        aria-label="Sluit feedback-dialog"
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
        {state === "done" ? (
          <div className="text-center py-6">
            <p className="text-eyebrow text-primary mb-2">Dank</p>
            <p className="text-base">We lezen alle feedback en gebruiken dit om de tool te verbeteren.</p>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-eyebrow text-primary mb-1">Feedback</p>
                <h2 className="text-xl font-semibold tracking-display">
                  Hoe was deze tool?
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Sluiten"
                className="text-muted-foreground hover:text-foreground text-2xl leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full px-2"
              >
                ×
              </button>
            </div>

            <fieldset className="mt-5">
              <legend className="text-sm text-muted-foreground mb-2">Score (1 = slecht, 5 = goed)</legend>
              <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={rating === n}
                    onClick={() => setRating(n)}
                    className={`h-10 w-10 rounded-full text-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      rating !== null && n <= rating
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/70"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-5">
              <label htmlFor={commentId} className="text-sm font-medium block mb-1.5">
                Wat kon beter? (optioneel)
              </label>
              <textarea
                id={commentId}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                placeholder="Bijvoorbeeld: een input was onduidelijk, of een uitkomst voelde verkeerd."
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                maxLength={2000}
              />
            </div>

            <div className="mt-4">
              <label htmlFor={emailId} className="text-sm font-medium block mb-1.5">
                Email (optioneel — alleen als wij je terug mogen mailen)
              </label>
              <input
                id={emailId}
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="jij@bedrijf.nl"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                maxLength={255}
              />
            </div>

            {error && (
              <p className="mt-3 text-sm text-destructive" role="alert">
                {error}
              </p>
            )}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full border border-border text-sm font-medium hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Annuleer
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={state === "submitting"}
                className="px-5 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {state === "submitting" ? "Versturen…" : "Verstuur feedback"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
