import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isPageRequest, pageViewRow, visitorTag, BOT_UA } from '../src/pageViews.js';

const H = 'text/html,application/xhtml+xml';
test('pages count; files, APIs and non-GET do not', () => {
  for (const p of ['/', '/bible/romans-12', '/luke-before-christmas', '/answers/why-suffering', '/privacy.html']) assert.ok(isPageRequest('GET', p, H), p);
  for (const p of ['/api/chat', '/assets/index-abc.js', '/favicon.ico', '/og.png', '/sitemap.xml']) assert.ok(!isPageRequest('GET', p, H), p);
  assert.ok(!isPageRequest('POST', '/', H));
  assert.ok(!isPageRequest('GET', '/', 'application/json'));
});
test('bots flagged, real browsers not', () => {
  const real = ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
    'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/490.0;]'];
  const bots = ['Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 'facebookexternalhit/1.1', 'curl/8.7.1',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0 Safari/537.36', 'Render/1.0', 'python-requests/2.31'];
  for (const u of real) assert.ok(!BOT_UA.test(u), u);
  for (const u of bots) assert.ok(BOT_UA.test(u), u);
});
test('row keeps only host, utm, country; visitor tag stable in a day, changes next day', () => {
  const req = { path: '/bible/romans-12', query: { utm_source: 'instagram', utm_campaign: 'romans' },
    headers: { 'user-agent': 'Mozilla/5.0 iPhone', referer: 'https://l.instagram.com/?u=x&e=y', 'cf-ipcountry': 'us', 'cf-connecting-ip': '1.2.3.4' } };
  const r = pageViewRow(req);
  assert.deepEqual({ ...r, visitor: undefined }, { path: '/bible/romans-12', referer: 'l.instagram.com', utm_source: 'instagram', utm_campaign: 'romans', country: 'US', is_bot: false, visitor: undefined });
  assert.equal(r.visitor, pageViewRow(req).visitor);
  assert.ok(!JSON.stringify(r).includes('1.2.3.4'));
  const a = visitorTag('1.2.3.4', 'x', new Date('2026-12-13T10:00:00Z'));
  assert.equal(a, visitorTag('1.2.3.4', 'x', new Date('2026-12-13T20:00:00Z')));
  assert.notEqual(a, visitorTag('1.2.3.4', 'x', new Date('2026-12-14T01:00:00Z')));
});

test('isAskRequest: only a POST to /api/chat counts as a question', async () => {
  const { isAskRequest } = await import('../src/pageViews.js');
  assert.equal(isAskRequest('POST', '/api/chat'), true);
  assert.equal(isAskRequest('GET', '/api/chat'), false);
  assert.equal(isAskRequest('POST', '/api/guest-grace'), false);
  assert.equal(isAskRequest('POST', '/api/client-error'), false);
});
