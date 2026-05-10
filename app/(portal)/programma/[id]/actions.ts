"use server";

import { revalidatePath } from "next/cache";
import { requireAuthRaw } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";

export async function saveReflectionAction(
  chapterId: string,
  reflection: string,
  shared: boolean,
): Promise<{ ok: boolean; error?: string }> {
  const { user } = await requireAuthRaw();
  const supabase = await createClient();
  const { error } = await supabase.from("chapter_progress").upsert(
    {
      user_id: user.id,
      chapter_id: chapterId,
      reflection: reflection.trim() || null,
      share_reflection_with_andre: shared,
      last_viewed: new Date().toISOString(),
    },
    { onConflict: "user_id,chapter_id" },
  );
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/programma/${chapterId}`);
  revalidatePath("/reflecties");
  return { ok: true };
}

export async function setChapterStatusAction(
  chapterId: string,
  status: "niet_begonnen" | "mee_bezig" | "gelezen",
): Promise<{ ok: boolean; error?: string }> {
  const { user } = await requireAuthRaw();
  const supabase = await createClient();
  const { error } = await supabase.from("chapter_progress").upsert(
    {
      user_id: user.id,
      chapter_id: chapterId,
      status,
      last_viewed: new Date().toISOString(),
    },
    { onConflict: "user_id,chapter_id" },
  );
  if (error) return { ok: false, error: error.message };
  revalidatePath("/programma");
  revalidatePath(`/programma/${chapterId}`);
  revalidatePath("/dashboard");
  return { ok: true };
}
