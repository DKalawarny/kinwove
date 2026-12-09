-- Church support (8 Dec 2026): a church gift of $50+ gives the person who gave
-- 'supporter_church' room (planConfig) instead of 'supporter'. Written only by the
-- Stripe webhook; locked against the app like supporter_until.
alter table public.profiles add column if not exists supporter_tier text
  check (supporter_tier is null or supporter_tier in ('person', 'church'));

create or replace function public.profiles_lock_authority()
 returns trigger
 language plpgsql
as $function$
begin
  if current_user in ('authenticated', 'anon') then
    if TG_OP = 'INSERT' then
      new.is_admin        := false;
      new.is_premium      := false;
      new.is_verified     := false;
      new.is_pastor       := false;
      new.plan            := 'free';
      new.supporter_until := null;
      new.supporter_tier  := null;
      new.gift_expires_at := null;
    elsif TG_OP = 'UPDATE' then
      if new.is_admin        is distinct from old.is_admin
      or new.is_premium      is distinct from old.is_premium
      or new.is_verified     is distinct from old.is_verified
      or new.is_pastor       is distinct from old.is_pastor
      or new.plan            is distinct from old.plan
      or new.supporter_until is distinct from old.supporter_until
      or new.supporter_tier  is distinct from old.supporter_tier
      or new.gift_expires_at is distinct from old.gift_expires_at
      then
        raise exception 'These account fields cannot be changed from the app'
          using errcode = '42501';
      end if;
    end if;
  end if;
  return new;
end $function$;
