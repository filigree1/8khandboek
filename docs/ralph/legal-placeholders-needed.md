# Legal placeholders — content needed from Andre / advocaat / curator

Master tracker per Ralph-brief. Every `[LEGAL_PLACEHOLDER]` in the codebase
is listed here with its location, what content is needed, suggested length,
and suggested tone.

> ## ✅ STATUS: ALL 39 FILLED — pending advocate review (2026-05-14)
>
> Andre leverde alle juridische teksten aan; geïntegreerd op 2026-05-14.
> Geen `[LEGAL_PLACEHOLDER]`-strings meer in de codebase (geverifieerd via
> grep). Bronnen per tool/categorie: [docs/legal-sources.md](../legal-sources.md).
>
> **Volgende stap:** insolventie-advocaat reviewt de teksten post-launch
> (binnen 30 dagen). Na review: status → APPROVED, ook in de
> `/admin/legal-review` tracker. Tot dan staan de teksten live achter de
> Tier-3 disclaimer met verplichte checkbox.
>
> Het onderstaande overzicht blijft staan als locatie-referentie per slot.

V1 status: **structure complete, content FILLED (pending advocate review)**.
Source of truth for Tools 2 & 3 legal text is `/content/legal-factors/*.json`.
Filling those JSON files (replacing the `[LEGAL_PLACEHOLDER]` strings while
keeping the `contentBrief` / `suggestedLength` / `suggestedTone` fields as
guidance) propagates automatically to all UI surfaces. The legal-gate and
disclaimer copy is rendered from the same JSON.

Tool 1 (Waardeberekening) has no factor-JSON — its 2 placeholders are
inline in the React component file.

---

## Tool 1 — Waardeberekening

### 1.1 Inline scope-note on IP-assets

**Location:** [app/(portal)/tools/waardeberekening/waardeberekening-tool.tsx](app/(portal)/tools/waardeberekening/waardeberekening-tool.tsx) — `<Step4BrandIp>` component, just below the IP-checklist.
**Marker:** `[LEGAL_PLACEHOLDER: scope-note bij IP-assets — patenten, merken en domeinnamen worden geregistreerd maar niet automatisch gewaardeerd in V1; aparte expert-waardering nodig. Korte zin, informatief.]`
**Needed:** Korte zin (1-2 zinnen) die uitlegt dat patenten, geregistreerde merken en domeinnamen wel worden geteld maar niet automatisch gewaardeerd — daarvoor is een aparte IP-waardering nodig.
**Length:** short
**Tone:** informational

Fallback currently shown: *"Patenten, merken en domeinnamen tellen niet automatisch mee in de waarde-schatting — daarvoor is een aparte IP-waardering nodig."* (Acceptable as bridging copy.)

### 1.2 Tier 2 disclaimer on result page

**Location:** [app/(portal)/tools/waardeberekening/waardeberekening-tool.tsx](app/(portal)/tools/waardeberekening/waardeberekening-tool.tsx) — `<ResultView>`, "Disclaimer" block at bottom.
**Marker:** `[LEGAL_PLACEHOLDER: Tier 2 disclaimer voor waarde-tool — uitleg dat dit een schatting is, geen onafhankelijke waardering, geen rechten ontleenbaar, voor planning/oriëntatie. ~2-3 zinnen, neutrale toon.]`
**Needed:** 2-3 zinnen Tier-2 disclaimer: dit is een schatting/richtgetal, geen onafhankelijke waardering, geen rechten ontleenbaar, voor oriëntatie. Geen waarschuwing-toon; neutraal feitelijk.
**Length:** short
**Tone:** informational

Fallback currently shown: *"Dit is een richtgetal op basis van de inputs die je hebt opgegeven — geen onafhankelijke waardering. Voor een onderbouwd verkooptraject of een formeel doorstartbod heb je een gespecialiseerde waarderings-deskundige of accountant nodig."*

---

## Tool 2 — Pauliana-scanner

**JSON source:** [content/legal-factors/pauliana.json](content/legal-factors/pauliana.json)

### 2.1 Pre-tool legal gate

- **path:** `preTool.body` + `preTool.acceptLabel` + `preTool.title`
- **needed:** Body ~150-200 woorden over pauliana (art. 42-47 Fw), bewijsvermoeden, periode 1 vs 3 jaar, wat de tool wel/niet doet. Checkbox-label rondom "begrijp dat dit geen juridisch advies is". Title kan blijven.
- **length:** medium
- **tone:** informational

### 2.2 Tier-3 post-result disclaimer

- **path:** `postResult.disclaimer.body`
- **needed:** ~3-5 zinnen waarom factor-aanwezigheid geen verdict is, dat curator naar geheel kijkt, dat per-transactie beoordeling door advocaat nodig is.
- **length:** short
- **tone:** informational

### 2.3 Per factor — juridische context

| Path | Factor | Length | Tone |
|---|---|---|---|
| `factors.gelieerde_partij.context` | Gelieerde partij — rol in pauliana (art. 43 Fw), bewijsvermoeden, periodes | long | informational |
| `factors.tijdspanne_tot_faillissement.context` | Tijd tussen transactie en faillissement | medium | informational |
| `factors.bedrag.context` | Waarom bedrag relevant zonder vaste drempel | short | informational |
| `factors.soort_transactie.context` | Uitleg per categorie (betaling, verrekening, schenking, etc.) en koppeling aan pauliana-vorm | long | informational |

### 2.4 Per gelieerde-partij type — toelichting

`gelieerdePartijExplain.{partner_familie, holding_bv_eigen, eigen_prive_vennootschap, mede_bestuurder, werknemer_management, bevriend_ondernemer, geen}.context`

Each: short (1-3 sentences), informational. See `contentBrief` per entry in the JSON.

---

## Tool 3 — Aansprakelijkheid-check

**JSON source:** [content/legal-factors/aansprakelijkheid.json](content/legal-factors/aansprakelijkheid.json)

### 3.1 Pre-tool legal gate

- **path:** `preTool.body` + `preTool.acceptLabel` + `preTool.title`
- **needed:** Body ~200 woorden over complexiteit bestuurdersaansprakelijkheid (art. 2:248 BW, art. 36 IW '90, art. 23 Wpf, hoofdelijkheid, borgstellingen). Mandatory checkbox.
- **length:** medium
- **tone:** informational

### 3.2 Tier-3 post-result disclaimer

- **path:** `postResult.disclaimer.body`
- **needed:** ~3-5 zinnen feitelijk, vergelijkbaar met Tool 2.

### 3.3 Per categorie — intro-blok

Each `categories.{cat}.intro.context`:

| Category | Wat erin moet | Length |
|---|---|---|
| `belastingdienst.intro` | Bestuurdersaansprakelijkheid voor belastingschulden — art. 36 IW '90, meldingsplicht, gevolg te late melding | long |
| `borgstellingen.intro` | Wat persoonlijke borgstellingen zijn, wanneer ze opeisbaar worden | long |
| `onbehoorlijk_bestuur.intro` | Art. 2:248 BW, deponeringsplicht, administratieplicht (art. 2:10 BW), bewijsvermoeden | long |
| `pensioenpremies.intro` | Aansprakelijkheid pensioenpremies (art. 23 Wpf), meldingsplicht | medium |
| `hoofdelijke_aansprakelijkheid.intro` | Wat hoofdelijke aansprakelijkheid is in contracten | medium |
| `sociale_premies_uwv.intro` | Aansprakelijkheid sociale premies UWV, vergelijkbare structuur als belasting | medium |

### 3.4 Per factor — juridische context

20+ individual factor contexts. See `categories.{cat}.factors.{factor}.contentBrief` in the JSON for the brief on each. Highlights:

- `belastingdienst.factors.melding_niet_gedaan` — **critical** factor. Bewijsvermoeden art. 36 lid 4 IW. NIET zeggen "100% aansprakelijk" — uitleg over bewijsvermoeden + omkering bewijslast. `long` / `warning` tone.
- `belastingdienst.factors.melding_te_laat` — vergelijkbaar, ~paragraph.
- `onbehoorlijk_bestuur.factors.jaarrekening_niet_tijdig` — bewijsvermoeden 2:248 BW. Medium / warning.
- `onbehoorlijk_bestuur.factors.betaling_aan_zelf` — selectieve betaling, dubbel risico (pauliana + onbehoorlijk). Medium / warning.
- `sociale_premies_uwv.factors.uwv_melding_niet_gedaan` — vergelijkbaar met fiscus. Long / warning.

---

## Filling instructions

1. Open the relevant JSON file in `/content/legal-factors/`.
2. For each `context` field that contains `[LEGAL_PLACEHOLDER]`, replace the string with the actual juridisch onderbouwde tekst.
3. Keep `contentBrief`, `suggestedLength`, `suggestedTone` fields untouched — they're for advocate review notes; they don't render in the UI.
4. The UI checks for `[LEGAL_PLACEHOLDER]` substring in any context and shows a neutral fallback if found. Once you replace it with real text, the real text renders immediately.
5. For Tool 1's two inline placeholders, edit [waardeberekening-tool.tsx](app/(portal)/tools/waardeberekening/waardeberekening-tool.tsx) directly (search for `LEGAL_PLACEHOLDER`).
6. No further code-changes needed after JSON is filled — the structure is in place.

## Coverage summary

- **Tool 1:** 2 placeholders (inline in component) — ✅ FILLED
- **Tool 2:** 1 gate (body+acceptLabel) + 1 disclaimer + 4 factor contexts + 7 partij-type contexts = **14 JSON placeholders** — ✅ FILLED
- **Tool 3:** 1 gate (body+acceptLabel) + 1 disclaimer + 6 category intros + 16 factor contexts = **25 JSON placeholders** — ✅ FILLED

Total: **41 tekst-slots** ingevuld (39 in JSON + 2 inline). De Ralph-brief
sprak van "39 placeholders" — dat was de `[LEGAL_PLACEHOLDER]`-string-telling
in de JSON-bestanden; de 2 inline component-placeholders komen daar bovenop.

## Integration log — 2026-05-14

Alle teksten geïntegreerd door de Ralph-agent op basis van Andre's levering:

| Commit | Inhoud |
|---|---|
| `content: fill Tool 3 belastingdienst category legal text` | 7 velden (intro + 6 factoren) |
| `content: fill Tool 3 remaining categories legal text` | 18 velden (preTool, postResult, 4 categorieën) |
| `content: fill Tool 2 pauliana legal text` | 14 velden |
| `content: fill Tool 1 inline legal text` | 2 inline placeholders in `waardeberekening-tool.tsx` |
| `docs: add legal sources document` | `docs/legal-sources.md` + deze update |

Verificatie na integratie: `grep -r "LEGAL_PLACEHOLDER"` op `content/` +
`app/` levert nul resultaten (alleen nog referenties in dit tracker-doc en
in `lib/tools/legal-factors.ts` waar de marker-constante is gedefinieerd).
`tsc --noEmit` clean. `contentBrief` / `suggestedLength` / `suggestedTone`
in de JSON-bestanden ongemoeid gelaten.
