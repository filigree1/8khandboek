"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App error:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground px-6 py-20 text-center">
      <p className="text-eyebrow text-destructive">Er ging iets mis</p>
      <h1 className="mt-3 text-3xl md:text-5xl font-semibold tracking-display">
        Pagina kon niet geladen worden
      </h1>
      <p className="mt-4 text-muted-foreground max-w-md">
        Probeer het opnieuw. Als dit blijft gebeuren, mail{" "}
        <a
          href="mailto:andre@8khandboek.nl"
          className="underline text-foreground"
        >
          andre@8khandboek.nl
        </a>
        .
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition"
        >
          Opnieuw proberen
        </button>
        <Link
          href="/"
          className="inline-flex items-center px-6 py-3 rounded-full border border-border hover:bg-accent transition"
        >
          Naar de hoofdpagina
        </Link>
      </div>
      {error.digest && (
        <p className="mt-12 text-xs text-muted-foreground">
          Fout-id: {error.digest}
        </p>
      )}
    </div>
  );
}
