import { requireAuth } from "@/lib/supabase/profile";
import { SchuldenTool } from "./schulden-tool";

export const metadata = { title: "Schulden prioriteren" };

export default async function SchuldenPage() {
  await requireAuth();
  return (
    <div className="max-w-4xl">
      <p className="text-eyebrow text-primary mb-3">Tool</p>
      <h1 className="text-3xl md:text-4xl font-semibold tracking-display">
        Schulden prioriteren
      </h1>
      <p className="mt-3 text-muted-foreground max-w-2xl">
        Voeg schuldeisers toe met bedrag en type. Krijg een geordende lijst
        van urgentie met advies per regel. Geen vervanging voor advocaat of
        fiscalist — wel een vertrekpunt.
      </p>
      <div className="mt-10">
        <SchuldenTool />
      </div>
    </div>
  );
}
