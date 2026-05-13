import { LegalPage } from "@/components/marketing/legal-page";

export const metadata = {
  title: "Gebruiksvoorwaarden",
  description:
    "De afspraken tussen jou en Het €8K Handboek: toegang, gebruik, betaling, beëindiging.",
  alternates: { canonical: "/voorwaarden" },
};

export default function VoorwaardenPage() {
  return (
    <LegalPage eyebrow="Voorwaarden" title="Gebruiksvoorwaarden">
      <p className="text-sm uppercase tracking-wider text-primary">
        Concept · te reviewen door jurist
      </p>

      <h2>1. Waar dit over gaat</h2>
      <p>
        Het €8K Handboek is een online programma voor ondernemers in
        financiële stress, gemaakt door Andre Smith. Door een account aan te
        maken en/of een aankoop te doen, ga je akkoord met deze voorwaarden.
      </p>

      <h2>2. Geen juridisch of fiscaal advies</h2>
      <p>
        De inhoud van het handboek en de AI-chatbot is voor informatieve
        doeleinden. Het is geen juridisch, fiscaal of psychologisch advies.
        Raadpleeg voor jouw specifieke situatie altijd een advocaat,
        fiscalist of arts.
      </p>

      <h2>3. Toegang</h2>
      <p>
        Levenslang gebruik betekent zolang dit platform bestaat. We doen onze
        best om dit lang te laten zijn. Bij beëindiging van het platform krijg
        je 90 dagen tevoren bericht en de mogelijkheid om je content te
        exporteren.
      </p>

      <h2>4. Geen herroepingsrecht voor digitale content</h2>
      <p>
        Bij aankoop verklaar je akkoord te gaan met directe toegang tot
        digitale content. Daarmee vervalt het wettelijk herroepingsrecht. Er
        is geen geld-terug-garantie. Lees /handboek voor een preview voordat
        je koopt.
      </p>

      <h2>5. Account en wachtwoord</h2>
      <p>
        Je bent verantwoordelijk voor de geheimhouding van je wachtwoord.
        Misbruik van je account is jouw verantwoordelijkheid.
      </p>

      <h2>6. Toegestaan gebruik</h2>
      <p>
        Het programma is voor persoonlijk gebruik. Inhoud delen, kopiëren,
        verspreiden of doorverkopen is niet toegestaan. Een account is voor
        één persoon.
      </p>

      <h2>7. AI-chatbot</h2>
      <p>
        De chatbot geeft antwoorden op basis van de inhoud van het handboek.
        Antwoorden zijn geen advies en kunnen onnauwkeurig zijn. Bij
        levensbedreigende situaties: bel 112 of 113 (zelfmoordpreventie:
        0800-0113).
      </p>

      <h2>8. Tools en berekeningen</h2>
      <p>
        De tools binnen het platform (waardeberekening, pauliana-scanner,
        aansprakelijkheid-check en eventuele toekomstige tools) geven
        indicaties op basis van jouw invoer. Resultaten zijn geen formeel
        advies, juridisch oordeel, of waardering. Aan tool-uitkomsten
        kunnen geen rechten worden ontleend. Voor jouw specifieke
        situatie: raadpleeg een insolventie-advocaat, fiscalist, of
        M&amp;A-specialist.
      </p>
      <p>
        De pauliana-scanner en de aansprakelijkheid-check staan in
        V1-fase: ze detecteren welke factoren in jouw situatie aanwezig
        zijn, zonder kwantitatieve risico-score, en verwijzen per factor
        naar juridische context. Voor je deze tools gebruikt vragen we
        expliciete acceptatie via een checkbox. De juridische teksten
        worden post-launch gereviseerd door een gespecialiseerd
        advocaat; tot die tijd dragen ze een placeholder-label.
      </p>
      <p>
        Tool-invoer en -resultaten slaan we per account op zodat je ze
        later terug kunt vinden of kunt bewerken. Zie{" "}
        <a href="/privacy">/privacy</a> voor details over verwerking,
        bewaartermijnen en jouw rechten.
      </p>

      <h2>9. Aansprakelijkheid</h2>
      <p>
        Het €8K Handboek is niet aansprakelijk voor schade die voortvloeit uit
        het gebruik van het programma of de chatbot. Het maximale verhaalbare
        bedrag is wat je voor het programma hebt betaald.
      </p>

      <h2>10. Wijzigingen</h2>
      <p>
        We kunnen deze voorwaarden wijzigen. Materiële wijzigingen
        communiceren we per email minimaal 30 dagen vooraf.
      </p>

      <h2>11. Toepasselijk recht</h2>
      <p>
        Op deze overeenkomst is Nederlands recht van toepassing. Geschillen
        worden voorgelegd aan de bevoegde rechter in Amsterdam.
      </p>
    </LegalPage>
  );
}
