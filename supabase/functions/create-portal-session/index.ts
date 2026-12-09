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

    const { data: profile } = await supabase
      .from('profiles')
      .select('stripe_customer_id')
      .eq('id', userId)
      .maybeSingle();

    const customerId = profile?.stripe_customer_id;

    if (!customerId) {
      // A gifted or promo plan was never paid through Stripe: nothing to manage.
      return new Response(JSON.stringify({ error: 'Your plan was a gift, so there is no billing to manage.' }), {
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
