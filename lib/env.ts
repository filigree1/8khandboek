/**
 * Type-safe access tot environment variables.
 * Throws at first use (lazy) zodat ontbrekende vars niet de build breken
 * tijdens FASE 0/1 voordat keys zijn ingevuld.
 */

function required(name: string): string {
  const v = process.env[name];
  if (!v) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return v;
}

function optional(name: string): string | undefined {
  return process.env[name] || undefined;
}

export const env = {
  // Supabase
  get NEXT_PUBLIC_SUPABASE_URL() {
    return required("NEXT_PUBLIC_SUPABASE_URL");
  },
  get NEXT_PUBLIC_SUPABASE_ANON_KEY() {
    return required("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  },
  get SUPABASE_SERVICE_ROLE_KEY() {
    return required("SUPABASE_SERVICE_ROLE_KEY");
  },
  // Stripe
  get STRIPE_SECRET_KEY() {
    return required("STRIPE_SECRET_KEY");
  },
  get STRIPE_WEBHOOK_SECRET() {
    return required("STRIPE_WEBHOOK_SECRET");
  },
  get STRIPE_PRICE_BASIS() {
    return optional("STRIPE_PRICE_BASIS");
  },
  get STRIPE_PRICE_PREMIUM() {
    return optional("STRIPE_PRICE_PREMIUM");
  },
  // Anthropic
  get ANTHROPIC_API_KEY() {
    return required("ANTHROPIC_API_KEY");
  },
  // Resend
  get RESEND_API_KEY() {
    return required("RESEND_API_KEY");
  },
  get EMAIL_FROM() {
    return optional("EMAIL_FROM") ?? "andre@8khandboek.nl";
  },
  // Calendly
  get NEXT_PUBLIC_CALENDLY_URL() {
    return optional("NEXT_PUBLIC_CALENDLY_URL");
  },
  // App
  get NEXT_PUBLIC_APP_URL() {
    return optional("NEXT_PUBLIC_APP_URL") ?? "http://localhost:3000";
  },
  // Admin (single admin pattern voor /admin/* pages — check profile.email)
  get ADMIN_EMAIL() {
    return optional("ADMIN_EMAIL") ?? "andre@8khandboek.nl";
  },
};
