import { requireAdmin } from "@/lib/supabase/admin";
import { getToolUsage } from "@/lib/admin/metrics";
import { AdminPageHeader, AdminNotice } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin · Tool-gebruik",
  robots: { index: false, follow: false },
};

/**
 * Per-tool gebruiks-analytics. Gebaseerd op `tool_results` (= voltooide
 * runs). Wat de brief noemde maar niet uit de DB komt — "started count",
 * "completion rate", "factor expand rate", "PDF downloads" — vereist
 * event-tracking (Plausible) die er nog niet is; die kolommen tonen "—".
 */

const TOOLS: { name: string; label: string }[] = [
  { name: "cashflow", label: "Cashflow-projectie" },
  { name: "schulden", label: "Schulden prioriteren" },
  { name: "route", label: "Route-bepaling" },
  { name: "waardeberekening", label: "Waardeberekening" },
  { name: "pauliana-scanner", label: "Pauliana-scanner" },
  { name: "aansprakelijkheid-check", label: "Aansprakelijkheid-quickcheck" },
];

export default async function AdminToolsUsagePage() {
  const { serviceClient } = await requireAdmin();
  const usage = await getToolUsage(
    serviceClient,
    TOOLS.map((t) => t.name),
  );
  const labelByName = new Map(TOOLS.map((t) => [t.name, t.label]));

  const totalAllTime = usage.reduce((s, u) => s + u.completionsAllTime, 0);

  return (
    <main className="container mx-auto max-w-5xl py-10 px-4">
      <AdminPageHeader
        title="Tool-gebruik"
        description="Voltooide tool-runs per tool. Een 'run' is een opgeslagen resultaat in tool_results."
      />

      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Tool</th>
              <th className="px-4 py-3 font-medium text-right">Runs 30d</th>
              <th className="px-4 py-3 font-medium text-right">Runs 90d</th>
              <th className="px-4 py-3 font-medium text-right">
                Runs totaal
              </th>
              <th className="px-4 py-3 font-medium text-right">
                Unieke gebruikers
              </th>
              <th className="px-4 py-3 font-medium text-right">
                Gem. runs/gebruiker
              </th>
            </tr>
          </thead>
          <tbody>
            {usage.map((u) => (
              <tr key={u.toolName} className="border-t border-border">
                <td className="px-4 py-3 font-medium">
                  {labelByName.get(u.toolName) ?? u.toolName}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {u.completions30d}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {u.completions90d}
                </td>
                <td className="px-4 py-3 text-right tabular-nums font-medium">
                  {u.completionsAllTime}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {u.distinctUsers}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {u.avgRunsPerUser.toFixed(1)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-border bg-muted/40 font-medium">
              <td className="px-4 py-3">Totaal</td>
              <td className="px-4 py-3 text-right tabular-nums">
                {usage.reduce((s, u) => s + u.completions30d, 0)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {usage.reduce((s, u) => s + u.completions90d, 0)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {totalAllTime}
              </td>
              <td className="px-4 py-3" />
              <td className="px-4 py-3" />
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="mt-4">
        <AdminNotice>
          Niet getoond want niet in de database: <strong>started count</strong>{" "}
          en <strong>completion rate</strong> (geen start-event vastgelegd),{" "}
          <strong>factor expand rate</strong> (client-side Plausible-event) en{" "}
          <strong>PDF-downloads</strong> (niet getrackt). Die vragen om
          event-tracking — staat op de v1.1-roadmap.
        </AdminNotice>
      </div>
    </main>
  );
}
