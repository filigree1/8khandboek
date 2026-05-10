import { Container } from "./container";
import { Section, Eyebrow, SectionHeadline } from "./section";

export function LegalPage({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Section theme="dark" className="pt-32 md:pt-40 pb-16 md:pb-20">
        <Container>
          <Eyebrow className="text-white/50">{eyebrow}</Eyebrow>
          <SectionHeadline className="text-white">{title}</SectionHeadline>
        </Container>
      </Section>

      <Section theme="light">
        <Container className="max-w-3xl prose-content space-y-6 text-lg text-muted-foreground leading-relaxed [&_h2]:text-foreground [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-display [&_h2]:mt-12 [&_h2]:mb-3 [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4">
          {children}
        </Container>
      </Section>
    </>
  );
}
