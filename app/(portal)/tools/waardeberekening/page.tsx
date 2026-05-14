import Link from "next/link";
import { requireAuth } from "@/lib/supabase/profile";
import { getToolResult } from "@/lib/tools/save";
import type { WaardeInputs } from "@/lib/tools/waardeberekening";
import { WaardeberekeningTool } from "./waardeberekening-tool";

export const metadata = { title: "Waardeberekening" };

export default async function WaardeberekeningPage({
  searchParams,
}: {
  searchParams: Promise<{ restore?: string }>;
}) {
  await requireAuth();
  const params = await searchParams;

  let initialInputs: WaardeInputs | undefined;
  if (params.restore) {
    const { result } = await getToolResult(params.restore);
    if (result && result.tool_name === "waardeberekening") {
      initialInputs = result.inputs as unknown as WaardeInputs;
    }
  }

  return (
    <div className="max-w-5xl">
      <p className="text-eyebrow text-primary mb-3">Tool</p>
      <h1 className="text-3xl md:text-4xl font-semibold tracking-display">
        Waardeberekening
      </h1>
      <p className="mt-3 text-muted-foreground max-w-2xl">
        Een schatting van wat je onderneming waard is in drie scenario&apos;s:
        liquidatie, distress-verkoop, en gezonde exit. Inclusief een
        richtbod-range voor doorstart. Geen vervanging voor een onafhankelijke
        waardering.
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        <Link
          href="/tools/waardeberekening/historie"
          className="underline hover:text-foreground"
        >
          Bekijk je opgeslagen waardeberekeningen
        </Link>
      </p>
      <div className="mt-10">
        <WaardeberekeningTool initialInputs={initialInputs} />
      </div>
    </div>
  );
}
