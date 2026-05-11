/**
 * Minimal HTML email templates. Plain HTML with inline styles voor
 * brede compatibility. Geen React-email dep nodig voor MVP.
 */

import { TIERS } from "@/lib/config";

const baseStyles = `
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  color: #1A1A1F;
  line-height: 1.6;
  max-width: 560px;
  margin: 0 auto;
  padding: 32px;
`;

function wrap(title: string, body: string) {
  return `<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>${title}</title></head><body style="background: #F8F7F4; margin: 0; padding: 40px 16px;"><div style="${baseStyles}background: white; border-radius: 16px;">${body}<hr style="margin: 32px 0; border: none; border-top: 1px solid #E4E4E7;"><p style="font-size: 13px; color: #71717A;">Het €8K Handboek · andre@8khandboek.nl<br/>Made by Andre Smith — Holoconnects → handboek</p></div></body></html>`;
}

export function welcomeEmail({
  email,
  tier,
  loginUrl,
}: {
  email: string;
  tier: "basis" | "premium";
  loginUrl: string;
}) {
  const t = TIERS[tier];
  const html = wrap(
    `Welkom bij Het €8K Handboek`,
    `
    <h1 style="font-size: 24px; font-weight: 600; letter-spacing: -0.02em; margin: 0 0 24px;">Welkom, ${email}</h1>
    <p>Je hebt toegang gekregen tot Het €8K Handboek (${t.name}). De eerste stap is een korte intake-vragenlijst — daarna krijg je een persoonlijke planning.</p>
    <p style="margin: 32px 0;">
      <a href="${loginUrl}" style="display: inline-block; background: #C2410C; color: white; padding: 14px 24px; border-radius: 999px; text-decoration: none; font-weight: 500;">Begin nu</a>
    </p>
    <p>Vragen tussendoor? Beantwoord deze mail of stuur naar andre@8khandboek.nl.</p>
    <p style="margin-top: 32px;">Andre</p>
  `,
  );
  return {
    subject: "Welkom bij Het €8K Handboek",
    html,
    text: `Welkom bij Het €8K Handboek (${t.name}). Begin via ${loginUrl}. Vragen: andre@8khandboek.nl. — Andre`,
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
}) {
  const t = TIERS[tier];
  const amount = `€${(amountCents / 100).toFixed(2)}`;
  const html = wrap(
    "Bevestiging van je aankoop",
    `
    <h1 style="font-size: 24px; font-weight: 600; letter-spacing: -0.02em; margin: 0 0 24px;">Bedankt, ${email}</h1>
    <p>Je aankoop is bevestigd: <strong>${t.name}</strong> — ${amount}.</p>
    <p>Een aparte mail volgt met de link naar het programma. Of klik direct hieronder.</p>
    <p style="margin: 32px 0;">
      <a href="${loginUrl}" style="display: inline-block; background: #C2410C; color: white; padding: 14px 24px; border-radius: 999px; text-decoration: none; font-weight: 500;">Naar het handboek</a>
    </p>
    <p style="font-size: 14px; color: #52525B;">Een factuur sturen we los toe via Stripe (kijk in je mail).</p>
  `,
  );
  return {
    subject: "Bevestiging van je aankoop",
    html,
    text: `Bedankt voor je aankoop van ${t.name} (${amount}). Begin via ${loginUrl}.`,
  };
}

export function newsletterWelcomeEmail({ email }: { email: string }) {
  const html = wrap(
    "Welkom bij de nieuwsbrief",
    `
    <h1 style="font-size: 24px; font-weight: 600; letter-spacing: -0.02em; margin: 0 0 24px;">Welkom, ${email}</h1>
    <p>Je staat op de lijst. Ik schrijf aan een groter project: een boek over wat ondernemers niet vertellen. Wat goed gaat en wat niet.</p>
    <p>Je hoort van mij wanneer er iets concreet is — geen wekelijkse mailing, geen marketing-loop. Eerlijke updates, op het moment dat ze er zijn.</p>
    <p style="margin-top: 24px;">Heb je nu al een vraag of opmerking? Beantwoord deze mail. Hij komt direct bij me terecht.</p>
    <p style="margin-top: 32px;">Andre</p>
  `,
  );
  return {
    subject: "Welkom bij de nieuwsbrief — Het €8K Handboek",
    html,
    text: `Welkom bij de nieuwsbrief van Het €8K Handboek. Je hoort van mij wanneer er iets concreet is. Vraag tussendoor? Beantwoord deze mail. — Andre`,
  };
}

export function passwordResetEmail({ resetUrl }: { resetUrl: string }) {
  const html = wrap(
    "Wachtwoord resetten",
    `
    <h1 style="font-size: 24px; font-weight: 600; letter-spacing: -0.02em; margin: 0 0 24px;">Wachtwoord resetten</h1>
    <p>Iemand (waarschijnlijk jij) heeft een nieuw wachtwoord aangevraagd voor Het €8K Handboek. Klik hieronder om een nieuw wachtwoord in te stellen. De link werkt één uur.</p>
    <p style="margin: 32px 0;">
      <a href="${resetUrl}" style="display: inline-block; background: #1A1A1F; color: white; padding: 14px 24px; border-radius: 999px; text-decoration: none; font-weight: 500;">Nieuw wachtwoord instellen</a>
    </p>
    <p style="font-size: 14px; color: #52525B;">Geen verzoek gedaan? Negeer deze mail.</p>
  `,
  );
  return {
    subject: "Wachtwoord resetten",
    html,
    text: `Reset je wachtwoord via ${resetUrl} (link werkt één uur).`,
  };
}
