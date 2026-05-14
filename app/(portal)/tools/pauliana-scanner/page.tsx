import Link from "next/link";
import { requireAuth } from "@/lib/supabase/profile";
import { getToolResult } from "@/lib/tools/save";
import type { PaulianaInputs } from "@/lib/tools/pauliana";
import { PaulianaScannerTool } from "./pauliana-scanner-tool";

export const metadata = { title: "Pauliana-scanner" };

export default async function PaulianaScannerPage({
  searchParams,
}: {
  searchParams: Promise<{ restore?: string }>;
}) {
  await requireAuth();
  const params = await searchParams;

  let initialInputs: PaulianaInputs | undefined;
  if (params.restore) {
    const { result } = await getToolResult(params.restore);
    if (result && result.tool_name === "pauliana-scanner") {
      initialInputs = result.inputs as unknown as PaulianaInputs;
    }
  }

  return (
    <div className="max-w-5xl">
      <p className="text-eyebrow text-primary mb-3">Tool</p>
      <h1 className="text-3xl md:text-4xl font-semibold tracking-display">
        Pauliana-scanner
      </h1>
      <p className="mt-3 text-muted-foreground max-w-2xl">
        Loop je transacties van de afgelopen 12 maanden langs vier factoren:
        is er een gelieerde partij, hoeveel dagen voor de referentie-datum,
        welk bedrag, welk soort transactie. Geen oordeel — alleen de factoren
        op een rij, zodat je gesprek met een advocaat scherper kan zijn.
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        <Link
          href="/tools/pauliana-scanner/historie"
          className="underline hover:text-foreground"
        >
          Bekijk je opgeslagen scans
        </Link>
      </p>
      <div className="mt-10">
        <PaulianaScannerTool initialInputs={initialInputs} />
      </div>
    </div>
  );
}
