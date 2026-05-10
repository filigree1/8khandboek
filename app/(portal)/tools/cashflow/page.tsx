import { requireAuth } from "@/lib/supabase/profile";
import { CashflowTool } from "./cashflow-tool";

export const metadata = { title: "Cashflow-projectie" };

export default async function CashflowPage() {
  await requireAuth();
  return (
    <div className="max-w-4xl">
      <p className="text-eyebrow text-primary mb-3">Tool</p>
      <h1 className="text-3xl md:text-4xl font-semibold tracking-display">
        Cashflow-projectie
      </h1>
      <p className="mt-3 text-muted-foreground max-w-2xl">
        Bereken hoeveel maanden runway je hebt op basis van cash op de bank,
        vaste kosten en omzet. Zonder illusies. Inclusief stress-test (20%
        omzet-daling, 10% kosten-stijging).
      </p>
      <div className="mt-10">
        <CashflowTool />
      </div>
    </div>
  );
}
