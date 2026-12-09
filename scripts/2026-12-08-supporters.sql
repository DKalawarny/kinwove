-- "Support kinwove" (8 Dec 2026): people who give get more room to ask.
--
-- supporter_until: while it is in the future, a person on the free plan gets the
-- 'supporter' weekly cap (planConfig.js PLAN_LIMITS.supporter) instead of 50.
-- Only the Stripe webhook (service role) writes it:
--   one-time gift  -> extended by 31 days from the later of now / current value
--   monthly support -> set to the paid period's end + 3 days on every renewal,
--                      so a cancelled or failed card simply runs out.
--
-- The lock trigger is extended so a signed-in person cannot write it (or
-- gift_expires_at, which was never protected: anyone could have pushed their
-- own promo grant's end date out) from the app.

alter table public.profiles add column if not exists supporter_until timestamptz;

create or replace function public.profiles_lock_authority()
 returns trigger
 language plpgsql
as $function$
begin
  if current_user in ('authenticated', 'anon') then
    if TG_OP = 'INSERT' then
      -- a fresh profile may never arrive already elevated
      new.is_admin        := false;
      new.is_premium      := false;
      new.is_verified     := false;
      new.is_pastor       := false;
      new.plan            := 'free';
      new.supporter_until := null;
      new.gift_expires_at := null;
    elsif TG_OP = 'UPDATE' then
      if new.is_admin        is distinct from old.is_admin
      or new.is_premium      is distinct from old.is_premium
      or new.is_verified     is distinct from old.is_verified
      or new.is_pastor       is distinct from old.is_pastor
      or new.plan            is distinct from old.plan
      or new.supporter_until is distinct from old.supporter_until
      or new.gift_expires_at is distinct from old.gift_expires_at
      then
        raise exception 'These account fields cannot be changed from the app'
          using errcode = '42501';
      end if;
    end if;
  end if;
  return new;
end $function$;
