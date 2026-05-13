import { Container } from "@/components/marketing/container";
import { Section, Eyebrow, SectionHeadline } from "@/components/marketing/section";
import { Reveal } from "@/components/marketing/reveal";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { JsonLd, productLd } from "@/components/seo/json-ld";
import { FAQS } from "@/content/faq";
import {
  TIERS,
  COMPARISON_PRICE,
  CHAT_BUNDLES,
  TIER_UPGRADE_PRICE_CENTS,
} from "@/lib/config";

export const metadata = {
  title: "Pricing",
  description:
    "Basis €297 of Premium €797 met persoonlijke sparring. Eenmalig, levenslange toegang.",
  alternates: { canonical: "/pricing" },
};

const pricingFaq = FAQS.filter((f) =>
  ["Hoeveel chat-vragen", "Hoe werkt de 1-op-1 sparring", "Krijg ik geld terug"].some(
    (k) => f.q.startsWith(k),
  ),
);

export default function PricingPage() {
  return (
    <>
      <JsonLd
        data={productLd({
          name: TIERS.basis.name,
          description:
            "Toegang tot alle 18 hoofdstukken, intake, planning, tools en chat-bot.",
          priceEur: TIERS.basis.priceCents / 100,
          path: "/pricing",
          sku: "tier_basis",
        })}
      />
      <JsonLd
        data={productLd({
          name: TIERS.premium.name,
          description:
            "Alles van Basis plus 1-op-1 sparring, 5x meer chat-vragen en email-toegang tot Andre.",
          priceEur: TIERS.premium.priceCents / 100,
          path: "/pricing",
          sku: "tier_premium",
        })}
      />
      <Section theme="dark" className="pt-32 md:pt-40">
        <Container>
          <Reveal>
            <Eyebrow className="text-white/50">Pricing</Eyebrow>
            <SectionHeadline className="text-white">
              €297. Of €797 met persoonlijke sparring.
            </SectionHeadline>
            <p className="mt-8 text-lg md:text-xl text-white/70 max-w-2xl leading-relaxed">
              Eenmalig. Levenslange toegang. Inclusief updates wanneer wetgeving
              verandert. Wij betaalden {COMPARISON_PRICE} voor dezelfde inhoud
              in een gespecialiseerd traject.
            </p>
          </Reveal>
        </Container>
      </Section>

      <Section theme="light">
        <Container>
          <PricingCards />
        </Container>
      </Section>

      <Section theme="light" className="pt-0 md:pt-0">
        <Container className="max-w-3xl">
          <Reveal>
            <Eyebrow>Chat-bundels</Eyebrow>
            <SectionHeadline>
              Genoeg chat-vragen voor de meeste mensen. Bijkopen als je meer
              nodig hebt.
            </SectionHeadline>
            <p className="mt-6 text-lg text-muted-foreground">
              {TIERS.basis.name} bevat {TIERS.basis.chatQuestionsLimit} chat-vragen
              levenslang (max {TIERS.basis.dailyChatCap} per dag). {TIERS.premium.name}{" "}
              bevat {TIERS.premium.chatQuestionsLimit} vragen (max{" "}
              {TIERS.premium.dailyChatCap} per dag). Daarna kun je bundels bijkopen.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="mt-12 grid sm:grid-cols-3 gap-4">
              {CHAT_BUNDLES.map((b) => (
                <article
                  key={b.questions}
                  className="rounded-2xl border border-border bg-card p-6 text-center"
                >
                  <div className="text-3xl font-semibold tracking-display">
                    +{b.questions}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    vragen
                  </div>
                  <div className="mt-6 text-sm space-y-1">
                    <div>
                      <span className="text-muted-foreground">Basis:</span>{" "}
                      €{(b.priceCentsBasis / 100).toFixed(2)}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Premium:</span>{" "}
                      €{(b.priceCentsPremium / 100).toFixed(2)}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="mt-16 rounded-2xl border border-border bg-card p-8">
              <h3 className="text-xl font-semibold tracking-display">
                Later upgraden naar Premium
              </h3>
              <p className="mt-3 text-muted-foreground leading-relaxed">
                Begin met Basis. Upgrade later als je toch de sparring wilt of
                meer chat-vragen nodig hebt. Je betaalt dan alleen het verschil
                (€{(TIER_UPGRADE_PRICE_CENTS / 100).toFixed(0)}). Een knop in
                je dashboard, geen support-mail nodig.
              </p>
            </div>
          </Reveal>
        </Container>
      </Section>

      <Section theme="light" className="pt-0 md:pt-0">
        <Container className="max-w-3xl">
          <Reveal>
            <Eyebrow>Vragen over pricing</Eyebrow>
            <SectionHeadline>De vragen die we het meest krijgen.</SectionHeadline>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mt-12">
              <FaqAccordion items={pricingFaq} />
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
