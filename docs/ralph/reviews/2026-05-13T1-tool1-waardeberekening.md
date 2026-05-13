# Review log — Tool 1 Waardeberekening (initial commit)

**Commit slug:** `tool1: waardeberekening calc engine + wizard + result`
**Files touched:**
- `lib/tools/waardeberekening.ts` (new — calc engine)
- `lib/tools/waardeberekening.test.ts` (new — 16 tests, all passing via `node --experimental-strip-types --test`)
- `app/(portal)/tools/waardeberekening/page.tsx` (new — server entry)
- `app/(portal)/tools/waardeberekening/waardeberekening-tool.tsx` (new — 4-step wizard + result)
- `docs/ralph/*.md` (scaffolding)

## Phase 1 — Code quality

- TypeScript strict compliant. No `any`, no `@ts-ignore`. All function signatures explicit.
- Pure calc engine in `lib/tools/`. Component file is `"use client"` only at the top. No side effects in pure functions.
- Component decomposed: `WaardeberekeningTool` orchestrator + 4 step components + `ResultView` + small helpers (`NumberInput`, `Select`, `RangeSlider`, `Field`, `IpCountField`, `ScenarioCard`, `BodTier`, `BreakdownRow`). No prop drilling beyond 2 levels.
- Edge cases handled in calc: negative EBITDA → component clamped to 0 while others still calc; retention clamped 0-100; activa discount clamped to category min/max.
- Loading/error states: save button shows `Opslaan...`/`Opgeslagen`/`Opslaan mislukt`. PDF stub shows status text inline.
- A11y: all inputs have `<label>` via the `<Field>` wrapper. Step indicator uses `aria-current="step"`. Native form elements throughout for keyboard nav. Focus rings via `focus-visible:ring-2 focus-visible:ring-ring` on interactive controls.

## Phase 2 — Legal-content review

Grep-style check across all four new files for legal-sounding patterns:
- "u bent aansprakelijk" — none
- "dit betekent dat" — none
- "u moet melden" — none
- "het is verplicht" — none
- "u heeft recht op" — none
- "altijd" / "nooit" / "100%" / "automatisch" / "in alle gevallen" — none in narrative copy

Legal-adjacent statements wrapped or restricted:
- Disclaimer copy in `ResultView`: marked with `[LEGAL_PLACEHOLDER]` and a fallback neutral sentence about it being a "richtgetal". The fallback is factual (this is a richtgetal, not an independent valuation) — not prescriptive legal advice. Acceptable as bridging copy until placeholder is filled.
- IP scope-note ("Patenten, merken en domeinnamen tellen niet automatisch mee") — wrapped with `[LEGAL_PLACEHOLDER]` comment. Same logic: factual scope statement, no legal claim.
- The intro copy on `page.tsx` says "geen vervanging voor een onafhankelijke waardering" — this is descriptive of the tool's nature, not prescriptive legal advice. Stays.

No risk categorization (laag/medium/hoog) in this tool — by design, this is the financial-only tool.

## Phase 3 — Spec adherence (Tool 1)

- 4 wizard steps present: Context, Financiën, Activa, Brand/IP/Markt ✓
- 9 branche buckets (8 + e-commerce 9e) ✓ — all 9 in `BRANCHES` array, EBITDA-multipliers per spec ranges
- 5 components in goodwill engine ✓ — `GoodwillBreakdown` has ebitdaBased / klantBased / brandBased / ipBased / marktBased + total
- 5 activa categories with discount sliders ✓ — `ACTIVA_CATEGORIES` array, defaults from spec midpoints
- Brand slider 1-5 → 0.1-1.5× jaaromzet ✓ — verified by test
- Markt slider 1-5 → 0.05-0.25× jaaromzet ✓ — verified by test
- IP checklist with software / patenten / merken / domeinnamen ✓ — V1 only software-dev-cost values; others tracked with scope-note placeholder
- 3 scenarios output ✓ — liquidatie (max discount, no goodwill), distress (user discount + 30% goodwill), healthy (min discount + 100% goodwill)
- Doorstart-bod range ✓ — min 20%, fair 50%, max 100% of distress
- Result page elements ✓ — 3 scenarios side-by-side, doorstart-bod highlighted, breakdown details, "Bewerk inputs", PDF stub, save, disclaimer
- Negative EBITDA handled correctly ✓ — test covers

## Phase 4 — User-flow review

Walked through wizard mentally:
1. Land on `/tools/waardeberekening` → step 1 active with `b2b_services` default branche, all numeric fields at 0
2. Fill context → Volgende → step 2
3. Fill financiën (EBITDA can be negative) → Volgende → step 3
4. Per activa category: boekwaarde + discount slider with category-specific min/max bounds visible → Volgende → step 4
5. Brand slider, IP checkboxes (with conditional count inputs), markt slider → Toon resultaat → result view
6. From result: Bewerk inputs returns to step 1 with inputs preserved
7. Bewaar persists via `saveToolResult`; PDF button shows status text without doing anything

Edge cases handled:
- All-zero inputs → all-zero output (no NaN, no division by zero)
- Negative EBITDA → ebitdaBased=0, other components still compute
- Activa discount out of range → clamped before calc
- Retention out of range → clamped before calc

Confusing moments noted:
- The IP scope-note is in step 4 (input phase) AND not on the result page. A user might not see it if they breeze through. **Decision:** leaving as-is for V1; advocate-text in placeholder will be on result page too once filled.
- Step indicator hides labels on mobile (`hidden sm:inline-block`). Acceptable but worth noting.

## Phase 5 — Commit decision

**PROCEED** — Tool 1 ready to commit. No legal text authored, all narrative bridging copy is factual scope/disclaimer in nature with `[LEGAL_PLACEHOLDER]` markers where richer content is expected. Tests pass. Pre-existing main-branch typecheck error on `hero.tsx` (refs `ADVIESGESPREK_PRICE` only in polish-pass-1 stash) is NOT introduced by this commit and is unrelated.

Commit message:
```
tool1: waardeberekening calc engine + 4-step wizard

- lib/tools/waardeberekening.ts: pure calc (9 branche multipliers, 5 activa
  categories with min/max discount, 5-component goodwill, 3 scenarios,
  doorstart-bod range). Negative EBITDA handled per spec.
- lib/tools/waardeberekening.test.ts: 16 tests via node --experimental-strip-types
  (no test-runner dep added — vitest-compatible structure for later wiring).
- app/(portal)/tools/waardeberekening: server page + client wizard. Follows
  cashflow/route/schulden pattern. requireAuth + saveToolResult wired.
- Legal text: scope-note + Tier-2 disclaimer wrapped with [LEGAL_PLACEHOLDER]
  markers (fallback copy is factual, not prescriptive).
- docs/ralph/: scaffolding + questions + this review log.

Per spec: no laag/medium/hoog categorization (financial-only tool).
```
