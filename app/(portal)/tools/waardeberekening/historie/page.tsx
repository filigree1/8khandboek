import Link from "next/link";
import { requireAuth } from "@/lib/supabase/profile";
import { listToolResults } from "@/lib/tools/save";
import { ToolHistoryView } from "@/components/portal/tool-history-view";

export const metadata = { title: "Waardeberekening — historie" };

export default async function WaardeberekeningHistoriePage() {
  await requireAuth();
  const { results } = await listToolResults("waardeberekening");

  return (
    <div className="max-w-3xl">
      <p className="text-eyebrow text-primary mb-3">Historie</p>
      <h1 className="text-3xl md:text-4xl font-semibold tracking-display">
        Opgeslagen waardeberekeningen
      </h1>
      <p className="mt-3 text-muted-foreground">
        Elke keer dat je de tool afrondt, bewaren we de run hier. Open een
        eerdere run opnieuw om de invoer aan te passen.{" "}
        <Link href="/tools/waardeberekening" className="underline">
          Terug naar de tool
        </Link>
      </p>
      <div className="mt-8">
        <ToolHistoryView
          toolName="waardeberekening"
          toolLabel="Waardeberekeningen"
          toolHref="/tools/waardeberekening"
          initialResults={results}
        />
      </div>
    </div>
  );
}
