/**
 * Schulden-prioritering. Pure logic.
 */

export type CreditorType =
  | "belasting"
  | "uwv"
  | "bank_zekerheid"
  | "bank_geen_zekerheid"
  | "leverancier_cruciaal"
  | "leverancier_overig"
  | "borgstelling_prive"
  | "gelieerd"
  | "overig";

export interface Creditor {
  id: string;
  name: string;
  amountEur: number;
  type: CreditorType;
  personalGuarantee: boolean;
}

export interface PrioritizedCreditor extends Creditor {
  priorityScore: number; // higher = more urgent
  category: "kritiek" | "belangrijk" | "later";
  advice: string;
}

const TYPE_SCORE: Record<CreditorType, number> = {
  borgstelling_prive: 100,
  belasting: 85,
  uwv: 80,
  bank_zekerheid: 75,
  leverancier_cruciaal: 60,
  bank_geen_zekerheid: 40,
  leverancier_overig: 30,
  overig: 20,
  gelieerd: 0, // niet betalen vlak voor faillissement — paulianeus
};

const TYPE_ADVICE: Record<CreditorType, string> = {
  borgstelling_prive:
    "Persoonlijk aansprakelijk-makend. Bespreek met advocaat voor je beslissing maakt.",
  belasting:
    "Doe een melding van betalingsonmacht zodra je dat moet. Een betalingsregeling is bijna altijd bespreekbaar.",
  uwv: "Loonverplichtingen — UWV neemt salarissen over na faillissement.",
  bank_zekerheid:
    "Met zekerheidsrecht. Bespreek herstructurering voordat de zekerheid wordt uitgewonnen.",
  leverancier_cruciaal:
    "Zonder hen kun je niet door — als doorgaan een optie is, regel een afspraak.",
  bank_geen_zekerheid:
    "Concurrent. In faillissement vaak weinig uitkering. Voor faillissement: gesprek mogelijk over schikking.",
  leverancier_overig:
    "Concurrent. Communiceer eerlijk over je situatie.",
  overig: "Concurrent.",
  gelieerd:
    "Niet betalen vlak voor faillissement — risico op paulianeus terugdraaien en persoonlijke aansprakelijkheid.",
};

export function prioritize(creditors: Creditor[]): PrioritizedCreditor[] {
  return creditors
    .map<PrioritizedCreditor>((c) => {
      const base = TYPE_SCORE[c.type];
      const personalBonus = c.personalGuarantee && c.type !== "borgstelling_prive" ? 20 : 0;
      const score = Math.min(100, base + personalBonus);
      const category: PrioritizedCreditor["category"] =
        score >= 70 ? "kritiek" : score >= 40 ? "belangrijk" : "later";
      let advice = TYPE_ADVICE[c.type];
      if (c.personalGuarantee && c.type !== "borgstelling_prive") {
        advice += " Let op: persoonlijke borgstelling vergroot je privé-risico.";
      }
      return { ...c, priorityScore: score, category, advice };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);
}

export const CREDITOR_TYPE_LABEL: Record<CreditorType, string> = {
  belasting: "Belastingdienst",
  uwv: "UWV / loon",
  bank_zekerheid: "Bank (met zekerheid)",
  bank_geen_zekerheid: "Bank (zonder zekerheid)",
  leverancier_cruciaal: "Cruciale leverancier",
  leverancier_overig: "Overige leverancier",
  borgstelling_prive: "Privé-borgstelling",
  gelieerd: "Gelieerde partij (familie/eigenaar)",
  overig: "Overig",
};
