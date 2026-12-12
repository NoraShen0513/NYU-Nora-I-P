-- Run AFTER supabase.sql, in the SQL editor of a dedicated classroom project.
-- Existing rows are preserved. Existing consented public rows remain public.
alter table public.discoveries add column if not exists role_id text;
alter table public.discoveries add column if not exists station_id text not null default 'tandon';
do $$ begin
 if not exists(select 1 from pg_constraint where conrelid='public.discoveries'::regclass and conname='stories_role_length') then
  alter table public.discoveries add constraint stories_role_length check (role_id is null or char_length(role_id)<=60);
 end if;
 if not exists(select 1 from pg_constraint where conrelid='public.discoveries'::regclass and conname='stories_station_length') then
  alter table public.discoveries add constraint stories_station_length check (char_length(station_id) between 1 and 60);
 end if;
end $$;
-- Only explicitly public submissions go to this public table / bucket.
-- Unchecked consent and simulated examples never leave the participant device.
-- This prototype permits public inserts. For unsupervised deployment add an
-- authenticated / rate-limited moderated submission endpoint first.
notify pgrst, 'reload schema';
