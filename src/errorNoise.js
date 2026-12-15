// Client errors we can't act on, so they're logged but never emailed.
// - "Script error." is the browser hiding a cross-origin script's error: no
//   message, no stack, nothing to fix.
// - Inside Facebook/Instagram's in-app browser, their own injected scripts
//   throw constantly. Those errors carry no frame from our bundle (/assets/).
// An error whose stack DOES point into /assets/ is ours and still emails.
const IN_APP = /FB_IAB|FBAN|FBAV|Instagram/i;

export function isNoiseError({ message = '', stack = '', userAgent = '' } = {}) {
  const ours = /\/assets\//.test(String(stack));
  if (/^\s*Script error\.?\s*$/i.test(String(message)) && !ours) return true;
  if (IN_APP.test(String(userAgent)) && !ours) return true;
  return false;
}
