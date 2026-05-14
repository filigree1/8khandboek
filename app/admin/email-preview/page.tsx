import { requireAdmin } from "@/lib/supabase/admin";
import {
  welcomeEmail,
  purchaseConfirmationEmail,
  passwordResetEmail,
  accountDeletedEmail,
  feedbackAcknowledgmentEmail,
  newsletterWelcomeEmail,
  type EmailContent,
} from "@/lib/resend/templates";

export const metadata = {
  title: "Admin · Email-preview",
  robots: { index: false, follow: false },
};

/**
 * Visuele review van alle transactionele email-templates met dummy-data.
 * Verstuurt niets — rendert de HTML in een geïsoleerde iframe plus de
 * plain-text fallback. Admin-gated via requireAdmin().
 */

const DUMMY_LOGIN_URL = "https://8khandboek.nl/dashboard";
const DUMMY_RESET_URL = "https://8khandboek.nl/reset-password#token=dummy";

const TEMPLATES: { id: string; label: string; trigger: string; content: EmailContent }[] =
  [
    {
      id: "welcome",
      label: "Welkom",
      trigger: "Na succesvolle signup",
      content: welcomeEmail({
        email: "voorbeeld@bedrijf.nl",
        tier: "premium",
        loginUrl: DUMMY_LOGIN_URL,
      }),
    },
    {
      id: "receipt",
      label: "Ontvangstbevestiging",
      trigger: "Na Stripe webhook — betaling geslaagd",
      content: purchaseConfirmationEmail({
        email: "voorbeeld@bedrijf.nl",
        tier: "basis",
        amountCents: 29700,
        loginUrl: DUMMY_LOGIN_URL,
      }),
    },
    {
      id: "password-reset",
      label: "Wachtwoord resetten",
      trigger: "Na 'wachtwoord vergeten'-aanvraag",
      content: passwordResetEmail({ resetUrl: DUMMY_RESET_URL }),
    },
    {
      id: "account-deleted",
      label: "Account verwijderd",
      trigger: "Na GDPR account-verwijdering",
      content: accountDeletedEmail({ email: "voorbeeld@bedrijf.nl" }),
    },
    {
      id: "feedback-ack",
      label: "Feedback-bevestiging",
      trigger: "Na beta-feedback met contact-email",
      content: feedbackAcknowledgmentEmail({
        toolLabel: "de Pauliana-scanner",
        rating: 4,
      }),
    },
    {
      id: "newsletter-welcome",
      label: "Nieuwsbrief-welkom",
      trigger: "Na nieuwsbrief-inschrijving (footer)",
      content: newsletterWelcomeEmail({ email: "voorbeeld@bedrijf.nl" }),
    },
  ];

export default async function AdminEmailPreviewPage() {
  await requireAdmin();

  return (
    <main className="container mx-auto max-w-3xl py-10 px-4">
      <header className="mb-8">
        <p className="text-eyebrow text-primary mb-1">Admin</p>
        <h1 className="text-3xl font-semibold tracking-display">
          Email-preview
        </h1>
        <p className="text-sm text-muted-foreground mt-2">
          Alle transactionele templates met dummy-data. Deze pagina verstuurt
          niets — puur voor visuele review.
        </p>
      </header>

      <nav className="mb-8 flex flex-wrap gap-2 text-sm">
        {TEMPLATES.map((t) => (
          <a
            key={t.id}
            href={`#${t.id}`}
            className="px-3 py-1 rounded-full border border-border hover:bg-muted"
          >
            {t.label}
          </a>
        ))}
      </nav>

      <div className="space-y-12">
        {TEMPLATES.map((t) => (
          <section key={t.id} id={t.id} className="scroll-mt-6">
            <header className="mb-3">
              <h2 className="text-xl font-semibold tracking-display">
                {t.label}
              </h2>
              <p className="text-xs text-muted-foreground mt-1">{t.trigger}</p>
            </header>

            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="px-5 py-3 border-b border-border bg-muted/40">
                <p className="text-xs text-muted-foreground">Onderwerp</p>
                <p className="text-sm font-medium">{t.content.subject}</p>
              </div>
              <iframe
                title={`${t.label} — HTML preview`}
                srcDoc={t.content.html}
                className="w-full h-[640px] bg-white"
                sandbox=""
              />
              <details className="border-t border-border">
                <summary className="px-5 py-3 cursor-pointer text-sm font-medium select-none">
                  Plain-text fallback
                </summary>
                <pre className="px-5 pb-5 text-xs text-muted-foreground whitespace-pre-wrap font-mono leading-relaxed">
                  {t.content.text}
                </pre>
              </details>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
