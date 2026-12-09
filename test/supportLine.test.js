import { test } from 'node:test';
import assert from 'node:assert';
import { TENDER_RE, THANKS_RE, takeSupportLine } from '../src/supportLine.js';

const store = {};
globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } };

test('a thank-you counts as helped; ordinary questions do not', () => {
  for (const t of ['thank you', 'Thanks so much!', 'thx', 'that helped a lot', 'I appreciate it']) assert.ok(THANKS_RE.test(t), t);
  for (const t of ['What is Lent?', 'Explain John 3:16', 'thanksgiving in the Bible']) assert.ok(!THANKS_RE.test(t), t);
});

test('never after something heavy, and at most once a month', () => {
  assert.ok(TENDER_RE.test('my dad died and I feel alone'));
  assert.equal(takeSupportLine({ helped: true, tender: true }), false);
  assert.equal(takeSupportLine({ helped: false, tender: false }), false);
  assert.equal(takeSupportLine({ helped: true, tender: false }), true);
  assert.equal(takeSupportLine({ helped: true, tender: false }), false); // same month
});
