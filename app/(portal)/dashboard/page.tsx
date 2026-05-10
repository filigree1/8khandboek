import Link from "next/link";
import { ArrowRight, BookOpen, MessageCircle, Wrench } from "lucide-react";
import { requireAuth } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";
import { CHAPTERS } from "@/content/chapters";
import { TIERS } from "@/lib/config";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { user, profile } = await requireAuth();
  const supabase = await createClient();
  const { data: progressRows } = await supabase
    .from("chapter_progress")
    .select("chapter_id, status")
    .eq("user_id", user.id);

  const gelezenCount =
    progressRows?.filter((r) => r.status === "gelezen").length ?? 0;
  const totalChapters = CHAPTERS.length;
  const progressPct = Math.round((gelezenCount / totalChapters) * 100);
  const firstName = profile.full_name?.split(" ")[0] ?? "";

  return (
    <div className="max-w-5xl">
      <div className="flex items-baseline justify-between">
        <div>
          <p className="text-eyebrow text-muted-foreground">Dashboard</p>
          <h1 className="mt-2 text-3xl md:text-4xl font-semibold tracking-display">
            Welkom terug{firstName ? `, ${firstName}` : ""}
          </h1>
        </div>
        {profile.tier && (
          <span className="text-xs uppercase tracking-wider text-muted-foreground">
            {TIERS[profile.tier].name}
          </span>
        )}
      </div>

      {/* Progress widget */}
      <section className="mt-10 grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2 rounded-2xl border border-border bg-card p-8">
          <div className="flex items-baseline justify-between">
            <p className="text-eyebrow text-muted-foreground">Voortgang</p>
            <span className="text-sm text-muted-foreground">
              {gelezenCount} van {totalChapters}
            </span>
          </div>
          <div className="mt-4 h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            {progressPct === 0
              ? "Je hebt nog geen hoofdstukken gelezen. Begin bij hoofdstuk 1."
              : progressPct < 100
              ? `${progressPct}% klaar. Houd het tempo aan dat bij je past.`
              : "Je hebt alle hoofdstukken doorlopen. Ga terug voor reflectie of nieuwe vragen."}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-8">
          <p className="text-eyebrow text-muted-foreground">Chat-vragen</p>
          <div className="mt-3 text-3xl font-semibold tracking-display">
            {Math.max(
              0,
              profile.chat_questions_limit +
                profile.chat_extra_questions_purchased -
                profile.chat_questions_used,
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            van {profile.chat_questions_limit + profile.chat_extra_questions_purchased} over
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            Vandaag gebruikt: {profile.daily_chat_count} /{" "}
            {profile.tier === "premium" ? 20 : 5}
          </p>
        </div>
      </section>

      {/* Sparring CTA for Premium */}
      {profile.tier === "premium" && (
        <section className="mt-10 rounded-2xl border border-foreground bg-foreground text-background p-8">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-md">
              <p className="text-eyebrow text-background/60">Premium</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-display">
                Plan je 1-op-1 sparring met Andre
              </h2>
              <p className="mt-2 text-background/70">
                60 minuten. Bereid een onderwerp voor of laat het ontstaan.
              </p>
            </div>
            <Link
              href="/sparring"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
            >
              Naar sparring <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      )}

      {/* Quick links */}
      <section className="mt-12">
        <p className="text-eyebrow text-muted-foreground mb-6">Snel naar</p>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            {
              href: "/programma",
              icon: BookOpen,
              title: "Hoofdstukken",
              body: "Lees waar je was gebleven of start een nieuw hoofdstuk.",
            },
            {
              href: "/tools",
              icon: Wrench,
              title: "Tools",
              body: "Cashflow, schulden, route. Vul je situatie in.",
            },
            {
              href: "/programma#chat",
              icon: MessageCircle,
              title: "Chat",
              body: "Stel een vraag aan de chatbot. Antwoorden uit het handboek.",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="rounded-2xl border border-border bg-card p-6 hover:border-primary transition-colors block group"
              >
                <Icon className="size-5 text-muted-foreground group-hover:text-primary transition-colors" />
                <h3 className="mt-4 text-lg font-semibold tracking-display">
                  {card.title}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{card.body}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
