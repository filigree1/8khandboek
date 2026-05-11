import { Hero } from "@/components/marketing/hero";
import { ProbleemSection } from "@/components/marketing/probleem-section";
import { PijlersSection } from "@/components/marketing/pijlers-section";
import { StatementSection } from "@/components/marketing/statement-section";
import { TijdslijnSection } from "@/components/marketing/tijdslijn-section";
import { FinalCta } from "@/components/marketing/final-cta";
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
      <ProbleemSection />
      <PijlersSection />
      <StatementSection />
      <TijdslijnSection />

      {/* Sectie 6: Pricing */}
      <Section theme="light">
        <Container>
          <Reveal>
            <Eyebrow>Twee opties</Eyebrow>
            <SectionHeadline>
              Voor €297. Of €797 met persoonlijke sparring.
            </SectionHeadline>
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl">
              Wij betaalden €8.250 voor begeleiding. Jij krijgt het systeem dat
              ik daaruit haalde voor €297. Of €797 voor 10x minder dan een
              gespecialiseerd traject, plus 60 minuten 1-op-1 sparring.
            </p>
          </Reveal>
          <div className="mt-16">
            <PricingCards />
          </div>
        </Container>
      </Section>

      {/* Sectie 7: Hoofdstukken-carousel */}
      <Section theme="dark" className="pt-24 md:pt-32">
        <Container>
          <Reveal>
            <Eyebrow className="text-white/55">Het programma</Eyebrow>
            <SectionHeadline className="text-white">
              18 hoofdstukken. Eén per fase.
            </SectionHeadline>
            <p className="mt-6 text-lg text-white/65 max-w-2xl">
              Elk hoofdstuk heeft tekst, een interactieve tool, en ruimte voor
              jouw eigen reflectie.
            </p>
          </Reveal>
          <div className="mt-12 md:mt-16">
            <ChaptersCarousel />
          </div>
        </Container>
      </Section>

      {/* Sectie 8: FAQ */}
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

      <FinalCta />
    </>
  );
}
