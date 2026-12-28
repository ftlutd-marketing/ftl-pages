/* FTL funnel tracking (PostHog). One <script> in a GHL funnel's settings covers every step of that funnel.
   Pages on our own websites say who they are first: window.FTL_TRACK = { campaign, channel, page, thanks, site }.
   Only watches: the form, the webhook call and the redirect work exactly as before. Sends no names, emails, phones, zips or birth years.
   Events: page_viewed > form_started > opted_in > thank_you_viewed > registration_clicked
   Also: question_reached (name of the form question, never the answer), landing_page_clicked (website button to a go. page),
   outbound_clicked (ftlutd.com only: tickets, men's deposit, registration, forms, shop, social),
   heatmaps (where people click, move and scroll) and PostHog's own $pageview / $pageleave (scroll depth, visitors, sources).
   Turn tracking off on your own device: open any page once with ?track=off (?track=on to undo). */
(function () {
  if (window.__ftlTrack || window.top !== window.self) return;
  window.__ftlTrack = 1;
  var KEY = 'phc_uaW7NoFFBkRFhrhM9BDwsxTePK4KRr7Qe7ofyfQFhtVF';
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var HOST = 'https://us.i.posthog.com', LIB = 'https://us-assets.i.posthog.com/static/array.js';
  // PostHog's free plan allows heatmaps on 3 pages. Keep the same list in PostHog > Settings > Heatmaps > Heatmap capture URLs.
  var HEAT = ['https://ftlflag.com/', 'https://ftlhoops.com/', 'https://ftlhoops.com/free-clinic/'];
  var CH = { ma: 'meta', tt: 'tiktok', gg: 'google', os: 'organic', io: 'organic', em: 'email', fl: 'flyer', web: 'website', sms: 'sms', test: 'test' };

  function get(s, k) { try { return window[s].getItem(k); } catch (x) { return null; } }
  function put(s, k, v) { try { window[s].setItem(k, v); } catch (x) {} }
  var qs = new URLSearchParams(location.search), sw = qs.get('track');
  if (sw === 'off' || sw === 'on') put('localStorage', 'ftl_track', sw);
  if (get('localStorage', 'ftl_track') === 'off') return;

  // /<funnel>-<suffix>[-n]: which campaign, which channel, landing page or thank-you page
  var path = location.pathname.replace(/\/+$/, '');
  var own = window.FTL_TRACK, thanks, campaign, channel, page;
  if (own && own.campaign) { campaign = own.campaign; channel = own.channel; thanks = !!own.thanks; page = own.page || path.slice(1); }
  else {
    var m = path.match(/^\/(.+?)-(thank-you|step1|ma|tt|gg|os|io|em|fl|web|sms|test)(?:-\d+)*$/);
    if (!m) return;
    thanks = m[2] === 'thank-you' || m[2] === 'step1'; campaign = m[1]; channel = CH[m[2]]; page = path.slice(1);
  }
  var saved = {}; try { saved = JSON.parse(get('sessionStorage', 'ftl_trk_' + campaign) || '{}') || {}; } catch (x) {}
  // on a whole website the landing page is the first page of the visit, not the latest one
  if (!thanks) { saved.channel = channel || 'website'; if (!(own && own.site && saved.landing_page)) saved.landing_page = page; }
  else if (!saved.channel) saved.channel = channel || 'unknown';
  function save() { put('sessionStorage', 'ftl_trk_' + campaign, JSON.stringify(saved)); }
  save();
  var host = location.hostname.replace(/^www\./, ''), site = own && own.site || host;
  var TEST = LOCAL || saved.channel === 'test' || host !== site;   // previews and local copies of a website never count
  function base(p) {
    p.site = site; p.campaign = campaign; p.channel = saved.channel; p.page = page; p.landing_page = saved.landing_page || '';
    if (TEST) p.is_test = true;
    return p;
  }

  // ---- privacy: keep only utm_* in any web address, drop ad click ids, blank anything that looks like an email or phone
  var DROP = /(^|_)(fbclid|gclid|gclsrc|dclid|gbraid|wbraid|msclkid|ttclid|twclid|li_fat_id|igshid|_kx|epik|qclid|sccid|irclid|rdt_cid|mc_cid)$/;
  function cleanUrl(s) {
    try {
      var u = new URL(s), keep = new URLSearchParams();
      u.searchParams.forEach(function (v, k) { if (/^utm_/.test(k)) keep.set(k, v); });
      return u.origin + u.pathname + (keep.toString() ? '?' + keep : '');
    } catch (x) { return s.split(/[?#]/)[0]; }
  }
  function clean(o, depth) {
    if (!o || typeof o !== 'object' || depth > 5) return o;
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (DROP.test(k)) delete o[k];
      else if (/^https?:\/\//.test(k)) {   // heatmap data is filed under the page address: keep the bare address only
        var bare = k.split(/[?#]/)[0]; delete o[k];
        o[bare] = (o[bare] || []).concat(v);
      }
      else if (typeof v === 'string') {
        if (/^https?:\/\//.test(v)) v = cleanUrl(v);
        if (k !== 'token' && k !== 'distinct_id' && k.charAt(0) !== '$' || /url|referrer/.test(k)) v = v.replace(/[^\s@=&?\/]+(@|%40)[^\s@=&?\/]+\.[a-z]{2,}/gi, 'removed').replace(/(^|\D)(\+?1?[2-9]\d{9})(?=\D|$)/g, '$1removed');
        o[k] = v;
      } else clean(v, depth + 1);
    });
    return o;
  }

  // ---- events, queued until the library has loaded
  var ph = null, queue = [];
  function send(name, last, extra) {
    var p = base(extra || {});
    if (!ph) { queue.push([name, p]); return; }
    // sendBeacon survives the page change right after a sign-up or a click
    ph.capture(name, p, last ? { transport: 'sendBeacon', send_instantly: true } : { send_instantly: true });
  }
  // once per visit, and per form on a website with several forms
  function once(name, last, form, question) {
    var key = name + (form ? ':' + form : '') + (question ? ':' + question : ''), extra = {};
    if (saved[key]) return;
    saved[key] = 1; save();
    if (form) extra.form = form;
    if (question) extra.question = question;
    send(name, last, extra);
  }

  // backup, sent before the thank-you view so the steps stay in order: the visitor came from our form a moment ago
  if (thanks && saved.landing_page && !saved.opted_in) try {
    var t = JSON.parse(get('sessionStorage', 'ffl_ty') || 'null');
    if (t && Date.now() - t.ts < 60000) once('opted_in');
  } catch (x) {}
  send(thanks ? 'thank_you_viewed' : 'page_viewed');

  // which form: its data-campaign, or the page for HubSpot forms on a website
  var FORMS = '#ffl-lead, [data-ftl-form], .hs-form', lastForm = '';
  function formOf(f) { return f.getAttribute('data-campaign') || (own && own.site ? page : ''); }
  document.addEventListener('focusin', function (e) {
    var f = !thanks && e.isTrusted && e.target.closest && e.target.closest(FORMS);
    if (!f) return;
    lastForm = formOf(f);
    once('form_started', false, lastForm);
    var q = e.target.name;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && /^[\w\/.-]{1,60}$/.test(q || '')) once('question_reached', false, lastForm, q);
  }, true);

  // sign-up on our own websites: the page says so once the sign-up has gone through
  function optin() {
    var f = document.querySelector(FORMS), form = lastForm || (f ? formOf(f) : own && own.site ? page : '');
    once('form_started', true, form); once('opted_in', true, form);
  }
  document.addEventListener('ftl:optin', optin);
  if (own && own.site) {   // HubSpot forms: old embed sends a message, new embed (in a frame, so no questions) fires an event
    window.addEventListener('message', function (e) { if (e.data && e.data.type === 'hsFormCallback' && e.data.eventName === 'onFormSubmitted') optin(); });
    window.addEventListener('hs-form-event:on-submission:success', optin);
  }
  // sign-up on GHL pages = the page's own webhook call, which only goes out once the form is valid. The call is passed on unchanged.
  if (!own && !thanks && typeof window.fetch === 'function') {
    var realFetch = window.fetch;
    window.fetch = function (u) {
      try { if (/\/webhook-trigger\//.test(String(u && u.url || u))) { once('form_started', true); once('opted_in', true); } } catch (x) {}
      return realFetch.apply(this, arguments);
    };
  }

  // clicks that leave the website, sorted by kind. Only for pages that ask for it: FTL_TRACK.outbound (ftlutd.com). Address only, no query.
  function kindOf(a) {
    if (a.protocol === 'tel:') return 'phone';
    if (a.protocol === 'mailto:') return 'email';
    if (!/^https?:$/.test(a.protocol)) return '';
    var h = a.hostname, own = h.replace(/^www\./, '') === site, p = a.pathname;
    if (/founding-member/.test(p)) return 'mens_deposit';
    if (h === 'tickets.ftlutd.com' || own && /^\/(tickets|get-tickets)\/?$/.test(p)) return 'tickets';
    if (own && /^\/careers\/?$/.test(p)) return 'careers';
    if (own) return '';
    if (/(^|\.)(playmetrics|praxissports|gotsport|squadup|zorts|zortssports)\.com$/.test(h)) return 'registration';
    if (/hsforms\.com$/.test(h)) return 'form';
    if (/myshopify\.com$|^shop\.ftlutd\.com$/.test(h)) return 'shop';
    if (/^(www\.)?(ftlflag|ftlhoops|ftlutdvolleyball|ftlsocceracademy)\.com$/.test(h)) return 'our_other_websites';
    if (/(^|\.)(instagram|facebook|x|twitter|youtube|tiktok|linkedin)\.com$/.test(h)) return 'social';
    return 'other';
  }
  if (own && own.outbound) document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'), kind = a && kindOf(a);
    if (kind) send('outbound_clicked', true, { kind: kind, to: /phone|email/.test(kind) ? kind : a.hostname.replace(/^www\./, '') + a.pathname });
  }, true);

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (a && /^https:\/\/([a-z0-9-]+\.)*(playmetrics|squadup|zorts|zortssports|gotsport)\.com\//i.test(a.href)) send('registration_clicked', true);
    else if (a && own && own.site && /^https:\/\/go\.ftl[a-z]+\.com\//i.test(a.href)) send('landing_page_clicked', true, { to: a.hostname + a.pathname });
  }, true);

  function start() {
    try {
      window.posthog.init(KEY, {
        api_host: HOST, persistence: 'localStorage', person_profiles: 'identified_only',
        autocapture: false, capture_pageview: true, capture_pageleave: true, capture_heatmaps: HEAT.indexOf(location.origin + location.pathname) > -1, capture_performance: false,
        capture_dead_clicks: false, capture_exceptions: false, disable_session_recording: true, disable_surveys: true,
        disable_external_dependency_loading: true, advanced_disable_flags: true, disable_compression: true,
        opt_out_useragent_filter: LOCAL,
        before_send: function (ev) { try { if (ev && ev.properties) base(ev.properties); return clean(ev, 0); } catch (x) { return null; } }   // can't clean it = don't send it
      });
      ph = window.posthog;
      queue.splice(0).forEach(function (q) { ph.capture(q[0], q[1], { send_instantly: true }); });
    } catch (x) {}
  }
  // ftlutd.com: the page itself holds the library tag, labelled for the cookie notice. Wait for it, and for consent.
  if (own && own.ready) { var n = 0; (function wait() { if (own.ready()) start(); else if (++n < 120) setTimeout(wait, 250); })(); return; }
  var s = document.createElement('script'); s.async = true; s.src = LIB; s.onload = start;
  document.head.appendChild(s);
})();
