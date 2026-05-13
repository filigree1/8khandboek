# Beslissingen — Het €8K Handboek

Elke beslissing met afwijking van de spec of niet-triviale keuze wordt hier gelogd.
Format: datum, beslissing, waarom.

---

## 2026-05-10 — FASE 0: Setup

### Auth-flow: email + wachtwoord verplicht (afwijking spec)
**Spec zei:** magic link auth via Supabase
**Gekozen:** email + wachtwoord verplicht
**Waarom:** User keuze tijdens interview. Minder fricties bij terugkeer voor doelgroep die regelmatig terugkomt voor reflectie en programma-voortgang.

### Pricing: gewijzigd t.o.v. spec
**Spec:** Basis €297, Premium €497, geen chat-limieten
**Gekozen:** Basis €297 (100 chat-vragen lifetime, 5/dag, €0.50/extra). Premium €797 (500 vragen lifetime, 20/dag, €0.30/extra)
**Waarom:** Andre wil hard cap op API-kosten. Premium-prijs framed als "10x goedkoper dan €8.250 gespecialiseerd traject" plus persoonlijke sparring.

### Chat-quota: lifetime, geen reset
**Gekozen:** 100/500 vragen levenslang, daarna pay-per-question via Stripe Checkout bundels (10/25/50)
**Waarom:** Voorkomt terugkerende kostenpost zonder iets nuttigs terug. Bundels eenvoudiger dan pay-per-use met saved card.

### Daily cap UX: soft warning + eerlijke melding
**Gekozen:** Bij 4e vraag "nog 1 vraag vandaag", bij cap "morgen weer 5 beschikbaar"
**Waarom:** Past bij eerlijke directe toon van merk. Geen koop-pressure aan de cap.

### Geen geld-terug-garantie, expliciet vermeld
**Waarom:** Past bij eerlijke toon. Direct toegang tot digitale content vereist wettelijk opt-out van herroepingsrecht; we communiceren dat eerlijk in checkout.

### Chatbot: full handboek in system prompt met prompt caching
**Spec optie:** vector DB / RAG
**Gekozen:** alles in system prompt (~50k tokens)
**Waarom:** MVP-snelheid. Met Anthropic prompt caching is dit goedkoop. RAG migration later mogelijk zonder API-contract te breken.

### Chatbot-model: Sonnet 4.6 default
**Spec zei:** claude-sonnet-4-5-20250929
**Gekozen:** claude-sonnet-4-6 (override via CHATBOT_MODEL env)
**Waarom:** Nieuwste Sonnet, betere kwaliteit, gelijke prijs. Opus 4.7 te duur voor 50+ vragen/dag/user.

### Anthropic spend hard cap €500/maand
**Waarom:** Veiligheidsklep tegen runaway costs. Bij overschrijding fail gracefully met "chatbot tijdelijk niet beschikbaar".

### Chat-widget niet op landing page voor anonieme bezoekers
**Spec:** 3 vragen gratis, dan email-capture
**Gekozen:** alleen ingelogde users
**Waarom:** Simpler codepath (geen dual auth/anon flow). Voorkomt scraper/bot abuse op Anthropic credits. Email-capture mogelijk later via nieuwsbrief-form.

### Sidebar portal: 4 items (Dashboard, Programma, Tools, Reflecties)
**Spec:** 5 (incl Sparring)
**Gekozen:** 4; Sparring als Premium-conditionele item bovenaan dashboard
**Waarom:** Sparring is een Premium-feature, hoort niet permanent in sidebar voor Basis-users.

### Pace-keuze als suggestie op basis van intake-antwoorden
**Spec optie:** drie cards naast elkaar
**Gekozen:** intake suggereert, user bevestigt
**Waarom:** Betere UX. User hoeft niet zelf in te schatten welke pace past — algoritme leest signalen uit antwoorden.

### Reflecties: privé met "deel met Andre" optie voor Premium
**Waarom:** Default privé voor eerlijkheid. Premium-users kunnen specifieke reflecties delen ter voorbereiding van sparring.

### Hero-visual: subtle achtergrond-element (number-grid of dalende lijn-grafiek)
**Spec opties:** geen visual / portret / element / grote getal
**Gekozen:** abstracte visuele metafoor
**Waarom:** Past bij Phantom-DNA (rustig, niet illustratief), versterkt verhaal-thema zonder photo-aanwezigheid op moment van hero.

### Pers-aandacht (RTLZ) als enige social proof voor lancering
**Waarom:** Eerlijk. Geen testimonials van mensen die het product nog niet kennen. RTLZ-link voegt autoriteit toe.

### Theme: hero donker, rest licht, footer donker
**Waarom:** Dramatisch ritme. "Het verhaal" sectie wordt ook donker. Past bij contrast-statements.

### Conditional/branching intake-vragenlijst
**Spec opties:** lineair / branching / sections
**Gekozen:** branching
**Waarom:** Betere UX (slaat irrelevante vragen over), verhoogt voltooiingspercentage.

### Sonnet 4.6 als default (niet Opus 4.7)
**Eerder besloten Opus, daarna overschreven:** Cost-strategie wijzigt naar Sonnet 4.6 default + hard cap €500/maand.

## 2026-05-10 — Tech keuzes onderweg

### shadcn/ui met "base-nova" style + neutral base color
**Waarom:** Latest shadcn (4.7) gebruikt Base UI in plaats van Radix. Neutral baseline wordt overschreven in globals.css met warme tokens (#F8F7F4, antraciet, warm amber).

### lucide-react als icon library (shadcn default)
**Waarom:** Geïnstalleerd door shadcn. Geen reden om af te wijken.

### Tailwind v4 met CSS-first config in app/globals.css
**Waarom:** Geen tailwind.config.js meer in Tailwind v4. Tokens in @theme inline block.

### Folder-structuur: no src/, app/(marketing) en (portal) route groups
**Waarom:** Public marketing en authed portal hebben verschillende layouts; route groups laten beide in app/ leven met aparte layouts.

### Lenis "lenis" package (niet @studio-freight/lenis)
**Spec zei:** @studio-freight/lenis
**Waarom:** Studio Freight rebrandde naar Darkroom; package heet nu gewoon `lenis`. Functioneel identiek.

### Next.js 16.2.6 (spec zei 14+)
**Waarom:** create-next-app installeerde latest. Async cookies/headers, React 19. Compatible met onze stack.

---

## 2026-05-11 — Polish pass 1: Phantom-niveau craft

### GSAP + Lenis synced via gsap.ticker
**Spec zei:** GSAP ScrollTrigger naast Lenis
**Gekozen:** Lenis bestuurt gsap.ticker (`lenis.raf(time*1000)` in ticker callback) en stuurt `ScrollTrigger.update` op elke scroll
**Waarom:** Voorkomt conflict tussen Lenis' smooth-scroll RAF-loop en GSAP's eigen ticker. Pinning + scrub werken nu accuraat tijdens Lenis smooth scroll.

### Pinned secties uitgeschakeld op mobile
**Gekozen:** Hero, Statement, Pijlers, Tijdslijn — allemaal mobile-fallback met natural flow / stacked / vertical
**Waarom:** Pinning + horizontaal scrubben voelt verwarrend op kleine schermen, kost meer scroll-distance dan content rechtvaardigt, en gaat ten koste van 60fps op mid-range Android. Mobile = simpel.

### Custom cursor alleen op `pointer: fine`
**Gekozen:** Cursor mount alleen als `(pointer: fine)` true is en `prefers-reduced-motion` false
**Waarom:** Touchscreens hoeven geen cursor; reduced-motion users krijgen ook geen distractie. Native cursor blijft op inputs (`cursor: text`) zodat typen normaal voelt.

### Pijlers-header: mix-blend-difference voor dual-state kleur
**Gekozen:** Headline en eyebrow gebruiken `mix-blend-difference text-white` terwijl achtergrond cream → dark scrubt
**Waarom:** Eén DOM-element dat correct contrast levert op beide bg-kleuren zonder dubbele state of fade-overlap. Pixel-pure Phantom-techniek.

### Nav theme-detection via getComputedStyle luminance
**Gekozen:** Nav sampelt `elementFromPoint` op y=56, leest `data-theme` attribute met fallback naar luminance van computed background-color
**Waarom:** Robuust voor dynamic-bg secties (Pijlers shift cream → dark). Geen scroll-coordinate hardcoding nodig; werkt voor iedere section-ordering.

### Newsletter signup: lichte feature, geen email-flow nog
**Gekozen:** `/api/newsletter` POST → `newsletter_subscribers` table met unieke email. Geen welcome-email, geen Resend audiences sync.
**Waarom:** MVP: capture intent voor "het boek". Welcome email + audience sync kan later. Public insert RLS policy zodat anonieme bezoekers kunnen subscriben.

### Lucide-react 1.14 mist `Linkedin` icon
**Gekozen:** Inline SVG glyph in footer
**Waarom:** Upgraden van lucide breekt bestaande icon-imports door rename naar `lucide-react@latest`. Een enkel inline SVG is goedkoper dan een dep-bump die ander oppervlak raakt.

### Asymmetrische card-hoogtes Pijlers
**Gekozen:** 480px top, 560px center, 500px bottom — verticaal verschoven via self-start/center/end
**Waarom:** Phantom-stijl ritme. Cards lijken niet "in een grid"; oog krijgt visuele rust + spanning.

### Hero pinning 220vh op desktop, geen vh op mobile
**Gekozen:** wrapper `h-auto md:h-[220vh]`, GSAP context skipt pin op mobile
**Waarom:** Op desktop 220vh = 1.2x extra scroll geeft genoeg ruimte voor scrub timeline (sub-head + CTA reveal + glow drift). Op mobile zou dat 220vh leeg voelen.

---

## 2026-05-13 — Launch-prep: Lighthouse pass

### Lighthouse scores (productie-build, headless Chrome)
**Doelen:** Performance > 85, Accessibility > 95, Best Practices > 95, SEO > 95.

| Route | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| `/` (landing) | 88 | 96 | 100 | 100 |
| `/pricing` | 90 | 100 | 100 | 100 |
| `/verhaal` | 89 | 100* | 100 | 100 |

\* `/verhaal` baseline was 92 wegens `<Reveal>` (div) tussen `<ol>` en `<li>` — gefixt door `Reveal` `as="li"` te gebruiken.

### CTA-knoptekst: `text-[#F5EDE3]` → `text-white` op amber-bg
**Gevonden door:** axe color-contrast — `bg-[#C2410C]` met cream tekst haalt 4.36, WCAG AA normal text vereist 4.5.
**Gekozen:** Witte tekst op amber-knoppen (ratio 5.05). Cream blijft op donkere/charcoal surfaces; amber is "actie", wit voelt scherper.
**Waarom:** Brand-cream is voor backgrounds. Saturated CTA wil maximale leesbaarheid.
**Plekken:** hero, final-cta, nav (desktop + mobile), newsletter-form, pricing-cards 10×-badge.

### Chapter-carousel accent (cream-variant): `text-[#C2410C]` → `text-[#A8370A]`
**Waarom:** Klein label op cream haalde 4.36 (AA fail). Donkerdere amber (`#A8370A`) haalt 5.40 zonder brandbreuk.

### mix-blend-difference contrast: false-positive geaccepteerd
**Gekozen:** Pijlers-eyebrow + headline blijven `mix-blend-difference text-white` ondanks Lighthouse color-contrast warning.
**Waarom:** axe/Lighthouse simuleren geen blend modes. Visueel rendert deze techniek altijd correct contrast tegen de onderliggende kleur (cream→dark scrub). Geaccepteerd kost: 2 axe-warnings op landing, score blijft 96.

---

## 2026-05-13 — Tools 2 + 3: factor-presence model (override eerdere scoring-spec)

Branch `ralph-tools-1-2-3` levert Pauliana-scanner en Aansprakelijkheid-check op met een **factor-presence-only output**, niet de eerder bedachte risico-scoring/radial-gauge. Tool 1 (Waardeberekening) blijft puur financieel en is niet door deze override geraakt.

### Wat is anders dan eerder besloten

**Tool 2 (Pauliana):** géén `laag/medium/hoog`-labels en géén groen/oranje/rood. Per transactie wordt enkel gedetecteerd welke factoren aanwezig zijn (gelieerde partij, dagen tot referentie, bedrag, soort). Geen kwantitatieve weging in V1.
**Tool 3 (Aansprakelijkheid):** géén 0–100 score, géén radial gauge, géén Top-3-ranking (Top-3 vooronderstelde een score). Resultaat toont per categorie welke factoren `aanwezig` of `onbekend` zijn. `Result`-type bevat zelfs geen score-veld (test forceert dit).

### Versie-evolutie

| Versie | Wanneer | Output |
|---|---|---|
| **V1** | Launch 2026-05-25 | Factor-presence only — welke factoren zijn aanwezig + `[LEGAL_PLACEHOLDER]`-context per factor |
| **V2** | Na advocaat-validatie | Indicatieve weging per factor (door advocaat geverifieerd), nog steeds geen score |
| **V3** | Na bredere user-validatie | Volledige risico-output met gevalideerde drempels — alleen als V2-data + user-feedback dat rechtvaardigen |

### Waarom

Juridische veiligheid: kwantitatieve claims (een "65% risico") suggereren precisie die de tool op MVP-niveau niet kan waarmaken en die zonder advocaat-review aansprakelijkheidsrisico voor Het €8K Handboek zelf opleveren. Factor-presence is feitelijk juist (de factor is wel/niet aanwezig), eerlijk, en bruikbaar als gespreksvoorbereider met advocaat.

### Validatie-pathway: Optie 1C (expertise + user-feedback combinatie)

Post-launch wordt elke factor gevalideerd via twee kanalen tegelijk: (1) insolventie-advocaat review van placeholder-content en factor-logica, (2) beta-feedback van werkelijke gebruikers via het feedback-widget (Tier 3 tools default ON, zie Task P1.3). Beide signalen bepalen wanneer V2-weging verantwoord is.

### Disclaimer-tier 3 via `<LegalGate>`

Pre-tool modal met verplichte checkbox vóór tool-body rendert. Component: `components/portal/legal-gate.tsx`. Acceptatie wordt opgeslagen per tool in localStorage (sessie-overstijgend, voorkomt herhaalde acceptatie). Bij placeholder-fallback toont gate: "Toelichting wordt binnenkort toegevoegd. Tot die tijd: deze tool geeft signalen voor verdere bespreking met een advocaat, geen juridisch advies."

### UI-patroon: compact dashboard met factor-accordion

Resultaat-view = summary-stat-cards + per-categorie/transactie blokken met `<FactorAccordion>` (native `<details>/<summary>` voor a11y). Per factor: titel, state-pill (aanwezig/onbekend), expandable context-blok met `[LEGAL_PLACEHOLDER]`-content uit `content/legal-factors/{tool}.json`. Geen gauges, charts of percentage-bars in V1.

### Implementatie-referenties

- Calc engines: `lib/tools/{pauliana,aansprakelijkheid}.ts`
- Tests: 14 + 17 passing via `node --experimental-strip-types --test`
- JSON-config: `content/legal-factors/{pauliana,aansprakelijkheid}.json` (39 placeholders, Andre vult <24u)
- UI-componenten: `components/portal/{factor-accordion,legal-gate}.tsx`
- Tracker: `docs/ralph/legal-placeholders-needed.md`
