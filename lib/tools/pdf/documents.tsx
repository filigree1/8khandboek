import { Document, View, Text } from "@react-pdf/renderer";
import {
  PdfShell,
  pdfStyles,
  formatPdfEur,
  formatPdfDate,
} from "./theme";
import {
  computeWaarde,
  type WaardeInputs,
} from "@/lib/tools/waardeberekening";
import {
  computePauliana,
  type PaulianaInputs,
} from "@/lib/tools/pauliana";
import {
  detectAansprakelijkheid,
  type AansprakelijkheidInputs,
  type CategoryId,
} from "@/lib/tools/aansprakelijkheid";
import {
  PAULIANA_CONFIG,
  AANSPRAKELIJKHEID_CONFIG,
  isStillPlaceholder,
  type FactorDef,
} from "@/lib/tools/legal-factors";

const PLACEHOLDER_LABEL = "Juridische tekst in review";

/** Rendert het juridische context-blok van een factor; placeholder → cursief. */
function FactorContext({ def }: { def: FactorDef | undefined }) {
  if (!def || isStillPlaceholder(def)) {
    return <Text style={pdfStyles.factorContextPlaceholder}>{PLACEHOLDER_LABEL}</Text>;
  }
  return <Text style={pdfStyles.factorContext}>{def.context}</Text>;
}

function Disclaimer({ body }: { body: string }) {
  return (
    <View style={pdfStyles.disclaimer}>
      <Text style={pdfStyles.disclaimerLabel}>Disclaimer</Text>
      <Text style={pdfStyles.disclaimerBody}>{body}</Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Tool 1 — Waardeberekening
// ---------------------------------------------------------------------------

export function WaardeberekeningPdf({ inputs }: { inputs: WaardeInputs }) {
  const result = computeWaarde(inputs);
  const s = result.scenarios;

  return (
    <Document>
      <PdfShell
        title="Waardeberekening"
        subtitle={`Indicatieve waardering — opgesteld op ${formatPdfDate()}`}
      >
        <Text style={pdfStyles.sectionTitle}>Drie scenario&apos;s</Text>
        <View style={pdfStyles.card}>
          <View style={pdfStyles.tableHeader}>
            <Text style={[pdfStyles.tableHeaderCell, { width: "40%" }]}>
              Scenario
            </Text>
            <Text style={[pdfStyles.tableHeaderCell, { width: "30%" }]}>
              Materiële activa
            </Text>
            <Text style={[pdfStyles.tableHeaderCell, { width: "30%" }]}>
              Totaal
            </Text>
          </View>
          {[
            { label: "Liquidatie", v: s.liquidatie },
            { label: "Distress-verkoop", v: s.distressSale },
            { label: "Gezonde exit", v: s.healthyExit },
          ].map((rowItem) => (
            <View style={pdfStyles.tableRow} key={rowItem.label}>
              <Text style={{ width: "40%" }}>{rowItem.label}</Text>
              <Text style={{ width: "30%" }}>
                {formatPdfEur(rowItem.v.materieleActiva)}
              </Text>
              <Text style={[{ width: "30%" }, pdfStyles.rowValue]}>
                {formatPdfEur(rowItem.v.total)}
              </Text>
            </View>
          ))}
        </View>

        <Text style={pdfStyles.sectionTitle}>Doorstart-bod range</Text>
        <View style={pdfStyles.card}>
          <View style={pdfStyles.row}>
            <Text style={pdfStyles.rowLabel}>Minimum (20% van distress)</Text>
            <Text style={pdfStyles.rowValue}>
              {formatPdfEur(result.doorstartBod.min)}
            </Text>
          </View>
          <View style={pdfStyles.row}>
            <Text style={pdfStyles.rowLabel}>Fair (50% van distress)</Text>
            <Text style={pdfStyles.rowValue}>
              {formatPdfEur(result.doorstartBod.fair)}
            </Text>
          </View>
          <View style={pdfStyles.row}>
            <Text style={pdfStyles.rowLabel}>Maximum (100% van distress)</Text>
            <Text style={pdfStyles.rowValue}>
              {formatPdfEur(result.doorstartBod.max)}
            </Text>
          </View>
        </View>

        <Text style={pdfStyles.sectionTitle}>Opbouw van de goodwill</Text>
        <View style={pdfStyles.card}>
          {[
            { label: "EBITDA-component", v: result.goodwill.ebitdaBased },
            { label: "Klant-component", v: result.goodwill.klantBased },
            { label: "Brand-component", v: result.goodwill.brandBased },
            { label: "IP-component", v: result.goodwill.ipBased },
            { label: "Markt-component", v: result.goodwill.marktBased },
          ].map((g) => (
            <View style={pdfStyles.row} key={g.label}>
              <Text style={pdfStyles.rowLabel}>{g.label}</Text>
              <Text>{formatPdfEur(g.v)}</Text>
            </View>
          ))}
          <View style={[pdfStyles.row, { borderTop: "1 solid #DDD9D2", marginTop: 4 }]}>
            <Text style={pdfStyles.rowValue}>Goodwill totaal</Text>
            <Text style={pdfStyles.rowValue}>
              {formatPdfEur(result.goodwill.total)}
            </Text>
          </View>
        </View>

        <Disclaimer
          body="Dit is een richtgetal op basis van de inputs die je hebt opgegeven — geen onafhankelijke waardering. Voor een onderbouwd verkooptraject of een formeel doorstartbod heb je een gespecialiseerde waarderingsdeskundige of accountant nodig."
        />
      </PdfShell>
    </Document>
  );
}

// ---------------------------------------------------------------------------
// Tool 2 — Pauliana-scanner
// ---------------------------------------------------------------------------

export function PaulianaPdf({ inputs }: { inputs: PaulianaInputs }) {
  const result = computePauliana(inputs);

  return (
    <Document>
      <PdfShell
        title="Pauliana-scanner"
        subtitle={`${result.transactionsAnalyzed} transactie(s) — scope ${
          result.periodExpandedTo3Years ? "3 jaar" : "1 jaar"
        }`}
      >
        <Text style={pdfStyles.sectionIntro}>
          Per transactie de vier gedetecteerde factoren met juridische
          context. Aanwezigheid van factoren betekent niet automatisch dat
          een transactie paulianeus is.
        </Text>

        {result.rows.length === 0 ? (
          <Text style={pdfStyles.factorContext}>
            Geen transacties ingevoerd.
          </Text>
        ) : (
          result.rows.map((row) => {
            const { transaction: t, factors } = row;
            return (
              <View style={pdfStyles.card} key={t.id} wrap={false}>
                <View style={pdfStyles.row}>
                  <Text style={pdfStyles.rowValue}>
                    {t.ontvanger || "Ontvanger onbekend"}
                  </Text>
                  <Text style={pdfStyles.rowValue}>
                    {formatPdfEur(t.bedrag)}
                  </Text>
                </View>
                <Text style={[pdfStyles.rowLabel, { marginBottom: 6 }]}>
                  {t.date} · {t.omschrijving || "geen omschrijving"}
                </Text>

                <View>
                  <Text style={pdfStyles.factorTitle}>Gelieerde partij</Text>
                  <Text style={pdfStyles.factorValue}>
                    {factors.gelieerdePartij.present
                      ? factors.gelieerdePartij.typeLabel
                      : "Nee — neutrale derde"}
                  </Text>
                  <FactorContext def={PAULIANA_CONFIG.factors.gelieerde_partij} />
                </View>

                <View style={{ marginTop: 6 }}>
                  <Text style={pdfStyles.factorTitle}>
                    Tijdspanne tot referentiedatum
                  </Text>
                  <Text style={pdfStyles.factorValue}>
                    {factors.tijdspanne.dagen} dagen (
                    {factors.tijdspanne.binnen1Jaar
                      ? "binnen 1 jaar"
                      : factors.tijdspanne.binnen3Jaar
                        ? "binnen 3 jaar"
                        : "ouder dan 3 jaar"}
                    )
                  </Text>
                  <FactorContext
                    def={PAULIANA_CONFIG.factors.tijdspanne_tot_faillissement}
                  />
                </View>

                <View style={{ marginTop: 6 }}>
                  <Text style={pdfStyles.factorTitle}>Bedrag</Text>
                  <Text style={pdfStyles.factorValue}>
                    {formatPdfEur(factors.bedrag.value)}
                  </Text>
                  <FactorContext def={PAULIANA_CONFIG.factors.bedrag} />
                </View>

                <View style={{ marginTop: 6 }}>
                  <Text style={pdfStyles.factorTitle}>Soort transactie</Text>
                  <Text style={pdfStyles.factorValue}>
                    {factors.soortTransactie.label}
                  </Text>
                  <FactorContext def={PAULIANA_CONFIG.factors.soort_transactie} />
                </View>
              </View>
            );
          })
        )}

        <Disclaimer
          body="Aanwezigheid van factoren betekent niet automatisch dat een transactie paulianeus is. Een curator weegt alle omstandigheden samen. Bespreek concrete transacties met een gespecialiseerde advocaat. De juridische teksten in deze tool worden post-launch gevalideerd."
        />
      </PdfShell>
    </Document>
  );
}

// ---------------------------------------------------------------------------
// Tool 3 — Aansprakelijkheid-quickcheck
// ---------------------------------------------------------------------------

const CATEGORY_ORDER: CategoryId[] = [
  "belastingdienst",
  "borgstellingen",
  "onbehoorlijk_bestuur",
  "pensioenpremies",
  "hoofdelijke_aansprakelijkheid",
  "sociale_premies_uwv",
];

export function AansprakelijkheidPdf({
  inputs,
}: {
  inputs: AansprakelijkheidInputs;
}) {
  const detection = detectAansprakelijkheid(inputs);
  const totalYes = CATEGORY_ORDER.reduce(
    (acc, cat) =>
      acc + detection.byCategory[cat].filter((f) => f.state === "yes").length,
    0,
  );
  const totalUnknown = CATEGORY_ORDER.reduce(
    (acc, cat) =>
      acc +
      detection.byCategory[cat].filter((f) => f.state === "unknown").length,
    0,
  );

  return (
    <Document>
      <PdfShell
        title="Aansprakelijkheid-quickcheck"
        subtitle={`${totalYes} factor(en) aanwezig · ${totalUnknown} onbekend`}
      >
        <Text style={pdfStyles.sectionIntro}>
          Per categorie de factoren die op basis van je antwoorden aanwezig
          of onbekend zijn. Geen score, geen verdict — een vertrekpunt voor
          het gesprek met een advocaat.
        </Text>

        {CATEGORY_ORDER.map((catId) => {
          const factors = detection.byCategory[catId];
          const catConfig = AANSPRAKELIJKHEID_CONFIG.categories[catId];
          const catLabel = catConfig?.label ?? catId;
          return (
            <View key={catId} style={pdfStyles.card} wrap={false}>
              <Text style={[pdfStyles.factorTitle, { marginBottom: 6 }]}>
                {catLabel}
              </Text>
              {factors.length === 0 ? (
                <Text style={pdfStyles.factorContext}>
                  Geen factoren gedetecteerd voor deze categorie.
                </Text>
              ) : (
                factors.map((f) => {
                  const def = catConfig?.factors?.[f.id];
                  return (
                    <View key={f.id} style={{ marginBottom: 6 }}>
                      <Text style={pdfStyles.factorTitle}>
                        {def?.label ?? f.id}
                        {"  "}
                        <Text style={pdfStyles.factorValue}>
                          {f.state === "yes" ? "aanwezig" : "onbekend"}
                          {f.valueDisplay ? ` · ${f.valueDisplay}` : ""}
                        </Text>
                      </Text>
                      <FactorContext def={def} />
                    </View>
                  );
                })
              )}
            </View>
          );
        })}

        <Disclaimer
          body="Aanwezigheid van factoren is geen verdict over aansprakelijkheid. Iedere casus is anders en de juridische beoordeling vraagt een gesprek met een advocaat. Deze tool helpt dat gesprek scherper te maken — niet vervangen. De juridische teksten worden post-launch gevalideerd."
        />
      </PdfShell>
    </Document>
  );
}
