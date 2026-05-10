export const metadata = { title: "Intake-vragenlijst" };

export default function IntakePage() {
  return (
    <>
      <p className="text-eyebrow text-primary mb-3">Stap 1 van 2</p>
      <h1 className="text-3xl md:text-4xl font-semibold tracking-display">
        Intake-vragenlijst
      </h1>
      <p className="mt-4 text-muted-foreground">
        Komt in FASE 4. Hier komen 15-25 vragen met conditionele branching.
      </p>
      <div className="mt-12 rounded-2xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">
        Placeholder voor intake-vragenlijst. FASE 4 implementeert dit volledig.
      </div>
    </>
  );
}
