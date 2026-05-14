# Git cleanup — commit `5fea8ec` splitsen

**Status:** gedocumenteerd, **uitvoering uitgesteld naar Andre.**
**Aangemaakt:** 2026-05-14 (Ralph-sessie, taak P3.7)

## Waarom dit niet autonoom is uitgevoerd

1. **Tooling-constraint.** De Ralph-agent mag geen `git rebase -i` draaien
   (`-i` vereist interactieve input). De enige non-interactieve manier om
   een commit te splitsen — `GIT_SEQUENCE_EDITOR=...` scripten — is feitelijk
   dezelfde `-i`-flag en breekbaar om blind te draaien.
2. **Hard te reverteren.** `5fea8ec` zit 10 commits diep. Splitsen herschrijft
   die 10 commits (nieuwe hashes). Met reflog terug te draaien, maar dat is
   een operatie die je het beste zelf doet, met de hand op de stuurknuppel.
3. **Lage prioriteit, nul functioneel effect.** P3.7 is puur cosmetisch
   (schone historie). Geen build- of runtime-impact.

**Veiligste moment om dit te draaien:** vlak vóór de polish-pass-1 → main
merge (zie `docs/merge-plan.md`), wanneer je toch met de history bezig bent.
De branch is **niet gepusht** — geen force-push naar een remote nodig, dus
het risico blijft lokaal.

## Wat `5fea8ec` nu bevat

Commit-titel: `merge-fixup: ADVIESGESPREK_PRICE in lib/config`

Drie logisch losse dingen in één commit:

| Groep | Bestanden |
|---|---|
| **A — Tool 1 (Waardeberekening)** | `app/(portal)/tools/waardeberekening/page.tsx`, `app/(portal)/tools/waardeberekening/waardeberekening-tool.tsx`, `lib/tools/waardeberekening.ts`, `lib/tools/waardeberekening.test.ts` |
| **B — Ralph-scaffolding** | `docs/ralph/blockers.md`, `docs/ralph/progress.md`, `docs/ralph/questions.md`, `docs/ralph/reviews/2026-05-13T1-tool1-waardeberekening.md` |
| **C — Config-fix** | `lib/config.ts` (1 regel: `ADVIESGESPREK_PRICE`) |

Andre's P3.7-spec vraagt: Tool 1 WIP als eigen commit, ADVIESGESPREK_PRICE-fix
als eigen commit. Voorstel: **3 commits** (A, B, C) — scaffolding apart houden
is netter dan het bij Tool 1 te proppen.

## Aanpak — scripted rebase (aanbevolen)

Splitst `5fea8ec` zonder dat je in een editor hoeft te typen. Draai dit
vanuit de repo-root op branch `ralph-tools-1-2-3`.

```sh
# 0. Vangnet: noteer waar HEAD nu staat
git rev-parse HEAD          # schrijf deze hash op; reflog redt je ook
git status                  # moet clean zijn (geen staged/untracked werk)

# 1. Start rebase, markeer alleen 5fea8ec als 'edit', non-interactief
GIT_SEQUENCE_EDITOR="sed -i.bak 's/^pick 5fea8ec/edit 5fea8ec/'" \
  git rebase -i 5fea8ec~1

# 2. Rebase stopt op 5fea8ec. Maak de commit ongedaan, behoud de files:
git reset HEAD~

# 3a. Commit A — Tool 1
git add app/\(portal\)/tools/waardeberekening lib/tools/waardeberekening.ts \
        lib/tools/waardeberekening.test.ts
git commit -m "tool1: waardeberekening calc engine + wizard + result"

# 3b. Commit B — Ralph-scaffolding
git add docs/ralph/blockers.md docs/ralph/progress.md \
        docs/ralph/questions.md docs/ralph/reviews
git commit -m "ralph: scaffolding — progress/questions/blockers/reviews"

# 3c. Commit C — config-fix
git add lib/config.ts
git commit -m "config: add ADVIESGESPREK_PRICE constant"

# 4. Hervat — de 10 commits erbovenop worden opnieuw afgespeeld
git rebase --continue
```

### Verwachte conflicten

Geen. De 10 commits ná `5fea8ec` raken andere of latere versies van
dezelfde files; omdat de inhoud van `5fea8ec` volledig bewaard blijft
(alleen over 3 commits verdeeld), is de boomtoestand na stap 3c identiek
aan vóór de rebase. `git rebase --continue` speelt de rest schoon af.

### Verificatie na afloop

```sh
git log --oneline 5fea8ec~1..HEAD   # 5fea8ec is nu 3 commits
git diff <oude-HEAD-hash> HEAD      # MOET leeg zijn — geen inhoudsverschil
npx tsc --noEmit
node --experimental-strip-types --test lib/tools/*.test.ts
npx next build
```

`git diff <oude-HEAD> HEAD` leeg = bewijs dat de splitsing puur cosmetisch
was en niets aan de code veranderde.

### Als het misgaat

```sh
git rebase --abort                  # tijdens de rebase
git reset --hard <oude-HEAD-hash>   # ná een afgeronde maar foute rebase
git reflog                          # vindt elke vorige HEAD-positie terug
```

## Alternatief — niet doen

`git rebase --onto 5fea8ec~1 5fea8ec HEAD` *verwijdert* `5fea8ec` in plaats
van het te splitsen, en omdat latere commits `waardeberekening-tool.tsx`
wijzigen ontstaan er conflicten (de file bestaat dan niet op de base).
Geen werkbaar pad — gebruik de scripted rebase hierboven.
