-- Hearth database schema (Supabase / Postgres)
-- Run in Supabase: SQL Editor → New query → paste → Run.
--
-- Security model:
--   * RLS is enabled on every table with NO policies, so the public anon key
--     can read/write nothing. Only our server (service role key) has access,
--     and it checks the Pi session first.
--   * Sensitive text (answers, messages) is AES-256-GCM encrypted by the app
--     before it is stored (see lib/crypto.ts).
--   * Deleting a user cascades to all of their mental health data.

create extension if not exists "pgcrypto";

-- Users -----------------------------------------------------------------
create table if not exists users (
  id            uuid primary key default gen_random_uuid(),
  pi_uid        text not null unique,
  pi_username   text not null,          -- never shown to other users
  nickname      text not null,          -- anonymous name shown in Peer Connect
  is_listener   boolean not null default false,
  listener_trained_at timestamptz,
  is_psychologist boolean not null default false,
  created_at    timestamptz not null default now(),
  last_seen_at  timestamptz not null default now()
);

-- Screenings ------------------------------------------------------------
create table if not exists assessments (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references users(id) on delete cascade,
  problem     text not null,
  screening   text not null,            -- phq9, gad7, pss10 ...
  answers     text not null,            -- encrypted JSON
  score       int  not null,
  level       text not null check (level in ('minimal','mild','moderate','severe')),
  crisis      boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists assessments_user_idx on assessments(user_id, created_at desc);

-- Psychologists (Week 3) -------------------------------------------------
create table if not exists psychologists (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null unique references users(id) on delete cascade,
  name          text not null,
  bio           text not null default '',
  specialities  text[] not null default '{}',
  languages     text[] not null default '{English}',
  price_pi      numeric(12,4) not null check (price_pi > 0),
  active        boolean not null default true,
  created_at    timestamptz not null default now()
);

-- Payments (all Pi) -----------------------------------------------------
create table if not exists payments (
  id             uuid primary key default gen_random_uuid(),
  pi_payment_id  text not null unique,
  user_id        uuid references users(id) on delete set null,
  amount         numeric(12,4) not null,
  purpose        text not null,         -- test | session | agent-plan | tip
  status         text not null default 'approved'
                 check (status in ('approved','completed','cancelled','failed')),
  txid           text,
  created_at     timestamptz not null default now(),
  completed_at   timestamptz
);

create table if not exists bookings (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references users(id) on delete cascade,
  psychologist_id  uuid not null references psychologists(id) on delete cascade,
  starts_at        timestamptz not null,
  status           text not null default 'pending'
                   check (status in ('pending','confirmed','completed','cancelled','no_show')),
  payment_id       uuid references payments(id),
  created_at       timestamptz not null default now()
);

-- Peer Connect (Week 3) ---------------------------------------------------
create table if not exists chats (
  id          uuid primary key default gen_random_uuid(),
  user_a      uuid references users(id) on delete cascade,   -- talker
  user_b      uuid references users(id) on delete cascade,   -- listener (null while waiting)
  status      text not null default 'waiting'
              check (status in ('waiting','active','ended','escalated')),
  created_at  timestamptz not null default now(),
  ended_at    timestamptz
);

create table if not exists messages (
  id          uuid primary key default gen_random_uuid(),
  chat_id     uuid not null references chats(id) on delete cascade,
  sender      uuid references users(id) on delete cascade,
  text        text not null,            -- encrypted
  flagged     boolean not null default false,
  created_at  timestamptz not null default now()
);

create table if not exists reports (
  id          uuid primary key default gen_random_uuid(),
  chat_id     uuid not null references chats(id) on delete cascade,
  reporter    uuid references users(id) on delete cascade,
  reason      text not null,
  reviewed_by uuid references psychologists(id),
  reviewed_at timestamptz,
  created_at  timestamptz not null default now()
);

-- Daily check-ins + streaks (Week 2) -----------------------------------
create table if not exists checkins (
  id       uuid primary key default gen_random_uuid(),
  user_id  uuid not null references users(id) on delete cascade,
  mood     smallint not null check (mood between 1 and 5),
  date     date not null default current_date,
  unique (user_id, date)
);

-- AI agent plans (Week 2) ------------------------------------------------
create table if not exists agent_subscriptions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references users(id) on delete cascade,
  problem       text not null,
  plan          text not null default 'monthly',
  trial_ends_at timestamptz,
  active_until  timestamptz,
  created_at    timestamptz not null default now(),
  unique (user_id, problem)
);

-- Feedback from users -------------------------------------------------------
create table if not exists feedback (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references users(id) on delete cascade,
  topic       text not null check (topic in ('bug','idea','safety','data','other')),
  message     text not null,            -- encrypted
  status      text not null default 'new' check (status in ('new','read','done')),
  created_at  timestamptz not null default now()
);
create index if not exists feedback_user_idx on feedback(user_id, created_at desc);

-- Lock everything down ---------------------------------------------------
alter table users               enable row level security;
alter table assessments         enable row level security;
alter table psychologists       enable row level security;
alter table payments            enable row level security;
alter table bookings            enable row level security;
alter table chats               enable row level security;
alter table messages            enable row level security;
alter table reports             enable row level security;
alter table checkins            enable row level security;
alter table agent_subscriptions enable row level security;
alter table feedback            enable row level security;

-- API access: our server only --------------------------------------------
-- The project is created with "grant API access to new tables" OFF, so the
-- public anon key and logged-in Supabase users get nothing. Only the
-- service role (used by our API routes) can reach these tables.
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
revoke all on all tables in schema public from anon, authenticated;
