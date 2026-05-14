import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/admin";
import { daysAgo } from "@/lib/admin/metrics";
import {
  AdminPageHeader,
  AdminNotice,
  formatEur,
  formatDate,
} from "@/components/admin/ui";
import type { Profile, Purchase } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin · Gebruikers",
  robots: { index: false, follow: false },
};

/**
 * Gebruikers-overzicht met filters (tier, status, aanmeld-periode) en
 * email-zoek. Alle filters lopen via searchParams zodat een filter-state
 * deelbaar/bookmarkbaar is.
 *
 * "MRR" uit de brief → "Totaal betaald": het product is een eenmalige
 * aankoop, geen abonnement. Status wordt afgeleid (geen subscription-state
 * in het schema): tier gezet = actief, tier null = geen toegang, een
 * refunded purchase = gerestitueerd.
 */

type UserRow = {
  profile: Profile;
  totalPaidCents: number;
  status: "actief" | "geen-toegang" | "gerestitueerd";
};

const STATUS_LABEL: Record<UserRow["status"], string> = {
  actief: "Actief",
  "geen-toegang": "Geen toegang",
  gerestitueerd: "Gerestitueerd",
};

const PERIODS: Record<string, number> = { "7d": 7, "30d": 30, "90d": 90 };

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{
    tier?: string;
    status?: string;
    period?: string;
    q?: string;
  }>;
}) {
  const { serviceClient } = await requireAdmin();
  const params = await searchParams;

  const tierFilter = params.tier?.trim() || "";
  const statusFilter = params.status?.trim() || "";
  const periodFilter = params.period?.trim() || "";
  const query = params.q?.trim() || "";

  let profileQuery = serviceClient
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1000);
  if (tierFilter === "basis" || tierFilter === "premium") {
    profileQuery = profileQuery.eq("tier", tierFilter);
  }
  if (periodFilter in PERIODS) {
    profileQuery = profileQuery.gte(
      "created_at",
      daysAgo(PERIODS[periodFilter]),
    );
  }
  if (query) {
    profileQuery = profileQuery.ilike("email", `%${query}%`);
  }

  const { data: profileData, error: profileError } = await profileQuery;
  const profiles = (profileData ?? []) as Profile[];

  // Aankopen ophalen en per user aggregeren (geen N+1).
  const { data: purchaseData } = await serviceClient
    .from("purchases")
    .select("user_id, amount_cents, status");
  const purchases = (purchaseData ?? []) as Pick<
    Purchase,
    "user_id" | "amount_cents" | "status"
  >[];

  const paidByUser = new Map<string, number>();
  const refundedUsers = new Set<string>();
  for (const p of purchases) {
    if (!p.user_id) continue;
    if (p.status === "paid") {
      paidByUser.set(
        p.user_id,
        (paidByUser.get(p.user_id) ?? 0) + (p.amount_cents ?? 0),
      );
    } else if (p.status === "refunded") {
      refundedUsers.add(p.user_id);
    }
  }

  let rows: UserRow[] = profiles.map((profile) => {
    const totalPaidCents = paidByUser.get(profile.id) ?? 0;
    const status: UserRow["status"] = refundedUsers.has(profile.id)
      ? "gerestitueerd"
      : profile.tier
        ? "actief"
        : "geen-toegang";
    return { profile, totalPaidCents, status };
  });

  if (statusFilter && statusFilter in STATUS_LABEL) {
    rows = rows.filter((r) => r.status === statusFilter);
  }

  return (
    <main className="container mx-auto max-w-5xl py-10 px-4">
      <AdminPageHeader
        title="Gebruikers"
        description={`${rows.length} gebruiker(s)${
          tierFilter || statusFilter || periodFilter || query
            ? " — filter actief"
            : ""
        }.`}
      />

      <Filters
        tier={tierFilter}
        status={statusFilter}
        period={periodFilter}
        query={query}
      />

      {profileError && (
        <AdminNotice>Fout bij laden: {profileError.message}</AdminNotice>
      )}

      <div className="mt-6 overflow-x-auto rounded-2xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Aangemeld</th>
              <th className="px-4 py-3 font-medium">Tier</th>
              <th className="px-4 py-3 font-medium">Totaal betaald</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-muted-foreground italic"
                >
                  Geen gebruikers voor dit filter.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr
                  key={r.profile.id}
                  className="border-t border-border hover:bg-muted/40"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/users/${r.profile.id}`}
                      className="font-medium underline-offset-2 hover:underline"
                    >
                      {r.profile.email}
                    </Link>
                    {r.profile.full_name && (
                      <span className="block text-xs text-muted-foreground">
                        {r.profile.full_name}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(r.profile.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    {r.profile.tier ? (
                      <span className="capitalize">{r.profile.tier}</span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {formatEur(r.totalPaidCents)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4">
        <AdminNotice>
          &quot;Totaal betaald&quot; vervangt de MRR uit de brief — eenmalige
          aankopen, geen abonnement. Status is afgeleid uit tier + aankoop-
          status; er is geen subscription-state in het schema.
        </AdminNotice>
      </div>
    </main>
  );
}

function StatusBadge({ status }: { status: UserRow["status"] }) {
  const cls =
    status === "actief"
      ? "bg-green-600/10 text-green-700 border-green-600/30"
      : status === "gerestitueerd"
        ? "bg-destructive/10 text-destructive border-destructive/30"
        : "bg-muted text-muted-foreground border-border";
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-xs border ${cls}`}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

function Filters({
  tier,
  status,
  period,
  query,
}: {
  tier: string;
  status: string;
  period: string;
  query: string;
}) {
  return (
    <form
      method="get"
      className="flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-card p-4"
    >
      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
        Zoek op email
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="naam@bedrijf.nl"
          className="px-3 py-2 rounded-md border border-input bg-background text-sm text-foreground w-56 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
        Tier
        <select
          name="tier"
          defaultValue={tier}
          className="px-3 py-2 rounded-md border border-input bg-background text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Alle</option>
          <option value="basis">Basis</option>
          <option value="premium">Premium</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
        Status
        <select
          name="status"
          defaultValue={status}
          className="px-3 py-2 rounded-md border border-input bg-background text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Alle</option>
          <option value="actief">Actief</option>
          <option value="geen-toegang">Geen toegang</option>
          <option value="gerestitueerd">Gerestitueerd</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
        Aangemeld
        <select
          name="period"
          defaultValue={period}
          className="px-3 py-2 rounded-md border border-input bg-background text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Alle tijd</option>
          <option value="7d">Laatste 7 dagen</option>
          <option value="30d">Laatste 30 dagen</option>
          <option value="90d">Laatste 90 dagen</option>
        </select>
      </label>
      <button
        type="submit"
        className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition"
      >
        Filteren
      </button>
      <Link
        href="/admin/users"
        className="px-4 py-2 rounded-full border border-border text-sm hover:bg-muted transition"
      >
        Reset
      </Link>
    </form>
  );
}
