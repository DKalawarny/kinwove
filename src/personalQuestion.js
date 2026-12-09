// A question that tells the asker's own story (their family, what happened to
// them, how they feel) is answered fresh and never saved for reuse: the answer
// is about them, and privacy comes before the saving. General questions
// ("why do I need Jesus", "explain John 3:16") are still shared.
const PERSONAL_QUESTION = new RegExp([
  String.raw`\b(my|our)\s+(\w+\s+)?(son|daughter|kids?|child|children|wife|husband|mom|mum|dad|mother|father|parents?|brother|sister|friend|boyfriend|girlfriend|fianc[eé]e?|family|pastor|boss|marriage|ex|grandma|grandpa|grandmother|grandfather|baby|partner|coworker|neighbou?r)\b`,
  String.raw`\b(i'?ve been|i have been|i was|i feel|i felt|happened to me|i lost|i did|i'?m going through|i am going through|my name is|i'?m struggling|i am struggling|i cheated|i was abused|diagnosed)\b`,
  // Who they are or what they are living through, said about themselves (audit, 9 Dec).
  String.raw`\b(i'?m|i am|im)\s+(\w+\s+)?(pregnant|gay|lesbian|bisexual|bi|trans|transgender|queer|divorced|divorcing|separated|widowed|a widow|a widower|engaged|single|unemployed|homeless|sick|ill|dying|in prison|in jail|on probation|addicted|an addict|an alcoholic|sober|in recovery|depressed|suicidal|abused|being abused|cheating|having an affair|in debt|bankrupt|adopted|infertile|disabled|autistic|bipolar)\b`,
  String.raw`\b(i have|i'?ve got|i got)\s+(\w+\s+)?(cancer|hiv|aids|an std|depression|anxiety|ptsd|a miscarriage|an abortion|a record|debt)\b`,
  String.raw`\b(i had|i got)\s+(a|an)\s+(miscarriage|abortion|affair|dui|stillbirth)\b`,
].join('|'), 'i');
export function isPersonalQuestion(text) {
  const t = String(text ?? '').replace(/[\u2018\u2019]/g, "'");
  return t.length > 400 || PERSONAL_QUESTION.test(t);
}
