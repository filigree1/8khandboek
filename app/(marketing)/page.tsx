import Link from "next/link";
import { Hero } from "@/components/marketing/hero";
import { Container } from "@/components/marketing/container";
import { Section, Eyebrow, SectionHeadline } from "@/components/marketing/section";
import { Reveal } from "@/components/marketing/reveal";
import { ChaptersCarousel } from "@/components/marketing/chapters-carousel";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { PricingCards } from "@/components/marketing/pricing-cards";

export default function LandingPage() {
  return (
    <>
      <Hero />

      {/* Sectie 2: Het probleem */}
      <Section theme="light">
        <Container>
          <Reveal>
            <Eyebrow>Het probleem</Eyebrow>
            <SectionHeadline>
              Niemand bereidt je voor op de gesprekken die komen.
            </SectionHeadline>
          </Reveal>
          <div className="mt-12 max-w-2xl space-y-6 text-lg text-muted-foreground leading-relaxed">
            <Reveal delay={0.1}>
              <p>
                Toen ik op 15 april 2026 faillissement aanvroeg, had ik een
                advocaat. Een adviseur. €7.500 betaald aan begeleiding. Maar
                niemand vertelde me hoe ik mijn personeel moest inlichten. Wat
                ik wel en niet mocht zeggen tegen klanten. Hoe ik het gesprek
                met mijn vrouw zou voeren.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="text-foreground font-medium">
                De juridische kant was geregeld. De menselijke kant niet.
              </p>
            </Reveal>
          </div>
        </Container>
      </Section>

      {/* Sectie 3: De oplossing */}
      <Section theme="light" className="pt-0 md:pt-0">
        <Container>
          <Reveal>
            <Eyebrow>Wat je krijgt</Eyebrow>
            <SectionHeadline>
              Eén programma. Drie pijlers. Eén systeem.
            </SectionHeadline>
          </Reveal>
          <div className="mt-16 grid md:grid-cols-3 gap-6">
            {[
              {
                title: "18 hoofdstukken",
                body:
                  "Elke fase van het proces. Van eerste signalen tot jaren na het faillissement. Eerlijk, persoonlijk, praktisch.",
              },
              {
                title: "Interactieve tools",
                body:
                  "Cashflow-projectie, schulden-prioritering, route-bepaling. Vul je situatie in, krijg jouw antwoord.",
              },
              {
                title: "AI-chatbot",
                body:
                  "Directe antwoorden op je vragen. Getraind op het volledige handboek. 24/7 beschikbaar.",
              },
            ].map((card, i) => (
              <Reveal key={card.title} delay={i * 0.1}>
                <article className="h-full rounded-2xl border border-border bg-card p-8 flex flex-col">
                  <h3 className="text-2xl font-semibold tracking-display">
                    {card.title}
                  </h3>
                  <p className="mt-4 text-muted-foreground leading-relaxed">
                    {card.body}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* Sectie 4: Het verhaal (dark statement) */}
      <Section theme="dark">
        <Container>
          <Reveal>
            <blockquote className="text-display text-4xl md:text-6xl max-w-4xl">
              &ldquo;Het bedrijf was niet kapot. De runway was op.&rdquo;
            </blockquote>
          </Reveal>
          <Reveal delay={0.15}>
            <ol className="mt-16 md:mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 max-w-4xl">
              {[
                { year: "2020", note: "Holoconnects opgericht" },
                { year: "2023", note: "€5M waardering bereikt" },
                { year: "mei 2025", note: "Financiering 99% rond" },
                { year: "april 2026", note: "Faillissement aangevraagd" },
              ].map((step) => (
                <li key={step.year}>
                  <div className="text-eyebrow text-white/50">{step.year}</div>
                  <div className="mt-3 text-lg leading-snug">{step.note}</div>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="mt-16">
              <Link
                href="/verhaal"
                className="inline-flex items-center px-7 py-3.5 rounded-full border border-white/20 text-white hover:bg-white/5 transition-colors"
              >
                Lees mijn complete verhaal
              </Link>
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* Sectie 5: Pricing */}
      <Section theme="light">
        <Container>
          <Reveal>
            <Eyebrow>Twee opties</Eyebrow>
            <SectionHeadline>
              Voor €297. Of €797 met persoonlijke sparring.
            </SectionHeadline>
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl">
              Wij betaalden €8.250 voor begeleiding. Jij krijgt het systeem
              dat ik daaruit haalde voor €297. Of €797 voor 10x minder dan een
              gespecialiseerd traject, plus 60 minuten 1-op-1 sparring.
            </p>
          </Reveal>
          <div className="mt-16">
            <PricingCards />
          </div>
        </Container>
      </Section>

      {/* Sectie 6: Hoofdstukken-carousel */}
      <Section theme="light" className="pt-0 md:pt-0">
        <Container>
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <Eyebrow>Wat zit erin</Eyebrow>
                <SectionHeadline>
                  18 hoofdstukken. Eén per fase.
                </SectionHeadline>
              </div>
            </div>
          </Reveal>
          <div className="mt-12 md:mt-16">
            <ChaptersCarousel />
          </div>
        </Container>
      </Section>

      {/* Sectie 7: FAQ */}
      <Section theme="light">
        <Container className="max-w-3xl">
          <Reveal>
            <Eyebrow>Veelgestelde vragen</Eyebrow>
            <SectionHeadline>De vragen die ik zelf had.</SectionHeadline>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mt-12">
              <FaqAccordion />
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
