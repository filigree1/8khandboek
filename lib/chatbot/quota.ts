import type { Profile } from "@/types/database";

export interface QuotaCheck {
  ok: boolean;
  /** Reason als ok = false */
  reason?: "daily_cap" | "lifetime_exhausted";
  /** Vrij over (lifetime). Negatieve waarde betekent doorlopend op bundles. */
  lifetimeRemaining: number;
  dailyRemaining: number;
  dailyCap: number;
  totalLimit: number;
}

/**
 * Bereken quota-status van een profiel, met daily-counter reset als de dag
 * is gewisseld. Daadwerkelijke DB-update gebeurt in de API-route na een
 * succesvolle response.
 */
export function checkQuota(profile: Profile): QuotaCheck {
  const dailyCap = profile.tier === "premium" ? 20 : 5;
  const totalLimit =
    profile.chat_questions_limit + profile.chat_extra_questions_purchased;
  const lifetimeRemaining = totalLimit - profile.chat_questions_used;

  // Reset daily counter if date changed
  const today = new Date().toISOString().slice(0, 10);
  const dailyUsed =
    profile.daily_chat_reset_date === today ? profile.daily_chat_count : 0;
  const dailyRemaining = dailyCap - dailyUsed;

  if (lifetimeRemaining <= 0) {
    return {
      ok: false,
      reason: "lifetime_exhausted",
      lifetimeRemaining,
      dailyRemaining,
      dailyCap,
      totalLimit,
    };
  }
  if (dailyRemaining <= 0) {
    return {
      ok: false,
      reason: "daily_cap",
      lifetimeRemaining,
      dailyRemaining,
      dailyCap,
      totalLimit,
    };
  }
  return {
    ok: true,
    lifetimeRemaining,
    dailyRemaining,
    dailyCap,
    totalLimit,
  };
}
