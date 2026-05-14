# Merge-plan — polish-pass-1 → main

**Status:** plan, **geen uitvoering** (taak P3.9 is planning-only).
**Aangemaakt:** 2026-05-14 (Ralph-sessie)

## Samenvatting

`polish-pass-1` → `main` is een **fast-forward merge**. `git merge-base
main polish-pass-1` == `dcd9509` == de HEAD van `main`. `main` is dus een
directe voorouder van `polish-pass-1`; er is geen divergentie. **Nul
conflictrisico.** Effort: minuten.

## Branch-topologie (gemeten, niet aangenomen)

```
dcd9509 (main)
   │
   └─ 13 commits ─────────────► 86e6e14 (polish-pass-1)
                                   │
                                   └─ 13 commits ──► 8f19e3b (ralph-tools-1-2-3)
```

- `main` HEAD: `dcd9509` — "fase 8: polish — sitemap, robots, error/loading/404"
- `polish-pass-1` HEAD: `86e6e14` — 13 commits vóór op main
- `ralph-tools-1-2-3` HEAD: `8f19e3b` — bevat **álle** polish-pass-1
  commits + 13 eigen commits. (progress.md zegt "forked from main" — de
  git-data zegt forked from `86e6e14`. De git-data is leidend.)
- `commits in main NOT in polish-pass-1`: **geen.**

## De 13 commits in polish-pass-1, niet in main

```
86e6e14 launch-prep: schema.org JSON-LD op alle marketing-routes
8b40c67 launch-prep: skeletons + skip-to-content + missing focus-ring
290d662 launch-prep: hardening API error paths
6655605 launch-prep: canonical URLs + invullen thin descriptions
d7c47a1 launch-prep: Lighthouse contrast + verhaal list-semantics
13f3758 polish: page transitions, newsletter welcome-email, OG share-image
3e4d83d polish: foto Andre op /verhaal, footer-avatar en Premium-card trust-element
17c1118 polish: DECISIONS.md log voor polish-pass-1 + data-cursor CTA-markers
737abca polish: mobile responsive pass — hero/statement skip pin op phone
42b3ce8 polish: nav theme-aware, custom Phantom-stijl cursor
61e1f23 polish: secties 6-10 (Pricing, Carousel, FAQ, Final CTA, Footer)
c1f19f3 polish: secties 2-5 (Probleem, Pijlers, Statement, Tijdslijn)
d35a58c polish: hero pinned scroll, design tokens, GSAP+Lenis sync
```

Allemaal marketing-/launch-polish. Geen tool-code (die zit op ralph).

## Potentiële conflicten

**Geen.** Fast-forward = `main` schuift gewoon naar `86e6e14`. Git hoeft
niets samen te voegen.

Twee dingen die *geen* merge-conflict zijn maar wél aandacht vragen:

1. **De stash** (`stash@{0}`, polish-pass-1 WIP — hoofdstuk-
   herstructurering). Die hoort niet bij een commit en wordt **niet**
   meegenomen door de merge. Wil je de chapter-restructuring (h05/h06/
   h09/h11 + intake) mee naar main? Commit 'm dan eerst op
   `polish-pass-1` — zie `docs/stash-decision.md` stap 2. Anders gaat
   alleen de 13 commits hierboven over.

2. **`content/_interviews/`** is untracked en privé (Andre's WIP). Een
   branch-switch raakt het niet; het blijft gewoon in de working tree
   staan. De `.gitignore`-regel ervoor zit in de stash — zie
   `stash-decision.md` stap 1.

## Merge-strategie

| Strategie | Resultaat | Advies |
|---|---|---|
| **`--ff-only`** | `main` schuift naar `86e6e14`, 13 commits lineair zichtbaar, geen merge-commit | **Aanbevolen.** Schoonste history, geen ruis, en het is wat de topologie toelaat |
| `--no-ff` | Idem + één extra merge-commit als "polish-pass-1 landed"-marker | Alleen als je expliciet een merge-marker in de history wilt |
| `squash` | 13 commits → 1 | **Afgeraden** — je verliest de granulaire polish-historie + de DECISIONS.md-context per commit |

### Aanbevolen commando's

```sh
# 0. Pre-merge checks (Andre's eis — draai deze op polish-pass-1)
git switch polish-pass-1
npx tsc --noEmit                     # geen errors
npx next build                       # clean build, geen warnings
# Lighthouse-run → scores loggen in DECISIONS.md (target P>85, A>95, SEO>95)
# e2e handmatig: signup → vragenlijst → tool → chat
# mobiel testen: iPhone + Android

# 1. Fast-forward merge
git switch main
git merge --ff-only polish-pass-1

# 2. Verificatie
git log --oneline -3                 # main HEAD == 86e6e14
npx next build
```

Geen push in dit plan — dat is een aparte, bewuste stap (en valt buiten
wat de Ralph-agent mag).

## Effort & risico

| | |
|---|---|
| **Effort merge zelf** | ~1 minuut (fast-forward) |
| **Effort pre-merge checks** | ~30–45 min (Lighthouse + e2e + mobiel handmatig) |
| **Risico merge** | **Zeer laag** — fast-forward, geen conflicten mogelijk |
| **Risico genegeerd werk** | Middel — als je de stash niet eerst afhandelt, blijft de chapter-herstructurering buiten main |

## Vervolg — ralph-tools-1-2-3 → main

Buiten scope van P3.9, maar relevant: omdat `ralph-tools-1-2-3`
afstamt van `86e6e14`, wordt **ook** `ralph → main` een fast-forward
zodra `polish-pass-1` is gemerged. Aanbevolen volgorde:

1. Stash afhandelen op polish-pass-1 (`docs/stash-decision.md`)
2. Optioneel: `5fea8ec` splitsen op ralph (`docs/git-cleanup.md`) —
   makkelijkst vóór deze merges
3. `polish-pass-1 → main` (dit plan)
4. `ralph-tools-1-2-3 → main` (opnieuw fast-forward)
5. `lib/config.ts:21` "Drie interactieve tools" → "Zes" (uitgesteld
   item uit `docs/ralph/questions.md` #1 — kan nu, conflictvrij)
