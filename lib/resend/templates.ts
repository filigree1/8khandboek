/**
 * HTML email-templates. Plain HTML met inline styles voor brede client-
 * compatibiliteit (geen react-email dep nodig).
 *
 * Branding via de platform design-tokens:
 *   - darker      #0F0F14  (header-blok)
 *   - cream       #F5EDE3  (achtergrond + tekst-op-donker)
 *   - terracotta  #A0392E  (CTA-knoppen, accenten)
 *
 * Elke template levert { subject, html, text }. De `text`-variant is geen
 * bijzaak: clients zonder HTML tonen hem, en hij telt mee voor de spam-score.
 *
 * Transactionele mails (welkom, ontvangstbevestiging, wachtwoord-reset,
 * account-verwijdering, feedback-bevestiging) hebben géén uitschrijf-link —
 * dat hoort zo. De nieuwsbrief-mail heeft er wél een.
 */

import { TIERS } from "@/lib/config";

const BRAND = {
  darker: "#0F0F14",
  cream: "#F5EDE3",
  terracotta: "#A0392E",
  ink: "#1A1A1F",
  muted: "#71717A",
  hairline: "#E4E4E7",
} as const;

const SUPPORT_EMAIL = "andre@8khandboek.nl";

const bodyFont =
  'font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;';

/** Terracotta pill-knop. */
function button(href: string, label: string, dark = false): string {
  const bg = dark ? BRAND.darker : BRAND.terracotta;
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin: 32px 0;"><tr><td style="border-radius: 999px; background: ${bg};"><a href="${href}" style="display: inline-block; padding: 14px 28px; color: ${BRAND.cream}; text-decoration: none; font-weight: 600; font-size: 15px; ${bodyFont}">${label}</a></td></tr></table>`;
}

/**
 * Omhult de body met het merk-frame: cream achtergrond, donker header-blok
 * met de merknaam, witte content-kaart, en een footer.
 */
function wrap(
  title: string,
  body: string,
  opts: { unsubscribe?: boolean } = {},
): string {
  const footerExtra = opts.unsubscribe
    ? `<p style="font-size: 12px; color: ${BRAND.muted}; margin: 8px 0 0;">Geen updates meer ontvangen? Beantwoord deze mail met "uitschrijven" en je staat er direct af.</p>`
    : "";

  return `<!doctype html>
<html lang="nl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title></head>
<body style="background: ${BRAND.cream}; margin: 0; padding: 40px 16px; ${bodyFont}">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 560px; margin: 0 auto;">
    <tr><td style="background: ${BRAND.darker}; border-radius: 16px 16px 0 0; padding: 28px 32px;">
      <span style="color: ${BRAND.cream}; font-size: 15px; font-weight: 600; letter-spacing: -0.01em;">Het €8K Handboek</span>
    </td></tr>
    <tr><td style="background: #ffffff; padding: 36px 32px; color: ${BRAND.ink}; line-height: 1.6; font-size: 16px;">
      ${body}
    </td></tr>
    <tr><td style="background: #ffffff; border-radius: 0 0 16px 16px; padding: 0 32px 32px;">
      <hr style="margin: 0 0 20px; border: none; border-top: 1px solid ${BRAND.hairline};">
      <p style="font-size: 13px; color: ${BRAND.muted}; margin: 0;">Het €8K Handboek · <a href="mailto:${SUPPORT_EMAIL}" style="color: ${BRAND.muted};">${SUPPORT_EMAIL}</a><br/>Gemaakt door Andre Smith — van Holoconnects naar het handboek.</p>
      ${footerExtra}
    </td></tr>
  </table>
</body>
</html>`;
}

function heading(text: string): string {
  return `<h1 style="font-size: 24px; font-weight: 600; letter-spacing: -0.02em; margin: 0 0 20px; color: ${BRAND.ink};">${text}</h1>`;
}

export type EmailContent = { subject: string; html: string; text: string };

export function welcomeEmail({
  email,
  tier,
  loginUrl,
}: {
  email: string;
  tier: "basis" | "premium";
  loginUrl: string;
}): EmailContent {
  const t = TIERS[tier];
  const html = wrap(
    "Welkom bij Het €8K Handboek",
    `
    ${heading("Welkom")}
    <p style="margin: 0 0 16px;">Je hebt toegang tot Het €8K Handboek — <strong>${t.name}</strong>. Welkom.</p>
    <p style="margin: 0 0 16px;">De eerste stap is een korte intake-vragenlijst. Daarna krijg je een persoonlijke planning die past bij waar jij nu staat.</p>
    ${button(loginUrl, "Begin nu")}
    <p style="margin: 0 0 16px;">Vragen tussendoor? Beantwoord deze mail of stuur naar ${SUPPORT_EMAIL} — die komt direct bij me terecht.</p>
    <p style="margin: 24px 0 0;">Andre</p>
  `,
  );
  return {
    subject: "Welkom bij Het €8K Handboek",
    html,
    text: [
      `Welkom bij Het €8K Handboek (${t.name}).`,
      "",
      "De eerste stap is een korte intake-vragenlijst. Daarna krijg je een persoonlijke planning.",
      "",
      `Begin nu: ${loginUrl}`,
      "",
      `Vragen? Beantwoord deze mail of stuur naar ${SUPPORT_EMAIL}.`,
      "",
      "— Andre",
    ].join("\n"),
  };
}

export function purchaseConfirmationEmail({
  email,
  tier,
  amountCents,
  loginUrl,
}: {
  email: string;
  tier: "basis" | "premium";
  amountCents: number;
  loginUrl: string;
}): EmailContent {
  const t = TIERS[tier];
  const amount = `€${(amountCents / 100).toFixed(2)}`;
  const html = wrap(
    "Bevestiging van je aankoop",
    `
    ${heading("Bedankt voor je aankoop")}
    <p style="margin: 0 0 20px;">Je aankoop is bevestigd. Hieronder de details.</p>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin: 0 0 8px; border: 1px solid ${BRAND.hairline}; border-radius: 12px;">
      <tr><td style="padding: 14px 18px; color: ${BRAND.muted}; font-size: 14px;">Product</td><td style="padding: 14px 18px; text-align: right; font-weight: 600;">${t.name}</td></tr>
      <tr><td style="padding: 14px 18px; color: ${BRAND.muted}; font-size: 14px; border-top: 1px solid ${BRAND.hairline};">Bedrag</td><td style="padding: 14px 18px; text-align: right; font-weight: 600; border-top: 1px solid ${BRAND.hairline};">${amount}</td></tr>
      <tr><td style="padding: 14px 18px; color: ${BRAND.muted}; font-size: 14px; border-top: 1px solid ${BRAND.hairline};">Account</td><td style="padding: 14px 18px; text-align: right; border-top: 1px solid ${BRAND.hairline};">${email}</td></tr>
    </table>
    ${button(loginUrl, "Naar het handboek")}
    <p style="font-size: 14px; color: ${BRAND.muted}; margin: 0;">Je officiële factuur stuurt Stripe los toe — kijk in je mail. Vragen over je aankoop? Mail ${SUPPORT_EMAIL}.</p>
  `,
  );
  return {
    subject: "Bevestiging van je aankoop — Het €8K Handboek",
    html,
    text: [
      "Bedankt voor je aankoop bij Het €8K Handboek.",
      "",
      `Product: ${t.name}`,
      `Bedrag:  ${amount}`,
      `Account: ${email}`,
      "",
      `Naar het handboek: ${loginUrl}`,
      "",
      `Je factuur stuurt Stripe los toe. Vragen? ${SUPPORT_EMAIL}.`,
    ].join("\n"),
  };
}

export function passwordResetEmail({
  resetUrl,
}: {
  resetUrl: string;
}): EmailContent {
  const html = wrap(
    "Wachtwoord resetten",
    `
    ${heading("Wachtwoord resetten")}
    <p style="margin: 0 0 16px;">Iemand — waarschijnlijk jij — heeft een nieuw wachtwoord aangevraagd voor Het €8K Handboek. Klik hieronder om er een in te stellen. De link werkt één uur.</p>
    ${button(resetUrl, "Nieuw wachtwoord instellen", true)}
    <p style="font-size: 14px; color: ${BRAND.muted}; margin: 0;">Geen verzoek gedaan? Dan hoef je niets te doen — negeer deze mail en je wachtwoord blijft ongewijzigd.</p>
  `,
  );
  return {
    subject: "Wachtwoord resetten — Het €8K Handboek",
    html,
    text: [
      "Je hebt een nieuw wachtwoord aangevraagd voor Het €8K Handboek.",
      "",
      `Stel een nieuw wachtwoord in (link werkt één uur): ${resetUrl}`,
      "",
      "Geen verzoek gedaan? Negeer deze mail — je wachtwoord blijft ongewijzigd.",
    ].join("\n"),
  };
}

export function accountDeletedEmail({
  email,
}: {
  email: string;
}): EmailContent {
  const html = wrap(
    "Je account is verwijderd",
    `
    ${heading("Je account is verwijderd")}
    <p style="margin: 0 0 16px;">Op jouw verzoek is het account <strong>${email}</strong> bij Het €8K Handboek verwijderd.</p>
    <p style="margin: 0 0 16px;">Alle persoonlijke data — voortgang, reflecties, chat-historie en opgeslagen tool-resultaten — is permanent gewist. Aankoopgegevens bewaren we nog 7 jaar vanwege de wettelijke boekhoudplicht, maar zonder koppeling aan jouw persoon.</p>
    <p style="margin: 0 0 16px;">Heb je dit niet zelf aangevraagd, of klopt er iets niet? Mail dan zo snel mogelijk naar ${SUPPORT_EMAIL}.</p>
    <p style="margin: 24px 0 0;">Bedankt dat je er was. — Andre</p>
  `,
  );
  return {
    subject: "Je account is verwijderd — Het €8K Handboek",
    html,
    text: [
      `Op jouw verzoek is het account ${email} bij Het €8K Handboek verwijderd.`,
      "",
      "Alle persoonlijke data is permanent gewist. Aankoopgegevens bewaren we nog 7 jaar (wettelijke boekhoudplicht), zonder koppeling aan jouw persoon.",
      "",
      `Niet zelf aangevraagd? Mail zo snel mogelijk naar ${SUPPORT_EMAIL}.`,
      "",
      "Bedankt dat je er was. — Andre",
    ].join("\n"),
  };
}

export function feedbackAcknowledgmentEmail({
  toolLabel,
  rating,
}: {
  toolLabel: string;
  rating: number;
}): EmailContent {
  const html = wrap(
    "Bedankt voor je feedback",
    `
    ${heading("Bedankt voor je feedback")}
    <p style="margin: 0 0 16px;">Je gaf <strong>${rating}/5</strong> voor <strong>${toolLabel}</strong>. Dank — beta-feedback is precies hoe we bepalen welke tool als volgende een verdieping verdient.</p>
    <p style="margin: 0 0 16px;">We lezen alles. Als je iets concreets meldde dat navraag verdient, hoor je van me op dit adres.</p>
    <p style="margin: 24px 0 0;">Andre</p>
  `,
  );
  return {
    subject: "Bedankt voor je feedback — Het €8K Handboek",
    html,
    text: [
      `Je gaf ${rating}/5 voor ${toolLabel}. Dank — beta-feedback bepaalt welke tool als volgende een verdieping krijgt.`,
      "",
      "We lezen alles. Als je iets concreets meldde dat navraag verdient, hoor je van me op dit adres.",
      "",
      "— Andre",
    ].join("\n"),
  };
}

export function newsletterWelcomeEmail({
  email,
}: {
  email: string;
}): EmailContent {
  const html = wrap(
    "Welkom bij de nieuwsbrief",
    `
    ${heading("Je staat op de lijst")}
    <p style="margin: 0 0 16px;">Welkom. Ik schrijf aan een groter project: een boek over wat ondernemers elkaar niet vertellen. Wat goed gaat, en wat niet.</p>
    <p style="margin: 0 0 16px;">Je hoort van mij wanneer er iets concreets is — geen wekelijkse mailing, geen marketing-loop. Eerlijke updates, op het moment dat ze er zijn.</p>
    <p style="margin: 0 0 16px;">Nu al een vraag of opmerking? Beantwoord deze mail. Hij komt direct bij me terecht.</p>
    <p style="margin: 24px 0 0;">Andre</p>
  `,
    { unsubscribe: true },
  );
  return {
    subject: "Welkom bij de nieuwsbrief — Het €8K Handboek",
    html,
    text: [
      "Welkom bij de nieuwsbrief van Het €8K Handboek.",
      "",
      "Je hoort van mij wanneer er iets concreets is — geen wekelijkse mailing. Eerlijke updates, op het moment dat ze er zijn.",
      "",
      "Vraag tussendoor? Beantwoord deze mail.",
      "",
      "— Andre",
      "",
      'Uitschrijven? Beantwoord deze mail met "uitschrijven".',
    ].join("\n"),
  };
}
