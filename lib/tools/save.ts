"use server";

import { requireAuthRaw } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";

export async function saveToolResult(
  toolName: string,
  inputs: object,
  outputs: object,
): Promise<{ ok: boolean; error?: string }> {
  const { user } = await requireAuthRaw();
  const supabase = await createClient();
  const { error } = await supabase.from("tool_results").insert({
    user_id: user.id,
    tool_name: toolName,
    inputs,
    outputs,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
