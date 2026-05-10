import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export async function getProfile(): Promise<{
  user: { id: string; email: string };
  profile: Profile;
} | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) return null;
  return {
    user: { id: user.id, email: user.email ?? "" },
    profile: profile as Profile,
  };
}

/**
 * Server helper voor protected pages — redirect naar /login als niet auth,
 * naar /onboarding als nog niet voltooid.
 */
export async function requireAuth(opts?: { skipOnboardingCheck?: boolean }) {
  const ctx = await getProfile();
  if (!ctx) redirect("/login");
  if (!opts?.skipOnboardingCheck && !ctx.profile.onboarding_completed) {
    redirect("/onboarding");
  }
  return ctx;
}

export async function requireAuthRaw() {
  const ctx = await getProfile();
  if (!ctx) redirect("/login");
  return ctx;
}
