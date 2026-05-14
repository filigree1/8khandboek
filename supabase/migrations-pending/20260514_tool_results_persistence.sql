-- Tool-result persistence — disclaimer-tracking + versioning + updated_at
-- Created 2026-05-14
-- Per Andre 2026-05-13 task P1.4.
--
-- DEVIATION van de spec-schets: de spec noemde een vers tool_results-schema
-- met kolommen tool_slug / inputs_json / outputs_json. De tabel BESTAAT al
-- (migration 001) met tool_name / inputs / outputs en wordt door save.ts +
-- 6 tool-componenten gebruikt. Kolommen hernoemen = breaking change zonder
-- functioneel voordeel. We behouden de bestaande namen en voegen alleen de
-- vier nieuwe kolommen toe. RLS staat al aan ("Users manage own tools" for
-- all using auth.uid() = user_id) — niet opnieuw nodig.

alter table tool_results
  add column legal_disclaimer_version text,
  add column legal_disclaimer_accepted_at timestamp with time zone,
  add column tool_version text default 'v1',
  add column updated_at timestamp with time zone default now();

-- Index voor de historie-view: per user per tool, nieuwste eerst.
create index tool_results_user_tool_idx
  on tool_results (user_id, tool_name, created_at desc);
