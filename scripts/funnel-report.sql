-- The one number to watch: of the people who came each day, how many asked
-- and how many signed up. Run from ~/kinwove:
--   supabase db query --linked -f ~/kinwove-visits/scripts/funnel-report.sql
-- People = visitor tags per day (they reset daily), bots excluded.
with days as (
  select generate_series((now() at time zone 'America/Vancouver')::date - 13,
                         (now() at time zone 'America/Vancouver')::date, '1 day')::date d
), came as (
  select (created_at at time zone 'America/Vancouver')::date d,
         count(distinct visitor) people,
         count(distinct visitor) filter (where utm_source in ('fb','facebook','ig','instagram') or referer ~* 'facebook|instagram') from_fb_ig
  from page_views where not is_bot and path <> '/_ask' and created_at > now() - interval '15 days' group by 1
), asked as (
  select (created_at at time zone 'America/Vancouver')::date d, count(distinct visitor) asked
  from page_views where path = '/_ask' and created_at > now() - interval '15 days' group by 1
), joined as (
  select (created_at at time zone 'America/Vancouver')::date d, count(*) signups
  from profiles where not coalesce(is_system_account, false) and created_at > now() - interval '15 days' group by 1
)
select days.d, coalesce(people, 0) people, coalesce(from_fb_ig, 0) from_fb_ig,
       coalesce(asked, 0) asked, coalesce(signups, 0) signups,
       case when people > 0 then round(100.0 * coalesce(asked, 0) / people, 1) end pct_asked
from days left join came using (d) left join asked using (d) left join joined using (d)
order by days.d desc;
