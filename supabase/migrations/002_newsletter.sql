-- Newsletter subscribers — voor "het boek" updates vanuit footer-signup
-- Created 2026-05-11

create table newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  source text default 'footer',
  user_id uuid references profiles(id) on delete set null,
  unsubscribed_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

create index newsletter_subscribers_email_idx
  on newsletter_subscribers (email);

-- Public can insert (anonymous signup from marketing footer).
alter table newsletter_subscribers enable row level security;

create policy "Anyone can subscribe"
  on newsletter_subscribers
  for insert
  with check (true);

create policy "Service role can read all"
  on newsletter_subscribers
  for select
  using (auth.role() = 'service_role');
