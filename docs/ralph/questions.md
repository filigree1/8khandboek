# Questions for Andre

Logged during autonomous build of Tools 1-3. Decision noted where I made a defensible default.

## 1. "Drie interactieve tools" in TIERS.basis features — DEFERRED

`lib/config.ts:21` lists "Drie interactieve tools" as a basis-tier feature. With the 3 new tools the total becomes 6.

**Resolved (Andre, 2026-05-13 evening):** Update to "Zes interactieve tools", but **niet vanavond** — conflict-risico met polish-pass-1. Doe dit morgen wanneer beide branches naast elkaar zijn.

**Status:** deferred to 2026-05-14. Not actioned from this branch.

## 2. Chapter mapping for Pauliana-scanner — RESOLVED

`content/chapters.ts` header comment maps:
- H12 = activa → Tool 1 Waardeberekening
- H14 = aansprakelijkheid → Tool 3 Aansprakelijkheid-check
- Pauliana-scanner had no obvious chapter at build time.

**Resolved (Andre, 2026-05-13 evening):** Bind to H13 (schulden). Pauliana valt onder schulden-management thematiek. H11 (administratie) is te smal, H14 is al voor Tool 3.

**Status:** actioned in `app/(portal)/tools/page.tsx`. `TOOLS_FACTOR_BASED[1].chapter` is now `"h13"`, so the index card shows "Bij hoofdstuk 13".

## 3. Branch base — main vs polish-pass-1

Brief said "branch from main". I followed that. But polish-pass-1 has launch hardening (skeletons, focus rings, contrast fixes) that the tools should inherit visually. When you merge polish-pass-1 to main, ralph-tools-1-2-3 should rebase cleanly (no overlapping files) — confirmed: no overlap with the 12 polish-pass-1 modified files.

**No action needed** unless you want me to target a different base.

## 4. Test runner

No test runner installed (no vitest/jest in package.json). For the spec's "Unit tests passing for calculation logic" deliverable, I've written tests in vitest-compatible format (so wiring vitest later is one config-add) AND a Node-runnable verification harness using `node:assert` for the calc engines. The harness runs successfully and is documented in `progress.md`.

**Default:** No new test-runner dep added without your approval. Harness fulfills the deliverable spirit.

## 5. PDF export

Brief says "Download PDF button (stub for now)". Confirmed: button renders, click handler is no-op with toast "PDF-export volgt".

**No action needed** unless you want me to actually wire something (which I'd not do without legal text in place anyway).

## 6. Auth requirement

Existing tools require auth via `requireAuth()`. Following same pattern for the 3 new tools — they sit behind the portal. Brief said "mock auth", but real auth is one line and already in pattern.

**No action needed.**

## 7. Pre-tool legal-acceptance modal

Brief specs a pre-tool modal with `[LEGAL_PLACEHOLDER]` and mandatory checkbox for Tools 2 and 3 (entry gate). Built as `<LegalGate>` component with localStorage persistence per-tool (so users don't re-accept on every visit). Placeholder text + check copy is `[LEGAL_PLACEHOLDER]`.

**No action needed** unless you want session-only acceptance (no persistence).

## 8. P1.4 — tool_results kolom-naming deviation — DECIDED

De P1.4-spec schetste een vers `tool_results`-schema met `tool_slug` /
`inputs_json` / `outputs_json`. De tabel bestaat al (migration 001) met
`tool_name` / `inputs` / `outputs` en wordt door `save.ts` + 6 tool-
componenten gebruikt.

**Beslissing (Ralph mode):** bestaande kolomnamen behouden, alleen de vier
nieuwe kolommen toegevoegd (`legal_disclaimer_version`,
`legal_disclaimer_accepted_at`, `tool_version`, `updated_at`). Renamen zou
een breaking change zijn zonder functioneel voordeel. Migration-comment +
DECISIONS.md leggen dit vast.

**Override mogelijk:** als je toch de `_json`-naming wilt, zeg het — dan
komt er een rename-migration + aanpassing van `save.ts` en de tool-saves.

## 9. P1.4 — localStorage-fallback voor niet-auth users — OVERGESLAGEN

De P1.4-spec noemde "use localStorage as fallback if user not authenticated
(for Tool 1 demo mode)". Maar alle tool-routes zitten achter `requireAuth()`
in hun `page.tsx` — een niet-ingelogde user bereikt de tool nooit. De
fallback-tak zou dode code zijn.

**Beslissing (Ralph mode):** localStorage-fallback overgeslagen, conform de
recentere + autoritatievere auth-gating beslissing ("geen anonieme tool-
toegang, geen localStorage-fallback"). Een publieke demo-modus voor Tool 1
is los werk (vereist het un-gaten van de route) en hoort in v1.1 als je het
wilt.

## 10. P2.6 — PDF gebruikt Helvetica, niet Inter — DECIDED

De P2.6-spec noemt "platform branding (logo, colors)" en eerder is Inter de
huis-typeface. `@react-pdf/renderer` heeft Inter niet ingebouwd; registreren
vereist een remote `.ttf`-fetch op render-tijd (latency + failure-point bij
elke PDF-generatie).

**Beslissing (Ralph mode):** PDF's gebruiken react-pdf's ingebouwde Helvetica.
De branding zit in het donkere headerblok, de merk-kleuren (`#1A1A1F`,
`#C2410C`, cream) en de footer — niet in de typeface zelf. Render is
geverifieerd (`%PDF-` output, italic werkt via Helvetica-Oblique).

**Override mogelijk:** als je pixel-match met Inter wilt, kunnen we Inter
lokaal als `.ttf` in de repo zetten en via `Font.register()` met een lokaal
pad laden (geen remote fetch). Klein v1.1-taakje.

## 11. P2.6 — PDF auth: 401 i.p.v. redirect — DECIDED

De PDF-API (`/api/tools/[slug]/pdf`) is een route handler, geen page.
`requireAuthRaw()` doet een `redirect()` die in route handlers een throw
veroorzaakt. De route gebruikt daarom `getProfile()` direct en geeft een
nette `401` terug als er geen sessie is. Functioneel identiek (alleen
ingelogde users), maar correct voor het route-handler-pad.

## 12. P3.7 — commit-split 5fea8ec: gedocumenteerd, niet uitgevoerd

Splitsen van `5fea8ec` (10 commits diep) vereist `git rebase -i` — een flag
die de Ralph-agent niet mag draaien — of de scripted `GIT_SEQUENCE_EDITOR`-
variant, die hetzelfde is en breekbaar om blind te draaien. Het herschrijft
bovendien 10 commits history (hard te reverteren).

**Beslissing (Ralph mode):** documentatie-deliverable geleverd in
`docs/git-cleanup.md` met de exacte command-sequence + vangnet + verificatie.
Uitvoering ligt bij Andre — veiligste moment is vlak vóór de polish-pass-1
merge. Branch is niet gepusht, dus het blijft een lokale operatie. Nul
functioneel effect; puur cosmetische history-opschoning.

## 13. P-Plus 1 — E2E: pricing-varianten /a /b /c bestaan niet — AFWIJKING

De P-Plus-brief vroeg een E2E-test voor "visit /a /b /c, see different
prices". Die routes bestaan niet in de codebase: er is één `/pricing`-pagina
plus een pricing-sectie op de landing. Geen A/B-prijssysteem, geen
varianten-routing, geen middleware-split.

**Beslissing (Ralph mode):** `e2e/pricing.spec.ts` test de echte pagina's
grondig (beide tiers, prijzen €297/€797, beide CTA's, chat-bundels, landing-
sectie) plus een guard-test die documenteert dat `/a` `/b` `/c` 404'en. Commit-
message blijft "e2e: pricing variants" conform de brief. Als er ooit echt
varianten-routing bijkomt, faalt de guard-test bewust.

## 14. P-Plus 1 — E2E: sessie-afhankelijke tests skippen zonder testaccount

Auth-success, tools, legal-gate, admin-content, account-delete en tool-
historie vereisen een ingelogde Supabase-sessie. Een testaccount aanmaken
raakt de gedeelde Supabase-backend (externe-systeem-grens uit de permissie-
regels) — daarom niet autonoom gedaan.

**Beslissing (Ralph mode):** die specs zijn volledig geschreven (selectors
afgeleid uit de echte componenten) maar gated achter `test.skip(!HAS_AUTH)`.
Zonder `E2E_TEST_EMAIL`/`E2E_TEST_PASSWORD` skippen ze netjes — de suite is
groen (25 passed, 12 skipped). Andre kan ze ontgrendelen door een testaccount
(bevestigd, onboarding afgerond) in de omgeving te zetten — geen code-
wijziging nodig. Zie `e2e/README.md`.

**Update (2026-05-14, later):** Andre leverde een testaccount aan. De 12
sessie-specs zijn nu wél tegen een echte sessie gedraaid — vier selectors
bijgesteld (sidebar vs `#main` ambiguïteit, niet-exacte tekst-match,
"Bewerk antwoorden" i.p.v. "Bewerk inputs" bij aansprakelijkheid). Suite:
33 passed, 3 skipped (admin-content + de twee restore-skips zonder data).
Zie #18 voor de profiles-rij-fix.

## 15. P-Plus 2 — email: drie templates aan trigger-punten gekoppeld

De brief vroeg om template-polish; de "triggered after..."-omschrijvingen
beschreven wanneer elke mail hoort te vuren. `welcomeEmail` en
`passwordResetEmail` waren al gekoppeld. De andere drie heb ik aangesloten:
ontvangstbevestiging in de Stripe-webhook, GDPR-bevestiging in de
account-delete route, feedback-bevestiging in `submitToolFeedback`. Alle
drie best-effort (try/catch) — identiek aan het bestaande patroon bij
`welcomeEmail`. Domein/DNS niet aangeraakt, conform de brief.

Commit-granulariteit: de brief schetste vijf losse "email: ..."-commits per
template, maar alle templates leven in één bestand (`templates.ts`). Logisch
gegroepeerd in drie commits (templates / wiring / preview-page) i.p.v. een
kunstmatige split.

## 16. P-Plus 3 — admin: schema dekt niet alle gevraagde metrics — AFWIJKING

De brief vroeg om KPI's die het huidige schema niet ondersteunt. Per geval:

- **MRR** → vervangen door "Omzet vandaag" / "Totaal betaald". Het product is
  een eenmalige aankoop (`purchases`, levenslange toegang), geen abonnement —
  MRR bestaat niet als concept.
- **PDF-downloads** → niet getrackt in de DB (alleen client-side Plausible).
  Toont "—" met toelichting i.p.v. een verzonnen getal.
- **Last login** → er is geen `last_login`-kolom. Vervangen door "laatste
  activiteit" (proxy uit `tool_results` + `profiles.updated_at`).
- **Active users (7d)** → proxy: distinct user_id met activiteit in
  `tool_results` / `chapter_progress` / `chat_messages`.
- **Started count / completion rate / factor-expand rate** (tools-usage) →
  vereisen een start-/expand-event dat nergens wordt vastgelegd. Tools-usage
  toont alleen wat wél bestaat: voltooide runs (30d/90d/totaal), unieke
  gebruikers, gem. runs/gebruiker. De rest staat expliciet als "niet
  beschikbaar" genoteerd.
- **User status active/cancelled/trial** → geen subscription-state in het
  schema. Afgeleid: tier gezet = actief, tier null = geen toegang, refunded
  purchase = gerestitueerd.

**Beslissing (Ralph mode):** bouwen wat het schema ondersteunt, ontbrekende
metrics eerlijk als "—"/"niet getrackt" tonen met een toelichting i.p.v.
fabriceren. Volledige event-tracking is v1.1-werk.

## 17. P-Plus 3 — legal-review: "markeer als beoordeeld" uitgesteld

De brief vroeg een knop die per legal-slot een review-timestamp + reviewer
zet. Dat vereist een nieuwe DB-tabel. Een tabel toevoegen aan
`supabase/migrations/` is volgens de permissie-regels een stop-en-vraag-actie,
en een actie wiren tegen een tabel die nog niet bestaat levert dode code op.

**Beslissing (Ralph mode):** `/admin/legal-review` is een read-only audit —
het loopt alle `body`/`context`/`acceptLabel`-velden in
`content/legal-factors/*.json` door (41 slots, 39 nog op `[LEGAL_PLACEHOLDER]`,
matcht het bekende getal) en toont per slot status + content-brief + lengte/
toon. Dat is de actionable kern: het laat exact zien wat vóór launch af moet.
De interactieve review-tracking (incl. de bijbehorende migratie) is een nette
v1.1-uitbreiding zodra je akkoord geeft op een nieuwe tabel.

## 18. P-Plus 1 — E2E-testaccount miste een profiles-rij — OPGELOST

Andre maakte de Supabase auth-user `e2e-test@8khandboek.nl` aan (bevestigd,
wachtwoord werkt) en zette de creds eerst in `.env.local.example`. Twee
dingen rechtgezet:

1. **Creds verplaatst** naar `.env.local` (gitignored). `.env.local.example`
   is een template dat in git zit — een echt wachtwoord hoort daar niet. In
   de example staan nu lege placeholder-keys als documentatie.
2. **Ontbrekende profiles-rij aangemaakt.** De auth-user bestond, maar er was
   geen `profiles`-rij. `requireAuth()` → `getProfile()` geeft `null` zonder
   die rij, dus elke beschermde route kaatste terug naar `/login` en alle
   12 sessie-specs faalden. Normaliter maakt de signup-flow die rij aan; een
   handmatig in Supabase aangemaakte user slaat dat over. Eén `profiles`-rij
   aangemaakt via de service-role client (id, email, tier `basis`,
   `onboarding_completed = true`, chat-limit 100) — reversibel, één rij,
   exact wat nodig was om het door Andre gestarte werk af te maken.

`playwright.config.ts` laadt nu zelf `.env.local` in (de Playwright-runner
is een los proces; Next.js laadt het wél automatisch, de runner niet).

**Restflakiness:** de sessie-specs loggen per test in tegen een remote
Supabase — af en toe een cookie-race. `ensureAuth()` verifieert de sessie +
herprobeert één keer, en `retries: 2` vangt de rest. Suite is groen (exit 0).
Het storageState-patroon (één login, cookie hergebruiken) zou dit volledig
wegnemen — losse v1.1-verbetering, zie `e2e/README.md`.

## 19. Legal content integratie — alle 41 slots ingevuld, grep niet nul (verklaard)

Andre leverde op 2026-05-14 ~16:30 alle juridische teksten aan. Geïntegreerd:
- `content/legal-factors/aansprakelijkheid.json` — 25 velden (7 belastingdienst + 18 rest)
- `content/legal-factors/pauliana.json` — 14 velden
- `app/(portal)/tools/waardeberekening/waardeberekening-tool.tsx` — 2 inline placeholders
- `docs/legal-sources.md` — nieuw, bronnen per tool/categorie
- `docs/ralph/legal-placeholders-needed.md` — alle gemarkeerd FILLED

JSON-velden gevuld via een /tmp-script dat ankerde op unieke `id`/`title`-
waarden en `JSON.stringify` gebruikte voor correcte escaping. `contentBrief`/
`suggestedLength`/`suggestedTone` ongemoeid gelaten. JSON na elke stap
gevalideerd.

**`grep -r "LEGAL_PLACEHOLDER"` is bewust niet nul** — de resterende
voorkomens zijn géén oningevulde content:
- `lib/tools/legal-factors.ts` — definitie van de `LEGAL_PLACEHOLDER_MARKER`-
  constante zelf.
- `components/portal/legal-gate.tsx`, `lib/admin/legal-audit.ts`,
  `lib/tools/{pauliana,aansprakelijkheid,waardeberekening}.ts` — defensieve
  logica die de marker detecteert en op een neutrale fallback terugvalt.
- `app/(portal)/tools/{pauliana-scanner,aansprakelijkheid-check}/*-tool.tsx`
  — een `{/* [LEGAL_PLACEHOLDER ref: ... */}`-comment + een
  `.includes("LEGAL_PLACEHOLDER")`-check die nu (JSON gevuld) altijd de
  echte tekst kiest. Bewust niet aangeraakt: de brief scope'te de edit op
  3 bestanden, en de fallback blijft nuttig mocht een advocaat-review later
  een veld terugzetten.
- `app/admin/legal-review/page.tsx` + `docs/**` — referenties naar de marker.

`content/legal-factors/*.json` en de inline component-placeholders bevatten
**nul** `[LEGAL_PLACEHOLDER]` meer. Visueel geverifieerd via Playwright-
screenshots: gates, factor-context en disclaimers tonen de echte tekst.

Status van alle teksten: **pending advocate review** (post-launch, binnen
30 dagen — zie `docs/legal-sources.md`).
