import Link from "next/link";
import { getProfile } from "@/lib/supabase/profile";

export const metadata = { title: "Welkom" };

export default async function OnboardingWelcomePage() {
  const ctx = await getProfile();
  const firstName = ctx?.profile.full_name?.split(" ")[0] ?? "";

  return (
    <>
      <p className="text-eyebrow text-primary mb-3">Welkom{firstName ? `, ${firstName}` : ""}</p>
      <h1 className="text-3xl md:text-5xl font-semibold tracking-display">
        Voordat je begint.
      </h1>

      {/* Video placeholder — Andre voegt later een 1-2 min welkomst-video toe */}
      <div className="mt-10 aspect-video rounded-2xl border border-border bg-card flex items-center justify-center text-muted-foreground">
        <div className="text-center px-6">
          <p className="text-sm uppercase tracking-wider">Video komt hier</p>
          <p className="mt-2 text-xs">1-2 minuten welkomst van Andre.</p>
        </div>
      </div>

      <div className="mt-10 space-y-5 text-lg text-muted-foreground leading-relaxed">
        <p>
          Drie dingen die je moet weten voordat je begint:
        </p>
        <ol className="space-y-4 list-decimal pl-6">
          <li>
            Je gaat zo een intake doen. Vijftien tot twintig vragen. Dat geeft
            mij geen marketing-data — het bouwt jouw persoonlijke planning.
          </li>
          <li>
            Je hoeft niet alle hoofdstukken te lezen. Op basis van wat je
            invult krijg je een selectie die past bij jouw situatie en het
            tempo dat bij je past.
          </li>
          <li>
            Je antwoorden en reflecties zijn privé. Niemand leest mee, ook ik
            niet, tenzij je daar bij specifieke reflecties expliciet voor kiest.
          </li>
        </ol>
      </div>

      <div className="mt-12 flex flex-wrap gap-4">
        <Link
          href="/onboarding/intake"
          className="inline-flex items-center px-7 py-3.5 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
        >
          Start de intake
        </Link>
      </div>
    </>
  );
}
