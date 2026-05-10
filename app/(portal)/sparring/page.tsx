import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";
import { env } from "@/lib/env";

export const metadata = { title: "Sparring" };

export default async function SparringPage() {
  const { user, profile } = await requireAuth();
  if (profile.tier !== "premium") redirect("/dashboard");

  const supabase = await createClient();
  const { data: bookings } = await supabase
    .from("sparring_bookings")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const calendlyUrl = env.NEXT_PUBLIC_CALENDLY_URL;

  return (
    <div className="max-w-4xl">
      <p className="text-eyebrow text-primary">Sparring</p>
      <h1 className="mt-2 text-3xl md:text-4xl font-semibold tracking-display">
        Plan je 1-op-1 met Andre
      </h1>
      <p className="mt-3 text-muted-foreground max-w-2xl">
        60 minuten, via videocall. Kom met een onderwerp of laat het ontstaan.
        Voor gesprek met curator, doorstart-bod, persoonlijke aansprakelijkheid,
        of wat je maar wilt bespreken.
      </p>

      <div className="mt-10 rounded-2xl border border-border bg-card p-2 overflow-hidden">
        {calendlyUrl ? (
          <iframe
            src={calendlyUrl}
            title="Plan je sparring"
            className="w-full min-h-[720px] border-0"
          />
        ) : (
          <div className="p-10 text-center text-muted-foreground">
            <p>De agenda komt binnenkort beschikbaar.</p>
            <p className="mt-3 text-sm">
              Voor nu kun je een mail sturen naar{" "}
              <Link
                href="mailto:andre@8khandboek.nl"
                className="underline text-foreground"
              >
                andre@8khandboek.nl
              </Link>{" "}
              om een afspraak in te plannen.
            </p>
          </div>
        )}
      </div>

      {bookings && bookings.length > 0 && (
        <section className="mt-12">
          <p className="text-eyebrow text-muted-foreground mb-4">
            Geplande sessies
          </p>
          <ul className="space-y-3">
            {bookings.map((b) => (
              <li
                key={b.id}
                className="rounded-xl border border-border bg-card p-5 flex items-baseline justify-between"
              >
                <span>
                  {b.scheduled_at
                    ? new Date(b.scheduled_at).toLocaleString("nl-NL", {
                        dateStyle: "long",
                        timeStyle: "short",
                      })
                    : "Nog te plannen"}
                </span>
                <span className="text-xs uppercase tracking-wider text-muted-foreground">
                  {b.status}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
