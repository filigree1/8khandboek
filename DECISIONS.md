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
