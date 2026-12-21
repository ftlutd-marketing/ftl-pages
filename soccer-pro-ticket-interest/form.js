/* Soccer Pro - Ticket Interest: form block for ftlutd.com.
   Paste on the site:  <div id="ftl-ticket-interest"></div>
                       <script src="https://ftlutd-marketing.github.io/ftl-pages/soccer-pro-ticket-interest/form.js" defer></script>
   On submit it sends the lead twice, in this order:
     1. HubSpot form "Soccer Pro - Ticket Interest" (sales: workflow 1955297970, owner, task, alerts), with UTMs + hubspotutk cookie
     2. GHL webhook -> workflow "Soccer Pro - Ticket Interest - Interest Form" (stats: contact, UTMs, leads sheet, All Leads log, Meta Lead)
   GHL has no HubSpot step, so nothing arrives twice. The fan sees "Thank you" if either one got it.
   Shadow DOM keeps the WordPress theme's styles out. Source: campaigns/soccer-pro/ticket-interest/block/ */
(function () {
  var HS_URL = 'https://api.hsforms.com/submissions/v3/integration/submit/45210805/3cf05414-c83e-497f-a6f9-c83ea5e6bdaa';
  var GHL_URL = 'https://services.leadconnectorhq.com/hooks/yclxxS7PDfN2MuEopX1v/webhook-trigger/2165233b-8622-5344-9b45-d6da460b7469';
  var CAMPAIGN = 'soccer-pro-ticket-interest';
  var me = document.currentScript;
  var BASE = new URL('.', (me && me.src) || location.href).href;
  var PREVIEW = /[?&]preview=1/.test(location.search);   // ?preview=1: validate + show thank-you, send nothing

  function start() {
    var host = document.getElementById('ftl-ticket-interest');
    if (!host) { host = document.createElement('div'); host.id = 'ftl-ticket-interest'; me && me.parentNode ? me.parentNode.insertBefore(host, me) : document.body.appendChild(host); }
    if (host.shadowRoot) return;
    if (!document.querySelector('link[data-ftl-fonts]')) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.setAttribute('data-ftl-fonts', '');
      l.href = 'https://fonts.googleapis.com/css2?family=Oswald:wght@600;700&family=Poppins:wght@400;500;600&display=swap';
      document.head.appendChild(l);
    }
    var root = host.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + CSS + '</style>' + HTML.replace(/\{B\}/g, BASE);
    wire(root);
  }

  var CSS = [
    ':host{all:initial;display:block;container-type:inline-size;color:#0b1733;font:16px/1.5 Poppins,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}',
    '*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}',
    'h2,h3{font-family:Oswald,"Arial Narrow",sans-serif;font-weight:700;line-height:1.05;margin:0;text-wrap:balance;letter-spacing:0}',
    'img{max-width:100%;display:block}',
    '.card{display:grid;max-width:1180px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 12px 40px rgba(0,27,77,.14)}',
    '.hero{position:relative;isolation:isolate;overflow:hidden;background:#001b4d;color:#fff;display:flex;flex-direction:column;justify-content:space-between;gap:72px;padding:22px 20px 24px}',
    '.hero>.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:30% 50%;z-index:-2}',
    '.hero::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(0,27,77,.25),rgba(0,27,77,.1) 35%,rgba(0,27,77,.94) 88%)}',
    '.logo{width:auto;height:64px;align-self:flex-start}',
    'h2{font-size:clamp(30px,5.5cqi,52px);color:#fff}',
    '.hero p{margin:10px 0 0;max-width:42ch;font-size:16px;color:#fff}',
    '.panel{padding:28px 20px 32px}',
    'form{display:grid;gap:22px}',
    'fieldset{border:0;margin:0;padding:0;min-inline-size:0}',
    'legend{padding:0;margin-bottom:10px;font-weight:600;font-size:17px}',
    'legend small{font-weight:400;font-size:14px;color:#56607a;margin-left:6px}',
    '.teams{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}',
    '.team{position:relative;display:block;height:140px;border-radius:10px;overflow:hidden;cursor:pointer;background:#001b4d;color:#fff}',
    '.team img{width:100%;height:100%;object-fit:cover}',
    '.team::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 35%,rgba(0,27,77,.92));border-radius:10px}',
    '.team b{position:absolute;left:14px;bottom:10px;z-index:1;font:600 24px/1.1 Oswald,sans-serif}',
    '.team:has(:checked)::after{box-shadow:inset 0 0 0 4px #a7e6d7}',
    '.types{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}',
    '.type{display:flex;align-items:center;gap:10px;min-height:56px;padding:10px 14px;border:1px solid #cbd2e0;border-radius:10px;font-weight:500;cursor:pointer;background:#fff}',
    '.type:hover{border-color:#003087}',
    '.type:has(:checked){background:#003087;border-color:#003087;color:#fff}',
    'input[type=checkbox]{appearance:none;-webkit-appearance:none;flex:none;width:24px;height:24px;margin:0;border:2px solid #cbd2e0;border-radius:6px;background:#fff center/16px no-repeat;cursor:pointer}',
    '.team input{position:absolute;right:12px;top:12px;z-index:1;width:28px;height:28px;border-color:#fff}',
    'input[type=checkbox]:checked{background-color:#a7e6d7;border-color:#a7e6d7;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'%3E%3Cpath d=\'M4 12.5l5.5 5.5L20 7\' fill=\'none\' stroke=\'%23003087\' stroke-width=\'4\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E")}',
    '.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 12px}',
    '.f{display:grid;gap:6px;font-weight:600;font-size:15px}',
    '.f.w{grid-column:1/-1}',
    '.f input{width:100%;height:52px;padding:0 14px;font:16px Poppins,sans-serif;color:#0b1733;border:1px solid #cbd2e0;border-radius:10px;background:#fff;margin:0;box-shadow:none}',
    '.f input:focus{border-color:#003087}',
    ':focus-visible{outline:3px solid #2571e4;outline-offset:2px}',
    '.ok{display:flex;gap:12px;font-size:13px;line-height:1.5;color:#56607a;cursor:pointer}',
    '.ok a{color:#003087}',
    '.err{margin:0;color:#b3261e;font-weight:500}',
    'button{width:100%;min-height:62px;border:0;border-radius:10px;background:#003087;color:#fff;font:600 19px Poppins,sans-serif;cursor:pointer;margin:0;text-transform:none;letter-spacing:0}',
    'button:hover{background:#00246a}button:disabled{opacity:.6;cursor:wait}',
    '.done{padding:24px 0}.done h3{font-size:40px;color:#003087}.done p{margin:10px 0 0}',
    '@container (max-width:460px){.types{grid-template-columns:minmax(0,1fr)}.type{min-height:50px}.team{height:124px}.grid{grid-template-columns:minmax(0,1fr)}}',
    '@container (min-width:820px){.card{grid-template-columns:minmax(0,5fr) minmax(0,6fr)}.hero{padding:36px 40px 40px;gap:120px}.logo{height:88px}.panel{padding:40px 48px;display:flex;align-items:center}.panel>div{width:100%}}'
  ].join('');

  var HTML = '<div class="card">' +
    '<div class="hero"><img class="bg" src="{B}stadium.jpg" alt=""><img class="logo" src="{B}ftl-logo.png" alt="Fort Lauderdale United FC">' +
    '<div><h2>Fort Lauderdale United tickets</h2><p>Tell us which tickets you\'re interested in and our ticket team will contact you.</p></div></div>' +
    '<div class="panel"><div>' +
    '<form id="f" novalidate>' +
    '<fieldset><legend>Which team? <small>Choose one or both</small></legend><div class="teams">' +
    '<label class="team"><img src="{B}mens.jpg" alt="" style="object-position:50% 45%"><input type="checkbox" id="men" name="interest" value="USL League One (Men\'s)"><b>Men\'s</b></label>' +
    '<label class="team"><img src="{B}womens.jpg" alt="" style="object-position:60% 60%"><input type="checkbox" id="women" name="interest" value="Gainbridge Super League (Women\'s)"><b>Women\'s</b></label>' +
    '</div></fieldset>' +
    '<fieldset><legend>What type of tickets? <small>Choose all that apply</small></legend><div class="types">' +
    '<label class="type"><input type="checkbox" id="t1" name="ticket_type_interest" value="Season Tickets">Season</label>' +
    '<label class="type"><input type="checkbox" id="t2" name="ticket_type_interest" value="Group Tickets">Group</label>' +
    '<label class="type"><input type="checkbox" id="t3" name="ticket_type_interest" value="Single Tickets">Single</label>' +
    '</div></fieldset>' +
    '<div class="grid">' +
    '<label class="f">First name<input id="fn" autocomplete="given-name" required></label>' +
    '<label class="f">Last name<input id="ln" autocomplete="family-name" required></label>' +
    '<label class="f w">Email<input id="em" type="email" autocomplete="email" required></label>' +
    '<label class="f w">Phone number<input id="ph" type="tel" autocomplete="tel" required></label>' +
    '</div>' +
    '<label class="ok"><input type="checkbox" id="sms" value="Yes"><span>Yes, FTL UTD can text, call and email me about my registration, the season, and programs, camps and offers, including automated messages. Msg frequency varies. Msg &amp; data rates may apply. Reply STOP to opt out, HELP for help. I agree to the <a href="https://www.ftlutd.com/privacy-policy/" target="_blank" rel="noopener">Privacy Policy</a> and <a href="https://www.ftlutd.com/terms-conditions/" target="_blank" rel="noopener">Terms &amp; Conditions</a>.</span></label>' +
    '<p class="err" id="err" role="alert" hidden></p>' +
    '<button id="go">Submit</button>' +
    '</form>' +
    '<div class="done" id="done" tabindex="-1" hidden><h3>Thank you</h3><p id="msg">Our ticket team will contact you soon about your tickets.</p></div>' +
    '</div></div></div>';

  function attribution() {
    var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_placement', 'fbclid', 'gclid'];
    var q = new URLSearchParams(location.search), saved = {};
    try { saved = JSON.parse(sessionStorage.getItem('ftl_attr') || '{}'); } catch (e) {}
    var hasNew = keys.some(function (k) { return q.get(k); }), a = {};
    keys.forEach(function (k) { a[k] = hasNew ? (q.get(k) || '') : (saved[k] || ''); });
    try { if (hasNew) sessionStorage.setItem('ftl_attr', JSON.stringify(a)); } catch (e) {}
    return a;
  }
  var ATTR = attribution();   // read on load, so UTMs from the landing URL survive a click to this page in the same visit

  function cookie(n) { var m = document.cookie.match('(?:^|; )' + n + '=([^;]*)'); return m ? decodeURIComponent(m[1]) : ''; }
  function phone(v) { var d = v.replace(/\D/g, ''); return v.trim()[0] === '+' ? '+' + d : d.length === 10 ? '+1' + d : d.length === 11 && d[0] === '1' ? '+' + d : ''; }
  function post(url, body) {
    var c = window.AbortController ? new AbortController() : null, t = c && setTimeout(function () { c.abort(); }, 15000);
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true, signal: c && c.signal })
      .then(function (r) { clearTimeout(t); return r.text().then(function (x) { return { ok: r.ok, status: r.status, text: x }; }); },
            function (e) { clearTimeout(t); return { ok: false, status: 0, text: String(e) }; });
  }

  function wire(root) {
    var $ = function (i) { return root.getElementById(i); }, f = $('f');
    var picked = function (n) { return [].slice.call(f.querySelectorAll('[name=' + n + ']:checked')).map(function (e) { return e.value; }); };
    function fail(id, text) { $('err').textContent = text; $('err').hidden = false; if (id) $(id).focus(); }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var team = picked('interest'), type = picked('ticket_type_interest'), ph = phone($('ph').value);
      var bad = !team.length ? ['men', 'Please choose a team.'] : !type.length ? ['t1', 'Please choose a ticket type.']
        : !$('fn').value.trim() ? ['fn', 'Please add your first name.'] : !$('ln').value.trim() ? ['ln', 'Please add your last name.']
        : !$('em').value || !$('em').checkValidity() ? ['em', 'Please add a valid email.'] : ph.length < 9 ? ['ph', 'Please add a valid phone number.'] : null;
      $('err').hidden = true;
      if (bad) return fail(bad[0], bad[1]);
      var d = { first_name: $('fn').value.trim(), last_name: $('ln').value.trim(), email: $('em').value.trim(), phone: ph,
                interest: team.join(';'), ticket_type_interest: type.join(';'), sms_opt_in: $('sms').checked ? 'Yes' : 'No' };
      var page = location.href.replace(/\|/g, '%7C').replace(/\{/g, '%7B').replace(/\}/g, '%7D');
      function finish(note) {
        f.reset(); f.hidden = true; if (note) $('msg').textContent += note; $('done').hidden = false; $('done').focus();
        (window.dataLayer = window.dataLayer || []).push({ event: 'ticket_interest_submit', ticket_team: d.interest, ticket_type: d.ticket_type_interest });
      }
      if (PREVIEW) return finish(' (Preview: nothing was sent.)');
      $('go').disabled = true;
      var hsFields = [['firstname', d.first_name], ['lastname', d.last_name], ['email', d.email], ['phone', d.phone],
                      ['interest', d.interest], ['ticket_type_interest', d.ticket_type_interest]];
      if (d.sms_opt_in === 'Yes') hsFields.push(['sms_opt_in', 'Yes']);
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { if (ATTR[k]) hsFields.push([k, ATTR[k]]); });
      var ctx = { pageUri: page, pageName: document.title || 'Ticket interest' }, hutk = cookie('hubspotutk');
      if (hutk) ctx.hutk = hutk;
      post(HS_URL, { fields: hsFields.map(function (x) { return { objectTypeId: '0-1', name: x[0], value: x[1] }; }), context: ctx })
        .then(function (hs) {
          if (!hs.ok && /INVALID_EMAIL/.test(hs.text)) { $('go').disabled = false; return fail('em', 'Please check your email address.'); }
          var g = {}; for (var k in d) g[k] = d[k]; for (var a in ATTR) g[a] = ATTR[a];
          g.channel = ATTR.utm_source || 'website'; g.page_url = page; g.campaign = CAMPAIGN; g.form = 'ticket_interest';
          g.submitted_at = new Date().toISOString(); g.event_id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now());
          g.hubspot_ok = hs.ok ? 'yes' : 'no (' + hs.status + ')';
          return post(GHL_URL, g).then(function (gh) {
            if (hs.ok || gh.ok) return finish();
            $('go').disabled = false; fail(null, 'That did not go through. Please try again.');
          });
        });
    });
  }

  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
