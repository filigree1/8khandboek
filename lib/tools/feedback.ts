"use server";

import { requireAuthRaw } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/resend/send";
import { feedbackAcknowledgmentEmail } from "@/lib/resend/templates";

export type SubmitFeedbackInput = {
  toolSlug: string;
  rating: number;
  comment?: string;
  contactEmail?: string;
  toolVersion?: string;
};

/** Slug → leesbaar label voor in de bevestigingsmail. */
const TOOL_LABELS: Record<string, string> = {
  "pauliana-scanner": "de Pauliana-scanner",
  "aansprakelijkheid-check": "de Aansprakelijkheid-quickcheck",
  waardeberekening: "de Waardeberekening",
  cashflow: "de Cashflow-projectie",
  schulden: "Schulden prioriteren",
  route: "de Route-bepaling",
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

  // Bevestigingsmail als de gebruiker een contact-adres opgaf (best-effort:
  // de feedback is al opgeslagen, een mislukte mail mag de submit niet breken).
  const contactEmail = input.contactEmail?.trim();
  if (contactEmail) {
    try {
      const mail = feedbackAcknowledgmentEmail({
        toolLabel: TOOL_LABELS[input.toolSlug] ?? input.toolSlug,
        rating: input.rating,
      });
      await sendEmail({ to: contactEmail, ...mail });
    } catch {
      // Stil — feedback is opgeslagen, dat is wat telt.
    }
  }

  return { ok: true };
}
