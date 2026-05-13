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

See [questions.md](questions.md) — 7 items, none blocking. Highest-priority: chapter mapping for Pauliana (no obvious chapter), and whether `lib/config.ts:21` "Drie interactieve tools" feature copy should bump to "Zes".
