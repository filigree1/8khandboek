"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "dark" | "outline";

export function CheckoutButton({
  productKey,
  variant = "primary",
  className,
  children,
}: {
  productKey: string;
  variant?: Variant;
  className?: string;
  children: React.ReactNode;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function go() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_key: productKey }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout starten mislukt.");
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error("Geen checkout-url ontvangen.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Onbekende fout.");
      setLoading(false);
    }
  }

  const variantClasses: Record<Variant, string> = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90",
    dark: "bg-foreground text-background hover:bg-foreground/90",
    outline: "border border-border hover:bg-accent",
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={go}
        disabled={loading}
        className={cn(
          "inline-flex justify-center items-center px-6 py-3.5 rounded-full font-medium transition-colors w-full disabled:opacity-60",
          variantClasses[variant],
          className,
        )}
      >
        {loading ? "Bezig..." : children}
      </button>
      {error && (
        <p className="text-sm text-destructive text-center" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
