import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/marketing/container";
import { Section, Eyebrow, SectionHeadline } from "@/components/marketing/section";
import { Reveal } from "@/components/marketing/reveal";
import { JsonLd, articleLd } from "@/components/seo/json-ld";
import { TIERS, COMPARISON_PRICE } from "@/lib/config";

export const metadata = {
  title: "Mijn verhaal",
  description:
    "Andre Smith over Holoconnects: van €5M waardering naar faillissement op 15 april 2026. En wat hij leerde.",
  alternates: { canonical: "/verhaal" },
};

const timeline = [
  {
    year: "2020",
    title: "Oprichting",
    body:
      "Holoconnects begint. Een hologram-platform voor live events en bedrijfscommunicatie. Twee oprichters, één idee, één werkkamer.",
  },
  {
    year: "2021",
    title: "Eerste klanten",
    body:
      "Internationale klanten. Beurzen, sprekers, conferenties. Iedereen wil hologrammen na corona.",
  },
  {
    year: "2023",
    title: "€5M waardering",
    body:
      "Investering rond. Een vorm van bevestiging. Het bedrijf groeit, het team groeit, de verwachtingen ook.",
  },
  {
    year: "mei 2025",
    title: "Financiering 99% rond",
    body:
      "Een nieuwe ronde, bijna getekend. €2 miljoen. Toen ging er één partij weg. Daarna nog één. Wat overbleef was niet genoeg.",
  },
  {
    year: "februari 2026",
    title: "De keuze",
    body:
      "Doorgaan met steeds minder runway. Of het eerlijke gesprek voeren. Ik koos voor het tweede, te laat naar mijn smaak.",
  },
  {
    year: "15 april 2026",
    title: "Faillissement aangevraagd",
    body:
      "Bij de rechtbank in Amsterdam. Zes jaar Holoconnects, achttien maanden adempauze proberen rekken, één formaliteit.",
  },
];

export default function VerhaalPage() {
  return (
    <>
      <JsonLd
        data={articleLd({
          headline: "Zes jaar Holoconnects. Eén dag bij de rechtbank.",
          description:
            "Andre Smith over Holoconnects: van €5M waardering naar faillissement op 15 april 2026.",
          path: "/verhaal",
          datePublished: "2026-05-01",
          image: "/andre.jpg",
        })}
      />
      <Section theme="dark" className="pt-32 md:pt-40 overflow-hidden">
        <div aria-hidden className="absolute inset-0 bg-radial-amber-soft pointer-events-none" />
        <Container className="relative">
          <div className="grid lg:grid-cols-[1fr_460px] gap-12 lg:gap-20 items-center">
            <Reveal>
              <Eyebrow className="text-white/50">Mijn verhaal</Eyebrow>
              <SectionHeadline className="text-white">
                Zes jaar Holoconnects. Eén dag bij de rechtbank.
              </SectionHeadline>
              <p className="mt-8 text-lg md:text-xl text-white/70 max-w-2xl leading-relaxed">
                In juni 2025 dacht ik dat we het gingen redden. We hadden een
                waardering van €5 miljoen, een term sheet voor €2 miljoen, en
                een team dat alles deed wat we vroegen. In april 2026 stond ik
                in de rechtbank met een stapel papier en geen plan B.
              </p>
              <p className="mt-6 text-white/55 text-sm tracking-wide">
                — Andre Smith, oprichter Holoconnects
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="relative mx-auto lg:mx-0 w-[260px] sm:w-[320px] lg:w-full aspect-square">
                <span
                  aria-hidden
                  className="absolute -inset-3 rounded-[2rem] bg-[#C2410C]/20 blur-2xl"
                />
                <Image
                  src="/andre.jpg"
                  alt="Andre Smith, oprichter Holoconnects"
                  width={920}
                  height={920}
                  priority
                  sizes="(min-width: 1024px) 460px, (min-width: 640px) 320px, 260px"
                  className="relative rounded-[1.6rem] object-cover w-full h-full grayscale-[0.15] saturate-[0.92]"
                />
              </div>
            </Reveal>
          </div>
        </Container>
      </Section>

      <Section theme="light">
        <Container>
          <Reveal>
            <Eyebrow>De tijdslijn</Eyebrow>
            <SectionHeadline>Wat er daadwerkelijk gebeurde.</SectionHeadline>
          </Reveal>
          <ol className="mt-16 space-y-12 md:space-y-16 max-w-3xl">
            {timeline.map((step, i) => (
              <Reveal
                key={step.year}
                as="li"
                delay={i * 0.05}
                className="grid md:grid-cols-[160px_1fr] gap-4 md:gap-8 border-t border-border pt-8"
              >
                <div>
                  <div className="text-eyebrow text-muted-foreground">
                    {step.year}
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-semibold tracking-display">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-lg text-muted-foreground leading-relaxed">
                    {step.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </ol>
        </Container>
      </Section>

      <Section theme="light">
        <Container className="max-w-3xl">
          <Reveal>
            <Eyebrow>Wat ik leerde</Eyebrow>
            <SectionHeadline>
              Niemand vertelt je hoe je het gesprek met je personeel voert.
            </SectionHeadline>
          </Reveal>
          <div className="mt-12 space-y-6 text-lg text-muted-foreground leading-relaxed">
            <Reveal delay={0.1}>
              <p>
                Ik betaalde {COMPARISON_PRICE} aan begeleiding. Een gespecialiseerd
                traject voor ondernemers in mijn situatie. Het was goed. Het was
                ook niet wat ik nodig had.
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <p>
                Wat ik nodig had: de zinnen die ik moest zeggen tegen het team.
                Het script voor klanten. De volgorde van de gesprekken. De
                vragen die de curator zou stellen voordat ze ze stelden. De
                exacte termijnen op de dag van de uitspraak.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <p>
                Dat staat allemaal niet in een juridisch handboek. Dat moet je
                zelf bedenken op het moment dat je er het minst capabel voor
                bent. Dit programma is het handboek dat ik destijds had willen
                hebben.
              </p>
            </Reveal>
          </div>
          <Reveal delay={0.3}>
            <div className="mt-16 pt-10 border-t border-border flex flex-wrap gap-4">
              <Link
                href="/pricing"
                className="inline-flex items-center px-7 py-3.5 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
              >
                Toegang voor {TIERS.basis.priceDisplay}
              </Link>
              <Link
                href="/handboek"
                className="inline-flex items-center px-7 py-3.5 rounded-full border border-border text-foreground hover:bg-accent transition-colors"
              >
                Bekijk de hoofdstukken
              </Link>
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
