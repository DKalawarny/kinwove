import { test } from 'node:test';
import assert from 'node:assert';
import { isPersonalQuestion } from '../src/personalQuestion.js';

// Real kinwove questions (qa_cache, 8 Dec 2026) plus the phrasings they stand for.
test('questions that tell the asker\'s own story are never shared', () => {
  for (const q of [
    'my dad died in march and i still havent told anyone at work. i just keep going in and pretending im fine',
    'my son asked did god make tvs',
    'My kid asked who made me my mom not god how to answer',
    'I’ve been deeply hurt by people in my church, especially while serving in leadership.',
    'a year ago my dad died i was not christian at this point but searching',
    'I feel like God abandoned me',
    'my husband wants a divorce what does the bible say',
    "I'm going through a hard time with my faith",
    'I was abused as a child, can I forgive?',
    'x'.repeat(401),
    "I'm pregnant and not married, will God forgive me?",
    "I'm gay, does God still love me?",
    'I am divorced, can I remarry?',
    'I had an abortion years ago',
    'I have cancer and I am scared',
  ]) assert.ok(isPersonalQuestion(q), q);
});

test('general questions are still shared and reused', () => {
  for (const q of [
    'Why do I need Jesus if I’m a good person?',
    'Help me understand Isaiah 50',
    'Help me lead a group study on Genesis 22',
    'Explain John 20:29 in plain, simple language. "Then Jesus told him, “Because you have seen me, you have believed; blessed are those who have not seen and yet have believed.”"',
    'Does God answer prayer?',
    'Am I too far gone for God?',
    'What did Paul say about family and salvation',
    'Is it okay to be angry at God?',
    'How do I forgive someone who hurt me?',
    'What does the Bible say about divorce?',
    'Is being gay a sin?',
    'I am curious what Romans 8 means',
  ]) assert.ok(!isPersonalQuestion(q), q);
});
