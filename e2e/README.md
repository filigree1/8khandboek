# E2E-tests (Playwright)

End-to-end suite voor Het €8K Handboek. Draait met Playwright tegen een
lokale `next dev` op poort 3100.

## Draaien

```bash
npm run test:e2e          # headless, alle specs
npm run test:e2e:ui       # interactieve UI-mode
npx playwright test e2e/auth.spec.ts   # één spec
npx playwright show-report             # laatste HTML-rapport
```

Playwright start de dev-server zelf (poort 3100) als die nog niet draait.

## Twee soorten tests

**1. Publiek / onuitgelogd** — draaien altijd. Marketing-pagina's, pricing,
auth-formulieren + validatie, redirect-gedrag van beschermde routes,
checkout-flow (Stripe-call gemockt op netwerkniveau).

**2. Sessie-afhankelijk** — tools, historie, admin-content, account-delete.
Deze hebben een ingelogde Supabase-user nodig. Zonder testaccount worden ze
**overgeslagen** (niet gefaald) — de suite blijft groen.

### Testaccount aanleveren

Zet in `.env.local` (of als CI-secrets):

```
E2E_TEST_EMAIL=...        # bestaande, bevestigde Supabase-user
E2E_TEST_PASSWORD=...
E2E_ADMIN_EMAIL=...       # optioneel, user met email == ADMIN_EMAIL
E2E_ADMIN_PASSWORD=...
```

`playwright.config.ts` laadt `.env.local` zelf in (de runner is een los
proces). Zodra de creds gezet zijn draaien de sessie-specs automatisch mee
— geen code-wijziging nodig.

**Belangrijk:** het testaccount heeft een `profiles`-rij nodig met
`onboarding_completed = true` (anders kaatst elke beschermde route terug
naar `/login`). Een handmatig in Supabase aangemaakte user heeft die rij
niet automatisch — de signup-flow maakt hem normaliter aan.

`account-delete.spec.ts` verwijdert het account **niet** echt (alleen de
bevestig-UI wordt getest) om het testaccount te sparen.

### Flakiness

De sessie-specs loggen per test in via het echte formulier tegen een
remote Supabase. Dat geeft af en toe een sessie-cookie-race; `ensureAuth()`
verifieert de sessie en herprobeert één keer, en `retries: 2` in de config
vangt de rest. Een volledig solide alternatief is het storageState-patroon
(één keer inloggen, cookie hergebruiken) — losse v1.1-verbetering.

## Bekende afwijking — pricing-varianten

De P-Plus-brief noemde routes `/a` `/b` `/c` met verschillende prijzen.
Die bestaan niet in de codebase: er is één `/pricing`-pagina (+ een
pricing-sectie op de landing). `pricing.spec.ts` test de echte pagina's.
Zie `docs/ralph/questions.md`.

## Structuur

| Spec | Dekt |
|------|------|
| `auth.spec.ts` | login/forgot/reset-rendering + validatie, route-guards, logout |
| `pricing.spec.ts` | `/pricing` + landing pricing-sectie, beide tiers, CTA's |
| `checkout.spec.ts` | tier-CTA → `/api/stripe/checkout` → redirect (gemockt) |
| `tools.spec.ts` | happy paths waardeberekening / pauliana / aansprakelijkheid |
| `legal-gate.spec.ts` | legal-gate accepteren + persistentie over refresh |
| `admin.spec.ts` | admin-guards + `/admin/feedback` content |
| `account-delete.spec.ts` | GDPR-delete bevestig-flow (niet-destructief getest) |
| `tool-history.spec.ts` | historie-lijst + "Opnieuw doen" restore |
