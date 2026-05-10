"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { saveReflectionAction } from "./actions";

export function ReflectionForm({
  chapterId,
  initialReflection,
  initialShared,
}: {
  chapterId: string;
  initialReflection: string;
  initialShared: boolean;
}) {
  const [reflection, setReflection] = useState(initialReflection);
  const [shared, setShared] = useState(initialShared);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<number | null>(null);

  // Debounced autosave on change
  useEffect(() => {
    if (
      reflection === initialReflection &&
      shared === initialShared
    ) {
      return;
    }
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(async () => {
      setStatus("saving");
      const res = await saveReflectionAction(chapterId, reflection, shared);
      if (res.ok) {
        setStatus("saved");
        window.setTimeout(() => setStatus("idle"), 1800);
      } else {
        setStatus("error");
        setError(res.error ?? "Opslaan mislukt.");
      }
    }, 1000);
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [reflection, shared, chapterId, initialReflection, initialShared]);

  return (
    <div>
      <textarea
        value={reflection}
        onChange={(e) => setReflection(e.target.value)}
        placeholder="Schrijf hier wat je opvalt, wat je raakt, wat je gaat doen…"
        rows={6}
        className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-y leading-relaxed"
      />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-3 cursor-pointer text-sm">
          <span
            className={cn(
              "size-5 rounded border-2 grid place-items-center transition",
              shared
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border",
            )}
          >
            {shared && <Check size={12} />}
          </span>
          <span className="text-muted-foreground">
            Mag Andre deze reflectie inzien voor sparring (Premium)
          </span>
          <input
            type="checkbox"
            className="sr-only"
            checked={shared}
            onChange={(e) => setShared(e.target.checked)}
          />
        </label>
        <span className="text-sm text-muted-foreground" aria-live="polite">
          {status === "saving" && "Opslaan…"}
          {status === "saved" && "Opgeslagen"}
          {status === "error" && (
            <span className="text-destructive">{error}</span>
          )}
        </span>
      </div>
    </div>
  );
}
