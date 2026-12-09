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
      main{max-width:none;padding:0 0 64px}
      .sp{max-width:1060px;margin:0 auto;padding:0 20px}
      .sp-thanks{display:none;max-width:640px;margin:0 auto;padding:48px 20px 0}
      .sp-hero{text-align:center;padding:56px 0 36px;max-width:720px;margin:0 auto}
      .sp-kicker{font-family:system-ui,-apple-system,sans-serif;font-size:12px;letter-spacing:.22em;text-transform:uppercase;color:var(--gold);font-weight:700}
      .sp-h1{font-family:'Fraunces',Georgia,serif;font-weight:500;font-size:clamp(36px,6vw,56px);line-height:1.05;letter-spacing:-.02em;margin:14px 0 18px;font-variation-settings:"opsz" 120}
      .sp-lede{font-size:20px;line-height:1.6;color:var(--soft);margin:0}
      .sp-grid{display:grid;grid-template-columns:minmax(0,1fr) 420px;gap:48px;align-items:start}
      .sp-card{background:#fff;border:1px solid rgba(26,17,8,.08);border-radius:22px;padding:26px;box-shadow:0 24px 60px -28px rgba(80,50,20,.35),0 2px 8px rgba(26,17,8,.04);position:sticky;top:20px}
      .sp-label{font-family:system-ui,-apple-system,sans-serif;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);font-weight:700;margin:0 0 8px}
      .sp-seg{display:flex;background:var(--cream);border-radius:999px;padding:4px;margin:0 0 18px}
      .sp-seg button{flex:1;font-family:system-ui,-apple-system,sans-serif;font-size:14.5px;font-weight:600;padding:10px 8px;border:none;border-radius:999px;background:transparent;color:var(--soft);cursor:pointer;transition:background .15s,color .15s}
      .sp-seg button.on{background:var(--ink);color:#F5EDD8;box-shadow:0 2px 6px rgba(26,17,8,.18)}
      .sp-amts{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 14px}
      .sp-amts button{font-family:'Fraunces',Georgia,serif;font-size:19px;padding:13px 4px;border-radius:14px;border:1.5px solid rgba(26,17,8,.12);background:#fff;color:var(--ink);cursor:pointer;transition:border-color .15s,background .15s}
      .sp-amts button[data-amt="other"]{font-family:system-ui,-apple-system,sans-serif;font-size:14px;font-weight:600}
      .sp-amts button:hover{border-color:var(--gold)}
      .sp-amts button.on{border-color:var(--gold);background:#FBF1E1;color:#8E5528;font-weight:600}
      .sp-other{display:none;margin:0 0 14px}
      .sp-other input{width:100%;box-sizing:border-box;font:inherit;font-size:18px;padding:12px 14px;border:1.5px solid rgba(26,17,8,.12);border-radius:14px;background:#fff}
      .sp-other input:focus{outline:none;border-color:var(--gold)}
      #sp-go{display:block;width:100%;border:none;cursor:pointer;font-family:system-ui,-apple-system,sans-serif;font-size:16.5px;font-weight:700;padding:16px;border-radius:999px;background:var(--ink);color:#F5EDD8;margin:6px 0 0;transition:transform .1s,background .15s}
      #sp-go:hover{background:#2c1f12}
      #sp-go:active{transform:scale(.99)}
      #sp-go[disabled]{opacity:.6;cursor:wait}
      .sp-err{color:#A53F2B;font-size:14px;text-align:center;min-height:0;margin-top:8px}
      .sp-perk{display:flex;gap:10px;align-items:flex-start;font-size:15px;line-height:1.55;color:var(--soft);background:var(--parch);border-radius:14px;padding:14px 16px;margin:16px 0 0}
      .sp-perk svg{flex:0 0 14px;margin-top:5px}
      .sp-perk a{color:var(--gold);font-weight:600}
      .sp-secure{font-family:system-ui,-apple-system,sans-serif;font-size:12.5px;color:var(--muted);text-align:center;margin-top:14px}
      .sp-story h2{font-family:'Fraunces',Georgia,serif;font-weight:500;font-size:26px;margin:0 0 10px;letter-spacing:-.01em}
      .sp-story p{color:var(--soft);margin:0 0 18px}
      .sp-church{font-size:19px;line-height:1.65;color:var(--soft);border-left:3px solid var(--gold);padding:2px 0 2px 20px;margin:0 0 30px}
      .sp-points{list-style:none;padding:0;margin:0 0 34px;display:grid;gap:14px}
      .sp-points li{display:flex;gap:14px;align-items:flex-start;background:#fff;border:1px solid rgba(26,17,8,.07);border-radius:16px;padding:16px 18px}
      .sp-points .ic{flex:0 0 34px;height:34px;border-radius:50%;background:#FBF1E1;display:flex;align-items:center;justify-content:center}
      .sp-points b{display:block;font-family:'Fraunces',Georgia,serif;font-weight:500;font-size:18px;color:var(--ink)}
      .sp-points span{font-size:16px;color:var(--soft);line-height:1.5}
      .sp-sign{font-style:italic}
      .sp-sign span{display:block;font-style:normal;font-family:'Fraunces',Georgia,serif;color:var(--ink);font-size:19px;margin-top:4px}
      .sp-fine{font-family:system-ui,-apple-system,sans-serif;font-size:12.5px;line-height:1.6;color:var(--muted);max-width:720px;margin:48px auto 0;text-align:center;border-top:1px solid rgba(26,17,8,.1);padding-top:20px}
      .sp-fine a{color:var(--gold)}
      @media (max-width:880px){
        .sp-grid{grid-template-columns:1fr;gap:34px}
        .sp-card{position:static;padding:22px 18px;order:-1}
        .sp-hero{padding:36px 0 26px}
        .sp-lede{font-size:18px}
      }
    </style>

    <div class="sp-thanks" id="sp-thanks">
      <div class="sp-kicker">Thank you</div>
      <h1 class="sp-h1" style="margin-top:12px">Thank you. Truly.</h1>
      <p class="sp-lede">Your support keeps kinwove free for the next person who shows up at midnight with a question they have never asked out loud. A receipt is on its way to your email.</p>
      <p id="sp-thanks-room" class="sp-perk"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="#B8733A" d="M12 1 L13.4 9.6 L22 11 L13.4 12.4 L12 23 L10.6 12.4 L2 11 L10.6 9.6 Z"/></svg><span>Your extra room is on your account now.</span></p>
      <div id="sp-thanks-monthly" class="sp-card" style="display:none;position:static;margin:26px 0">
        <h2 style="font-family:'Fraunces',Georgia,serif;font-weight:500;font-size:24px;margin:0 0 6px">Want to keep it going?</h2>
        <p style="color:var(--soft);font-size:16.5px;margin:0 0 16px">A small monthly gift keeps kinwove free for the next person, every month, without you having to remember.</p>
        <button type="button" id="sp-make-monthly" style="display:block;width:100%;border:none;cursor:pointer;font-family:system-ui,-apple-system,sans-serif;font-size:16px;font-weight:700;padding:15px;border-radius:999px;background:var(--ink);color:#F5EDD8">Make it monthly →</button>
      </div>
      <p><a class="cta" href="${SITE}/">Back to kinwove →</a></p>
    </div>

    <div class="sp" id="sp-form">
      <section class="sp-hero">
        <div class="sp-kicker">Support kinwove</div>
        <h1 class="sp-h1">Help keep kinwove free</h1>
        <p class="sp-lede" id="sp-lede">kinwove is a one person start up. Every answer Ask gives is written live by AI, and every one costs real money to run. Your support keeps it free for people seeking Christ, wherever they are and whatever they can pay.</p>
      </section>

      <div class="sp-grid">
        <div class="sp-story">
          <div class="sp-church" id="sp-church" style="display:none">Pastoring is heavy, and most of it happens between Sundays. Somewhere in your church someone is awake at 2am with a question they would never ask out loud, about grief, doubt, a marriage, or whether God is still there. kinwove meets them in that moment, gently and in their own language, and points them back to Scripture and back to you. When your church supports kinwove, you keep that door open for your own people and for anyone in your city who is still looking. And you get room to study, prepare and lead without counting questions.</div>

          <ul class="sp-points">
            <li><div class="ic"><svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path fill="#B8733A" d="M12 1 L13.4 9.6 L22 11 L13.4 12.4 L12 23 L10.6 12.4 L2 11 L10.6 9.6 Z"/></svg></div><div><b>Free for anyone who can't pay</b><span>No paywall. Whatever someone can give, the next person can still ask.</span></div></li>
            <li><div class="ic"><svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path fill="#B8733A" d="M12 1 L13.4 9.6 L22 11 L13.4 12.4 L12 23 L10.6 12.4 L2 11 L10.6 9.6 Z"/></svg></div><div><b>There at 2am</b><span>Every answer is written live, any hour, for the questions people don't ask out loud.</span></div></li>
            <li><div class="ic"><svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path fill="#B8733A" d="M12 1 L13.4 9.6 L22 11 L13.4 12.4 L12 23 L10.6 12.4 L2 11 L10.6 9.6 Z"/></svg></div><div><b>In their own language</b><span>Ask answers in 49 languages, so no one has to translate their heart first.</span></div></li>
          </ul>

          <h2>What it pays for</h2>
          <p>The AI that writes every answer, the servers that keep kinwove running day and night, and the work of bringing it to people in their own language. Nothing about kinwove is behind a paywall, and your support is what keeps it that way.</p>
          <p class="sp-sign">Thank you for even reading this far.<span>Danny, who started kinwove</span></p>
        </div>

        <aside class="sp-card" aria-label="Give">
          <div class="sp-label">I'm giving as</div>
          <div class="sp-seg" id="sp-who">
            <button type="button" data-who="person" class="on">Myself</button>
            <button type="button" data-who="church">A church</button>
          </div>
          <div class="sp-label">How often</div>
          <div class="sp-seg" id="sp-when">
            <button type="button" data-when="month" class="on">Monthly</button>
            <button type="button" data-when="once">One time</button>
          </div>
          <div class="sp-label">Amount (CAD)</div>
          <div class="sp-amts" id="sp-amt"></div>
          <div class="sp-other" id="sp-other"><input id="sp-other-in" type="number" inputmode="numeric" min="2" max="2000" step="1" placeholder="Amount in dollars"></div>
          <button type="button" id="sp-go">Give</button>
          <div class="sp-err" id="sp-err"></div>
          <div class="sp-perk"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="#B8733A" d="M12 1 L13.4 9.6 L22 11 L13.4 12.4 L12 23 L10.6 12.4 L2 11 L10.6 9.6 Z"/></svg><span id="sp-room"></span></div>
          <div class="sp-secure">Secure checkout by Stripe · Cancel monthly anytime</div>
        </aside>
      </div>

      <div class="sp-fine">
        Payments go to Sarlia Digital Inc., the Canadian company behind kinwove, through Stripe. kinwove is not a registered charity, so support is not tax deductible at this time.
        Monthly support can be cancelled anytime: tap Manage on your kinwove profile, or email <a href="mailto:hello@kinwove.com">hello@kinwove.com</a> and we'll cancel it for you.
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
