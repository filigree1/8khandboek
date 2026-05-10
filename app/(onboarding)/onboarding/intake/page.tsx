import { IntakeFlow } from "./intake-flow";

export const metadata = { title: "Intake-vragenlijst" };

export default function IntakePage() {
  return (
    <>
      <p className="text-eyebrow text-primary mb-3">Stap 1 van 2</p>
      <h1 className="text-3xl md:text-4xl font-semibold tracking-display mb-8">
        Intake-vragenlijst
      </h1>
      <IntakeFlow />
    </>
  );
}
