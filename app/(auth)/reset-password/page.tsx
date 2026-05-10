import { ResetForm } from "./reset-form";

export const metadata = { title: "Nieuw wachtwoord" };

export default function ResetPasswordPage() {
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-display">
        Nieuw wachtwoord
      </h1>
      <p className="mt-2 text-muted-foreground">
        Kies een nieuw wachtwoord. Daarna word je direct ingelogd.
      </p>
      <ResetForm />
    </div>
  );
}
