// The quiet support line (8 Dec 2026): one sentence under an answer that helped,
// never a popup. Shared by the signed-in chat (Chat.jsx) and the guest chat
// (GuestQuestion.jsx). Website only (Apple 3.1.1), never in a heavy conversation,
// at most once a month per browser.

// Once someone brings something heavy into a conversation, it never shows a price
// or an ask again (moved here from Chat.jsx so both chats use the same words).
export const TENDER_RE = /\b(suffering|suffer|grief|grieving|mourn|died|dying|death|funeral|cancer|terminal|divorce|abuse|abused|addict|addiction|relapse|depress|anxious|anxiety|panic|suicid|kill myself|hopeless|worthless|alone|lonely|afraid|scared|terrified|ashamed|shame|guilt|doubt|deconstruct|faith crisis|lost my|walked out|why would god|how can god|is god (even )?(there|real|listening))\b/i;

export const THANKS_RE = /\b(thank(s| you| u)|thx|ty|appreciate (it|this|that)|that helps|this helps|that helped|this helped|so helpful)\b/i;

const KEY = 'kinwove:supportLineAt';
const MONTH = 30 * 24 * 3600 * 1000;

// True (and starts the month) when the line should show now.
export function takeSupportLine({ helped, tender }) {
  if (!helped || tender) return false;
  try {
    if (Date.now() - Number(localStorage.getItem(KEY) || 0) < MONTH) return false;
    localStorage.setItem(KEY, String(Date.now()));
  } catch { return false; }
  return true;
}
