import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveShortLink } from '../content/bible.js';

test('a short link goes to the chapter study guide, tagged as YouTube', () => {
  assert.equal(resolveShortLink('/romans8'), 'https://www.kinwove.com/bible/romans-8-study-guide?utm_source=youtube&utm_medium=short&utm_campaign=romans8');
  assert.match(resolveShortLink('/John3'), /\/bible\/john-3-study-guide\?/);
  assert.match(resolveShortLink('/1corinthians13'), /\/bible\/1-corinthians-13-study-guide\?.*campaign=1corinthians13$/);
});

test('anything that is not a real book and chapter is left alone', () => {
  for (const p of ['/romans99', '/romans0', '/answers', '/icon192', '/foo3', '/romans-8', '/']) assert.equal(resolveShortLink(p), null, p);
});

import { resolveQuestionLink, QUESTION_LINKS } from '../content/bible.js';
import { ANSWERS_BY_SLUG } from '../content/answers.js';

test('a question Short link goes to its answer page, tagged as a video short', () => {
  assert.equal(resolveQuestionLink('/prayer'), 'https://www.kinwove.com/answers/does-god-answer-prayer?utm_source=video&utm_medium=short&utm_campaign=q-prayer');
  assert.match(resolveQuestionLink('/Doubts/'), /\/answers\/how-can-i-believe-when-i-have-doubts\?/);
});

test('every question Short link points at an answer page that exists', () => {
  for (const [word, slug] of Object.entries(QUESTION_LINKS)) assert.ok(ANSWERS_BY_SLUG[slug], `${word} -> ${slug}`);
});

test('other single words are left alone', () => {
  for (const p of ['/answers', '/bible', '/videos', '/constructor', '/toString', '/romans8', '/']) assert.equal(resolveQuestionLink(p), null, p);
});
