import { LegalPage } from "@/components/marketing/legal-page";

export const metadata = {
  title: "Algemene voorwaarden",
  description:
    "Algemene voorwaarden voor Het €8K Handboek — koop, levering, herroeping.",
  alternates: { canonical: "/algemene-voorwaarden" },
};

export default function AlgemeneVoorwaardenPage() {
  return (
    <LegalPage eyebrow="Algemene voorwaarden" title="Algemene voorwaarden">
      <p className="text-sm uppercase tracking-wider text-primary">
        Concept · te reviewen door jurist
      </p>

      <h2>1. Verkoper</h2>
      <p>
        Het €8K Handboek wordt aangeboden door Andre Smith, opererend onder
        een nog te registreren rechtsvorm. Contact: andre@8khandboek.nl.
      </p>

      <h2>2. Toepasselijkheid</h2>
      <p>
        Deze algemene voorwaarden zijn van toepassing op alle aanbiedingen,
        overeenkomsten en leveringen van Het €8K Handboek.
      </p>

      <h2>3. Aanbiedingen en prijzen</h2>
      <p>
        Prijzen zijn inclusief 21% BTW (verwerkt via Stripe Tax). Aanbiedingen
        zijn vrijblijvend. Een overeenkomst komt tot stand na bevestiging via
        Stripe Checkout.
      </p>

      <h2>4. Betaling</h2>
      <p>
        Betaling geschiedt vooraf, via Stripe Checkout. Geaccepteerde
        betaalmethoden: iDEAL, creditcard, en alle andere methoden die Stripe
        aanbiedt.
      </p>

      <h2>5. Levering</h2>
      <p>
        Direct na succesvolle betaling krijg je toegang tot het programma via
        de website. Geen fysieke levering.
      </p>

      <h2>6. Geen herroepingsrecht</h2>
      <p>
        Bij digitale content met directe toegang vervalt het wettelijk
        herroepingsrecht zodra de levering begint. Door de bestelling te
        plaatsen verklaar je hiermee uitdrukkelijk in te stemmen.
      </p>

      <h2>7. Klachten</h2>
      <p>
        Klachten over de inhoud of werking van het programma kun je melden
        via andre@8khandboek.nl. We reageren binnen 14 werkdagen.
      </p>

      <h2>8. Intellectueel eigendom</h2>
      <p>
        Alle inhoud van het platform (teksten, tools, code, video) is
        eigendom van Andre Smith. Vermenigvuldiging of openbaarmaking zonder
        toestemming is niet toegestaan.
      </p>

      <h2>9. Geheimhouding</h2>
      <p>
        Wat je in reflectie-velden en chat-gesprekken deelt, is privé. We
        gebruiken deze content niet voor marketing of training. Bij Premium
        kun je expliciet kiezen om specifieke reflecties met Andre te delen.
      </p>

      <h2>10. Wijzigingen</h2>
      <p>
        We kunnen deze voorwaarden wijzigen. Materiële wijzigingen worden
        minimaal 30 dagen vooraf gecommuniceerd per email.
      </p>
    </LegalPage>
  );
}
