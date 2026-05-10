import Link from "next/link";
import { ForgotForm } from "./forgot-form";

export const metadata = { title: "Wachtwoord vergeten" };

export default function ForgotPasswordPage() {
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-display">
        Wachtwoord vergeten
      </h1>
      <p className="mt-2 text-muted-foreground">
        Vul je emailadres in. We sturen je een link om een nieuw wachtwoord in
        te stellen.
      </p>
      <ForgotForm />
      <div className="mt-6 text-sm">
        <Link href="/login" className="text-muted-foreground hover:text-foreground">
          Toch terug naar inloggen
        </Link>
      </div>
    </div>
  );
}
