// Pure, dependency-free source of truth for the plan/billing logic — the
// "money path." Importable by both the React hooks and the test suite (the
// hooks themselves pull in React + Supabase and can't be unit-tested directly).
//
// The bugs fixed on 2026-06-29 all lived here: paid churches must read as
// having access, and an expired trial must gate AI to 0 (not wall the whole
// dashboard). The tests in test/planConfig.test.js lock these invariants.

// Church trial length. Lives here (not usePlan.js) so the server can import
// it — server.js resolves pastors to their church plan for AI quotas.
export const TRIAL_DAYS = 35;

// Monthly AI question caps by plan (church chat / Bible AI).
// 'expired' = trial ended + unpaid → AI off, rest of dashboard still usable.
export const PLAN_LIMITS = {
  free:              { period: 'weekly',        limit: 50  },  // 50 free questions/week during beta (was 5; Daniel, 3 Nov)
  supporter:         { period: 'weekly',        limit: 200 },  // gave through /support (8 Dec): free plan + more room, see profiles.supporter_until
  supporter_church:  { period: 'weekly',        limit: 1000 },  // gave $50+ as a church through /support (until profiles.supporter_church_until)
  trial:             { period: 'church-trial',  limit: 200 },  // church 5-week trial taste
  premium:           { period: 'monthly',       limit: 200 },  // Individual
  premium_plus:      { period: 'monthly',       limit: 270 },  // Individual Pro
  church_base:       { period: 'monthly',       limit: 250 },  // Church Base
  church_pro:        { period: 'monthly',       limit: 600 },  // Church Pro
  expired:           { period: 'monthly',       limit: 0   },  // gated
};

// Support of at least this much (CAD, one time or monthly) earns the supporter
// room; less is a plain thank you. The webhook and checkout use the same 5.
export const SUPPORTER_PERK_MIN_DOLLARS = 5;
// A church gift of at least this much gives the person who gave supporter_church room.
export const SUPPORTER_CHURCH_MIN_DOLLARS = 50;

// Monthly AI sermon-generation caps.
export const SERMON_PAID_LIMITS = {
  church_base: 250,
  church_pro:  250,
  active:      250, // legacy 'active' rows
  expired:     0,   // gated
};

// Does a church plan currently grant full (paid or in-trial) access?
// Paid church plans always count; trial only while days remain.
// ── Granted plans lapse; bought plans don't ──────────────────────────────────
// Promo codes and gifts set profiles.plan plus a gift_expires_at. Nothing ever
// read that date, so every grant was permanent — fine while the only codes were
// for friends, but gift subscriptions are a paid product, and a bought 3-month
// gift that never ends is revenue quietly walking out the door.
//
// A real Stripe subscriber is the one case that must never be downgraded here:
// their access ends through the webhook when they actually cancel, and they
// carry a stripe_subscription_id. So the absence of that id is what marks a
// plan as granted rather than bought.
export function effectivePersonalPlan(profile) {
  const plan = grantedOrPaidPlan(profile);
  if (plan !== 'free') return plan;
  // Someone who gave through /support gets more room while their gift lasts.
  // Only the Stripe webhook writes supporter_until (locked against the app).
  // Church gifts of $50+ carry their own end date (supporter_church_until):
  // when it passes, the person drops to the supporter room, never kept up by
  // smaller gifts.
  const running = (d) => !!d && new Date(d).getTime() > Date.now();
  if (running(profile?.supporter_church_until)) return 'supporter_church';
  return running(profile?.supporter_until) ? 'supporter' : 'free';
}

// Questions a plan allows per week, so a weekly and a monthly plan can be
// compared (a supporter who is also a pastor gets whichever is bigger).
export function weeklyRoom(plan) {
  const cfg = PLAN_LIMITS[plan] ?? PLAN_LIMITS.free;
  return cfg.period === 'weekly' ? cfg.limit : cfg.limit * 12 / 52;
}

function grantedOrPaidPlan(profile) {
  const plan = profile?.plan ?? 'free';
  if (plan === 'free') return 'free';
  if (profile?.stripe_subscription_id) return plan;   // paying — never lapses here
  const expires = profile?.gift_expires_at;
  if (!expires) return plan;                          // granted with no end date
  return new Date(expires).getTime() < Date.now() ? 'free' : plan;
}

export function churchHasAccess(plan, daysLeft) {
  return plan === 'active'
    || plan === 'church_base'
    || plan === 'church_pro'
    || (plan === 'trial' && daysLeft > 0);
}

// ── Church member seats ──────────────────────────────────────────────────────
// Each church plan includes a member count. Growth beyond it is covered by seat
// blocks — a gentle nudge to the pastor, never a wall in a member's face. Pricing
// scales with size because every member can use the AI, which carries a real cost.
export const CHURCH_MEMBER_LIMITS = {
  church_base: 150,
  church_pro:  400,
  trial:       150,  // trial tastes the Base tier
  active:      400,  // legacy paid rows
};
export const SEAT_BLOCK_SIZE  = 100;  // members per add-on block
export const SEAT_BLOCK_PRICE = 29;   // CAD/mo per block

// Members included in a plan (plus any seat blocks already purchased). 0 = no seats.
export function includedMembers(plan, seatBlocks = 0) {
  const base = CHURCH_MEMBER_LIMITS[plan] ?? 0;
  return base ? base + seatBlocks * SEAT_BLOCK_SIZE : 0;
}

// How many seat blocks the church must add to cover its current size (0 = fine).
export function seatBlocksNeeded(memberCount, plan, seatBlocks = 0) {
  const included = includedMembers(plan, seatBlocks);
  if (!included || memberCount <= included) return 0;
  return Math.ceil((memberCount - included) / SEAT_BLOCK_SIZE);
}
