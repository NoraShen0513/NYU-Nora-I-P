-- Optional workshop album. Run in a NEW Supabase project dedicated to this prototype.
-- Then create the public stories-media bucket in Storage (6 MB limit).
-- Do not add a secret / service-role key to the front-end.

create table if not exists public.discoveries (
  id uuid primary key,
  qid text not null check (qid in ('hat','food','animal','door','tree','light')),
  caption text not null default '' check (char_length(caption) <= 1000),
  image_path text,
  audio_path text,
  created_at timestamptz not null default now(),
  check (caption <> '' or image_path is not null or audio_path is not null),
  check (image_path is null or image_path = 'uploads/' || id::text || '/image.jpg'),
  check (audio_path is null or audio_path ~ ('^uploads/' || id::text || '/audio\.(webm|m4a|mp3|ogg)$'))
);

alter table public.discoveries enable row level security;
revoke all on public.discoveries from anon, authenticated;
grant select, insert on public.discoveries to anon, authenticated;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='discoveries' and policyname='stories_read') then
    create policy stories_read on public.discoveries for select to anon, authenticated using (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='discoveries' and policyname='stories_add') then
    create policy stories_add on public.discoveries for insert to anon, authenticated with check (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='stories_upload') then
    create policy stories_upload on storage.objects for insert to anon, authenticated
      with check (
        bucket_id = 'stories-media'
        and name ~ '^uploads/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/(image\.jpg|audio\.(webm|m4a|mp3|ogg))$'
      );
  end if;
end $$;

-- Public buckets serve files by URL. No object SELECT / UPDATE / DELETE policy is
-- added for visitors. An owner can remove rows and media through the dashboard.
