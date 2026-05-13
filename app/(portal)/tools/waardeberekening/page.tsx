import { requireAuth } from "@/lib/supabase/profile";
import { WaardeberekeningTool } from "./waardeberekening-tool";

export const metadata = { title: "Waardeberekening" };

export default async function WaardeberekeningPage() {
  await requireAuth();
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
      <div className="mt-10">
        <WaardeberekeningTool />
      </div>
    </div>
  );
}
