import { Container } from "@/components/marketing/container";
import { Section, Eyebrow, SectionHeadline } from "@/components/marketing/section";
import { Reveal } from "@/components/marketing/reveal";

export const metadata = {
  title: "Contact",
  description:
    "Vragen over het handboek, een rekening of partner-mogelijkheid? Stuur Andre een e-mail.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <Section theme="dark" className="pt-32 md:pt-40 pb-16 md:pb-20">
        <Container>
          <Reveal>
            <Eyebrow className="text-white/50">Contact</Eyebrow>
            <SectionHeadline className="text-white">
              Eén adres. Antwoord binnen 48 uur.
            </SectionHeadline>
          </Reveal>
        </Container>
      </Section>

      <Section theme="light">
        <Container className="max-w-3xl">
          <Reveal>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Voor vragen over het programma, technische problemen, en alles
              wat niet in de chatbot past:
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <a
              href="mailto:andre@8khandboek.nl"
              className="mt-8 inline-block text-3xl md:text-5xl font-semibold tracking-display text-foreground hover:text-primary transition-colors"
            >
              andre@8khandboek.nl
            </a>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-16 pt-10 border-t border-border space-y-4 text-muted-foreground">
              <p>
                <strong className="text-foreground">Voor Premium-leden:</strong>{" "}
                Antwoord binnen 24 uur op werkdagen.
              </p>
              <p>
                <strong className="text-foreground">Voor pers:</strong> Stuur
                een mail met &ldquo;Pers&rdquo; in de onderwerpregel.
              </p>
              <p>
                <strong className="text-foreground">In crisis:</strong> 113
                Zelfmoordpreventie: 0800-0113. Bij acute zorgen: 112 of
                huisartsenpost.
              </p>
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
