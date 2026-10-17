-- H.O.M.E.R cloud persistence.
--
-- The local app deliberately stores heterogeneous records as JSON. Keeping
-- that shape in Postgres lets existing exports move to the cloud without
-- discarding module-specific fields, while user_id + RLS provides the
-- isolation that the single-user SQLite process previously got from macOS.

create extension if not exists pgcrypto;

create table if not exists public.homer_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (char_length(kind) between 1 and 80),
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists homer_records_user_kind_created_idx
  on public.homer_records (user_id, kind, created_at desc);

create table if not exists public.homer_settings (
  user_id uuid not null references auth.users(id) on delete cascade,
  key text not null check (char_length(key) between 1 and 120),
  value jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

create table if not exists public.homer_unique_keys (
  user_id uuid not null references auth.users(id) on delete cascade,
  namespace text not null check (char_length(namespace) between 1 and 80),
  value text not null check (char_length(value) between 1 and 1000),
  record_id uuid not null references public.homer_records(id) on delete cascade,
  primary key (user_id, namespace, value)
);

create table if not exists public.homer_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  payload jsonb not null default '{}'::jsonb,
  state text not null default 'pending',
  due_at timestamptz not null default now(),
  attempts integer not null default 0 check (attempts >= 0),
  lease_until timestamptz,
  last_error text,
  updated_at timestamptz not null default now()
);

create index if not exists homer_tasks_due_idx
  on public.homer_tasks (user_id, state, due_at);

create table if not exists public.homer_audit (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  target text,
  result text not null default 'ok',
  created_at timestamptz not null default now()
);

create index if not exists homer_audit_user_created_idx
  on public.homer_audit (user_id, created_at desc);

create or replace function public.homer_touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists homer_records_touch on public.homer_records;
create trigger homer_records_touch before update on public.homer_records
for each row execute function public.homer_touch_updated_at();

drop trigger if exists homer_settings_touch on public.homer_settings;
create trigger homer_settings_touch before update on public.homer_settings
for each row execute function public.homer_touch_updated_at();

drop trigger if exists homer_tasks_touch on public.homer_tasks;
create trigger homer_tasks_touch before update on public.homer_tasks
for each row execute function public.homer_touch_updated_at();

alter table public.homer_records enable row level security;
alter table public.homer_settings enable row level security;
alter table public.homer_unique_keys enable row level security;
alter table public.homer_tasks enable row level security;
alter table public.homer_audit enable row level security;

create policy "owner records" on public.homer_records
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner settings" on public.homer_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner unique keys" on public.homer_unique_keys
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner tasks" on public.homer_tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner audit" on public.homer_audit
  for select using (auth.uid() = user_id);

grant select, insert, update, delete on public.homer_records to authenticated;
grant select, insert, update, delete on public.homer_settings to authenticated;
grant select, insert, update, delete on public.homer_unique_keys to authenticated;
grant select, insert, update, delete on public.homer_tasks to authenticated;
grant select on public.homer_audit to authenticated;

-- Audit rows are written by trusted server routes with the service role. The
-- browser can read its own history but cannot forge or delete audit evidence.

