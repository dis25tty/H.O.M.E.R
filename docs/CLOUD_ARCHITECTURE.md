# H.O.M.E.R cloud architecture

H.O.M.E.R remains the product and source repository. LifeOS is reference data
only: its confirmed food plan and exercise split are being adapted into
H.O.M.E.R's wellness module.

## Production boundary

- Vercel serves the React PWA and authenticated serverless API.
- Supabase provides owner password authentication and Postgres persistence.
- Every persisted row carries `user_id`; row-level security requires
  `auth.uid() = user_id`.
- `OWNER_EMAILS` is checked by the server in addition to database RLS.
- Gmail secrets and resume originals must move to private Supabase storage;
  they are never placed in the browser bundle.
- Scheduled discovery uses Vercel Cron and `CRON_SECRET`, replacing the local
  always-running worker.
- Configure `HOMER_OWNER_USER_ID` with the owner's Supabase Auth user ID and
  include that user's email in `OWNER_EMAILS`. The cron runs at 02:00 UTC
  (07:30 IST), checks public feeds and configured company boards, and saves
  new jobs as review candidates. It never applies to jobs.
- Local mode queues discovery once per Asia/Kolkata day while H.O.M.E.R is
  running. If the Mac is off, the next launch queues that day's scan.
- Ollama stays local-only. Cloud features must not silently claim that the
  local model is available from Vercel.

## Migration order

1. Create an isolated Supabase project in Mumbai and apply the schema.
2. Add browser password authentication and owner-only server validation.
3. Implement the Supabase record adapter and retain SQLite for local mode.
4. Move job discovery to bounded serverless/cron handlers.
5. Import an explicit local export after showing counts and conflicts.
6. Deploy a separate H.O.M.E.R Vercel project and verify private routes.

The existing LifeOS Supabase project and Vercel deployment are not dependencies
of H.O.M.E.R and must not be modified by this migration.
