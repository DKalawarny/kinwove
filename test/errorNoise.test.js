import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isNoiseError } from '../src/errorNoise.js';

const FB = 'Mozilla/5.0 (Linux; Android 12; CPH2387 Build/SP1A.210812.016) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/158.0.8127.92 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/590.1.0.55.111;IABMV/1;] FBNV/500';
const IG = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0.0';
const SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const OUR_STACK = 'TypeError: x is undefined\n    at Hero (https://www.kinwove.com/assets/index-abc123.js:1:2345)';

test('noise: opaque Script error and Facebook/Instagram browser errors without our code', () => {
  assert.equal(isNoiseError({ message: 'Script error.', userAgent: FB }), true);
  assert.equal(isNoiseError({ message: 'Script error.', userAgent: SAFARI }), true);
  assert.equal(isNoiseError({ message: 'Error invoking postMessage: Java exception was raised during method invocation', userAgent: FB }), true);
  assert.equal(isNoiseError({ message: "Can't find variable: _AutofillCallbackHandler", stack: 'at global code', userAgent: IG }), true);
});

test('real: anything from our bundle, or any error in a normal browser', () => {
  assert.equal(isNoiseError({ message: 'x is undefined', stack: OUR_STACK, userAgent: FB }), false);
  assert.equal(isNoiseError({ message: 'x is undefined', stack: OUR_STACK, userAgent: SAFARI }), false);
  assert.equal(isNoiseError({ message: 'Failed to fetch', userAgent: SAFARI }), false);
  assert.equal(isNoiseError({}), false);
});
