"use server";

import { requireAuthRaw } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";
import type { ToolResult } from "@/types/database";

export type ToolResultMeta = {
  toolVersion?: string;
  legalDisclaimerVersion?: string;
  legalDisclaimerAcceptedAt?: string;
};

/**
 * Persisteert een tool-run voor de ingelogde user. Geeft de nieuwe row-id
 * terug zodat de caller kan dedupliceren (auto-save vs handmatig opslaan).
 */
export async function saveToolResult(
  toolName: string,
  inputs: object,
  outputs: object,
  meta?: ToolResultMeta,
): Promise<{ ok: boolean; id?: string; error?: string }> {
  const { user } = await requireAuthRaw();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tool_results")
    .insert({
      user_id: user.id,
      tool_name: toolName,
      inputs,
      outputs,
      tool_version: meta?.toolVersion ?? "v1",
      legal_disclaimer_version: meta?.legalDisclaimerVersion ?? null,
      legal_disclaimer_accepted_at: meta?.legalDisclaimerAcceptedAt ?? null,
    })
    .select("id")
    .single();
  if (error) return { ok: false, error: error.message };
  return { ok: true, id: data.id as string };
}

/**
 * Alle opgeslagen runs van één tool voor de ingelogde user, nieuwste eerst.
 * RLS scope't dit al tot eigen rijen — de user_id-filter is defense-in-depth.
 */
export async function listToolResults(
  toolName: string,
): Promise<{ ok: boolean; results: ToolResult[]; error?: string }> {
  const { user } = await requireAuthRaw();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tool_results")
    .select("*")
    .eq("user_id", user.id)
    .eq("tool_name", toolName)
    .order("created_at", { ascending: false });
  if (error) return { ok: false, results: [], error: error.message };
  return { ok: true, results: (data ?? []) as ToolResult[] };
}

/**
 * Eén opgeslagen run op id. RLS zorgt dat dit null is voor andermans rijen.
 */
export async function getToolResult(
  id: string,
): Promise<{ ok: boolean; result?: ToolResult; error?: string }> {
  const { user } = await requireAuthRaw();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tool_results")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) return { ok: false, error: error.message };
  if (!data) return { ok: false, error: "not_found" };
  return { ok: true, result: data as ToolResult };
}

/**
 * Verwijdert één opgeslagen run. RLS + user_id-filter dubbel afgeschermd.
 */
export async function deleteToolResult(
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  const { user } = await requireAuthRaw();
  const supabase = await createClient();
  const { error } = await supabase
    .from("tool_results")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
