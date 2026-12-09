// "Support kinwove" checkout (8 Dec 2026). Any amount, one time or monthly,
// paid to Sarlia Digital Inc. through Stripe Checkout. No products to set up in
// Stripe: the amount is built inline (price_data).
//
// Called from the /support page with the public anon key, or with the signed-in
// person's own access token. Only a verified token links the gift to an account
// (the webhook then sets profiles.supporter_until); the user id is never taken
// from the request body. A guest can give too; nothing unlocks for a guest.
import Stripe from 'npm:stripe@14';
import { createClient } from 'npm:@supabase/supabase-js@2';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', {
  apiVersion: '2023-10-16',
});

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

const SITE = 'https://www.kinwove.com';
const MIN_DOLLARS = 2;     // below this the card fee eats most of it
const MAX_DOLLARS = 2000;  // a typo guard, not a judgement
const PERK_MIN_DOLLARS = 5; // planConfig SUPPORTER_PERK_MIN_DOLLARS: less is a plain thank you

const CORS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function reply(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return reply(405, { error: 'POST only' });

  try {
    const body = await req.json().catch(() => ({}));
    const dollars = Math.round(Number(body.amount));
    const monthly = body.interval === 'month';
    const forChurch = body.who === 'church';
    if (!Number.isFinite(dollars) || dollars < MIN_DOLLARS || dollars > MAX_DOLLARS) {
      return reply(400, { error: `Choose an amount between $${MIN_DOLLARS} and $${MAX_DOLLARS}.` });
    }

    // Who is giving? Only trust a real signed-in token.
    const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
    let userId: string | null = null;
    let email: string | undefined;
    if (token) {
      const { data } = await supabase.auth.getUser(token);
      if (data?.user) { userId = data.user.id; email = data.user.email ?? undefined; }
    }

    let customerId: string | undefined;
    let churchId: string | null = null;
    if (userId) {
      const { data: profile, error: readErr } = await supabase.from('profiles')
        .select('church_id').eq('id', userId).maybeSingle();
      if (readErr) throw readErr;
      churchId = forChurch ? (profile?.church_id ?? null) : null;
      // The Stripe customer id lives in profile_secrets (service role only), not on
      // profiles. Never guess on a failed read: a new customer here would replace a
      // paying subscriber's real one (audit, 9 Dec).
      const { data: sec, error: secErr } = await supabase.from('profile_secrets')
        .select('stripe_customer_id').eq('user_id', userId).maybeSingle();
      if (secErr) throw secErr;
      customerId = sec?.stripe_customer_id ?? undefined;
      if (customerId) {
        // An id saved during sandbox testing does not exist in live mode.
        try {
          const c = await stripe.customers.retrieve(customerId);
          if ((c as { deleted?: boolean }).deleted) customerId = undefined;
        } catch (e) {
          if ((e as { code?: string })?.code === 'resource_missing') customerId = undefined;
          else throw e;
        }
      }
      if (!customerId) {
        const customer = await stripe.customers.create({ email, metadata: { supabase_user_id: userId } });
        customerId = customer.id;
        const { error: wErr } = await supabase.from('profile_secrets')
          .upsert({ user_id: userId, stripe_customer_id: customerId }, { onConflict: 'user_id' });
        if (wErr) console.error('create-support-checkout: could not save customer id', wErr);
      }
    }

    // support_church_id, never church_id: church_id means a Base/Pro plan to the webhook.
    const metadata: Record<string, string> = {
      support: 'true',
      supabase_user_id: userId ?? '',
      who: forChurch ? 'church' : 'person',
      ...(churchId ? { support_church_id: churchId } : {}),
    };

    const name = monthly ? 'Monthly support for kinwove' : 'Support for kinwove';
    const session = await stripe.checkout.sessions.create({
      mode: monthly ? 'subscription' : 'payment',
      // Cards only (Apple Pay and Google Pay are cards): no slow bank debits, so room
      // is only ever given for money that has actually come in.
      payment_method_types: ['card'],
      ...(customerId ? { customer: customerId } : monthly ? {} : { customer_creation: 'always' as const }),
      ...(userId ? { client_reference_id: userId } : {}),
      line_items: [{
        quantity: 1,
        price_data: {
          currency: 'cad',
          unit_amount: dollars * 100,
          product_data: { name, description: 'Paid to Sarlia Digital Inc. (kinwove). Not a registered charity, so not tax deductible at this time.' },
          ...(monthly ? { recurring: { interval: 'month' as const } } : {}),
        },
      }],
      metadata,
      ...(monthly
        ? { subscription_data: { metadata } }
        : { payment_intent_data: { metadata, description: name } }),
      success_url: `${SITE}/support?thanks=1${userId && dollars >= PERK_MIN_DOLLARS ? '&room=1' : ''}${monthly ? '' : '&once=1'}`,
      cancel_url:  `${SITE}/support`,
    });

    return reply(200, { url: session.url });
  } catch (err) {
    console.error('create-support-checkout error:', err);
    return reply(500, { error: 'Something went wrong starting checkout. Nothing was charged.' });
  }
});
