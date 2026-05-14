import { redirect } from "next/navigation";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";
import { getProfile } from "@/lib/supabase/profile";

/**
 * Server-only admin helper voor /admin/* pages.
 *
 * Single-admin pattern via ADMIN_EMAIL env (default: andre@8khandboek.nl).
 *
 * De service-role client (die RLS bypasst) wordt NIET standalone ge-export.
 * Hij is alleen verkrijgbaar als return-waarde van `requireAdmin()` — dus
 * non-admin code kan structureel geen service-role client bemachtigen
 * zonder eerst door de admin-gate te gaan. Dit is de isolatie-garantie.
 */

function serviceRoleClient() {
  return createSupabaseClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}

export type AdminContext = Awaited<ReturnType<typeof getProfile>> & {
  /** RLS-bypassing client — alleen geldig binnen admin-gated context. */
  serviceClient: ReturnType<typeof serviceRoleClient>;
};

/**
 * Redirect naar /login als niet geauthenticeerd, naar / als ingelogd maar
 * niet de admin. Bij succes: profiel-context + een service-role client.
 */
export async function requireAdmin(): Promise<NonNullable<AdminContext>> {
  const ctx = await getProfile();
  if (!ctx) redirect("/login");
  if (ctx.user.email !== env.ADMIN_EMAIL) redirect("/");
  return { ...ctx, serviceClient: serviceRoleClient() };
}
