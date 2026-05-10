/**
 * Intake-vragenlijst schema voor Het €8K Handboek.
 *
 * Vragen zijn statisch gedefinieerd hier. De engine in `engine.ts` interpreteert
 * de `showIf` rule om conditional branching te doen.
 *
 * Antwoorden zijn per vraag-id opgeslagen in een `responses` object van type
 * Record<string, AnswerValue>.
 *
 * **Andre vervangt deze vragen later** met zijn eigen versie uit het
 * begeleidings-traject. Tot dan zijn dit best-effort placeholders die het
 * planning-algoritme zinnig laten lopen.
 */

export type AnswerValue = string | string[] | number | null;

export type Responses = Record<string, AnswerValue>;

export interface QuestionBase {
  id: string;
  prompt: string;
  hint?: string;
  /** Returns true if this question should be shown given prior answers. */
  showIf?: (responses: Responses) => boolean;
  required?: boolean;
}

export interface SingleChoice extends QuestionBase {
  type: "single";
  options: { value: string; label: string; description?: string }[];
}

export interface MultiChoice extends QuestionBase {
  type: "multi";
  options: { value: string; label: string }[];
}

export interface NumberInput extends QuestionBase {
  type: "number";
  unit?: string;
  min?: number;
  max?: number;
}

export interface TextInput extends QuestionBase {
  type: "text";
  placeholder?: string;
  multiline?: boolean;
}

export type Question = SingleChoice | MultiChoice | NumberInput | TextInput;

/* ---------- The 18-question intake ---------- */

export const QUESTIONS: Question[] = [
  {
    id: "situation",
    type: "single",
    prompt: "Waar sta je nu?",
    hint: "Kies het antwoord dat het meest klopt. Je kunt later altijd terugkomen.",
    required: true,
    options: [
      {
        value: "signalen",
        label: "Vroege signalen",
        description: "Iets klopt niet, maar ik kan nog kiezen.",
      },
      {
        value: "crisis",
        label: "Acute crisis",
        description: "Runway raakt op, gesprekken komen eraan.",
      },
      {
        value: "faillissement",
        label: "Faillissement is aangevraagd of recent uitgesproken",
        description: "We zijn er, het loopt nu.",
      },
      {
        value: "nasleep",
        label: "Net daarna",
        description: "Een paar weken of maanden na het faillissement.",
      },
      {
        value: "opnieuw",
        label: "Verder dan dat",
        description: "Ik kijk naar wat hierna komt.",
      },
    ],
  },
  {
    id: "runway_months",
    type: "number",
    prompt: "Hoeveel maanden runway heb je nog?",
    hint: "Cash op de bank gedeeld door je gemiddelde maandelijkse kosten min omzet. Een ruwe schatting is genoeg.",
    unit: "maanden",
    min: 0,
    max: 60,
    required: true,
    showIf: (r) =>
      r.situation === "signalen" || r.situation === "crisis",
  },
  {
    id: "faillissement_months_ago",
    type: "number",
    prompt: "Hoe lang geleden was de uitspraak?",
    unit: "maanden geleden",
    min: 0,
    max: 60,
    required: true,
    showIf: (r) =>
      r.situation === "faillissement" || r.situation === "nasleep",
  },
  {
    id: "has_personeel",
    type: "single",
    prompt: "Heb je personeel?",
    required: true,
    showIf: (r) => r.situation !== "opnieuw",
    options: [
      { value: "geen", label: "Nee, geen personeel" },
      { value: "klein", label: "1-5 medewerkers" },
      { value: "middel", label: "6-25 medewerkers" },
      { value: "groot", label: "25+ medewerkers" },
    ],
  },
  {
    id: "rechtsvorm",
    type: "single",
    prompt: "In welke rechtsvorm zit het bedrijf?",
    required: true,
    showIf: (r) => r.situation !== "opnieuw",
    options: [
      { value: "eenmanszaak", label: "Eenmanszaak / ZZP" },
      { value: "vof", label: "VOF / maatschap" },
      { value: "bv", label: "BV" },
      { value: "anders", label: "Anders" },
    ],
  },
  {
    id: "has_partner_thuis",
    type: "single",
    prompt: "Heb je een partner thuis?",
    hint: "Voor hoofdstuk 6 (het gesprek met je partner). Sla over als niet van toepassing.",
    showIf: (r) => r.situation !== "opnieuw",
    options: [
      { value: "ja", label: "Ja" },
      { value: "nee", label: "Nee" },
      { value: "ingewikkeld", label: "Ingewikkeld" },
    ],
  },
  {
    id: "has_advocaat",
    type: "single",
    prompt: "Heb je al een advocaat ingeschakeld?",
    showIf: (r) =>
      r.situation === "crisis" || r.situation === "faillissement",
    options: [
      { value: "ja", label: "Ja" },
      { value: "binnenkort", label: "Ben ermee bezig" },
      { value: "nee", label: "Nog niet" },
    ],
  },
  {
    id: "has_adviseur",
    type: "single",
    prompt: "Heb je een herstructurerings-adviseur of begeleiding?",
    showIf: (r) =>
      r.situation === "signalen" || r.situation === "crisis",
    options: [
      { value: "ja", label: "Ja" },
      { value: "nee", label: "Nee" },
    ],
  },
  {
    id: "schulden_status",
    type: "multi",
    prompt: "Welke schulden spelen er?",
    hint: "Vink alles aan dat van toepassing is.",
    showIf: (r) => r.situation !== "opnieuw",
    options: [
      { value: "belasting", label: "Belastingdienst" },
      { value: "bank", label: "Bank" },
      { value: "leveranciers", label: "Leveranciers" },
      { value: "personeel", label: "Loon / pensioen / vakantiegeld" },
      { value: "huur", label: "Huur of leasing" },
      { value: "privé", label: "Persoonlijke borgstellingen" },
      { value: "geen", label: "Geen / alleen overzichtelijk" },
    ],
  },
  {
    id: "concentratie",
    type: "single",
    prompt: "Hoe afhankelijk ben je van één klant of leverancier?",
    showIf: (r) =>
      r.situation === "signalen" || r.situation === "crisis",
    options: [
      { value: "hoog", label: "Een enkele klant of leverancier kan alles kantelen" },
      { value: "middel", label: "Top-3 maakt 50% of meer uit" },
      { value: "laag", label: "Gespreid" },
    ],
  },
  {
    id: "doorstart_overweegt",
    type: "single",
    prompt: "Overweeg je een doorstart?",
    showIf: (r) =>
      r.situation === "crisis" ||
      r.situation === "faillissement" ||
      r.situation === "nasleep",
    options: [
      { value: "ja", label: "Ja, ik denk er actief over na" },
      { value: "misschien", label: "Misschien" },
      { value: "nee", label: "Nee" },
    ],
  },
  {
    id: "aansprakelijkheid_zorg",
    type: "single",
    prompt: "Maak je je zorgen over persoonlijke aansprakelijkheid?",
    showIf: (r) => r.rechtsvorm === "bv" || r.rechtsvorm === "anders",
    options: [
      { value: "ja", label: "Ja, dit is een groot zorg" },
      { value: "iets", label: "Ik denk er soms aan" },
      { value: "nee", label: "Nee" },
    ],
  },
  {
    id: "curator_gesprek",
    type: "single",
    prompt: "Heb je al een gesprek met de curator gehad?",
    showIf: (r) =>
      r.situation === "faillissement" || r.situation === "nasleep",
    options: [
      { value: "ja", label: "Ja, één of meer" },
      { value: "binnenkort", label: "Staat gepland" },
      { value: "nee", label: "Nog niet" },
    ],
  },
  {
    id: "mental_state",
    type: "single",
    prompt: "Hoe gaat het met je, alles bij elkaar?",
    hint: "Eerlijk. Niemand leest mee. We sturen alleen op basis hiervan welke hoofdstukken we eerst aanbieden.",
    options: [
      { value: "ok", label: "Ik functioneer, het stuurt" },
      { value: "wisselend", label: "Wisselend, soms zwaar" },
      { value: "zwaar", label: "Zwaar, ik slaap slecht" },
      { value: "crisis", label: "Ik heb hulp nodig die niet alleen uit deze content komt" },
    ],
  },
  {
    id: "uren_per_week",
    type: "single",
    prompt: "Hoeveel uur per week kun je hieraan besteden?",
    required: true,
    options: [
      { value: "veel", label: "5+ uur — ik wil snel door" },
      { value: "matig", label: "2-4 uur — gestaag" },
      { value: "weinig", label: "Minder dan 2 uur — wel grondig" },
    ],
  },
  {
    id: "voorkeur_diepgang",
    type: "single",
    prompt: "Wat past beter bij jou nu?",
    required: true,
    options: [
      {
        value: "snel",
        label: "Snel kunnen handelen",
        description: "Geef me wat ik nu nodig heb.",
      },
      {
        value: "grondig",
        label: "Alles begrijpen",
        description: "Ik wil ook lezen wat nog niet acuut speelt.",
      },
      {
        value: "reflectief",
        label: "Verwerken en doordenken",
        description: "De ruimte nemen om dingen te laten landen.",
      },
    ],
  },
  {
    id: "first_priority",
    type: "single",
    prompt: "Wat is voor jou nu het belangrijkst om aan te pakken?",
    options: [
      { value: "cashflow", label: "Inzicht in mijn cashflow en runway" },
      { value: "route", label: "Welke route past bij mijn situatie" },
      { value: "gesprekken", label: "De gesprekken voorbereiden (personeel, partner, klanten)" },
      { value: "schulden", label: "Schulden in kaart brengen en prioriteren" },
      { value: "curator", label: "Het curator-gesprek voorbereiden" },
      { value: "doorstart", label: "Een doorstart serieus uitwerken" },
      { value: "verder", label: "Verder kijken, wat hierna" },
    ],
  },
  {
    id: "share_with_andre",
    type: "single",
    prompt: "Wil je dat Andre je intake-antwoorden mag inzien?",
    hint: "Alleen relevant als je Premium hebt en sparring plant. Default uit.",
    options: [
      { value: "nee", label: "Nee, alleen voor mijzelf" },
      { value: "alleen_bij_sparring", label: "Ja, als ik een sparring plan" },
    ],
  },
];
