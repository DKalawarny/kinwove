// Page view counter (13 Dec 2026). Plausible only ever covered the homepage and
// its script now 404s, so nothing counted visits to /bible, answer pages, etc.
// One row per HTML page a person loads. Kept: path, referring site's host only,
// utm source/campaign, Cloudflare country, a bot flag, and a visitor tag that
// lets us count people per day: a hash of IP + browser under a random salt
// held only in memory and replaced every day, so it cannot be traced back or
// linked across days. No IP, no user agent, no cookie is stored.
import crypto from 'node:crypto';

export const BOT_UA = /bot|crawl|spider|slurp|preview|facebookexternalhit|meta-externalagent|embedly|curl|wget|python|node-fetch|axios|go-http-client|okhttp|headless|playwright|puppeteer|lighthouse|render|uptime|monitor|scan|http-client|java\//i;

// A page a person sees, not a file, API call, or redirect.
export function isPageRequest(method, path, accept) {
  if (method !== 'GET') return false;
  if (path.startsWith('/api/') || path.startsWith('/assets/')) return false;
  if (/\.[a-z0-9]{2,5}$/i.test(path) && !path.endsWith('.html')) return false;
  return String(accept ?? '').includes('text/html');
}

// A question sent to Ask (guest or signed in). Counted as path '/_ask'.
export function isAskRequest(method, path) {
  return method === 'POST' && path === '/api/chat';
}

let salt = { day: '', key: '' };
function dailySalt(now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  if (salt.day !== day) salt = { day, key: crypto.randomBytes(32).toString('hex') };
  return salt.key;
}
export function visitorTag(ip, ua, now) {
  return crypto.createHash('sha256').update(`${dailySalt(now)}|${ip}|${ua}`).digest('hex').slice(0, 16);
}

export function pageViewRow(req) {
  const ua = String(req.headers['user-agent'] ?? '');
  let referer = null;
  try { referer = req.headers.referer ? new URL(req.headers.referer).host.slice(0, 120) : null; } catch { /* bad header */ }
  const cc = String(req.headers['cf-ipcountry'] ?? '').toUpperCase();
  const ip = String(req.headers['cf-connecting-ip'] ?? req.socket?.remoteAddress ?? '');
  const q = req.query ?? {};
  const s = (v, n) => (typeof v === 'string' && v ? v.slice(0, n) : null);
  return {
    path: req.path.slice(0, 200),
    referer,
    utm_source: s(q.utm_source, 60),
    utm_campaign: s(q.utm_campaign, 80),
    country: /^[A-Z]{2}$/.test(cc) ? cc : null,
    is_bot: !ua || BOT_UA.test(ua),
    visitor: visitorTag(ip, ua),
  };
}
