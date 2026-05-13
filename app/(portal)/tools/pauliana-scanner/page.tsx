import { requireAuth } from "@/lib/supabase/profile";
import { PaulianaScannerTool } from "./pauliana-scanner-tool";

export const metadata = { title: "Pauliana-scanner" };

export default async function PaulianaScannerPage() {
  await requireAuth();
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
      <div className="mt-10">
        <PaulianaScannerTool />
      </div>
    </div>
  );
}
