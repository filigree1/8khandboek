/**
 * 18 hoofdstukken metadata. Titels en korte beschrijvingen — placeholder
 * voor lancering, te vervangen door Andre's eigen versie.
 *
 * De tool-toewijzingen (heeft_tool) volgen de spec:
 *   H1 zelfdiagnose, H2 route, H3 concentratie, H4 cashflow,
 *   H7 personeel-gesprek, H8 prioriteringsmatrix, H10 curator-vragen,
 *   H12 activa, H13 schulden, H14 aansprakelijkheid, H16 doorstart,
 *   H17 visie.
 */

export interface Chapter {
  id: string; // bv "h01"
  number: number;
  title: string;
  description: string;
  /** Welke fase: vroege signalen / acute crisis / faillissement / na faillissement / opnieuw beginnen */
  phase: "signalen" | "crisis" | "faillissement" | "nasleep" | "opnieuw";
  has_tool: boolean;
}

export const CHAPTERS: Chapter[] = [
  {
    id: "h01",
    number: 1,
    title: "De eerste signalen",
    description:
      "Wat zie je voordat de buitenwereld het ziet. Een eerlijke zelfdiagnose op vijf assen.",
    phase: "signalen",
    has_tool: true,
  },
  {
    id: "h02",
    number: 2,
    title: "De route bepalen",
    description:
      "Doorgaan, WHOA, surseance, doorstart of zelf aanvragen. Welke route past bij jouw situatie.",
    phase: "signalen",
    has_tool: true,
  },
  {
    id: "h03",
    number: 3,
    title: "Concentratie-risico",
    description:
      "Wanneer één klant of leverancier alles kan kantelen. Hoe je dat eerlijk meet.",
    phase: "signalen",
    has_tool: true,
  },
  {
    id: "h04",
    number: 4,
    title: "Cashflow zonder illusies",
    description:
      "Een projectie die niet uitgaat van wat je hoopt. De vraag is alleen: hoeveel maanden.",
    phase: "crisis",
    has_tool: true,
  },
  {
    id: "h05",
    number: 5,
    title: "De juiste begeleiding kiezen",
    description:
      "Welke adviseur, welke advocaat, welke fiscalist. Wat je vooraf moet uitvragen.",
    phase: "crisis",
    has_tool: false,
  },
  {
    id: "h06",
    number: 6,
    title: "Het gesprek met je vrouw of partner",
    description:
      "Het gesprek dat niemand voor je voorbereidt. Wat je wel en niet moet zeggen.",
    phase: "crisis",
    has_tool: false,
  },
  {
    id: "h07",
    number: 7,
    title: "Het gesprek met je personeel",
    description:
      "Wat moet, wat mag, wat onmenselijk is. Een script en de voorbereiding.",
    phase: "crisis",
    has_tool: true,
  },
  {
    id: "h08",
    number: 8,
    title: "Klanten en leveranciers prioriteren",
    description:
      "Niet iedereen hoeft hetzelfde te horen op hetzelfde moment. De matrix die ik had willen hebben.",
    phase: "crisis",
    has_tool: true,
  },
  {
    id: "h09",
    number: 9,
    title: "De aanvraag indienen",
    description:
      "Wat er gebeurt in de rechtbank, wat je advocaat doet, en wat jij ondertekent.",
    phase: "faillissement",
    has_tool: false,
  },
  {
    id: "h10",
    number: 10,
    title: "Het eerste gesprek met de curator",
    description:
      "Welke vragen ze stellen, welke ze niet stellen maar wel willen weten, en hoe je voorbereid komt.",
    phase: "faillissement",
    has_tool: true,
  },
  {
    id: "h11",
    number: 11,
    title: "De eerste week na de uitspraak",
    description:
      "Wat technisch wel en niet meer mag. Email, bankrekening, klanten, telefoon.",
    phase: "faillissement",
    has_tool: false,
  },
  {
    id: "h12",
    number: 12,
    title: "Activa, voorraad en data",
    description:
      "Wat valt onder de boedel, wat van jou privé blijft, wat van klanten is. Een overzicht.",
    phase: "faillissement",
    has_tool: true,
  },
  {
    id: "h13",
    number: 13,
    title: "Schulden prioriteren",
    description:
      "Niet elke schuldeiser is gelijk. Wat te doen vóór, tijdens en na het faillissement.",
    phase: "faillissement",
    has_tool: true,
  },
  {
    id: "h14",
    number: 14,
    title: "Persoonlijke aansprakelijkheid",
    description:
      "Wanneer ben je het wel, wanneer niet, en hoe minimaliseer je het risico zonder onbestuur.",
    phase: "faillissement",
    has_tool: true,
  },
  {
    id: "h15",
    number: 15,
    title: "Belastingen en de Belastingdienst",
    description:
      "Wat blijft je hangen, wat verdwijnt mee, en welke gesprekken je zelf moet voeren.",
    phase: "nasleep",
    has_tool: false,
  },
  {
    id: "h16",
    number: 16,
    title: "Een doorstart overwegen",
    description:
      "Wanneer het mag, wanneer het slim is, wat een bod moet bevatten, en wat een doorstart kost.",
    phase: "nasleep",
    has_tool: true,
  },
  {
    id: "h17",
    number: 17,
    title: "Wat wil je hierna",
    description:
      "Een visie-vraag. Niet voor over een jaar, voor over zes maanden. Concreet en eerlijk.",
    phase: "opnieuw",
    has_tool: true,
  },
  {
    id: "h18",
    number: 18,
    title: "De volgende keer",
    description:
      "Wat je nu weet, wat je toen niet wist, en wat je vroeger had moeten doen.",
    phase: "opnieuw",
    has_tool: false,
  },
];

export const PHASE_LABEL: Record<Chapter["phase"], string> = {
  signalen: "Vroege signalen",
  crisis: "Acute crisis",
  faillissement: "Faillissement",
  nasleep: "Nasleep",
  opnieuw: "Opnieuw beginnen",
};
