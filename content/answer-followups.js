// "Ask what you'd ask next": tap-to-ask follow-up questions on the answer pages
// the question Shorts link to (QUESTION_LINKS in content/bible.js).
// Each one opens kinwove with the question already in the box; the guest still
// taps Ask to send it (?q= never auto-sends, see 92e3f93), so crawlers cost nothing.
// Written as the next thing a real person would ask, in their own words. No em dashes.
export const ANSWER_FOLLOWUPS = {
  'does-god-answer-prayer': [
    "I've prayed for the same thing for years. What do I do now?",
    'How do I know if God is saying no or just not yet?',
    'How do I pray when I have no words left?',
  ],
  'is-it-okay-to-be-angry-at-god': [
    "I'm angry at God about something specific. Can I tell you what happened?",
    'How do I tell God I am angry without walking away from him?',
    'Did anyone in the Bible yell at God?',
  ],
  'what-if-church-hurt-you': [
    'Someone at church hurt me. Can I tell you what happened?',
    'Can I follow Jesus without going back to church?',
    'How do I forgive people who never said sorry?',
  ],
  'why-do-i-need-jesus-if-im-a-good-person': [
    'What does a relationship with God actually look like day to day?',
    'What about good people who never heard of Jesus?',
    'How do I start if I have never been religious?',
  ],
  'am-i-too-far-gone-for-god': [
    "I've done something I can't stop thinking about. Can God forgive that?",
    "Why don't I feel forgiven even after I ask?",
    'How do I come back to God after years away?',
  ],
  'why-does-god-allow-suffering': [
    "I'm going through something hard right now. Where is God in it?",
    'Why do innocent kids suffer?',
    'How do I help a friend who is suffering?',
  ],
  'what-is-the-unforgivable-sin': [
    "I'm scared I've committed the unforgivable sin. What do I do?",
    'I keep having bad thoughts about God. Does that count?',
    'How can I be sure God has forgiven me?',
  ],
  'how-can-i-believe-when-i-have-doubts': [
    'What do I do when my doubts will not go away?',
    'Is there real evidence that Jesus rose from the dead?',
    'How do I tell my church I am doubting?',
  ],
};
