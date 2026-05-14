# Stash-beslissing — polish-pass-1 WIP

**Status:** rapport, **geen uitvoering** (taak P3.8 is report-only).
**Aangemaakt:** 2026-05-14 (Ralph-sessie)

## De stash

```
stash@{0}: On polish-pass-1: polish-pass-1 wip - launch hardening
           (set aside for ralph tools branch)
```

Het is **uncommitted WIP** die op `polish-pass-1` opzij is gezet vóór de
`ralph-tools-1-2-3` branch begon. `polish-pass-1` HEAD == `86e6e14` ==
de gedeelde merge-base met `ralph-tools-1-2-3`. De stash dateert dus van
vóór alle launch-prep-commits die ondertussen op de ralph-branch zijn
geland.

13 bestanden, +242 / −173.

## Wat zit erin — en wat is al elders

Vergeleken tegen de huidige `ralph-tools-1-2-3` werkboom:

### Groep 1 — al toegepast op ralph (stash-hunk is redundant)

| Bestand | Wat | Waar al |
|---|---|---|
| `app/layout.tsx` | `PlausibleScript` mount | commit `107bf81` op ralph — **identiek** |
| `app/(portal)/profiel/page.tsx` | `DeleteAccountButton` | commit `107bf81` op ralph — **identiek** |
| `components/marketing/newsletter-form.tsx` | `track()`-call | commit `107bf81` op ralph — **identiek** |
| `lib/config.ts` | `ADVIESGESPREK_PRICE` (1 regel) | commit `5fea8ec` op ralph — **identiek** |
| `DECISIONS.md` | "Polish pass 1"-sectie (+172 r.) | sectie staat al op ralph; ralph heeft bovendien **nieuwere** secties (Lighthouse, factor-presence) |

Conclusie: de "launch hardening" uit de stash-naam is grotendeels al
netjes gecommit op `ralph-tools-1-2-3`. De stash heeft die WIP alleen
nooit weggegooid.

### Groep 2 — uniek, nooit op ralph geland (echte polish-pass-1 inhoud)

| Bestand | Wat |
|---|---|
| `.gitignore` | voegt `/content/_interviews/` toe aan ignore |
| `content/chapters.ts` | hoofdstuk-herstructurering (+37/−varia) |
| `content/chapters/h05.mdx` | hoofdstuk-herschrijving |
| `content/chapters/h06.mdx` | hoofdstuk-herschrijving |
| `content/chapters/h09.mdx` | hoofdstuk-herschrijving |
| `content/chapters/h11.mdx` | hoofdstuk-herschrijving |
| `lib/intake/engine.ts` | intake-routing: h06 partner-gesprek-logica verwijderd, zone/fase-kritieke hoofdstukken herschikt |
| `lib/intake/schema.ts` | bijbehorende `has_partner_thuis`-vraag aangepast |

Dit is één **samenhangende inhoudelijke wijziging**: een hoofdstuk-
herstructurering (h05/h06/h09/h11) met de intake-engine die mee verschuift.
Hoort thuis op `polish-pass-1`, niet op de tools-branch.

## Aanbevolen actie

**Niet `git stash pop`.** Pop zou hard conflicteren op `DECISIONS.md`,
`app/layout.tsx`, `lib/config.ts` en `profiel/page.tsx` — allemaal al
toegepast of verder gedivergeerd op ralph.

**Niet `git stash drop`** tot Groep 2 veilig ergens gecommit is.

**Wel: selectief uitchecken op de juiste branch.**

1. **De `.gitignore`-regel** is *nu al* nuttig op `ralph-tools-1-2-3` —
   `content/_interviews/` staat daar als untracked ruis (de Ralph-commits
   hebben het bewust overgeslagen). Klein los commitje, mag direct:
   ```sh
   # op ralph-tools-1-2-3
   git checkout 'stash@{0}' -- .gitignore
   git add .gitignore
   git commit -m "chore: gitignore content/_interviews (privé verhaal-materiaal)"
   ```

2. **De chapter-herstructurering** (Groep 2 minus `.gitignore`) hoort op
   `polish-pass-1`. Daar uitchecken, reviewen, committen:
   ```sh
   git switch polish-pass-1
   git checkout 'stash@{0}' -- content/chapters.ts \
     content/chapters/h05.mdx content/chapters/h06.mdx \
     content/chapters/h09.mdx content/chapters/h11.mdx \
     lib/intake/engine.ts lib/intake/schema.ts
   # review de diff — dit is inhoudelijk werk, lees het na
   npx tsc --noEmit && npx next build
   git add -A && git commit -m "polish: hoofdstuk-herstructurering h05/h06/h09/h11 + intake-routing"
   ```

3. **Daarna pas** de stash opruimen:
   ```sh
   git stash drop 'stash@{0}'
   ```
   De Groep 1-inhoud gaat verloren bij de drop — dat is correct, want die
   is al gecommit op ralph.

## Risico per optie

| Optie | Risico |
|---|---|
| `stash pop` | **Hoog** — gegarandeerde merge-conflicten op 4+ files, lastig handmatig te ontwarren omdat Groep 1 al gedivergeerd is |
| `stash drop` (nu) | **Hoog** — Groep 2 (echt inhoudelijk hoofdstuk-werk) gaat onherroepelijk verloren |
| selectief `checkout` per branch (aanbevolen) | **Laag** — je kiest exact welke files waar landen; Groep 1 wordt simpelweg genegeerd; reflog/stash blijft intact tot je bewust dropt |
| stash laten staan, niets doen | **Laag op korte termijn**, maar de chapter-herstructurering blijft dan onbereikbaar buiten de stash — niet houdbaar |

## Volgorde t.o.v. andere taken

Stap 1 (`.gitignore` op ralph) kan los, nu. Stap 2 (chapter-werk op
polish-pass-1) past het beste vóór de polish-pass-1 → main merge — zie
`docs/merge-plan.md`. Stap 3 (drop) als allerlaatste.
