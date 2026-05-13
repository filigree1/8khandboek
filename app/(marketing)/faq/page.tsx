import { Container } from "@/components/marketing/container";
import { Section, Eyebrow, SectionHeadline } from "@/components/marketing/section";
import { Reveal } from "@/components/marketing/reveal";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { JsonLd, faqLd } from "@/components/seo/json-ld";
import { FAQS } from "@/content/faq";

export const metadata = {
  title: "Veelgestelde vragen",
  description: "De vragen die we het meest krijgen, eerlijk beantwoord.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqLd(FAQS)} />
      <Section theme="dark" className="pt-32 md:pt-40 pb-16 md:pb-20">
        <Container>
          <Reveal>
            <Eyebrow className="text-white/50">FAQ</Eyebrow>
            <SectionHeadline className="text-white">
              De vragen die ik zelf had.
            </SectionHeadline>
          </Reveal>
        </Container>
      </Section>

      <Section theme="light">
        <Container className="max-w-3xl">
          <Reveal>
            <FaqAccordion />
          </Reveal>
          <Reveal delay={0.15}>
            <p className="mt-16 text-center text-muted-foreground">
              Andere vraag?{" "}
              <a
                href="mailto:andre@8khandboek.nl"
                className="text-foreground underline underline-offset-4 hover:text-primary"
              >
                andre@8khandboek.nl
              </a>
            </p>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
