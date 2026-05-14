import Link from "next/link";
import { requireAuth } from "@/lib/supabase/profile";
import { listToolResults } from "@/lib/tools/save";
import { ToolHistoryView } from "@/components/portal/tool-history-view";

export const metadata = { title: "Pauliana-scanner — historie" };

export default async function PaulianaScannerHistoriePage() {
  await requireAuth();
  const { results } = await listToolResults("pauliana-scanner");

  return (
    <div className="max-w-3xl">
      <p className="text-eyebrow text-primary mb-3">Historie</p>
      <h1 className="text-3xl md:text-4xl font-semibold tracking-display">
        Opgeslagen pauliana-scans
      </h1>
      <p className="mt-3 text-muted-foreground">
        Elke afgeronde scan bewaren we hier. Open een eerdere scan opnieuw om
        de transacties aan te passen.{" "}
        <Link href="/tools/pauliana-scanner" className="underline">
          Terug naar de tool
        </Link>
      </p>
      <div className="mt-8">
        <ToolHistoryView
          toolName="pauliana-scanner"
          toolLabel="Pauliana-scans"
          toolHref="/tools/pauliana-scanner"
          initialResults={results}
        />
      </div>
    </div>
  );
}
