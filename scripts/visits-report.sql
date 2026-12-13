-- Page views report (src/pageViews.js). Pacific days, people only (bots left out).
-- Run: supabase db query --linked -f scripts/visits-report.sql
select date(created_at at time zone 'America/Vancouver') as day,
       count(distinct visitor) as people, count(*) as pages,
       count(distinct visitor) filter (where referer ~ 'instagram' or utm_source = 'instagram') as from_instagram,
       count(distinct visitor) filter (where referer ~ 'facebook|fb\.' or utm_source = 'facebook') as from_facebook,
       count(distinct visitor) filter (where referer ~ 'youtube|youtu\.be' or utm_source = 'youtube') as from_youtube,
       count(distinct visitor) filter (where referer ~ 'google|bing|duckduckgo') as from_search,
       count(distinct visitor) filter (where referer ~ 'chatgpt|openai|perplexity|claude') as from_ai
from page_views where not is_bot and created_at > now() - interval '14 days'
group by 1 order by 1 desc;
