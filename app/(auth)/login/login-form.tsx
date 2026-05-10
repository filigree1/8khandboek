"use client";

import { useState } from "react";
import { FormInput } from "@/components/auth/form-input";
import { loginAction } from "../actions";

export function LoginForm({ next }: { next: string }) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    const res = await loginAction(formData);
    setLoading(false);
    if (!res.ok) setError(res.error ?? "Login mislukt.");
  }

  return (
    <form action={onSubmit} className="mt-8 space-y-5">
      <input type="hidden" name="next" value={next} />
      <FormInput
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
      />
      <FormInput
        label="Wachtwoord"
        name="password"
        type="password"
        autoComplete="current-password"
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
        {loading ? "Bezig..." : "Inloggen"}
      </button>
    </form>
  );
}
