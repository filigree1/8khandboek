"use client";

import { useState } from "react";
import { FormInput } from "@/components/auth/form-input";
import { signupAction } from "../actions";

export function WelkomForm({
  email,
  sessionId,
}: {
  email: string;
  sessionId: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    const res = await signupAction(formData);
    setLoading(false);
    if (!res.ok) setError(res.error ?? "Account aanmaken mislukt.");
  }

  return (
    <form action={onSubmit} className="mt-8 space-y-5">
      <input type="hidden" name="session_id" value={sessionId} />
      <FormInput
        label="Email"
        name="email"
        type="email"
        defaultValue={email}
        readOnly={!!email}
        required
        hint={email ? "Uit je aankoop overgenomen." : undefined}
      />
      <FormInput
        label="Naam"
        name="full_name"
        type="text"
        autoComplete="name"
        hint="Optioneel"
      />
      <FormInput
        label="Wachtwoord"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        hint="Minimaal 8 tekens. Gebruik iets dat je niet ergens anders gebruikt."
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
        {loading ? "Account aanmaken..." : "Account aanmaken"}
      </button>
    </form>
  );
}
