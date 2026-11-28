-- A count of people who come to kinwove from a YouTube video (28 Nov 2026).
--
-- A Short reached 800+ views on 27 Nov and nothing could say whether anyone
-- then typed kinwove.com/romans8. One row per visit to a short link
-- (/romans8, /john3 ...) or to a /bible page that arrives from YouTube
-- (utm_source=youtube or a youtube.com referer). Kept: the path, the short
-- link's campaign, the referring site's host only, the country Cloudflare
-- reports, and whether the visitor looks like a bot. No IP, no full user agent.
--
-- Only the server (service role) reads or writes it: RLS on, no policies.

create table if not exists public.video_visits (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  path       text not null,
  campaign   text,
  referer    text,
  country    text,
  is_bot     boolean not null default false
);

create index if not exists video_visits_created on public.video_visits (created_at desc);

alter table public.video_visits enable row level security;
revoke all on public.video_visits from anon, authenticated;
