import { requireAuth } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";
import { CHAPTERS, PHASE_LABEL } from "@/content/chapters";
import Link from "next/link";

export const metadata = { title: "Programma" };

export default async function ProgrammaPage() {
  const { user } = await requireAuth();
  const supabase = await createClient();
  const { data: progressRows } = await supabase
    .from("chapter_progress")
    .select("chapter_id, status")
    .eq("user_id", user.id);
  const progressMap = new Map<string, string>(
    (progressRows ?? []).map((r) => [r.chapter_id, r.status as string]),
  );

  // Group by phase
  const grouped = new Map<string, typeof CHAPTERS>();
  for (const c of CHAPTERS) {
    if (!grouped.has(c.phase)) grouped.set(c.phase, []);
    grouped.get(c.phase)!.push(c);
  }

  return (
    <div className="max-w-4xl">
      <p className="text-eyebrow text-muted-foreground">Programma</p>
      <h1 className="mt-2 text-3xl md:text-4xl font-semibold tracking-display">
        Alle hoofdstukken
      </h1>
      <p className="mt-3 text-muted-foreground max-w-2xl">
        Volg de volgorde, of spring naar het hoofdstuk dat past bij waar je
        nu bent. Voortgang houden we automatisch bij.
      </p>

      <div className="mt-12 space-y-12">
        {[...grouped.entries()].map(([phase, chapters]) => (
          <section key={phase}>
            <p className="text-eyebrow text-primary mb-6">
              {PHASE_LABEL[phase as keyof typeof PHASE_LABEL]}
            </p>
            <ul className="space-y-3">
              {chapters.map((c) => {
                const status = progressMap.get(c.id) ?? "niet_begonnen";
                return (
                  <li key={c.id}>
                    <Link
                      href={`/programma/${c.id}`}
                      className="flex items-start gap-4 p-5 rounded-xl border border-border bg-card hover:border-primary transition-colors"
                    >
                      <span className="shrink-0 text-2xl font-semibold tracking-display text-muted-foreground w-8">
                        {String(c.number).padStart(2, "0")}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-4">
                          <h3 className="font-semibold tracking-display">
                            {c.title}
                          </h3>
                          <StatusBadge status={status} />
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                          {c.description}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "gelezen") {
    return (
      <span className="shrink-0 text-xs uppercase tracking-wider text-primary">
        Gelezen
      </span>
    );
  }
  if (status === "mee_bezig") {
    return (
      <span className="shrink-0 text-xs uppercase tracking-wider text-muted-foreground">
        Mee bezig
      </span>
    );
  }
  return null;
}
