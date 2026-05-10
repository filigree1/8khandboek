import Link from "next/link";
import { requireAuth } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";
import { CHAPTERS } from "@/content/chapters";

export const metadata = { title: "Reflecties" };

export default async function ReflectiesPage() {
  const { user } = await requireAuth();
  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("chapter_progress")
    .select("chapter_id, reflection, last_viewed, share_reflection_with_andre")
    .eq("user_id", user.id)
    .not("reflection", "is", null)
    .order("last_viewed", { ascending: false });

  const reflections = rows ?? [];

  return (
    <div className="max-w-3xl">
      <p className="text-eyebrow text-muted-foreground">Reflecties</p>
      <h1 className="mt-2 text-3xl md:text-4xl font-semibold tracking-display">
        Wat je hebt opgeschreven
      </h1>
      <p className="mt-3 text-muted-foreground max-w-2xl">
        Alle reflecties die je per hoofdstuk hebt vastgelegd. Privé, tenzij
        je expliciet hebt aangevinkt dat een reflectie gedeeld mag worden voor
        sparring.
      </p>

      {reflections.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <p className="text-muted-foreground">
            Je hebt nog geen reflecties. Aan het eind van elk hoofdstuk kun je
            iets opschrijven — dat verschijnt hier terug.
          </p>
        </div>
      ) : (
        <ul className="mt-10 space-y-6">
          {reflections.map((r) => {
            const chapter = CHAPTERS.find((c) => c.id === r.chapter_id);
            return (
              <li
                key={r.chapter_id}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-semibold tracking-display">
                    {chapter
                      ? `Hoofdstuk ${chapter.number}: ${chapter.title}`
                      : r.chapter_id}
                  </h3>
                  {r.share_reflection_with_andre && (
                    <span className="text-xs uppercase tracking-wider text-primary">
                      gedeeld
                    </span>
                  )}
                </div>
                <p className="mt-3 whitespace-pre-line text-muted-foreground leading-relaxed">
                  {r.reflection}
                </p>
                <Link
                  href={`/programma/${r.chapter_id}`}
                  className="mt-4 inline-block text-sm text-primary hover:underline"
                >
                  Hoofdstuk openen →
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
