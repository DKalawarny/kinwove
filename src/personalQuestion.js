// A question that tells the asker's own story (their family, what happened to
// them, how they feel) is answered fresh and never saved for reuse: the answer
// is about them, and privacy comes before the saving. General questions
// ("why do I need Jesus", "explain John 3:16") are still shared.
const PERSONAL_QUESTION = new RegExp([
  String.raw`\b(my|our)\s+(\w+\s+)?(son|daughter|kids?|child|children|wife|husband|mom|mum|dad|mother|father|parents?|brother|sister|friend|boyfriend|girlfriend|fianc[eé]e?|family|pastor|boss|marriage|ex|grandma|grandpa|grandmother|grandfather|baby|partner|coworker|neighbou?r)\b`,
  String.raw`\b(i'?ve been|i have been|i was|i feel|i felt|happened to me|i lost|i did|i'?m going through|i am going through|my name is|i'?m struggling|i am struggling|i cheated|i was abused|diagnosed)\b`,
].join('|'), 'i');
export function isPersonalQuestion(text) {
  const t = String(text ?? '').replace(/[\u2018\u2019]/g, "'");
  return t.length > 400 || PERSONAL_QUESTION.test(t);
}
