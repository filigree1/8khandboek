import Link from "next/link";
import { requireAuth } from "@/lib/supabase/profile";
import { logoutAction } from "@/app/(auth)/actions";
import { TIERS } from "@/lib/config";
import { LogoutButton } from "./logout-button";
import { DeleteAccountButton } from "./delete-account-button";

export const metadata = { title: "Profiel" };

export default async function ProfielPage() {
  const { user, profile } = await requireAuth();
  const tier = profile.tier;

  return (
    <div className="max-w-2xl">
      <p className="text-eyebrow text-muted-foreground">Profiel</p>
      <h1 className="mt-2 text-3xl md:text-4xl font-semibold tracking-display">
        Account
      </h1>

      <section className="mt-10 rounded-2xl border border-border bg-card p-6 divide-y divide-border">
        <Row label="Email" value={user.email} />
        <Row label="Naam" value={profile.full_name ?? "Niet ingesteld"} />
        <Row
          label="Tier"
          value={tier ? TIERS[tier].name : "Geen toegang"}
        />
        <Row
          label="Pace-keuze"
          value={profile.pace_choice ?? "Nog niet gekozen"}
        />
        <Row
          label="Chat-vragen"
          value={`${profile.chat_questions_used} gebruikt van ${profile.chat_questions_limit + profile.chat_extra_questions_purchased}`}
        />
      </section>

      {tier === "basis" && (
        <section className="mt-10">
          <div className="rounded-2xl border border-foreground bg-foreground text-background p-6">
            <h2 className="text-xl font-semibold tracking-display">
              Upgrade naar Premium
            </h2>
            <p className="mt-2 text-background/70">
              Betaal het verschil (€500). Krijg 60 minuten sparring met Andre,
              meer chat-vragen, en privé email-toegang.
            </p>
            <Link
              href="/profiel/upgrade"
              className="mt-6 inline-flex items-center px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
            >
              Naar upgrade
            </Link>
          </div>
        </section>
      )}

      <section className="mt-10 pt-10 border-t border-border flex flex-col gap-6">
        <LogoutButton action={logoutAction} />
        <DeleteAccountButton />
      </section>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-4">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
