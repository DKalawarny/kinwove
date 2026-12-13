-- Page views on every kinwove page (13 Dec 2026). See src/pageViews.js.
-- Only the server (service role) reads or writes it: RLS on, no policies.
create table if not exists public.page_views (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  path         text not null,
  referer      text,
  utm_source   text,
  utm_campaign text,
  country      text,
  is_bot       boolean not null default false,
  visitor      text
);
create index if not exists page_views_created on public.page_views (created_at desc);
alter table public.page_views enable row level security;
revoke all on public.page_views from anon, authenticated;
