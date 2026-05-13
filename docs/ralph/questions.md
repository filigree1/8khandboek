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
