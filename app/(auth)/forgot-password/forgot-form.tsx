"use client";

import { useState } from "react";
import { FormInput } from "@/components/auth/form-input";
import { forgotPasswordAction } from "../actions";

export function ForgotForm() {
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    const res = await forgotPasswordAction(formData);
    setLoading(false);
    if (res.ok) setSent(true);
    else setError(res.error ?? "Versturen mislukt.");
  }

  if (sent) {
    return (
      <div className="mt-8 p-6 rounded-2xl border border-border bg-card">
        <p className="font-medium">Check je email.</p>
        <p className="mt-2 text-muted-foreground text-sm">
          Als er een account bestaat met dit emailadres, krijg je binnen enkele
          minuten een link.
        </p>
      </div>
    );
  }

  return (
    <form action={onSubmit} className="mt-8 space-y-5">
      <FormInput
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
      />
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={loading}
        className="w-full px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-60"
      >
        {loading ? "Bezig..." : "Stuur reset-link"}
      </button>
    </form>
  );
}
