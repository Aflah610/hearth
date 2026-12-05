-- Adds the feedback table (already included in schema.sql for new setups).
create table if not exists feedback (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references users(id) on delete cascade,
  topic       text not null check (topic in ('bug','idea','safety','data','other')),
  message     text not null,            -- encrypted
  status      text not null default 'new' check (status in ('new','read','done')),
  created_at  timestamptz not null default now()
);
create index if not exists feedback_user_idx on feedback(user_id, created_at desc);
alter table feedback enable row level security;
grant all on table feedback to service_role;
revoke all on table feedback from anon, authenticated;
