import Link from "next/link";
import { Container } from "@/components/marketing/container";
import { Section, Eyebrow, SectionHeadline } from "@/components/marketing/section";
import { Reveal } from "@/components/marketing/reveal";
import { CHAPTERS, PHASE_LABEL, type Chapter } from "@/content/chapters";
import { TIERS } from "@/lib/config";

export const metadata = {
  title: "Het handboek",
  description:
    "Een preview van wat je krijgt: 18 hoofdstukken, drie pijlers, één gepersonaliseerd programma.",
  alternates: { canonical: "/handboek" },
};

function groupByPhase(chapters: Chapter[]) {
  const groups = new Map<Chapter["phase"], Chapter[]>();
  for (const c of chapters) {
    if (!groups.has(c.phase)) groups.set(c.phase, []);
    groups.get(c.phase)!.push(c);
  }
  return Array.from(groups.entries());
}

export default function HandboekPage() {
  const grouped = groupByPhase(CHAPTERS);

  return (
    <>
      <Section theme="dark" className="pt-32 md:pt-40">
        <Container>
          <Reveal>
            <Eyebrow className="text-white/50">Het handboek</Eyebrow>
            <SectionHeadline className="text-white">
              Geen losse hoofdstukken. Een gepersonaliseerd programma.
            </SectionHeadline>
            <p className="mt-8 text-lg md:text-xl text-white/70 max-w-2xl leading-relaxed">
              Na aankoop vul je een intake-vragenlijst in. Daaruit komt jouw
              zone-diagnose en een persoonlijke planning. Geen verplichte
              hoofdstukken die niet bij jou horen. Wel de hoofdstukken die
              wel.
            </p>
          </Reveal>
        </Container>
      </Section>

      <Section theme="light">
        <Container>
          <Reveal>
            <Eyebrow>Wat je krijgt</Eyebrow>
            <SectionHeadline>
              Inhoud. Tools. Reflectie. Per hoofdstuk.
            </SectionHeadline>
          </Reveal>
          <div className="mt-16 grid md:grid-cols-3 gap-6">
            {[
              {
                title: "Inhoud",
                body:
                  "1500 tot 2500 woorden per hoofdstuk. Eerlijk geschreven, met concrete voorbeelden, geen marketing.",
              },
              {
                title: "Tools",
                body:
                  "Twaalf hoofdstukken hebben een interactieve tool. Vul je situatie in, krijg jouw antwoord, opgeslagen voor later.",
              },
              {
                title: "Reflectie",
                body:
                  "Elk hoofdstuk eindigt met een persoonlijk reflectie-veld. Alleen voor jou. Of, bij Premium, optioneel gedeeld met Andre.",
              },
            ].map((card, i) => (
              <Reveal key={card.title} delay={i * 0.08}>
                <article className="h-full rounded-2xl border border-border bg-card p-8">
                  <h3 className="text-xl font-semibold tracking-display">
                    {card.title}
                  </h3>
                  <p className="mt-3 text-muted-foreground leading-relaxed">
                    {card.body}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      <Section theme="light" className="pt-0 md:pt-0">
        <Container>
          <Reveal>
            <Eyebrow>De hoofdstukken</Eyebrow>
            <SectionHeadline>
              18 hoofdstukken, vijf fases.
            </SectionHeadline>
          </Reveal>
          <div className="mt-16 space-y-16 md:space-y-20">
            {grouped.map(([phase, chapters], gi) => (
              <Reveal key={phase} delay={gi * 0.05}>
                <div>
                  <div className="text-eyebrow text-primary mb-8">
                    {PHASE_LABEL[phase]}
                  </div>
                  <ul className="grid md:grid-cols-2 gap-y-10 gap-x-12">
                    {chapters.map((c) => (
                      <li
                        key={c.id}
                        className="border-t border-border pt-6"
                      >
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="text-xs text-muted-foreground">
                            Hoofdstuk {c.number}
                          </span>
                          {c.has_tool && (
                            <span className="text-xs uppercase tracking-wider text-primary">
                              Met tool
                            </span>
                          )}
                        </div>
                        <h3 className="mt-3 text-xl font-semibold tracking-display">
                          {c.title}
                        </h3>
                        <p className="mt-2 text-muted-foreground leading-relaxed">
                          {c.description}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <div className="mt-24 pt-10 border-t border-border flex flex-wrap gap-4">
              <Link
                href="/pricing"
                className="inline-flex items-center px-7 py-3.5 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
              >
                Toegang voor {TIERS.basis.priceDisplay}
              </Link>
              <Link
                href="/verhaal"
                className="inline-flex items-center px-7 py-3.5 rounded-full border border-border hover:bg-accent transition-colors"
              >
                Waarom dit handboek bestaat
              </Link>
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
