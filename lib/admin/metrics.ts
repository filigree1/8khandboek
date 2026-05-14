/**
 * Server-side metric-helpers voor de /admin/* dashboards.
 *
 * Alle queries lopen via de service-role client die `requireAdmin()`
 * teruggeeft — RLS wordt dus bewust omzeild (admin ziet alles).
 *
 * Defensief: tabellen/kolommen uit de pending-migraties (`tool_feedback`,
 * `tool_results.tool_version`) bestaan misschien nog niet in de DB. Queries
 * die falen leveren een neutrale nul/lege waarde op i.p.v. de hele pagina
 * te laten crashen.
 */

import type { SupabaseClient } from "@supabase/supabase-js";

type Client = SupabaseClient;

export function startOfToday(): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

export function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

/** Telt rijen; geeft 0 terug als de query faalt (bv. ontbrekende tabel). */
async function safeCount(
  builder: PromiseLike<{ count: number | null; error: unknown }>,
): Promise<number> {
  try {
    const { count, error } = await builder;
    if (error) return 0;
    return count ?? 0;
  } catch {
    return 0;
  }
}

export type ActivityEvent = {
  type: "signup" | "payment" | "tool" | "feedback";
  label: string;
  at: string;
};

export type DashboardMetrics = {
  signupsToday: number;
  revenueTodayCents: number;
  toolCompletionsToday: number;
  activeUsers7d: number;
  feedback7d: number;
  recentEvents: ActivityEvent[];
  /** True als tool_feedback niet bevraagbaar was (pending migratie). */
  feedbackUnavailable: boolean;
};

export async function getDashboardMetrics(
  client: Client,
): Promise<DashboardMetrics> {
  const today = startOfToday();
  const weekAgo = daysAgo(7);

  const signupsToday = await safeCount(
    client
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .gte("created_at", today),
  );

  const toolCompletionsToday = await safeCount(
    client
      .from("tool_results")
      .select("*", { count: "exact", head: true })
      .gte("created_at", today),
  );

  // Omzet vandaag — som van betaalde aankopen. (Geen MRR: het product is
  // een eenmalige aankoop, geen abonnement. Zie docs/ralph/questions.md.)
  let revenueTodayCents = 0;
  try {
    const { data } = await client
      .from("purchases")
      .select("amount_cents")
      .eq("status", "paid")
      .gte("created_at", today);
    revenueTodayCents = (data ?? []).reduce(
      (sum, r) => sum + ((r.amount_cents as number) ?? 0),
      0,
    );
  } catch {
    revenueTodayCents = 0;
  }

  // Actieve gebruikers laatste 7 dagen — proxy: distinct user_id met
  // activiteit in tool_results / chapter_progress / chat_messages. (Er is
  // geen last_login-kolom in het schema.)
  const activeIds = new Set<string>();
  for (const [table, column] of [
    ["tool_results", "created_at"],
    ["chapter_progress", "last_viewed"],
    ["chat_messages", "created_at"],
  ] as const) {
    try {
      const { data } = await client
        .from(table)
        .select("user_id")
        .gte(column, weekAgo)
        .limit(5000);
      for (const row of data ?? []) {
        if (row.user_id) activeIds.add(row.user_id as string);
      }
    } catch {
      // tabel niet bevraagbaar — sla over
    }
  }

  // Feedback laatste 7 dagen.
  let feedback7d = 0;
  let feedbackUnavailable = false;
  try {
    const { count, error } = await client
      .from("tool_feedback")
      .select("*", { count: "exact", head: true })
      .gte("created_at", weekAgo);
    if (error) feedbackUnavailable = true;
    else feedback7d = count ?? 0;
  } catch {
    feedbackUnavailable = true;
  }

  const recentEvents = await getRecentEvents(client, feedbackUnavailable);

  return {
    signupsToday,
    revenueTodayCents,
    toolCompletionsToday,
    activeUsers7d: activeIds.size,
    feedback7d,
    recentEvents,
    feedbackUnavailable,
  };
}

async function getRecentEvents(
  client: Client,
  skipFeedback: boolean,
): Promise<ActivityEvent[]> {
  const events: ActivityEvent[] = [];

  try {
    const { data } = await client
      .from("profiles")
      .select("email, created_at")
      .order("created_at", { ascending: false })
      .limit(10);
    for (const r of data ?? []) {
      events.push({
        type: "signup",
        label: `Aanmelding — ${r.email ?? "onbekend"}`,
        at: r.created_at as string,
      });
    }
  } catch {
    /* sla over */
  }

  try {
    const { data } = await client
      .from("purchases")
      .select("product_type, amount_cents, status, created_at")
      .eq("status", "paid")
      .order("created_at", { ascending: false })
      .limit(10);
    for (const r of data ?? []) {
      const eur = `€${(((r.amount_cents as number) ?? 0) / 100).toFixed(0)}`;
      events.push({
        type: "payment",
        label: `Betaling — ${r.product_type} (${eur})`,
        at: r.created_at as string,
      });
    }
  } catch {
    /* sla over */
  }

  try {
    const { data } = await client
      .from("tool_results")
      .select("tool_name, created_at")
      .order("created_at", { ascending: false })
      .limit(10);
    for (const r of data ?? []) {
      events.push({
        type: "tool",
        label: `Tool voltooid — ${r.tool_name}`,
        at: r.created_at as string,
      });
    }
  } catch {
    /* sla over */
  }

  if (!skipFeedback) {
    try {
      const { data } = await client
        .from("tool_feedback")
        .select("tool_slug, rating, created_at")
        .order("created_at", { ascending: false })
        .limit(10);
      for (const r of data ?? []) {
        events.push({
          type: "feedback",
          label: `Feedback — ${r.tool_slug} (${r.rating}/5)`,
          at: r.created_at as string,
        });
      }
    } catch {
      /* sla over */
    }
  }

  return events
    .filter((e) => e.at)
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 10);
}

/** Per-tool gebruiks-statistieken voor /admin/tools-usage. */
export type ToolUsageRow = {
  toolName: string;
  completions30d: number;
  completions90d: number;
  completionsAllTime: number;
  distinctUsers: number;
  avgRunsPerUser: number;
};

export async function getToolUsage(
  client: Client,
  toolNames: string[],
): Promise<ToolUsageRow[]> {
  const t30 = daysAgo(30);
  const t90 = daysAgo(90);

  const rows: ToolUsageRow[] = [];
  for (const toolName of toolNames) {
    const completions30d = await safeCount(
      client
        .from("tool_results")
        .select("*", { count: "exact", head: true })
        .eq("tool_name", toolName)
        .gte("created_at", t30),
    );
    const completions90d = await safeCount(
      client
        .from("tool_results")
        .select("*", { count: "exact", head: true })
        .eq("tool_name", toolName)
        .gte("created_at", t90),
    );
    const completionsAllTime = await safeCount(
      client
        .from("tool_results")
        .select("*", { count: "exact", head: true })
        .eq("tool_name", toolName),
    );

    let distinctUsers = 0;
    try {
      const { data } = await client
        .from("tool_results")
        .select("user_id")
        .eq("tool_name", toolName)
        .limit(10000);
      distinctUsers = new Set((data ?? []).map((r) => r.user_id)).size;
    } catch {
      distinctUsers = 0;
    }

    rows.push({
      toolName,
      completions30d,
      completions90d,
      completionsAllTime,
      distinctUsers,
      avgRunsPerUser:
        distinctUsers > 0 ? completionsAllTime / distinctUsers : 0,
    });
  }
  return rows;
}
