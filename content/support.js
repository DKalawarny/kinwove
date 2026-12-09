// kinwove.com/support (8 Dec 2026): "Help keep kinwove free".
// Server-rendered like /for-churches. Wording rules: "Support", never "donate"
// (Sarlia Digital is not a charity, nothing is tax deductible); no em dashes;
// signed Danny. Not linked from the iPhone app (Apple 3.1.1); see MePanel/AiLimitWall.
import { shell, esc } from './answers.js';
import { PLAN_LIMITS, SUPPORTER_PERK_MIN_DOLLARS, SUPPORTER_CHURCH_MIN_DOLLARS } from '../src/planConfig.js';

const SITE = 'https://www.kinwove.com';

export function renderSupportPage({ supabaseUrl, anonKey }) {
  const canonical = `${SITE}/support`;
  const title = 'Help keep kinwove free';
  const description =
    'kinwove is a one person start up. Every answer is written live by AI and costs real money. Support any amount, one time or monthly, and keep it free for people looking for Christ.';
  const free = PLAN_LIMITS.free.limit;
  const more = PLAN_LIMITS.supporter.limit;
  const min = SUPPORTER_PERK_MIN_DOLLARS;
  const churchMore = PLAN_LIMITS.supporter_church.limit;
  const churchMin = SUPPORTER_CHURCH_MIN_DOLLARS;
  const ref = (supabaseUrl.match(/https:\/\/([^.]+)\./) || [])[1] || '';

  const bodyHtml = `
    <style>
      .sp-thanks{display:none}
      .sp-row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 18px}
      .sp-row button{flex:1 1 0;min-width:70px;font:inherit;font-size:16px;padding:12px 10px;border-radius:12px;border:1px solid var(--line);background:#fff;color:var(--ink);cursor:pointer}
      .sp-row button.on{border-color:var(--gold);background:var(--cream);font-weight:600}
      .sp-other{display:none;margin:-6px 0 18px}
      .sp-other input{width:100%;font:inherit;font-size:17px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:#fff}
      .sp-label{font-size:12px;letter-spacing:2px;text-transform:uppercase;color:var(--muted);font-weight:700}
      #sp-go{width:100%;border:none;cursor:pointer;font-family:inherit}
      #sp-go[disabled]{opacity:.6;cursor:wait}
      .sp-note{font-size:14px;color:var(--soft);margin:10px 0 0;text-align:center}
      .sp-err{color:#A53F2B;font-size:14px;text-align:center;min-height:1em;margin-top:8px}
      .sp-fine{font-size:13px;color:var(--muted);margin-top:34px;border-top:1px solid var(--line);padding-top:16px}
    </style>

    <div class="sp-thanks" id="sp-thanks">
      <div class="cat">Thank you</div>
      <h1>Thank you. Truly.</h1>
      <div class="answer">Your support keeps kinwove free for the next person who shows up at midnight with a question they have never asked out loud. A receipt is on its way to your email.</div>
      <p id="sp-thanks-room">Your extra room is on your account now.</p>
      <div id="sp-thanks-monthly" style="display:none;margin:22px 0;padding:16px 18px;border:1px solid var(--line);border-radius:14px;background:#fff">
        <div style="font-weight:600;margin-bottom:6px">Want to keep it going?</div>
        <div style="color:var(--soft);font-size:15px;margin-bottom:12px">A small monthly gift keeps kinwove free for the next person, every month, without you having to remember.</div>
        <button type="button" class="cta" id="sp-make-monthly" style="border:none;cursor:pointer;font-family:inherit">Make it monthly →</button>
      </div>
      <p><a class="cta" href="${SITE}/">Back to kinwove →</a></p>
    </div>

    <div id="sp-form">
      <div class="cat">Support kinwove</div>
      <h1>Help keep kinwove free</h1>
      <div class="answer">kinwove is a one person start up. Every answer Ask gives is written live by AI, and every one costs real money to run. Your support keeps it free for people seeking Christ, wherever they are and whatever they can pay.</div>

      <div class="sp-label">I'm giving as</div>
      <div class="sp-row" id="sp-who">
        <button type="button" data-who="person" class="on">Myself</button>
        <button type="button" data-who="church">A church</button>
      </div>

      <div class="answer" id="sp-church" style="display:none">Pastoring is heavy, and most of it happens between Sundays. Somewhere in your church someone is awake at 2am with a question they would never ask out loud, about grief, doubt, a marriage, or whether God is still there. kinwove meets them in that moment, gently and in their own language, and points them back to Scripture and back to you. When your church supports kinwove, you keep that door open for your own people and for anyone in your city who is still looking. And you get room to study, prepare and lead without counting questions.</div>

      <div class="sp-label">How often</div>
      <div class="sp-row" id="sp-when">
        <button type="button" data-when="month" class="on">Monthly</button>
        <button type="button" data-when="once">One time</button>
      </div>

      <div class="sp-label">Amount (CAD)</div>
      <div class="sp-row" id="sp-amt"></div>
      <div class="sp-other" id="sp-other"><input id="sp-other-in" type="number" inputmode="numeric" min="2" max="2000" step="1" placeholder="Amount in dollars"></div>

      <button type="button" class="cta" id="sp-go">Give</button>
      <div class="sp-err" id="sp-err"></div>
      <p class="sp-note" id="sp-room"></p>

      <h2>What it pays for</h2>
      <p>The AI that writes every answer, the servers that keep kinwove running day and night, and the work of bringing it to people in their own language. Nothing about kinwove is behind a paywall, and your support is what keeps it that way.</p>

      <p>Thank you for even reading this far.<br>Danny, who started kinwove</p>

      <div class="sp-fine">
        Payments go to Sarlia Digital Inc., the Canadian company behind kinwove, through Stripe. kinwove is not a registered charity, so support is not tax deductible at this time.
        Monthly support can be cancelled anytime: tap Manage on your kinwove profile, or email <a href="mailto:hello@kinwove.com" style="color:var(--gold)">hello@kinwove.com</a> and we'll cancel it for you.
      </div>
    </div>

    <script>
    (function(){
      var FN = ${JSON.stringify(`${supabaseUrl}/functions/v1/create-support-checkout`)};
      var ANON = ${JSON.stringify(anonKey)};
      var KEY = ${JSON.stringify(`sb-${ref}-auth-token`)};
      var AMOUNTS = { person: [5, 10, 25], church: [50, 100, 150] };
      var st = { who: 'person', when: 'month', amt: 10 };
      var $ = function(id){ return document.getElementById(id); };

      if (/[?&]thanks=1/.test(location.search)) {
        $('sp-form').style.display = 'none'; $('sp-thanks').style.display = 'block';
        if (/[?&]once=1/.test(location.search)) $('sp-thanks-monthly').style.display = 'block';
      }
      $('sp-make-monthly').onclick = function(){
        $('sp-thanks').style.display = 'none'; $('sp-form').style.display = 'block';
        st.when = 'month'; pick('sp-when', 'data-when', 'month'); draw(); window.scrollTo(0, 0);
      };

      // The signed-in kinwove session, if any (supabase-js keeps it here).
      var sess = null, token = null;
      try { sess = JSON.parse(localStorage.getItem(KEY) || 'null'); token = sess && sess.access_token || null; } catch (e) {}
      // An expired token would make the gift a guest gift (no extra room), so
      // refresh it first and store the new session back where the app reads it:
      // the refresh token rotates, and leaving the old one would sign them out.
      function freshToken(){
        if (!sess || !sess.refresh_token || !sess.expires_at || sess.expires_at * 1000 > Date.now() + 60000) return Promise.resolve(token);
        return fetch(${JSON.stringify(`${supabaseUrl}/auth/v1/token?grant_type=refresh_token`)}, {
          method: 'POST', headers: { 'Content-Type': 'application/json', apikey: ANON },
          body: JSON.stringify({ refresh_token: sess.refresh_token }) })
          .then(function(r){ return r.ok ? r.json() : null; })
          .then(function(n){
            if (!n || !n.access_token) return null;
            var merged = Object.assign({}, sess, n, { expires_at: n.expires_at || Math.round(Date.now() / 1000) + (n.expires_in || 3600) });
            try { localStorage.setItem(KEY, JSON.stringify(merged)); } catch (e) {}
            sess = merged; token = n.access_token; return token;
          })
          .catch(function(){ return null; });
      }
      function roomNote(){
        if (st.who === 'church') {
          $('sp-room').innerHTML = 'Thank you for carrying this with us. Your gift keeps kinwove free for people who could never pay for it. A gift of $${churchMin} or more a month gives you ${churchMore.toLocaleString('en-US')} questions a week, room to prepare sermons, lead studies and care for the people who bring you their hardest questions. Giving once instead? The same room is yours for a month.' + (token ? '' : ' <a href="/" style="color:var(--gold)">Sign in first</a> so it lands on your account.');
          return;
        }
        $('sp-room').innerHTML = token
        ? 'Thank you for helping keep kinwove free. What you give lets someone who can’t afford it ask freely. A gift of $${min} or more a month gives you ${more} questions a week instead of ${free}. Giving once instead? The same room is yours for a month.'
        : 'Thank you for helping keep kinwove free. What you give lets someone who can’t afford it ask freely. A gift of $${min} or more a month gives you ${more} questions a week instead of ${free}. Giving once instead? The same room is yours for a month. <a href="/" style="color:var(--gold)">Sign in first</a> so it lands on your account.';
      }
      roomNote();
      if (!token || !/[?&]room=1/.test(location.search)) $('sp-thanks-room').style.display = 'none';

      function pick(row, attr, val){ [].forEach.call($(row).children, function(b){ b.classList.toggle('on', b.getAttribute(attr) === String(val)); }); }
      function drawAmounts(){
        var list = AMOUNTS[st.who];
        $('sp-amt').innerHTML = list.map(function(a){ return '<button type="button" data-amt="'+a+'">$'+a+'</button>'; }).join('') + '<button type="button" data-amt="other">Other</button>';
        if (st.amt !== 'other' && list.indexOf(st.amt) < 0) st.amt = list[1];
        pick('sp-amt', 'data-amt', st.amt); draw();
      }
      function amount(){ return st.amt === 'other' ? Math.round(Number($('sp-other-in').value)) : st.amt; }
      function draw(){
        $('sp-other').style.display = st.amt === 'other' ? 'block' : 'none';
        var a = amount();
        $('sp-go').textContent = a >= 2 ? ('Give $' + a + (st.when === 'month' ? ' a month' : '') + ' →') : 'Give →';
      }
      $('sp-who').onclick = function(e){ var w = e.target.getAttribute('data-who'); if (!w) return; st.who = w; pick('sp-who','data-who',w); $('sp-church').style.display = w === 'church' ? 'block' : 'none'; roomNote(); drawAmounts(); };
      $('sp-when').onclick = function(e){ var w = e.target.getAttribute('data-when'); if (!w) return; st.when = w; pick('sp-when','data-when',w); draw(); };
      $('sp-amt').onclick = function(e){ var a = e.target.getAttribute('data-amt'); if (!a) return; st.amt = a === 'other' ? 'other' : Number(a); pick('sp-amt','data-amt',a); draw(); if (a === 'other') $('sp-other-in').focus(); };
      $('sp-other-in').oninput = draw;

      $('sp-go').onclick = function(){
        var a = amount();
        $('sp-err').textContent = '';
        if (!(a >= 2 && a <= 2000)) { $('sp-err').textContent = 'Choose an amount between $2 and $2000.'; return; }
        $('sp-go').disabled = true; $('sp-go').textContent = 'Opening secure checkout…';
        freshToken()
          .then(function(t){ return fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: 'Bearer ' + (t || ANON) },
            body: JSON.stringify({ amount: a, interval: st.when, who: st.who }) }); })
          .then(function(r){ return r.json(); })
          .then(function(j){ if (j.url) location.href = j.url; else throw new Error(j.error || 'Something went wrong. Nothing was charged.'); })
          .catch(function(err){ $('sp-err').textContent = err.message; $('sp-go').disabled = false; draw(); });
      };
      drawAmounts();
    })();
    </script>
  `;

  return shell({ title, description, canonical, jsonLd: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: title, description, url: canonical }], bodyHtml });
}
