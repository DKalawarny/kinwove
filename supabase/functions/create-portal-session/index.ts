import Stripe from 'npm:stripe@14';
import { createClient } from 'npm:@supabase/supabase-js@2';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', {
  apiVersion: '2023-10-16',
});

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

const CORS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS });
  }

  try {
    const { return_url } = await req.json().catch(() => ({}));
    // Who is asking comes only from their verified sign-in token, never from the
    // request body: a user_id in the body would let anyone open anyone's billing.
    const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
    const { data: auth } = token ? await supabase.auth.getUser(token) : { data: null };
    const userId = auth?.user?.id;
    if (!userId) {
      return new Response(JSON.stringify({ error: 'Please sign in again.' }), {
        status: 401,
        headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }
    const safeReturn = typeof return_url === 'string' && /^https:\/\/(www\.)?kinwove\.com(\/|$)/.test(return_url)
      ? return_url : 'https://www.kinwove.com/';

    // The customer id lives in profile_secrets (service role only), not profiles.
    const { data: sec, error: secErr } = await supabase
      .from('profile_secrets')
      .select('stripe_customer_id')
      .eq('user_id', userId)
      .maybeSingle();
    if (secErr) throw secErr;

    let customerId: string | undefined = sec?.stripe_customer_id ?? undefined;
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
      // Never paid through Stripe (a gifted plan, or nothing yet): nothing to manage.
      return new Response(JSON.stringify({ error: 'There is no billing on this account to manage.' }), {
        status: 200,
        headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }

    // Create a Stripe Customer Portal session
    // This lets the user update payment method, view invoices, and cancel subscription
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: safeReturn,
    });

    return new Response(JSON.stringify({ url: portalSession.url }), {
      status: 200,
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('create-portal-session error:', err);
    return new Response(JSON.stringify({ error: 'Could not open billing right now. Email hello@kinwove.com for help.' }), {
      status: 500,
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }
});
