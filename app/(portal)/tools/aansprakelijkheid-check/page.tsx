import { requireAuth } from "@/lib/supabase/profile";
import { AansprakelijkheidCheckTool } from "./aansprakelijkheid-check-tool";

export const metadata = { title: "Aansprakelijkheid-quickcheck" };

export default async function AansprakelijkheidCheckPage() {
  await requireAuth();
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
      <div className="mt-10">
        <AansprakelijkheidCheckTool />
      </div>
    </div>
  );
}
