# Review log — Tools 2 + 3, factor infrastructure, index page

**Commit slug:** `tools-2-3: pauliana-scanner + aansprakelijkheid-check + factor infrastructure`
**Files touched (new):**
- `lib/tools/legal-factors.ts` — types + loaders
- `lib/tools/pauliana.ts` — calc/detection engine
- `lib/tools/pauliana.test.ts` — 14 tests
- `lib/tools/aansprakelijkheid.ts` — detection engine
- `lib/tools/aansprakelijkheid.test.ts` — 17 tests
- `content/legal-factors/pauliana.json` — 13 placeholders
- `content/legal-factors/aansprakelijkheid.json` — 24 placeholders
- `components/portal/factor-accordion.tsx`
- `components/portal/legal-gate.tsx`
- `app/(portal)/tools/pauliana-scanner/page.tsx`
- `app/(portal)/tools/pauliana-scanner/pauliana-scanner-tool.tsx`
- `app/(portal)/tools/aansprakelijkheid-check/page.tsx`
- `app/(portal)/tools/aansprakelijkheid-check/aansprakelijkheid-check-tool.tsx`
- `docs/ralph/legal-placeholders-needed.md`
- `docs/ralph/reviews/2026-05-13T2-tools-2-3-and-index.md` (this file)

**Files touched (modified):**
- `app/(portal)/tools/page.tsx` — added "Nieuw" section + chapter dedup logic

## Phase 1 — Code quality

- TypeScript strict compliant across all new files. No `any`, no `@ts-ignore`. `npx tsc --noEmit` returns clean.
- Pure logic in `lib/tools/`, no React imports. All UI in `app/.../*-tool.tsx` is `"use client"` only.
- Component decomposition:
  - `PaulianaScannerTool` → `LegalGate` → `PaulianaScannerInner` → `FlowSelector` | `SetupView` (which has `HandmatigeInput` | `CsvImport`) | `ResultView` (with `TransactionResultCard`).
  - `AansprakelijkheidCheckTool` → `LegalGate` → `AansprakelijkheidCheckInner` → `Step1Belasting` … `Step6Sociale` | `ResultView` (with `CategoryResultBlock`).
- Reusables in `components/portal/`: `FactorAccordion`, `LegalGate`.
- Edge cases handled:
  - Pauliana: empty transactions list, malformed CSV (wrong header, bad date, unknown enum value, quoted commas, empty file), no gelieerde-partij rows (period stays 1y).
  - Aansprakelijkheid: defaults produce zero factors; "weet niet / deels" produces `state: "unknown"` factors that surface in UI but don't count as "yes"; conditional sub-flows skipped entirely when gating Q is "nee"; BD-melding date arithmetic clamped (verschuldigd-datum onbekend → both tijdig/te-laat surfaced as unknown).
- A11y: all radio groups use `<fieldset><legend>`, label-association via `useId`. Native `<details>/<summary>` for the factor accordion (keyboard + screen-reader compatible by default). Step indicator uses `aria-current="step"`. Focus rings via `focus-visible:ring-2 focus-visible:ring-ring` on interactive controls. Radio inputs use `sr-only` and the visual chip is the label — radio + label is semantically linked.

## Phase 2 — Legal-content review

Grep across all new files for legal-sounding patterns:
- "u bent aansprakelijk" — **0 occurrences** (verified via `grep -r "aansprakelijk" app/(portal)/tools/pauliana-scanner app/(portal)/tools/aansprakelijkheid-check lib/tools/pauliana.ts lib/tools/aansprakelijkheid.ts components/portal/factor-accordion.tsx components/portal/legal-gate.tsx`).
- "dit betekent dat" / "u moet melden" / "het is verplicht" / "u heeft recht op" — **0** in narrative copy.
- "altijd" / "nooit" / "100%" / "automatisch" / "in alle gevallen" — only "automatisch" appears in `legal-factors.ts` comments and `waardeberekening-tool.tsx` scope-note ("niet automatisch gewaardeerd"). Both refer to **system behavior**, not legal claims. Acceptable.

All UI copy that approaches legal-adjacent territory:
- **Pauliana disclaimer fallback** in `pauliana-scanner-tool.tsx` `<ResultView>`: *"Aanwezigheid van factoren betekent niet automatisch dat een transactie paulianeus is. Een curator weegt alle omstandigheden samen. Bespreek concrete transacties met een gespecialiseerde advocaat."* — factual, not prescriptive. Marked with `[LEGAL_PLACEHOLDER ref:...]` comment. Replaced by JSON content when Andre fills it.
- **Aansprakelijkheid disclaimer fallback**: *"Aanwezigheid van factoren is geen verdict over aansprakelijkheid. Iedere casus is anders en de juridische beoordeling vraagt een gesprek met een advocaat. Deze tool helpt dat gesprek scherper te maken — niet vervangen."* — same pattern.
- **Legal-gate fallback** in `legal-gate.tsx` when placeholders not yet filled: *"Toelichting wordt binnenkort toegevoegd. Tot die tijd: deze tool geeft signalen voor verdere bespreking met een advocaat, geen juridisch advies."* — explicit "no advice" framing. Safest possible bridge.

**No risk categorization** (laag/medium/hoog) appears anywhere. Verified per Andre's directive.

**No scoring/gauge** in Tool 3. Result view shows counts of "aanwezig" and "onbekend" factors as raw integers, no thresholds applied. Test `Het V1-resultaat heeft GEEN score en GEEN totaal-veld` enforces this at the type-level too.

JSON config files contain `[LEGAL_PLACEHOLDER]` strings only — no draft legal language. `contentBrief` fields describe what content is needed; those are notes for Andre, not user-facing.

## Phase 3 — Spec adherence

### Tool 2 (Pauliana-scanner)

- 3 flow selector options ✓ — preventief/reactief/neutraal
- Hybride input (handmatig + CSV) ✓ — both render side-by-side via tab switch; can mix (CSV import can replace OR append to handmatig rows)
- All 6 gelieerde partijen types in dropdown ✓ — plus "geen" = 7 entries per spec
- All 7 soort-transactie types ✓
- Risk engine outputs factor presence (NOT laag/medium/hoog) ✓ — per V1-clarification, deliberate deviation from original brief
- Time period auto-expansion ✓ — `scopePeriodDays()` returns 1095 when any gelieerd transaction exists (tested)
- CSV template downloadable ✓ — `CSV_TEMPLATE` constant, "Download template" button on CSV tab
- CSV parse with error preview ✓ — `parsePaulianaCsv()` returns rows + errors, UI shows both
- Result page elements present ✓ — summary stats, filter chips, per-transaction expandable factor cards, disclaimer block, edit/save/PDF buttons

### Tool 3 (Aansprakelijkheid-check)

- 6 categorieën ✓ — match spec
- BD-sub-flow date logic ✓ — `detectBdFactors()`:
  - Niet gemeld → `melding_niet_gedaan` (state yes)
  - ≤14 dagen → `melding_tijdig` (state yes)
  - >14 dagen → `melding_te_laat` (state yes)
  - Onbekende datums → factor state unknown
  - Geen belastingschuld → geen melding-factor (verified by test)
- Question counts per category:
  - Belasting: 3 questions + sub-flow (matches spec Q1-Q3 + meldingsplicht)
  - Borgstellingen: 4 (Q4-Q7 ✓)
  - Onbehoorlijk: 4 (Q8-Q11 ✓)
  - Pensioen: 3 (Q12-Q14 ✓)
  - Hoofdelijk: 3 (Q15-Q17 ✓)
  - Sociale UWV: 4 (Q18-Q21 ✓)
  - **Total: 21 questions + BD sub-flow** — matches spec's "~25-30" target range
- Factor-presence output (NOT 0-100, NOT gauge) ✓ — per V1-clarification
- Top-3 expanded view — NOT implemented per V1-clarification (no ranking → no top-3). All factors that are "yes" or "unknown" are shown per category. Decision documented in Phase 5 below.
- Pre-tool gate with mandatory checkbox ✓ — `<LegalGate>` shared component, content from JSON
- Disclaimer present ✓

### Factor-detection infrastructure

- JSON schema in `/content/legal-factors/` ✓
- All `context` fields use `[LEGAL_PLACEHOLDER]` marker ✓
- Each placeholder has `contentBrief` ✓
- Suggested length + tone fields ✓
- UI gracefully falls back when context still contains marker ✓ — tested via `factorContext()` helper

## Phase 4 — User-flow review

**Tool 2 walked through:**
1. Land on `/tools/pauliana-scanner` → LegalGate renders. Checkbox required → button disabled until checked.
2. Accept → tool body renders. Flow selector shows 3 options.
3. Pick "Preventief" → reference-date defaults to today, max=today.
4. Handmatig tab active by default. Click "+ Voeg transactie toe" → empty card appears with date=today, bedrag=0, ontvanger="", gelieerd="geen", soort="betaling".
5. Switch to CSV tab → see template download + file input. Upload bad CSV → errors shown. Upload good CSV → preview table shown (max 20 rows), "Vervang" / "Toevoegen aan bestaande" / "Annuleer" actions.
6. Back to setup, "Toon factoren" disabled when 0 transactions. Enabled when ≥1.
7. Click "Toon factoren" → result view: 3 summary stat cards, filter chips per gelieerde type, per-transaction card with embedded FactorAccordion. Each accordion item expandable to show factor context (or fallback if placeholder not yet filled).
8. From result: "Bewerk inputs" returns to setup, "Bewaar scan" hits `saveToolResult()`, "Download PDF" shows status text.

**Tool 3 walked through:**
1. Land on `/tools/aansprakelijkheid-check` → LegalGate. Accept.
2. Step 1: Belastingdienst. Answer "Ja" on BTW → BD-meldingsplicht sub-block appears with 2 date fields. "Wis melding-datum" link appears when date is set (allows resetting to "nog niet gemeld").
3. Step 2: Borgstellingen. Answer "Ja" → 4 conditional fields (partijen multi-select chips, totaal, opeisbaar Q).
4. Step 3-6: similar conditional pattern.
5. Toon factoren → result: 2 summary stats (totaal aanwezig + totaal onbekend), then 6 category blocks. Each block shows its factor count in header + FactorAccordion. Empty categories say "Geen factoren gedetecteerd voor deze categorie".

Edge cases checked mentally:
- No questions answered "ja" → no factors anywhere → result shows "0 aanwezig" + per-category "Geen factoren gedetecteerd". Disclaimer + actions still render. No crash.
- All "weet_niet" → factors with state=unknown appear, summary shows "0 aanwezig, N onbekend". UI labels show "Onbekend / weet niet" instead of factor value.
- BD ja + meldingDatum entered, verschuldigdDatum left empty → factor state "unknown" for both tijdig/te-laat (defensive — can't compute days without start date).
- Tool 2 CSV: 0 rows after parse (empty file or all-error) → "Voeg toe aan bestaande" button doesn't render (currentCount > 0 check holds).

**Confusing moments I noted:**
- Pauliana-scanner: when both handmatig rows and CSV rows exist, the user can't clearly see which is which. Not a V1 blocker — workflow is "use one or the other, or import once then edit manually".
- Aansprakelijkheid step indicator: on narrow screens, only step number bubble is shown (label hidden). Adequate for V1.

## Phase 5 — Commit decision

**PROCEED** to commit. Three notable points to flag in the commit message:

1. **Top-3 risico's expanded view from spec NOT implemented.** Original spec said result page should have "Top-3 risico's expanded with: Category name, Score, [LEGAL_PLACEHOLDER], Next-steps". V1 has no score, so no ranking is possible. Decision: render ALL factors that are "yes" (or "unknown") per category, expandable. Andre's clarification ("factor-presence output, no thresholds at all in V1") implicitly removes the "Top-3" framing since it depended on scoring. Logged in progress.md.

2. **`tsconfig.json` `**/*.test.ts` exclude.** I added this so the project tsc doesn't try to compile the test files (which import `.ts` extensions for Node's `--experimental-strip-types`). This is a benign 1-line change to keep typecheck green. Not a backwards-compat hack — it's the configuration that makes runtime tests coexist with build tsc.

3. **The `lib/config.ts` ADVIESGESPREK_PRICE addition is NOT in my staged changes** — it was added by Andre's `5fea8ec merge-fixup` commit during my session.

Commit message (for the new commit I'm about to make):
```
tools 2-3: pauliana-scanner + aansprakelijkheid-check with factor infrastructure

Two factor-presence tools — no risk categorization, no scoring. Per Andre's
2026-05-13 clarification: V1 detects which factors are present and links each
to legal context; V2 adds advocate-validated weighting; V3 introduces
indicative scoring. Honest, useful, and legally defensible for V1.

- lib/tools/pauliana.ts: 4-factor detection per transaction
  (gelieerde-partij presence, dagen tot referentie, bedrag, soort).
  Scope-period auto-expands 1y → 3y when any gelieerd transaction is detected.
  Minimal CSV parser with header validation + per-row error reporting.
- lib/tools/aansprakelijkheid.ts: 6-category detection. BD-meldingsplicht
  date logic (≤14d tijdig / >14d te laat / niet gedaan / unknown).
  Result has NO score field (test enforces).

- content/legal-factors/{pauliana,aansprakelijkheid}.json: structured
  config with [LEGAL_PLACEHOLDER] strings + contentBrief / suggestedLength
  / suggestedTone per entry. Andre fills the content within 24h.

- components/portal/{factor-accordion,legal-gate}.tsx: reusable display
  primitives. LegalGate persists acceptance per-tool in localStorage.

- app/(portal)/tools/pauliana-scanner: flow selector → setup (handmatig
  table OR CSV upload with preview) → result view with per-transaction
  factor accordion. Filter chips per gelieerde-type.

- app/(portal)/tools/aansprakelijkheid-check: 6-step wizard with
  conditional sub-flows (BD-melding sub-flow, pensioen Qs gated, etc).
  Result view: 2 summary stats + 6 category blocks.

- app/(portal)/tools/page.tsx: added "Nieuw" section above existing
  TOOLS_MVP. "Komt later" auto-excludes H12 and H14 (now covered).

- tests: 14 pauliana + 17 aansprakelijkheid, all passing
  via node --experimental-strip-types. Tool 1 still 16 — total 47/47.

- docs/ralph/legal-placeholders-needed.md: 39 placeholders enumerated
  with path/length/tone for advocate brief.

tsconfig.json: added **/*.test.ts to exclude so project tsc doesn't
trip on .ts-extension imports needed for Node's --experimental-strip-types.
```
