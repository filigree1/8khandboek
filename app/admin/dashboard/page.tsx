import { requireAdmin } from "@/lib/supabase/admin";
import { getDashboardMetrics } from "@/lib/admin/metrics";
import {
  AdminPageHeader,
  AdminStat,
  AdminNotice,
  formatEur,
  formatDateTime,
} from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin · Dashboard",
  robots: { index: false, follow: false },
};

/**
 * Dagelijkse check-in pagina — de eerste die Andre 's ochtends opent.
 * KPI's bovenaan, laatste events onderaan. Eén query-pass via de
 * service-role client; defensief tegen pending migraties.
 */

const EVENT_DOT: Record<string, string> = {
  signup: "bg-primary",
  payment: "bg-green-600",
  tool: "bg-blue-600",
  feedback: "bg-amber-500",
};

export default async function AdminDashboardPage() {
  const { serviceClient } = await requireAdmin();
  const m = await getDashboardMetrics(serviceClient);

  return (
    <main className="container mx-auto max-w-5xl py-10 px-4">
      <AdminPageHeader
        title="Dashboard"
        description="Dagelijkse check-in. Vandaag-cijfers, activiteit van de afgelopen week, en de laatste events."
      />

      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AdminStat label="Aanmeldingen vandaag" value={String(m.signupsToday)} />
        <AdminStat
          label="Omzet vandaag"
          value={formatEur(m.revenueTodayCents)}
          sub="betaalde aankopen"
        />
        <AdminStat
          label="Tools voltooid vandaag"
          value={String(m.toolCompletionsToday)}
          sub="alle tools samen"
        />
        <AdminStat
          label="PDF-downloads vandaag"
          value="—"
          sub="niet getrackt in DB"
          tone="muted"
        />
        <AdminStat
          label="Actieve gebruikers (7d)"
          value={String(m.activeUsers7d)}
          sub="met tool-, chat- of leesactiviteit"
        />
        <AdminStat
          label="Feedback (7d)"
          value={m.feedbackUnavailable ? "—" : String(m.feedback7d)}
          sub={m.feedbackUnavailable ? "tabel niet beschikbaar" : "ingediend"}
          tone={m.feedbackUnavailable ? "muted" : "default"}
        />
      </section>

      <div className="mt-4 space-y-2">
        <AdminNotice>
          <strong>Omzet vandaag</strong> is de som van betaalde aankopen, geen
          MRR — het product is een eenmalige aankoop, geen abonnement.
          <strong> PDF-downloads</strong> worden niet in de database
          bijgehouden (alleen client-side via Plausible).{" "}
          <strong>Actieve gebruikers</strong> is een proxy op basis van
          tool-/chat-/leesactiviteit; er is geen last_login-kolom.
        </AdminNotice>
        {m.feedbackUnavailable && (
          <AdminNotice>
            De <code>tool_feedback</code>-tabel was niet bevraagbaar — pas de
            pending-migratie <code>20260513_tool_feedback.sql</code> toe.
          </AdminNotice>
        )}
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-display mb-4">
          Laatste 10 events
        </h2>
        {m.recentEvents.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">
            Nog geen events.
          </p>
        ) : (
          <ul className="space-y-2">
            {m.recentEvents.map((e, i) => (
              <li
                key={`${e.type}-${e.at}-${i}`}
                className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3"
              >
                <span
                  className={`h-2 w-2 rounded-full shrink-0 ${
                    EVENT_DOT[e.type] ?? "bg-muted-foreground"
                  }`}
                  aria-hidden
                />
                <span className="text-sm flex-1">{e.label}</span>
                <span className="text-xs text-muted-foreground shrink-0">
                  {formatDateTime(e.at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
