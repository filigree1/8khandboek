-- Tool feedback — beta-feedback per tool (rating + comment + optional contact)
-- Created 2026-05-13
-- Per Andre 2026-05-13 task P1.3.
-- Defaults: enabled on factor-presence tools (Pauliana, Aansprakelijkheid).

create table tool_feedback (
  id uuid primary key default gen_random_uuid(),
  tool_slug text not null,
  user_id uuid references profiles(id) on delete set null,
  rating int check (rating between 1 and 5),
  comment text,
  contact_email text,
  tool_version text default 'v1',
  created_at timestamp with time zone default now()
);

create index tool_feedback_tool_slug_idx
  on tool_feedback (tool_slug, created_at desc);

create index tool_feedback_user_id_idx
  on tool_feedback (user_id);

-- RLS: ingelogde users insert eigen feedback; alleen service-role leest alles
-- (admin-dashboard gebruikt service-role client, geen RLS-pad voor admin nodig).
alter table tool_feedback enable row level security;

create policy "Users can insert own feedback"
  on tool_feedback
  for insert
  with check (auth.uid() = user_id);

create policy "Service role can read all"
  on tool_feedback
  for select
  using (auth.role() = 'service_role');
