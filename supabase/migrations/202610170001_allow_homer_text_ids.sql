-- Local HOMER records and tasks use stable, meaningful identifiers as well as
-- generated UUIDs. Preserve both forms in the cloud adapter.

alter table public.homer_unique_keys
  drop constraint if exists homer_unique_keys_record_id_fkey;

alter table public.homer_records
  alter column id drop default,
  alter column id type text using id::text;

alter table public.homer_unique_keys
  alter column record_id type text using record_id::text;

alter table public.homer_unique_keys
  add constraint homer_unique_keys_record_id_fkey
  foreign key (record_id) references public.homer_records(id) on delete cascade;

alter table public.homer_tasks
  alter column id drop default,
  alter column id type text using id::text;
