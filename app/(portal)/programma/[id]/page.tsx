import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { requireAuth } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";
import { CHAPTERS, PHASE_LABEL } from "@/content/chapters";
import { loadChapterContent } from "@/content/chapters/loader";
import { ReflectionForm } from "./reflection-form";
import { ProgressControls } from "./progress-controls";
import { ToolSlot } from "./tool-slot";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const chapter = CHAPTERS.find((c) => c.id === id);
  return { title: chapter ? `H${chapter.number} · ${chapter.title}` : "Hoofdstuk" };
}

export default async function ChapterPage({ params }: PageProps) {
  const { id } = await params;
  const chapter = CHAPTERS.find((c) => c.id === id);
  if (!chapter) notFound();

  const ContentComponent = loadChapterContent(id);
  if (!ContentComponent) notFound();

  const { user } = await requireAuth();
  const supabase = await createClient();
  const { data: progressRow } = await supabase
    .from("chapter_progress")
    .select("status, reflection, share_reflection_with_andre")
    .eq("user_id", user.id)
    .eq("chapter_id", id)
    .maybeSingle();

  // Touch last_viewed + mark "mee_bezig" if not started.
  if (!progressRow || progressRow.status === "niet_begonnen") {
    await supabase.from("chapter_progress").upsert(
      {
        user_id: user.id,
        chapter_id: id,
        status: progressRow?.status === "gelezen" ? "gelezen" : "mee_bezig",
        last_viewed: new Date().toISOString(),
      },
      { onConflict: "user_id,chapter_id" },
    );
  } else {
    await supabase
      .from("chapter_progress")
      .update({ last_viewed: new Date().toISOString() })
      .eq("user_id", user.id)
      .eq("chapter_id", id);
  }

  const currentIdx = CHAPTERS.findIndex((c) => c.id === id);
  const prev = currentIdx > 0 ? CHAPTERS[currentIdx - 1] : null;
  const next = currentIdx < CHAPTERS.length - 1 ? CHAPTERS[currentIdx + 1] : null;

  return (
    <div className="max-w-3xl">
      <Link
        href="/programma"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft size={14} /> Alle hoofdstukken
      </Link>

      <header className="mt-6">
        <p className="text-eyebrow text-primary mb-3">
          {PHASE_LABEL[chapter.phase]} · Hoofdstuk {chapter.number}
        </p>
        <h1 className="text-3xl md:text-5xl font-semibold tracking-display">
          {chapter.title}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
          {chapter.description}
        </p>
      </header>

      <article className="mt-12 prose-content">
        <ContentComponent />
      </article>

      {chapter.has_tool && (
        <section className="mt-16 pt-10 border-t border-border">
          <p className="text-eyebrow text-primary mb-3">Tool bij dit hoofdstuk</p>
          <ToolSlot chapterId={id} />
        </section>
      )}

      <section className="mt-16 pt-10 border-t border-border">
        <p className="text-eyebrow text-primary mb-3">Reflectie</p>
        <h2 className="text-2xl font-semibold tracking-display">
          Wat blijft je bij?
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Wat je hier opschrijft is privé. Je kunt het later teruglezen onder Reflecties.
        </p>
        <div className="mt-6">
          <ReflectionForm
            chapterId={id}
            initialReflection={progressRow?.reflection ?? ""}
            initialShared={progressRow?.share_reflection_with_andre ?? false}
          />
        </div>
      </section>

      <section className="mt-16 pt-10 border-t border-border">
        <ProgressControls
          chapterId={id}
          initialStatus={progressRow?.status as "niet_begonnen" | "mee_bezig" | "gelezen" | undefined}
        />
      </section>

      <nav className="mt-16 pt-10 border-t border-border flex items-center justify-between gap-4">
        {prev ? (
          <Link
            href={`/programma/${prev.id}`}
            className="group inline-flex flex-col items-start gap-1 px-5 py-3 rounded-xl border border-border hover:border-primary transition"
          >
            <span className="text-xs uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1">
              <ArrowLeft size={12} /> Vorige
            </span>
            <span className="text-sm font-medium">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/programma/${next.id}`}
            className="group inline-flex flex-col items-end gap-1 px-5 py-3 rounded-xl border border-border hover:border-primary transition text-right"
          >
            <span className="text-xs uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1">
              Volgende <ArrowRight size={12} />
            </span>
            <span className="text-sm font-medium">{next.title}</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
