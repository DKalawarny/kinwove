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
  'is-the-resurrection-of-jesus-real': [
    'Could the disciples have just made it up?',
    'What about the theory that Jesus never really died?',
    'If it really happened, what does it change for me?',
  ],
  'why-did-jesus-have-to-die': [
    'Why would a loving God need a sacrifice at all?',
    'What does it mean that Jesus died for me personally?',
    'How do I actually receive what Jesus did?',
  ],
  'why-does-god-feel-so-far-away': [
    "I'm going through something right now and God feels silent. Can I tell you about it?",
    'How do I pray when I feel nothing?',
    "Is it my fault that I can't feel God?",
  ],
  'has-the-bible-been-changed': [
    'Who decided which books made it into the Bible?',
    'Why are there so many different Bible translations?',
    "What about the gospels that didn't make it in?",
  ],
  'what-does-romans-8-28-mean': [
    "Something bad happened to me. How can God work good from it?",
    'Does God cause bad things to happen?',
    'What do I say to a friend who is hurting instead of "everything happens for a reason"?',
  ],
  'how-do-i-forgive-someone-who-hurt-me': [
    "Someone hurt me and I can't let it go. Can I tell you what happened?",
    'Do I have to keep a relationship with someone I forgave?',
    'How do I forgive myself?',
  ],
  'what-happens-when-you-die': [
    'Someone I love just died. Where are they now?',
    'How can I be sure I will go to heaven?',
    'Will we recognize each other in heaven?',
  ],
};
