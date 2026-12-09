// kinwove.com/luke-before-christmas (9 Dec 2026): read Luke one chapter a day,
// 1 to 24 December. Built from a real visitor ("doing 1 chapter a day leading to
// Christmas") and another who was "behind". Titles and summaries come from the
// published study notes (public/study/LUK), so nothing here is new AI text.
// No em dashes. Links to existing chapter notes and group study guides.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { shell, esc } from './answers.js';

const SITE = 'https://www.kinwove.com';
const DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'study', 'LUK');
export const LUKE_ADVENT_PATH = '/luke-before-christmas';

function chapters() {
  return Array.from({ length: 24 }, (_, i) => {
    const n = i + 1;
    let j = {};
    try { j = JSON.parse(readFileSync(join(DIR, `${n}.json`), 'utf8')); } catch {}
    return { n, title: j.title || `Luke ${n}`, overview: j.overview || '' };
  });
}

export function renderLukeAdventPage() {
  const canonical = `${SITE}${LUKE_ADVENT_PATH}`;
  const title = 'Read Luke before Christmas: one chapter a day';
  const description =
    'A free Advent reading plan: Luke has 24 chapters, so read one a day from December 1 to 24. Each day has a short summary, study notes and a group study guide.';
  const list = chapters();

  const items = list.map((c) => `
      <li class="lk-day" data-day="${c.n}">
        <div class="lk-date"><span>Dec</span><b>${c.n}</b></div>
        <div class="lk-body">
          <div class="lk-ref">Luke ${c.n}</div>
          <h3>${esc(c.title)}</h3>
          <p>${esc(c.overview)}</p>
          <div class="lk-links">
            <a href="${SITE}/bible/luke-${c.n}">Read the notes</a>
            <a href="${SITE}/bible/luke-${c.n}-study-guide">Group study guide</a>
            <a href="${SITE}/?q=${encodeURIComponent(`Help me understand Luke ${c.n}`)}" rel="nofollow">Ask about it</a>
          </div>
        </div>
      </li>`).join('');

  const bodyHtml = `
    <style>
      .lk-hero{text-align:center;padding:24px 0 8px}
      .lk-kicker{font-family:system-ui,-apple-system,sans-serif;font-size:12px;letter-spacing:.22em;text-transform:uppercase;color:var(--gold);font-weight:700}
      .lk-h1{font-family:'Fraunces',Georgia,serif;font-weight:500;font-size:clamp(32px,5.5vw,48px);line-height:1.08;letter-spacing:-.02em;margin:12px 0 16px}
      .lk-lede{font-size:19px;color:var(--soft);margin:0 auto;max-width:600px}
      .lk-note{background:#fff;border:1px solid rgba(26,17,8,.08);border-radius:16px;padding:16px 20px;margin:28px 0 8px;font-size:16.5px;color:var(--soft)}
      .lk-note b{color:var(--ink)}
      .lk-list{list-style:none;padding:0;margin:24px 0 0;display:grid;gap:12px}
      .lk-day{display:flex;gap:16px;background:#fff;border:1px solid rgba(26,17,8,.07);border-radius:16px;padding:16px 18px}
      .lk-day.today{border-color:var(--gold);box-shadow:0 10px 30px -18px rgba(120,70,20,.5)}
      .lk-date{flex:0 0 52px;text-align:center;font-family:system-ui,-apple-system,sans-serif;color:var(--muted);font-size:12px;text-transform:uppercase;letter-spacing:.1em}
      .lk-date b{display:block;font-family:'Fraunces',Georgia,serif;font-size:28px;color:var(--ink);letter-spacing:0;line-height:1.1}
      .lk-day.today .lk-date b{color:var(--gold)}
      .lk-ref{font-family:system-ui,-apple-system,sans-serif;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--gold)}
      .lk-body h3{font-family:'Fraunces',Georgia,serif;font-weight:500;font-size:20px;margin:2px 0 4px}
      .lk-body p{font-size:16px;line-height:1.55;color:var(--soft);margin:0 0 8px}
      .lk-links{display:flex;flex-wrap:wrap;gap:6px 16px;font-family:system-ui,-apple-system,sans-serif;font-size:13.5px}
      .lk-links a{color:var(--gold);font-weight:600;text-decoration:none}
      .lk-today-tag{display:none;font-family:system-ui,-apple-system,sans-serif;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;background:var(--gold);color:#fff;border-radius:999px;padding:2px 8px;margin-left:8px;vertical-align:2px}
      .lk-day.today .lk-today-tag{display:inline-block}
    </style>

    <section class="lk-hero">
      <div class="lk-kicker">Advent reading plan</div>
      <h1 class="lk-h1">Read Luke before Christmas</h1>
      <p class="lk-lede">Luke has 24 chapters. Read one a day from December 1 to 24, and you will walk the whole story of Jesus, from the angel's promise to the empty tomb, by Christmas Eve.</p>
    </section>

    <div class="lk-note"><b>Behind? Start where you are.</b> Read today's chapter, then catch up when you have a quiet moment. There is no falling behind on this. Each day has short notes, a group study guide if you are reading with others, and you can ask kinwove anything along the way.</div>

    <ol class="lk-list">${items}
    </ol>

    <p style="text-align:center;margin-top:30px"><a class="cta" href="${SITE}/bible/luke">Start with the book of Luke →</a></p>

    <script>
    (function(){
      var d = new Date(); if (d.getMonth() !== 11) return;
      var el = document.querySelector('.lk-day[data-day="' + d.getDate() + '"]'); if (!el) return;
      el.classList.add('today');
      var h = el.querySelector('.lk-ref'); if (h) h.insertAdjacentHTML('beforeend', '<span class="lk-today-tag">Today</span>');
    })();
    </script>
  `;

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description, url: canonical },
    {
      '@context': 'https://schema.org', '@type': 'ItemList', name: 'Luke Advent reading plan',
      itemListElement: list.map((c) => ({
        '@type': 'ListItem', position: c.n, name: `December ${c.n}: Luke ${c.n}, ${c.title}`,
        url: `${SITE}/bible/luke-${c.n}`,
      })),
    },
  ];
  return shell({ title, description, canonical, jsonLd, bodyHtml });
}
