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

## Next 30 min

Tool 1 calc engine + verification harness.
