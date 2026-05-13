# Launch checklist — Het €8K Handboek

Last updated: 2026-05-13. Branch `ralph-tools-1-2-3` na merge van `polish-pass-1`.

## Status

| Sectie | Status | Eigenaar |
|---|---|---|
| Marketing pages (8 routes) | ✅ Live op polish-pass-1 | Andre |
| Lighthouse-doelen (>85/95/95/95) | ✅ landing 88/96/100/100 · pricing 90/100/100/100 · verhaal 89/100/100/100 | — |
| Loading states (skeletons) | ✅ portal + chapter | — |
| Accessibility (skip-to-content, focus rings, alt text) | ✅ basis-pass | — |
| Mobile responsive (375 → 768) | ✅ via Lighthouse mobile audit | — |
| Sitemap + robots.txt + canonicals | ✅ alle marketing-routes | — |
| Schema.org (Organization, Product, FAQPage, Article) | ✅ JSON-LD inline | — |
| Analytics (Plausible) | ✅ script + track-helper, newsletter event live | DNS → klaar |
| GDPR delete endpoint | ✅ /api/account/delete + UI op profiel | Andre |
| Stripe webhook hardening | ✅ assertOk + retry-via-500 + log | Andre |
| Email retry (Resend) | ✅ 3x exp backoff | — |
| Privacy/Voorwaarden inhoud | ❌ Concept — jurist review nodig | Jurist |
| Stripe productie-keys | ⛔ Wachten op Stripe-onboarding | Andre |
| Vercel productie-deploy + DNS | ⛔ Wachten op Vercel-project + DNS | Andre |
| E2E geautomatiseerd (Playwright) | ⏭ Defer naar v1.1 | — |
| Backup & monitoring | ⏭ Sentry + Supabase Pro post-launch | Andre |

## T-7 dagen — alles aanzetten

- [ ] Jurist heeft `app/(marketing)/privacy/page.tsx`, `voorwaarden/page.tsx`, `algemene-voorwaarden/page.tsx` doorgelezen en groen licht gegeven (of de teksten bijgewerkt)
- [ ] Plausible-account aangemaakt op `8khandboek.nl`. Verify dashboard ontvangt page-views vanaf Vercel preview-URL.
- [ ] Stripe-account in live-mode, BTW-instellingen voor NL (21%) ingeschakeld, BTW-nummer ingevoerd
- [ ] Stripe Tax aan voor automatische BTW-berekening op EU-customers
- [ ] Echte producten + prijzen aangemaakt in Stripe live mode:
  - `tier_basis` (€297, eenmalig)
  - `tier_premium` (€797, eenmalig)
  - `tier_upgrade` (€500, eenmalig)
  - `chat_bundle_10` / `_25` / `_50` (basis + premium varianten = 6 prices)
- [ ] Stripe webhook-endpoint op `https://8khandboek.nl/api/stripe/webhook` met `STRIPE_WEBHOOK_SECRET` in `.env.production`
- [ ] Resend-account in live-mode, DKIM + SPF + DMARC voor `8khandboek.nl` geverifieerd
- [ ] Supabase-project op Pro plan (€25/mnd) — daily backups aan
- [ ] DNS rond:
  - A-record `8khandboek.nl` → Vercel IP
  - CNAME `www` → `cname.vercel-dns.com`
  - SSL via Vercel automatisch — verify groen
- [ ] Env-variables ingevuld in Vercel production:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - `STRIPE_SECRET_KEY` (live)
  - `STRIPE_WEBHOOK_SECRET` (live)
  - `RESEND_API_KEY` (live)
  - `EMAIL_FROM` = `andre@8khandboek.nl`
  - `NEXT_PUBLIC_APP_URL` = `https://8khandboek.nl`
  - `ANTHROPIC_API_KEY`
- [ ] Lighthouse op productie-URL: alle 4 scores ≥ doel
- [ ] Andre koopt zichzelf €1 test-product via Stripe live (refund daarna) → verify webhook → account-creation → magic-link → login werkt

## T-1 dag — finale check

- [ ] Test-kaart eenmalig de volledige flow (Basis purchase → /welkom → account aanmaken → magic-link in echte inbox → login → onboarding → eerste hoofdstuk)
- [ ] Test newsletter opt-in vanaf footer → verify Resend welcome-email
- [ ] OG-image rendert: `https://8khandboek.nl/opengraph-image` direct openen, plus deel een link in Slack/Discord en verify preview-card
- [ ] 404 test: bezoek `/blabla` → krijgt `app/not-found.tsx`
- [ ] Mobile op échte device (niet alleen DevTools):
  - iPhone Safari (375 of 390)
  - Samsung S22 Chrome (412)
  - iPad portrait (768)
- [ ] Plausible-dashboard staat open in tweede tab, klaar voor launch-events
- [ ] Stripe-dashboard staat open, klaar voor eerste betaling
- [ ] Vercel logs staan open
- [ ] Supabase logs staan open

## Launch-dag

- [ ] `git checkout main && git merge ralph-tools-1-2-3` (of via PR)
- [ ] Verify deploy in Vercel — wacht tot productie-build groen is
- [ ] Smoke-test: bezoek alle 8 marketing-routes + check JSON-LD via Google Rich Results-test
- [ ] Eerste Plausible page-view binnen → analytics werkt
- [ ] Aankondiging: LinkedIn-post, Twitter, ondernemers-Slacks
- [ ] Watch the funnel:
  - Plausible: page-views, newsletter signups, pricing CTA clicks
  - Stripe: checkout-attempts, completions
  - Supabase: nieuwe rows in `purchases`, `profiles`, `newsletter_subscribers`
  - Resend: emails delivered (geen bounces)
  - Anthropic: spend tracker, verify onder €50 in eerste week

## Stop-condities post-launch

Onmiddellijk pauzeren als:

- Stripe webhook-delivery onder 95% in eerste 48 uur → check Vercel logs + webhook secret
- Bounce-rate emails > 5% → DMARC/DKIM probleem, check Resend dashboard
- Anthropic spend > €100 in eerste 24 uur → mogelijk loop in chatbot, hard-cap raising
- Een gebruiker meldt: aankoop voltooid maar geen toegang → handmatig in Supabase fixen, daarna webhook-logs analyseren
- Lighthouse-scores dalen onder doel op productie → vergelijken met preview, mogelijk DNS/CDN issue

## Naar v1.1 verschuiven (post-launch)

Items die niet kritiek zijn voor eerste klant:

- Playwright E2E coverage (4 kritieke flows)
- Sentry-integratie voor error-tracking
- Stripe Tax fine-tuning voor EU-cross-border
- Cookie banner toevoegen (alleen bij toekomstig adopteren van tracking dat wel cookies vereist — Plausible blijft cookie-vrij)
- Sparring-Cal.com integratie polish
- Stripe refund-flow handleiding
