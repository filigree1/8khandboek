"use server";

import { requireAuthRaw } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";

export type SubmitFeedbackInput = {
  toolSlug: string;
  rating: number;
  comment?: string;
  contactEmail?: string;
  toolVersion?: string;
};

export async function submitToolFeedback(
  input: SubmitFeedbackInput,
): Promise<{ ok: boolean; error?: string }> {
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    return { ok: false, error: "Rating moet tussen 1 en 5 zijn." };
  }
  if (input.toolSlug.length === 0) {
    return { ok: false, error: "Tool ontbreekt." };
  }

  const { user } = await requireAuthRaw();
  const supabase = await createClient();
  const { error } = await supabase.from("tool_feedback").insert({
    user_id: user.id,
    tool_slug: input.toolSlug,
    rating: input.rating,
    comment: input.comment?.trim() || null,
    contact_email: input.contactEmail?.trim() || null,
    tool_version: input.toolVersion ?? "v1",
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
