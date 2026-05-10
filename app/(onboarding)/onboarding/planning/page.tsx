import { redirect } from "next/navigation";
import { requireAuthRaw } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";
import { CHAPTERS } from "@/content/chapters";
import {
  ZONE_LABELS,
  ZONE_DESCRIPTIONS,
  PACE_LABELS,
  PACE_DESCRIPTIONS,
  type Zone,
  type Pace,
} from "@/lib/intake/engine";
import { PaceConfirm } from "./pace-confirm";

export const metadata = { title: "Jouw planning" };

interface PlanItemRow {
  chapterId: string;
  rank: number;
  reason: string;
}

interface RoutingResult {
  plan_items?: PlanItemRow[];
}

export default async function PlanningPage() {
  const { user } = await requireAuthRaw();
  const supabase = await createClient();
  const { data: row } = await supabase
    .from("questionnaire_responses")
    .select("zone_diagnosis, recommended_pace, recommended_chapters, routing_result")
    .eq("user_id", user.id)
    .order("completed_at", { ascending: false })
    .limit(1)
    .single();

  if (!row) {
    redirect("/onboarding/intake");
  }

  const zone = row.zone_diagnosis as Zone;
  const suggestedPace = row.recommended_pace as Pace;
  const chapterIds = (row.recommended_chapters as string[] | null) ?? [];
  const planItems =
    ((row.routing_result as RoutingResult)?.plan_items ?? []) as PlanItemRow[];

  return (
    <>
      <p className="text-eyebrow text-primary mb-3">Stap 2 van 2</p>
      <h1 className="text-3xl md:text-4xl font-semibold tracking-display">
        Jouw persoonlijke planning
      </h1>

      <section className="mt-10 rounded-2xl border border-border bg-card p-8">
        <p className="text-eyebrow text-muted-foreground">Diagnose</p>
        <h2 className="mt-2 text-xl font-semibold tracking-display">
          {ZONE_LABELS[zone]}
        </h2>
        <p className="mt-3 text-muted-foreground leading-relaxed">
          {ZONE_DESCRIPTIONS[zone]}
        </p>
      </section>

      <section className="mt-8">
        <p className="text-eyebrow text-muted-foreground mb-4">Suggestie tempo</p>
        <PaceConfirm suggested={suggestedPace} />
      </section>

      <section className="mt-12">
        <p className="text-eyebrow text-muted-foreground mb-4">
          Aanbevolen volgorde ({chapterIds.length} hoofdstukken)
        </p>
        <ol className="space-y-3">
          {planItems.map((item) => {
            const chapter = CHAPTERS.find((c) => c.id === item.chapterId);
            if (!chapter) return null;
            return (
              <li
                key={item.chapterId}
                className="flex items-start gap-4 p-4 rounded-xl border border-border bg-card"
              >
                <span className="shrink-0 text-lg font-semibold tracking-display text-muted-foreground w-6">
                  {item.rank}
                </span>
                <div>
                  <div className="font-medium">
                    {chapter.title}
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    {item.reason || chapter.description}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}

export { PACE_LABELS, PACE_DESCRIPTIONS };
