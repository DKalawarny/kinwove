-- Support hardening (9 Dec 2026), from the audit of the 8 Dec support work.
--
-- 1. Church room gets its own end date. supporter_tier ('church' for as long as
--    any room was running) let a $50 church gift be kept at 1000/week forever with
--    $5 gifts. Now: supporter_church_until = how far the church gifts paid; once
--    it passes, the person drops to the 200/week supporter room (supporter_until).
--    supporter_tier was never set on anyone (checked: 0 rows); dropped later, see bottom.
-- 2. support_grants: one row per Stripe checkout session / invoice already
--    turned into room, so Stripe sending the same event twice can't add another
--    31 days. Service role only (RLS on, no policies).
begin;

alter table public.profiles add column if not exists supporter_church_until timestamptz;

create table if not exists public.support_grants (
  id         text primary key,          -- Stripe checkout session id or invoice id
  user_id    uuid not null,
  created_at timestamptz not null default now()
);
alter table public.support_grants enable row level security;

create or replace function public.profiles_lock_authority()
 returns trigger
 language plpgsql
as $function$
begin
  if current_user in ('authenticated', 'anon') then
    if TG_OP = 'INSERT' then
      new.is_admin               := false;
      new.is_premium             := false;
      new.is_verified            := false;
      new.is_pastor              := false;
      new.plan                   := 'free';
      new.supporter_until        := null;
      new.supporter_church_until := null;
      new.gift_expires_at        := null;
    elsif TG_OP = 'UPDATE' then
      if new.is_admin               is distinct from old.is_admin
      or new.is_premium             is distinct from old.is_premium
      or new.is_verified            is distinct from old.is_verified
      or new.is_pastor              is distinct from old.is_pastor
      or new.plan                   is distinct from old.plan
      or new.supporter_until        is distinct from old.supporter_until
      or new.supporter_church_until is distinct from old.supporter_church_until
      or new.gift_expires_at        is distinct from old.gift_expires_at
      then
        raise exception 'These account fields cannot be changed from the app'
          using errcode = '42501';
      end if;
    end if;
  end if;
  return new;
end $function$;

commit;

-- Run ONLY after the code that no longer reads supporter_tier is live (server.js
-- select, webhook): dropping it first would make every plan lookup fail.
-- APPLIED 9 Dec after 685279b was live (lock trigger recreated without it):
alter table public.profiles drop column if exists supporter_tier;
