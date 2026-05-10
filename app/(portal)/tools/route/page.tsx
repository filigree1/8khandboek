import { requireAuth } from "@/lib/supabase/profile";
import { RouteTool } from "./route-tool";

export const metadata = { title: "Route-bepaling" };

export default async function RoutePage() {
  await requireAuth();
  return (
    <div className="max-w-3xl">
      <p className="text-eyebrow text-primary mb-3">Tool</p>
      <h1 className="text-3xl md:text-4xl font-semibold tracking-display">
        Route-bepaling
      </h1>
      <p className="mt-3 text-muted-foreground max-w-2xl">
        Acht vragen. Aanbeveling met onderbouwing aan het eind. Geen
        vervanging voor advocaat-advies — wel een vertrekpunt voor dat
        gesprek.
      </p>
      <div className="mt-10">
        <RouteTool />
      </div>
    </div>
  );
}
