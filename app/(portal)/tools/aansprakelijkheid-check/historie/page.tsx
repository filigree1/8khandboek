import Link from "next/link";
import { requireAuth } from "@/lib/supabase/profile";
import { listToolResults } from "@/lib/tools/save";
import { ToolHistoryView } from "@/components/portal/tool-history-view";

export const metadata = { title: "Aansprakelijkheid-quickcheck — historie" };

export default async function AansprakelijkheidCheckHistoriePage() {
  await requireAuth();
  const { results } = await listToolResults("aansprakelijkheid-check");

  return (
    <div className="max-w-3xl">
      <p className="text-eyebrow text-primary mb-3">Historie</p>
      <h1 className="text-3xl md:text-4xl font-semibold tracking-display">
        Opgeslagen aansprakelijkheid-checks
      </h1>
      <p className="mt-3 text-muted-foreground">
        Elke afgeronde check bewaren we hier. Open een eerdere check opnieuw
        om je antwoorden bij te werken.{" "}
        <Link href="/tools/aansprakelijkheid-check" className="underline">
          Terug naar de tool
        </Link>
      </p>
      <div className="mt-8">
        <ToolHistoryView
          toolName="aansprakelijkheid-check"
          toolLabel="Aansprakelijkheid-checks"
          toolHref="/tools/aansprakelijkheid-check"
          initialResults={results}
        />
      </div>
    </div>
  );
}
