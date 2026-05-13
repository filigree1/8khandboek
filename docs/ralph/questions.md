# Questions for Andre

Logged during autonomous build of Tools 1-3. Decision noted where I made a defensible default.

## 1. "Drie interactieve tools" in TIERS.basis features

`lib/config.ts:21` lists "Drie interactieve tools" as a basis-tier feature. There are already 3 tools live (cashflow, schulden, route). Adding 3 more makes 6 total. Should the features bullet be updated to "Zes interactieve tools" pre-launch?

**Default:** I'm not updating `lib/config.ts` from this branch — it's also in your polish-pass-1 diff. Flag for your decision.

## 2. Chapter mapping for Pauliana-scanner

`content/chapters.ts` header comment maps:
- H12 = activa → Tool 1 Waardeberekening fits
- H14 = aansprakelijkheid → Tool 3 Aansprakelijkheid-check fits
- Pauliana-scanner has **no obvious chapter**. H13 (schulden) and H10 (curator-gesprek) are nearest. The pauliana topic is referenced in H14 (aansprakelijkheid) and H11 (administratie).

**Default:** I'm placing Pauliana-scanner at `/tools/pauliana-scanner` without a `chapter` link. The `/tools` index can list it under "Tools" without chapter-binding. If you want to associate it with a chapter for the "Bij hoofdstuk X" caption, tell me which.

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
