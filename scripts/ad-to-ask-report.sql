-- Of the people each source brought in, how many asked Ask a question the same day?
-- Run: supabase db query --linked -f scripts/ad-to-ask-report.sql   (from ~/kinwove)
-- A person = one visitor tag on one day (tags reset daily). Their source is the
-- utm_source of their first page that day ('none' = came without one).
with first_touch as (
  select distinct on (visitor, (created_at at time zone 'America/Vancouver')::date)
         visitor, (created_at at time zone 'America/Vancouver')::date d, coalesce(utm_source, 'none') src
  from page_views
  where not is_bot and path <> '/_ask' and created_at > now() - interval '14 days'
  order by visitor, (created_at at time zone 'America/Vancouver')::date, created_at
), asked as (
  select distinct visitor, (created_at at time zone 'America/Vancouver')::date d
  from page_views where path = '/_ask' and created_at > now() - interval '14 days'
)
select f.d, f.src, count(*) people, count(a.visitor) asked,
       round(100.0 * count(a.visitor) / count(*), 1) pct_asked
from first_touch f left join asked a using (visitor, d)
group by 1, 2 order by 1 desc, 3 desc;
