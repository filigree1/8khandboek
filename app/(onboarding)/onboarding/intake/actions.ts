"use server";

import { redirect } from "next/navigation";
import { requireAuthRaw } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";
import {
  computeZone,
  suggestPace,
  buildPlan,
} from "@/lib/intake/engine";
import type { Responses } from "@/lib/intake/schema";

export interface SaveResult {
  ok: boolean;
  error?: string;
}

export async function saveIntakeAction(
  responses: Responses,
): Promise<SaveResult> {
  // Server-side recompute (don't trust client).
  const zone = computeZone(responses);
  const pace = suggestPace(responses, zone);
  const { chapterIds, planItems } = buildPlan(responses, zone, pace);

  const { user } = await requireAuthRaw();
  const supabase = await createClient();

  const { error } = await supabase.from("questionnaire_responses").insert({
    user_id: user.id,
    responses,
    routing_result: { plan_items: planItems },
    zone_diagnosis: zone,
    recommended_chapters: chapterIds,
    recommended_pace: pace,
  });

  if (error) return { ok: false, error: error.message };

  redirect("/onboarding/planning");
}

export async function confirmPlanAction(
  formData: FormData,
): Promise<SaveResult> {
  const pace = String(formData.get("pace") || "");
  if (!["snelheid", "verdieping", "reflectie"].includes(pace)) {
    return { ok: false, error: "Onbekende pace-keuze." };
  }
  const { user } = await requireAuthRaw();
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      pace_choice: pace,
      onboarding_completed: true,
    })
    .eq("id", user.id);
  if (error) return { ok: false, error: error.message };

  redirect("/dashboard");
}
