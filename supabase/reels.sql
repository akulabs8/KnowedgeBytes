-- KnowledgeBytes reels: run once in the Supabase dashboard → SQL Editor → New query → Run.
-- Safe to re-run.

-- 1. One row per published reel. Videos and posters live in the "reels" storage bucket.
create table if not exists public.reels (
  id              text primary key,              -- slug, e.g. "raft-leader-election"
  title           text not null,
  topic           text,
  source_label    text not null,                 -- e.g. "en.wikipedia.org"
  source_url      text,
  accent          text default '#38BDF8',
  duration_sec    real,
  video_path      text not null,                 -- path inside the bucket, e.g. "raft/reel.mp4"
  poster_path     text,
  scenes          jsonb not null default '[]',   -- [{start, end, narration, quotes: [..]}]
  quotes_checked  int,
  quotes_found    int,
  published       boolean not null default true,
  created_at      timestamptz not null default now()
);

-- 1b. Series (Part 1/3 ...). Added later; safe on an existing table.
alter table public.reels add column if not exists series_id text;
alter table public.reels add column if not exists series_title text;
alter table public.reels add column if not exists series_part int;
alter table public.reels add column if not exists series_total int;

-- 2. The app (anon key) may only READ published reels. Writes come from the Studio,
--    which uses the service_role key kept in a local .env and bypasses RLS.
alter table public.reels enable row level security;
drop policy if exists "Published reels are public" on public.reels;
create policy "Published reels are public" on public.reels
  for select to anon, authenticated using (published);

-- 3. Public bucket: anyone with a file's URL can stream it; nobody can list or upload with the anon key.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('reels', 'reels', true, 52428800, array['video/mp4', 'image/jpeg'])
on conflict (id) do update set public = true;
