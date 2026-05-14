import Link from "next/link";
import { requireAuth } from "@/lib/supabase/profile";
import { getToolResult } from "@/lib/tools/save";
import type { AansprakelijkheidInputs } from "@/lib/tools/aansprakelijkheid";
import { AansprakelijkheidCheckTool } from "./aansprakelijkheid-check-tool";

export const metadata = { title: "Aansprakelijkheid-quickcheck" };

export default async function AansprakelijkheidCheckPage({
  searchParams,
}: {
  searchParams: Promise<{ restore?: string }>;
}) {
  await requireAuth();
  const params = await searchParams;

  let initialInputs: AansprakelijkheidInputs | undefined;
  if (params.restore) {
    const { result } = await getToolResult(params.restore);
    if (result && result.tool_name === "aansprakelijkheid-check") {
      initialInputs = result.inputs as unknown as AansprakelijkheidInputs;
    }
  }

  return (
    <div className="max-w-4xl">
      <p className="text-eyebrow text-primary mb-3">Tool</p>
      <h1 className="text-3xl md:text-4xl font-semibold tracking-display">
        Aansprakelijkheid-quickcheck
      </h1>
      <p className="mt-3 text-muted-foreground max-w-2xl">
        Zes categorieën, kort doorvragen. Aan het eind zie je per categorie
        welke factoren op jouw situatie van toepassing zijn — geen score,
        geen verdict. Iets om mee naar een advocaat te nemen.
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        <Link
          href="/tools/aansprakelijkheid-check/historie"
          className="underline hover:text-foreground"
        >
          Bekijk je opgeslagen checks
        </Link>
      </p>
      <div className="mt-10">
        <AansprakelijkheidCheckTool initialInputs={initialInputs} />
      </div>
    </div>
  );
}
