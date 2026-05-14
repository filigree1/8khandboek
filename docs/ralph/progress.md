# Ralph progress log — Tools 1, 2, 3

Branch: `ralph-tools-1-2-3` (forked from `main`)
Polish-pass-1 WIP stashed as: `polish-pass-1 wip - launch hardening (set aside for ralph tools branch)`
Restore command on completion: `git switch polish-pass-1 && git stash pop`

## Working scope (refined per Andre's clarification)

- Tool 1 (Waardeberekening): full per spec — financial calc only, no legal judgment.
- Tool 2 (Pauliana-scanner): UI flows + data structure + factor-presence detection. **No** laag/medium/hoog labels. Each factor renders presence-only with `[LEGAL_PLACEHOLDER]` context.
- Tool 3 (Aansprakelijkheid-check): UI wizard + factor-presence detection per category. **No** 0-100 score, **no** radial gauge.
- Output for Tools 2/3: compact dashboard with expandable sections per factor.
- Legal text source-of-truth: JSON config files in `/content/legal-factors/` (Andre fills within 24h).

## Launch context

Launch is **2026-05-25**, not 14-17 mei (memory corrected). 12 days runway.

## Timestamped log

### 2026-05-13 — session start

- Audited brief against repo. Brief assumed `/apps/web/...` monorepo; real repo is single Next.js app at root.
- Confirmed with Andre: build all 3 with factor-presence output (no thresholds in V1).
- Branch created from `main` (not from polish-pass-1) to keep diff clean. Polish work stashed.
- Existing tools live in `/app/(portal)/tools/[tool]/` behind `requireAuth()`. Pure logic in `/lib/tools/[tool].ts`. Supabase `tool_results` table already wired via `saveToolResult()`.
- Existing tool pattern confirmed: server `page.tsx` calls `requireAuth()` then renders client `[tool]-tool.tsx`. Tokens from `globals.css` (no shadcn components beyond `button`).
- Chapter mapping from `content/chapters.ts` header: H12 = activa (Tool 1 fit), H14 = aansprakelijkheid (Tool 3 fit). Pauliana has no obvious chapter (logged in questions.md).

## Plan

1. Scaffolding + Tool 1 calc engine + tests
2. Tool 1 wizard + results
3. Factor-detection infrastructure (JSON schema + display component)
4. Tool 2 (pauliana) UI + factor engine
5. Tool 3 (aansprakelijkheid) UI + factor engine + BD date sub-flow
6. /tools index update, final review, commit

### 2026-05-13 17:30 — Tool 1 committed (by Andre, merge-fixup)

- `lib/tools/waardeberekening.ts` (calc engine, 9 branches, 5 activa, 5 goodwill components, 3 scenarios + doorstart-bod range).
- `lib/tools/waardeberekening.test.ts` (16 tests, all passing).
- `app/(portal)/tools/waardeberekening/{page,waardeberekening-tool}.tsx`.
- Committed by Andre as `5fea8ec merge-fixup: ADVIESGESPREK_PRICE in lib/config` (he folded the lib/config import-fix into the same commit).
- Branch base turned out to be polish-pass-1's HEAD via Andre's `86e6e14 launch-prep: schema.org JSON-LD` — design tokens & polish are in the lineage.

### 2026-05-13 17:50 — Factor infrastructure built

- `lib/tools/legal-factors.ts` — types + loaders for JSON configs.
- `content/legal-factors/pauliana.json` (13 placeholders, ~150 lines).
- `content/legal-factors/aansprakelijkheid.json` (24 placeholders, ~250 lines).
- `components/portal/factor-accordion.tsx` — reusable expandable factor display.
- `components/portal/legal-gate.tsx` — pre-tool mandatory-checkbox gate with localStorage persistence.

### 2026-05-13 18:10 — Tool 2 (Pauliana-scanner) complete

- `lib/tools/pauliana.ts` — factor detection, scope-period logic (1y default, 3y on gelieerd), minimal CSV parser with header validation.
- `lib/tools/pauliana.test.ts` — 14 tests, all passing.
- `app/(portal)/tools/pauliana-scanner/{page,pauliana-scanner-tool}.tsx` — flow selector (3 ingang options), handmatig table OR CSV upload with preview, result view with per-transaction factor accordion.

### 2026-05-13 18:25 — Tool 3 (Aansprakelijkheid-check) complete

- `lib/tools/aansprakelijkheid.ts` — 6-category factor detection, BD-meldingsplicht date logic (<14d tijdig / >14d te laat / niet gedaan), no scoring/gauge.
- `lib/tools/aansprakelijkheid.test.ts` — 17 tests, all passing.
- `app/(portal)/tools/aansprakelijkheid-check/{page,aansprakelijkheid-check-tool}.tsx` — 6-step wizard with conditional sub-flows (BD-melding only if any belastingschuld; pensioen Qs only if werknemers; etc).

### 2026-05-13 18:35 — Index + tracker + final review

- `/tools` page updated: added "Nieuw" section above existing TOOLS_MVP, listing the 3 new tools with `border-primary/30` accent. "Komt later" chapter list now excludes H12 and H14 (both newly covered).
- `docs/ralph/legal-placeholders-needed.md` — comprehensive tracker with 39 placeholders enumerated by tool/path/length/tone.

## Test totals

- Tool 1: 16/16 passing
- Tool 2: 14/14 passing
- Tool 3: 17/17 passing
- **Total: 47/47**

Run command: `node --experimental-strip-types --test lib/tools/{waardeberekening,pauliana,aansprakelijkheid}.test.ts`

## Open questions logged

See [questions.md](questions.md) — chapter mapping for Pauliana en de `lib/config.ts:21` "Drie → Zes" copy-bump zijn resolved (zie items 1-2). Items 8-12 zijn gelogde deviations uit de avond-sessie hieronder.

---

## 2026-05-14 — Avond-sessie: P1-P3 takenlijst (Ralph mode)

Tweede autonome sessie op deze branch — een 9-taken-lijst (P1 verplicht,
P2/P3 optioneel) bovenop de drie tools van 13 mei. Alle 9 voltooid,
self-review + commit per taak.

### P1 — verplicht (4/4 done)

- **P1.1** `decisions: tools 2-3 factor-presence model override` (`a89d5a2`)
  — DECISIONS.md gereconcilieerd: V1 factor-presence / V2 advocaat-weging /
  V3 risico-output. Validatie-pathway 1C, disclaimer tier 3 via LegalGate.
- **P1.2** `voorwaarden: add tools-en-berekeningen section` (`b1a02da`)
  — `/voorwaarden` sectie 8 toegevoegd, bestaande 8-10 doorgenummerd.
- **P1.3** `beta: feedback widget for tools 2+3` (`56b932c`)
  — `tool_feedback` tabel (migratie in `migrations-pending/`), feedback-
  widget op result-pages, `/admin/feedback` dashboard met `requireAdmin()`.
  Drie review-checks van Andre afgehandeld: ADMIN_EMAIL gedocumenteerd,
  service-role client geïsoleerd achter `requireAdmin()`, `tool_feedback`
  PII-scrub toegevoegd aan `/api/account/delete`.
- **P1.4** `tools: result persistence with edit-history` (`4286e68`)
  — auto-save op result-mount, `/tools/{slug}/historie` per tool, edit/
  restore via `?restore={id}` + `initialInputs`-prop. `save.ts` uitgebreid
  met list/get/delete. Migratie in `migrations-pending/`.

### P2 — optioneel (2/2 done)

- **P2.5** `tools-index: polish with grouping and search` (`8aa979c`)
  — unified TOOLS-datamodel, Live/Beta/Binnenkort-groepering, zoekveld,
  beta-pills op tools 2+3.
- **P2.6** `tools: PDF export with @react-pdf/renderer` (`782b5fd`)
  — server-side PDF via `/api/tools/[slug]/pdf`, 3 gebrande Document-
  templates, client download-helper, stub-knoppen vervangen. `renderToBuffer`
  buiten Next geverifieerd (`%PDF-` output). `@react-pdf/renderer@4.5.1`
  toegevoegd.

### P3 — laagste prioriteit (3/3 done, deels report-only)

- **P3.7** `docs: git-cleanup approach for splitting commit 5fea8ec`
  (`01ce015`) — `docs/git-cleanup.md`. Uitvoering uitgesteld naar Andre:
  splitsen vereist `git rebase -i` (door tooling verboden) + history-
  rewrite van 10 commits. Exacte command-sequence + vangnet gedocumenteerd.
- **P3.8** `docs: stash-decision report for polish-pass-1 WIP` (`8f19e3b`)
  — `docs/stash-decision.md`. ~5/13 stash-files al gecommit op ralph; de
  rest is een samenhangende hoofdstuk-herstructurering. Report-only.
- **P3.9** `docs: merge-plan polish-pass-1 -> main` (`9e9eeb8`)
  — `docs/merge-plan.md`. Gemeten: polish-pass-1 → main is een pure
  fast-forward (nul conflictrisico). ralph stamt af van polish-pass-1.
  Planning-only.

### Deviations gelogd (questions.md items 8-12)

8. `tool_results` kolom-naming behouden (geen rename naar `_json`-variant).
9. localStorage-fallback overgeslagen (tools zijn auth-gated, tak is dood).
10. PDF gebruikt Helvetica i.p.v. Inter (remote-fontfetch is fragiel).
11. PDF-route auth: 401 i.p.v. redirect (route handler, geen page).
12. `5fea8ec`-split gedocumenteerd, niet uitgevoerd (tooling + risico).

### Migraties (in `supabase/migrations-pending/`, Andre reviewt + deployt)

- `20260513_tool_feedback.sql` — nieuwe tabel + RLS
- `20260514_tool_results_persistence.sql` — ALTER TABLE, 4 nieuwe kolommen + index

### Status einde sessie

- tsc clean · `next build` clean · tests **47/47** passing
- 9 commits toegevoegd: `a89d5a2` → `9e9eeb8` (+ session-end commit `1e4f14f`)
- Branch `ralph-tools-1-2-3`, niet gepusht
- Geen blockers. Niets aan `content/legal-factors/*.json` of
  `content/_interviews/` aangeraakt (Andre's domein).
- Openstaand voor Andre: 2 migraties reviewen + deployen, 39 legal-
  placeholders invullen, en de drie docs-plannen (git-cleanup /
  stash-decision / merge-plan) uitvoeren wanneer het uitkomt.

### 2026-05-14 — Naloop: Plausible omgezet naar nieuwe scriptvariant

Commit `4c34bff` — `components/analytics/plausible.tsx` overgezet van de
klassieke `script.tagged-events.js` + `data-domain` naar de nieuwe 2025-
variant met uniek per-site script-URL (`pa-8_41gfJE5W-0-un0PWWYN.js`).
Inline-init = Andre's exacte dashboard-snippet (queue-stub). `NODE_ENV`-
gate en `track()`-compatibiliteit behouden. tsc + build clean.

**Openstaand voor Andre (Plausible):** het dashboard-scherm "Verify
Script installation" slaagt pas ná een productie-deploy — de component
rendert bewust `null` in dev. Optional measurements (outbound links /
file downloads / form submissions) zitten al in het gegenereerde script;
laten aangevinkt. Volgorde: deploy → daarna verifiëren.

### 2026-05-14 — P-Plus sessie: E2E-suite, email-polish, admin-dashboards

Drie taakgroepen uit de P-Plus-brief afgerond. tsc clean · 17 commits.

**P-Plus 1 — E2E-suite (Playwright).** Playwright als dev-dependency, config
draait tegen een eigen `next dev` op poort 3100. Acht spec-groepen in `e2e/`:
auth, pricing, checkout, tools, legal-gate, admin, account-delete, tool-
history. Suite is groen: **25 passed, 12 skipped**. De 12 skips zijn sessie-
afhankelijke specs die netjes overslaan zonder `E2E_TEST_EMAIL`/`PASSWORD`
(volledig geschreven, ontgrendelen = creds zetten, geen code-wijziging).
Afwijkingen: pricing-varianten `/a/b/c` bestaan niet (test de echte
`/pricing`); session-tests niet tegen een live sessie gedraaid. Zie
questions.md #13–14.

**P-Plus 2 — email-templates.** `lib/resend/templates.ts` herwerkt met de
platform-tokens (darker #0F0F14 / cream #F5EDE3 / terracotta #A0392E),
volwaardige plain-text fallbacks, uitschrijf-regel op de nieuwsbrief-mail.
Twee nieuwe templates: `accountDeletedEmail`, `feedbackAcknowledgmentEmail`.
Drie nog niet-gekoppelde templates aangesloten (receipt → Stripe-webhook,
account-deleted → delete-route, feedback-ack → `submitToolFeedback`), alle
best-effort. Nieuw: `/admin/email-preview` rendert alle zes templates met
dummy-data in iframes. Domein/DNS niet aangeraakt. Zie questions.md #15.

**P-Plus 3 — admin-dashboards.** Gedeelde `/admin`-navigatie (`layout.tsx`)
+ vier pagina's: `/admin/dashboard` (dagelijkse KPI's + laatste 10 events),
`/admin/users` (lijst met filters + zoek, plus detail-view per gebruiker),
`/admin/tools-usage` (voltooide runs per tool), `/admin/legal-review`
(audit van 41 legal-slots in de JSON-configs, 39 nog op placeholder).
Metrics die het schema niet ondersteunt (MRR, PDF-downloads, last login,
started/completion-rate) tonen eerlijk "—" met toelichting i.p.v.
fabricage. De "markeer als beoordeeld"-knop is uitgesteld (vereist nieuwe
DB-tabel). Zie questions.md #16–17.

**Status:** tsc clean · E2E 25/25 (12 skip) · unit **47/47** · `next dev`
clean. Branch `ralph-tools-1-2-3`, niet gepusht. Niets aan
`content/legal-factors/*.json` of `content/_interviews/` aangeraakt.

**Openstaand voor Andre:** (1) testaccount-creds zetten om de 12 sessie-E2E
te ontgrendelen; (2) de twee pending migraties deployen — tools-usage en
feedback-stats blijven anders deels leeg; (3) akkoord op een
`legal_review_status`-tabel als je de interactieve review-tracking wilt;
(4) de 39 legal-placeholders invullen (nu zichtbaar op `/admin/legal-review`).

### 2026-05-14 — Naloop: E2E-testaccount aangesloten

Andre leverde het E2E-testaccount aan. Rechtgezet (commit `eb1549d`):
creds verplaatst van `.env.local.example` (git-tracked) naar `.env.local`;
`playwright.config.ts` laadt `.env.local` nu zelf in; ontbrekende
`profiles`-rij voor het testaccount aangemaakt via service-role (zonder die
rij kaatst elke beschermde route naar `/login`). Vier sessie-spec-selectors
bijgesteld na de eerste live run. Zie questions.md #18.

**Sessie-E2E draait nu echt mee.** Volledige suite: **33 passed, 3 skipped**
(admin-content vereist aparte admin-creds; twee restore-tests skippen zonder
historie-data). Eén test (`legal-gate › blokkeert de tool`) is af en toe
flaky door een remote-Supabase cookie-race — `retries: 2` vangt dat, suite
exit 0.

### 2026-05-14 16:00 — Verificatie-run (stand-by voor legal content)

Legal-content-levering door Andre uitgesteld naar ~16:30. Regressie-check
gedraaid op de huidige build, alles groen:

- **E2E:** 33 passed · 3 skipped · 1 flaky (legal-gate, slaagt op retry) — exit 0
- **tsc:** clean
- **unit:** 47/47 pass

Geen regressie. Stand-by tot de legal-content er is. Daarna: `[LEGAL_PLACEHOLDER]`
in `content/legal-factors/*.json` + de inline-placeholders in
`waardeberekening-tool.tsx` vervangen, tsc + tests opnieuw, en de tool-pagina's
visueel checken met de echte tekst. Geen nieuw werk tot dan.

### 2026-05-14 ~16:30 — Legal content geïntegreerd (alle 41 slots)

Andre leverde alle juridische teksten aan; volledig geïntegreerd. Vijf commits:

- **Tool 3 belastingdienst** — 7 velden (intro + 6 factoren), art. 36 IW 1990
- **Tool 3 rest** — 18 velden (preTool, postResult, borgstellingen,
  onbehoorlijk bestuur, pensioenpremies, hoofdelijke aansprakelijkheid,
  sociale premies UWV), art. 2:248 BW / 36+60 IW / 23 Wet Bpf / 6:6 BW
- **Tool 2 pauliana** — 14 velden (gate, disclaimer, 4 factoren, 7 partij-
  types), art. 42-47 Fw / 7 Fw / 43 Fw
- **Tool 1 inline** — 2 placeholders in `waardeberekening-tool.tsx`
  (IP-scope-note + Tier-2 disclaimer)
- **docs** — nieuw `docs/legal-sources.md` (bronnen per tool/categorie) +
  `legal-placeholders-needed.md` gemarkeerd FILLED

JSON-velden gevuld via een /tmp-script (anker op unieke id/title,
`JSON.stringify` voor escaping); `contentBrief`/`suggestedLength`/
`suggestedTone` ongemoeid. Verificatie:

- **content/ + inline placeholders:** nul `[LEGAL_PLACEHOLDER]` meer
  (resterende grep-hits zijn de marker-constante + defensieve fallback-code +
  docs — zie questions.md #19)
- **tsc:** clean
- **unit:** 47/47 pass
- **E2E:** 33 passed · 3 skipped · 1 flaky (passt op retry) — exit 0
- **visueel:** Playwright-screenshots van pauliana-gate + -disclaimer,
  aansprakelijkheid-gate + belastingdienst-context, en de waardeberekening
  Tier-2 disclaimer — alle tonen de echte tekst, geen fallback

Status van alle teksten: **pending advocate review** (post-launch, binnen
30 dagen). Bij launch staan ze live achter de Tier-3 disclaimer + verplichte
checkbox. `/admin/legal-review` toont nu 0 openstaande slots.
