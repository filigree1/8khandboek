import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata = { title: "Inloggen" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next = "/dashboard" } = await searchParams;
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-display">Inloggen</h1>
      <p className="mt-2 text-muted-foreground">
        Welkom terug. Vul je gegevens in om door te gaan.
      </p>
      <LoginForm next={next} />
      <div className="mt-6 text-sm text-muted-foreground flex flex-col gap-2">
        <Link href="/forgot-password" className="hover:text-foreground">
          Wachtwoord vergeten?
        </Link>
        <Link href="/pricing" className="hover:text-foreground">
          Nog geen account? Bekijk de pricing.
        </Link>
      </div>
    </div>
  );
}
