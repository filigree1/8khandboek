-- Het €8K Handboek — initial schema
-- Created 2026-05-10

-- Profiles uitbreiding op auth.users (chat-metering velden toegevoegd)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  tier text check (tier in ('basis', 'premium')),
  stripe_customer_id text,
  pace_choice text check (pace_choice in ('snelheid', 'verdieping', 'reflectie')),
  onboarding_completed boolean default false,
  -- Chat metering (lifetime quota + daily cap, ratelimit + upsell logic)
  chat_questions_used int default 0,
  chat_questions_limit int default 100,
  chat_extra_questions_purchased int default 0,
  daily_chat_count int default 0,
  daily_chat_reset_date date default current_date,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Aankopen (tier + bundles voor extra chat-vragen)
create table purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  product_type text check (product_type in ('tier_basis', 'tier_premium', 'tier_upgrade', 'chat_bundle')) not null,
  amount_cents int not null,
  questions_purchased int default 0,
  stripe_session_id text unique,
  stripe_payment_intent_id text,
  status text check (status in ('pending', 'paid', 'refunded')) default 'pending',
  created_at timestamp with time zone default now()
);

-- Intake-vragenlijst (conditional/branching)
create table questionnaire_responses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  responses jsonb not null,
  routing_result jsonb,
  zone_diagnosis text,
  recommended_chapters text[],
  recommended_pace text check (recommended_pace in ('snelheid', 'verdieping', 'reflectie')),
  completed_at timestamp with time zone default now()
);

-- Hoofdstuk voortgang
create table chapter_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  chapter_id text not null,
  status text check (status in ('niet_begonnen', 'mee_bezig', 'gelezen')) default 'niet_begonnen',
  reflection text,
  share_reflection_with_andre boolean default false,
  last_viewed timestamp with time zone default now(),
  unique(user_id, chapter_id)
);

-- Tool resultaten
create table tool_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  tool_name text not null,
  inputs jsonb not null,
  outputs jsonb not null,
  created_at timestamp with time zone default now()
);

-- Chat berichten
create table chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  conversation_id uuid not null,
  role text check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamp with time zone default now()
);

create index chat_messages_user_conversation_idx
  on chat_messages (user_id, conversation_id, created_at);

-- Sparring bookings (Tier Premium)
create table sparring_bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  scheduled_at timestamp with time zone,
  calendly_event_uri text,
  status text check (status in ('te_plannen', 'gepland', 'voltooid', 'gemist')) default 'te_plannen',
  notes text,
  created_at timestamp with time zone default now()
);

-- Anonieme leads (alleen via email-capture in chat-widget; landing zelf heeft geen widget meer)
create table leads (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  source text,
  questions_asked int default 0,
  created_at timestamp with time zone default now()
);

-- ---------- RLS ----------
alter table profiles enable row level security;
alter table purchases enable row level security;
alter table questionnaire_responses enable row level security;
alter table chapter_progress enable row level security;
alter table tool_results enable row level security;
alter table chat_messages enable row level security;
alter table sparring_bookings enable row level security;

create policy "Users see own profile" on profiles for select using (auth.uid() = id);
create policy "Users update own profile" on profiles for update using (auth.uid() = id);
create policy "Users see own purchases" on purchases for select using (auth.uid() = user_id);
create policy "Users see own questionnaire" on questionnaire_responses for select using (auth.uid() = user_id);
create policy "Users insert own questionnaire" on questionnaire_responses for insert with check (auth.uid() = user_id);
create policy "Users manage own progress" on chapter_progress for all using (auth.uid() = user_id);
create policy "Users manage own tools" on tool_results for all using (auth.uid() = user_id);
create policy "Users manage own chats" on chat_messages for all using (auth.uid() = user_id);
create policy "Users see own bookings" on sparring_bookings for select using (auth.uid() = user_id);

-- ---------- Triggers ----------
-- Auto-update updated_at op profiles
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on profiles
  for each row execute function set_updated_at();

-- Reset daily_chat_count als dag is gewisseld (uitgevoerd in app-logic of via cron)
create or replace function reset_daily_chat_count(p_user_id uuid)
returns void as $$
begin
  update profiles
  set daily_chat_count = 0,
      daily_chat_reset_date = current_date
  where id = p_user_id
    and daily_chat_reset_date < current_date;
end;
$$ language plpgsql security definer;
