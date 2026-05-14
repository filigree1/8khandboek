import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/admin";
import {
  AdminPageHeader,
  AdminStat,
  AdminNotice,
  formatEur,
  formatDate,
  formatDateTime,
} from "@/components/admin/ui";
import type {
  Profile,
  Purchase,
  ToolResult,
  ToolFeedback,
} from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin · Gebruiker",
  robots: { index: false, follow: false },
};

/**
 * Detailweergave per gebruiker: profiel, betaalgeschiedenis, tool-runs,
 * gegeven feedback en laatste activiteit. "Last login" uit de brief →
 * laatste activiteit (proxy), er is geen last_login-kolom in het schema.
 */

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { serviceClient } = await requireAdmin();
  const { id } = await params;

  const { data: profileData } = await serviceClient
    .from("profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!profileData) notFound();
  const profile = profileData as Profile;

  const { data: purchaseData } = await serviceClient
    .from("purchases")
    .select("*")
    .eq("user_id", id)
    .order("created_at", { ascending: false });
  const purchases = (purchaseData ?? []) as Purchase[];

  const { data: toolData } = await serviceClient
    .from("tool_results")
    .select("*")
    .eq("user_id", id)
    .order("created_at", { ascending: false });
  const toolResults = (toolData ?? []) as ToolResult[];

  let feedback: ToolFeedback[] = [];
  let feedbackUnavailable = false;
  try {
    const { data, error } = await serviceClient
      .from("tool_feedback")
      .select("*")
      .eq("user_id", id)
      .order("created_at", { ascending: false });
    if (error) feedbackUnavailable = true;
    else feedback = (data ?? []) as ToolFeedback[];
  } catch {
    feedbackUnavailable = true;
  }

  const totalPaidCents = purchases
    .filter((p) => p.status === "paid")
    .reduce((s, p) => s + (p.amount_cents ?? 0), 0);

  // Tool-runs gegroepeerd per tool.
  const byTool = new Map<string, { count: number; last: string }>();
  for (const r of toolResults) {
    const cur = byTool.get(r.tool_name);
    if (!cur) byTool.set(r.tool_name, { count: 1, last: r.created_at });
    else cur.count += 1;
  }

  // Laatste activiteit — proxy uit tool-runs + profiel-update.
  const lastActivity = [
    toolResults[0]?.created_at,
    profile.updated_at,
  ]
    .filter(Boolean)
    .sort()
    .reverse()[0] as string | undefined;

  return (
    <main className="container mx-auto max-w-4xl py-10 px-4">
      <Link
        href="/admin/users"
        className="text-xs text-muted-foreground hover:text-foreground"
      >
        ← Alle gebruikers
      </Link>
      <div className="mt-2">
        <AdminPageHeader title={profile.email} />
      </div>

      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AdminStat
          label="Tier"
          value={profile.tier ? profile.tier : "—"}
          tone={profile.tier ? "default" : "muted"}
        />
        <AdminStat label="Totaal betaald" value={formatEur(totalPaidCents)} />
        <AdminStat label="Tool-runs" value={String(toolResults.length)} />
        <AdminStat
          label="Chat-vragen"
          value={`${profile.chat_questions_used}/${profile.chat_questions_limit}`}
        />
      </section>

      <section className="mt-8 rounded-2xl border border-border bg-card p-5 text-sm">
        <h2 className="font-semibold tracking-display mb-3">Profiel</h2>
        <dl className="grid sm:grid-cols-2 gap-y-2 gap-x-8">
          <Row label="Naam" value={profile.full_name ?? "—"} />
          <Row
            label="Onboarding"
            value={profile.onboarding_completed ? "Afgerond" : "Niet afgerond"}
          />
          <Row label="Aangemeld" value={formatDate(profile.created_at)} />
          <Row
            label="Laatste activiteit"
            value={formatDateTime(lastActivity ?? null)}
          />
          <Row label="Pace" value={profile.pace_choice ?? "—"} />
          <Row
            label="Stripe customer"
            value={profile.stripe_customer_id ?? "—"}
          />
        </dl>
      </section>

      <section className="mt-8">
        <h2 className="font-semibold tracking-display mb-3">
          Betaalgeschiedenis
        </h2>
        {purchases.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">
            Geen aankopen.
          </p>
        ) : (
          <ul className="space-y-2">
            {purchases.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3 text-sm"
              >
                <div>
                  <span className="font-medium">{p.product_type}</span>
                  <span className="block text-xs text-muted-foreground">
                    {formatDateTime(p.created_at)} · {p.status}
                  </span>
                </div>
                <span className="font-medium">
                  {formatEur(p.amount_cents ?? 0)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2 className="font-semibold tracking-display mb-3">
          Tool-runs per tool
        </h2>
        {byTool.size === 0 ? (
          <p className="text-sm text-muted-foreground italic">
            Nog geen tools gebruikt.
          </p>
        ) : (
          <ul className="space-y-2">
            {[...byTool.entries()].map(([tool, info]) => (
              <li
                key={tool}
                className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3 text-sm"
              >
                <span className="font-medium">{tool}</span>
                <span className="text-xs text-muted-foreground">
                  {info.count}× · laatst {formatDateTime(info.last)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2 className="font-semibold tracking-display mb-3">
          Gegeven feedback
        </h2>
        {feedbackUnavailable ? (
          <AdminNotice>
            De <code>tool_feedback</code>-tabel was niet bevraagbaar — pas de
            pending-migratie toe.
          </AdminNotice>
        ) : feedback.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">
            Geen feedback gegeven.
          </p>
        ) : (
          <ul className="space-y-2">
            {feedback.map((f) => (
              <li
                key={f.id}
                className="rounded-xl border border-border bg-card px-4 py-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center min-w-7 h-7 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                    {f.rating}
                  </span>
                  <span className="font-medium">{f.tool_slug}</span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {formatDateTime(f.created_at)}
                  </span>
                </div>
                {f.comment && (
                  <p className="mt-2 text-muted-foreground whitespace-pre-wrap">
                    {f.comment}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}
