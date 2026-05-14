# Operations — Het €8K Handboek

Voor de dagelijkse en wekelijkse handelingen post-launch. Bedoeld als
runbook voor Andre (en straks support-rol als die ingehuurd wordt).

## Klant-support — alledaagse cases

### Klant kan niet inloggen (vergeten wachtwoord)

1. Vraag email-adres.
2. Verwijs naar `/forgot-password` — Supabase verstuurt reset-link.
3. Als reset-link niet aankomt: check Resend-dashboard → events filter
   op email → ofwel `delivered`, `bounced`, of niet eens aangemaakt.
4. Last resort: Supabase dashboard → Auth → Users → zoek email → klik
   "Send password recovery". Daarna handmatig in Resend de status checken.

### Klant heeft betaald maar krijgt geen toegang

Diagnose-pad:

1. Stripe dashboard → Payments → vind sessie op email.
2. Check `session.payment_status === "paid"`. Zo niet → klant heeft niet
   afgerond, vraag om opnieuw te checkout.
3. Check `session.metadata.product_key` aanwezig + correct (`tier_basis`,
   `tier_premium`, etc).
4. Vercel logs filteren op `[stripe.webhook]` rond het tijdstip van betaling:
   - "fulfillment failed" → DB-fout, retry zou moeten triggeren via Stripe;
     check of webhook-status in Stripe `Events` tab "succeeded" laat zien
     na retry
   - "unknown product_key" → prijs is verkeerd geconfigureerd in Stripe
   - "missing metadata" → checkout-flow gebroken, escalate
5. Handmatig fixen via Supabase SQL editor:
   ```sql
   -- Zoek de purchases-rij
   select * from purchases where stripe_session_id = 'cs_...';
   -- Link aan user (als die al een account heeft)
   update purchases set user_id = '<auth.users.id>' where stripe_session_id = '...';
   -- Of: maak profile aan en koppel
   update profiles set tier = 'basis', chat_questions_limit = 100 where id = '<user_id>';
   ```

### Klant wil refund

1. Wij geven géén refunds standaard (zie FAQ "Krijg ik geld terug"). Bij
   bijzondere gevallen (dubbele aankoop, faillissement, etc) wel.
2. Stripe dashboard → vind betaling → "Refund payment" → reden invullen.
3. Daarna in Supabase:
   ```sql
   update purchases set status = 'refunded' where stripe_session_id = '...';
   update profiles set tier = null, chat_questions_limit = 0 where id = '<user_id>';
   ```
4. Stuur klant een email via Resend (handmatig) met bevestiging en reden.

### Stripe webhook-dispute (chargeback)

1. Stripe stuurt email → log in dashboard, "Disputes" tab.
2. Verzamel bewijs:
   - Login-events uit Supabase voor die user
   - Email-correspondentie
   - Chapters die gelezen zijn (`chapter_progress`)
3. Upload via Stripe → wacht 7-10 dagen.
4. Hoe dan ook: zet de user op `tier = null` zodra de dispute bevestigd is —
   anders blijven ze toegang houden terwijl wij geen geld hebben.

### Klant vraagt account-verwijdering (AVG art. 17)

Self-service: `/profiel` → "Account verwijderen" → twee-stappen confirm →
endpoint `/api/account/delete` doet de rest.

Als de UI faalt:
```sql
-- Manuele wipe in volgorde
delete from chat_messages where user_id = '<uid>';
delete from chapter_progress where user_id = '<uid>';
delete from questionnaire_responses where user_id = '<uid>';
delete from tool_results where user_id = '<uid>';
delete from sparring_bookings where user_id = '<uid>';
update purchases set user_id = null where user_id = '<uid>';
-- tool_feedback: PII scrubben, anonieme rating + comment bewaren
update tool_feedback set user_id = null, contact_email = null where user_id = '<uid>';
delete from profiles where id = '<uid>';
-- Dan in Supabase dashboard: Auth → Users → delete <uid>
```

## Admin-toegang (/admin/*)

De `/admin/*` routes (o.a. `/admin/feedback`) zijn single-admin: alleen
de user met email gelijk aan `ADMIN_EMAIL` komt erin. `requireAdmin()`
redirect iedereen anders naar `/` (of `/login` als niet ingelogd).

- Env: `ADMIN_EMAIL` in `.env.local` (en Vercel project env). Niet gezet?
  Dan valt de code terug op `andre@8khandboek.nl` — zie `lib/env.ts`.
- Admin overdragen of toevoegen: `ADMIN_EMAIL` aanpassen in Vercel →
  redeploy. Multi-admin vereist een echte `admins`-tabel; voor V1 bewust
  niet gebouwd (één admin volstaat).
- De service-role client (RLS-bypass) is alleen verkrijgbaar als
  return-waarde van `requireAdmin()` — niet standalone importeerbaar.
  Nieuwe admin-pages dus altijd `const { serviceClient } = await requireAdmin()`.

## Content — nieuwe hoofdstukken/tools toevoegen

### Nieuw hoofdstuk

1. `content/chapters/h{NN}.mdx` aanmaken (zie h01-h08 als template).
2. Metadata bovenaan: `title`, `phase`, `pijler`, `read_time_min`.
3. Toevoegen aan `content/chapters.ts` (`CHAPTERS` array, op de juiste
   plek in volgorde).
4. Loader is automatic — geen import nodig.
5. Build local + check `/programma/{id}` in dev.
6. Commit + deploy.

### Nieuwe tool

Pad uit ROADMAP.md (tools-fase 1):
1. `lib/tools/{naam}.ts` — pure-function calculatie + types.
2. `lib/tools/{naam}.test.ts` — unit tests voor edge cases (negatieve
   inputs, division by zero, etc).
3. `app/(portal)/tools/{naam}/page.tsx` — server-side route met intake-flow.
4. `app/(portal)/tools/{naam}/{naam}-tool.tsx` — client-component met
   stepped wizard (zie waardeberekening-tool als template).
5. Toevoegen aan tool-index `/tools/page.tsx`.
6. Premium-gating via `lib/supabase/profile.ts` requireTier helper.
7. Beta-label: amber pill in tool-header tot polish-pass.

## Email-templates aanpassen

Alle templates leven in `lib/resend/templates.ts`:

- `welcomeEmail` — verstuurd na succesvolle signup
- `passwordResetEmail` — branded reset met Supabase-token
- `newsletterWelcomeEmail` — bedankje na footer-signup

Edit in code → preview lokaal via dev `/api/preview/email/{template}` (als
die er nog niet is, maak hem dan even).

## Monitoring & dashboards

Voorlopig (pre-Sentry):

- **Vercel logs**: filter op `[stripe.webhook]`, `[chat]`, `[newsletter]`,
  `[account.delete]` voor de gestructureerde error-logs
- **Stripe dashboard** → Events → Filter `checkout.session.completed` om
  webhook delivery rate te zien
- **Anthropic Console**: spend per dag — als deze > €15/dag, escaleer
- **Resend dashboard**: bounces, complaints, delivered-rate
- **Plausible**: 8khandboek.nl dashboard voor traffic + funnel
- **Supabase dashboard**: Table-Editor voor handmatige interventies

Post-launch toevoegen:
- Sentry voor automatische error-tracking + alerts
- Stripe webhook delivery-monitor (auto-alert bij >2 failures in 1 uur)
- Anthropic-cost-monitor cron-job (zie ai_cost_monitor in v1.1 schema)

## Anthropic spend hard-cap

Hard limit: €500/maand totaal (chat + tools gecombineerd).

Soft alerts via Resend naar Andre:
- 70% (€350) → email
- 85% (€425) → email
- 95% (€475) → email + zet automatisch chat in `degraded` mode (template
  fallback, geen Claude-calls)

Implementatie nog niet live — staat op v1.1 roadmap. Voor nu: handmatig
checken in Anthropic console elke ochtend.

## Backups

- Supabase Pro doet daily backups (7 dagen retentie). Restore via dashboard.
- Voor migraties: altijd `pg_dump` op een snapshot vóór schema-changes.
- Een keer per week: Andre exporteert ook handmatig de kritieke tabellen
  (`profiles`, `purchases`, `chapter_progress`) als CSV naar een lokale
  encrypted drive — zekerheid bij Supabase-uitval.

## Deploy-procedure

Reguliere PR-flow:

1. Feature branch vanaf main.
2. Open PR, Vercel preview-deploy automatisch.
3. Smoke-test preview-URL.
4. Squash-merge naar main → productie-deploy.
5. Verify met Lighthouse-CI (post-launch in CI).

Hotfix:

1. Branch `hotfix/<issue>` van main.
2. Push direct, force Vercel-deploy via dashboard als urgent.
3. Tag in git (`v1.0.x-hotfix`).
