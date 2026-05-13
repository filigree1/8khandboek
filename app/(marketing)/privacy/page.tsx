import { LegalPage } from "@/components/marketing/legal-page";

export const metadata = {
  title: "Privacy",
  description:
    "Hoe Het €8K Handboek persoonsgegevens verwerkt — AVG/GDPR-conform, in begrijpelijke taal.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage eyebrow="Privacy" title="Privacyverklaring">
      <p className="text-sm uppercase tracking-wider text-primary">
        Concept · te reviewen door jurist
      </p>

      <p>
        Het €8K Handboek (8khandboek.nl) verwerkt persoonsgegevens van
        gebruikers. Hieronder leggen we uit welke gegevens, waarvoor, en wat
        jouw rechten zijn.
      </p>

      <h2>Welke gegevens we verwerken</h2>
      <p>
        Bij aanmelding: emailadres, naam, en wachtwoord (versleuteld
        opgeslagen). Tijdens gebruik: voortgang, reflecties, tool-inputs en
        chat-berichten. Bij betaling: factuurgegevens via Stripe.
      </p>

      <h2>Waarvoor we deze gebruiken</h2>
      <p>
        Toegang tot het programma, gepersonaliseerde planning, contact bij
        productupdates, en facturering. We verkopen geen gegevens aan derden.
      </p>

      <h2>Verwerkers</h2>
      <ul className="list-disc pl-6 space-y-2">
        <li>Supabase (database en authenticatie)</li>
        <li>Stripe (betalingen)</li>
        <li>Resend (transactionele email)</li>
        <li>Anthropic (AI-chatbot, EU-data niet gegarandeerd)</li>
        <li>Vercel (hosting)</li>
      </ul>

      <h2>Jouw rechten</h2>
      <p>
        Inzage, correctie, verwijdering, dataportabiliteit. Stuur een verzoek
        naar andre@8khandboek.nl. We reageren binnen 30 dagen.
      </p>

      <h2>Bewaartermijn</h2>
      <p>
        Account en programma-data zolang je account bestaat. Betaalgegevens
        7 jaar (fiscale bewaarplicht).
      </p>

      <h2>Contact</h2>
      <p>
        Vragen over deze verklaring of klachten? Mail andre@8khandboek.nl. Je
        hebt ook het recht om een klacht in te dienen bij de Autoriteit
        Persoonsgegevens.
      </p>
    </LegalPage>
  );
}
