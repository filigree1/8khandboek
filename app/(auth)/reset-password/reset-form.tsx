"use client";

import { useState } from "react";
import { FormInput } from "@/components/auth/form-input";
import { resetPasswordAction } from "../actions";

export function ResetForm() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    const res = await resetPasswordAction(formData);
    setLoading(false);
    if (!res.ok) setError(res.error ?? "Wachtwoord wijzigen mislukt.");
  }

  return (
    <form action={onSubmit} className="mt-8 space-y-5">
      <FormInput
        label="Nieuw wachtwoord"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        hint="Minimaal 8 tekens."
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
        {loading ? "Bezig..." : "Wachtwoord opslaan"}
      </button>
    </form>
  );
}
