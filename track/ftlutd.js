/* PostHog on www.ftlutd.com (WordPress). Loaded by the site-wide header block 1428 "New Top Nav".
   Starts ftl-track.js only when the league's cookie notice (Osano) says analytics is accepted. No answer from Osano = no tracking. */
(function () {
  if (window.__ftlMain) return;
  window.__ftlMain = 1;
  var src = (document.currentScript || {}).src || 'https://ftlutd-marketing.github.io/ftl-pages/track/ftlutd.js', started = false, tries = 0;
  function allowed() { try { return window.Osano.cm.getConsent().ANALYTICS === 'ACCEPT'; } catch (x) { return false; } }
  function apply() {
    var yes = allowed(), ph = window.posthog;
    if (started) { try { if (yes) ph.opt_in_capturing({ captureEventName: false }); else ph.opt_out_capturing(); } catch (x) {} return; }
    if (!yes) return;
    started = true;
    window.FTL_TRACK = { site: 'ftlutd.com', campaign: 'ftlutd-website', channel: 'website', outbound: true, page: location.pathname.replace(/^\/+|\/+$/g, '') || 'home' };
    var s = document.createElement('script'); s.async = true; s.src = src.replace(/ftlutd\.js.*$/, 'ftl-track.js');
    document.head.appendChild(s);
  }
  (function wait() {
    var cm = window.Osano && window.Osano.cm;
    if (cm && cm.getConsent && cm.addEventListener) {
      cm.addEventListener('osano-cm-initialized', apply);
      cm.addEventListener('osano-cm-consent-saved', apply);
      apply();
    } else if (++tries < 40) setTimeout(wait, 500);
  })();
})();
