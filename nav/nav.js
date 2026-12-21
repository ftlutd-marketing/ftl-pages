/* FTL UTD stats menu: one shared top bar for the calendar + report pages.
   Each page loads: <script src="https://ftlutd-marketing.github.io/ftl-pages/nav/nav.js" defer></script>
   To add or rename a page, edit ITEMS here and deploy (hosted-pages/nav -> ftl-pages); every page updates. */
(function () {
  var ITEMS = [
    { label: 'Calendar',         href: 'https://go.ftlutd.com/calendar',     path: '/calendar/' },
    { label: 'Instagram stats',  href: 'https://go.ftlutd.com/social-stats', path: '/social-report/' },
    { label: 'Ticket stats',     href: 'https://go.ftlutd.com/vivenu-stats', path: '/ticket-report/' }
  ];
  if (document.getElementById('ftl-nav')) return;
  var here = location.pathname;
  var css = '#ftl-nav{background:#001434;color:#fff;font:600 14px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif}' +
    '#ftl-nav .n-in{max-width:1240px;margin:0 auto;padding:0 max(16px,3vw);display:flex;align-items:center;gap:6px;min-height:52px;flex-wrap:wrap}' +
    '#ftl-nav .n-brand{font-weight:800;letter-spacing:.04em;margin-right:14px;white-space:nowrap}' +
    '#ftl-nav a{color:#fff;text-decoration:none;padding:9px 14px;border-radius:8px;min-height:40px;display:inline-flex;align-items:center;white-space:nowrap}' +
    '#ftl-nav a:hover{background:rgba(255,255,255,.12)}' +
    '#ftl-nav a[aria-current=page]{background:#fff;color:#001434}' +
    '#ftl-nav a:focus-visible{outline:2px solid #4d9bf0;outline-offset:2px}' +
    '@media (max-width:560px){#ftl-nav .n-brand{width:100%;margin:10px 0 0}#ftl-nav .n-in{padding-bottom:8px}#ftl-nav a{padding:8px 10px}}' +
    '@media print{#ftl-nav{display:none!important}}';
  var st = document.createElement('style'); st.textContent = css;
  var nav = document.createElement('nav'); nav.id = 'ftl-nav'; nav.setAttribute('aria-label', 'FTL UTD stats');
  var html = '<div class="n-in"><span class="n-brand">FTL UTD</span>';
  ITEMS.forEach(function (it) {
    var cur = here.indexOf(it.path) !== -1;
    html += '<a href="' + it.href + '" target="_top"' + (cur ? ' aria-current="page"' : '') + '>' + it.label + '</a>';
  });
  nav.innerHTML = html + '</div>';
  function mount() { document.head.appendChild(st); document.body.insertBefore(nav, document.body.firstChild); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
