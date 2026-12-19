/* Google Analytics 4 with a cookie consent banner (UK PECR / GDPR).
 *
 * Nothing is sent to Google and no cookies are set until the visitor presses
 * "Accept". The choice is remembered in localStorage; "Cookie settings" in the
 * footer reopens the banner so it can be changed.
 *
 * To switch analytics on, set GA_ID to the property's measurement ID
 * (Admin > Data streams > the web stream, e.g. "G-ABC123XYZ").
 * While it is empty, this script does nothing and shows no banner.
 */
(function () {
  var GA_ID = 'G-1RHL9KN3LT';
  var KEY = 'tmw_cookie_consent'; // 'granted' | 'denied'

  if (!GA_ID) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  var loaded = false;
  function loadGA() {
    if (loaded) return;
    loaded = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID);
  }

  // Changing your mind after accepting: stop measurement and clear GA cookies.
  function revoke() {
    if (loaded) gtag('consent', 'update', { analytics_storage: 'denied' });
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (/^_ga/.test(name)) {
        var host = location.hostname.replace(/^www\./, '');
        ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) {
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function decided() {
    document.documentElement.classList.remove('consent-pending');
    document.dispatchEvent(new CustomEvent('tmw:consent-decided'));
  }

  var css =
    '.tmw-consent{position:fixed;left:1rem;right:1rem;bottom:1rem;z-index:4000;max-width:560px;margin:0 auto;' +
    'background:linear-gradient(160deg,#2a0d38 0%,#0b0b0d 100%);border:1px solid rgba(186,141,189,.35);border-radius:18px;' +
    'box-shadow:0 18px 48px rgba(0,0,0,.5);padding:1.2rem 1.3rem;color:#fff;font-family:var(--font-body,sans-serif);' +
    'font-size:.88rem;line-height:1.6;opacity:0;transform:translateY(12px);transition:opacity .35s ease,transform .45s cubic-bezier(.16,1,.3,1)}' +
    '.tmw-consent.is-in{opacity:1;transform:none}' +
    '.tmw-consent p{margin:0 0 .9rem;opacity:.9}' +
    '.tmw-consent a{color:var(--purple-mist,#BA8DBD);text-decoration:underline}' +
    '.tmw-consent__row{display:flex;gap:.6rem;flex-wrap:wrap}' +
    '.tmw-consent button{flex:1 1 140px;min-height:44px;border-radius:50px;font:inherit;font-size:.8rem;letter-spacing:.12em;' +
    'text-transform:uppercase;cursor:pointer;transition:background .2s ease,color .2s ease,transform .15s ease}' +
    '.tmw-consent button:active{transform:scale(.97)}' +
    '.tmw-consent__yes{background:#fff;color:var(--purple-clarity,#722E80);border:none}' +
    '.tmw-consent__yes:hover{background:var(--purple-mist,#BA8DBD);color:#fff}' +
    '.tmw-consent__no{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.55)}' +
    '.tmw-consent__no:hover{background:rgba(255,255,255,.1)}' +
    '@media (prefers-reduced-motion:reduce){.tmw-consent{transition:none}}';

  function showBanner() {
    if (document.getElementById('tmwConsent')) return;
    if (!document.getElementById('tmwConsentCss')) {
      var st = document.createElement('style');
      st.id = 'tmwConsentCss';
      st.textContent = css;
      document.head.appendChild(st);
    }
    var root = location.pathname.indexOf('/venues/') !== -1 ? '../' : '';
    var el = document.createElement('div');
    el.id = 'tmwConsent';
    el.className = 'tmw-consent';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Cookie consent');
    el.innerHTML =
      '<p>I use analytics cookies to see how people find and use this site, so I can keep improving it. ' +
      'They\u2019re only set if you say yes. <a href="' + root + 'terms.html#cookies">More info</a></p>' +
      '<div class="tmw-consent__row">' +
      '<button type="button" class="tmw-consent__yes">Accept</button>' +
      '<button type="button" class="tmw-consent__no">No thanks</button>' +
      '</div>';
    document.documentElement.classList.add('consent-pending');
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('is-in'); });

    function close(choice) {
      save(choice);
      if (choice === 'granted') loadGA();
      else revoke();
      el.remove();
      decided();
    }
    el.querySelector('.tmw-consent__yes').addEventListener('click', function () { close('granted'); });
    el.querySelector('.tmw-consent__no').addEventListener('click', function () { close('denied'); });
  }

  // Footer "Cookie settings" links are hidden until analytics is on; they reopen the banner.
  function revealSettingsLinks() {
    var w = document.querySelectorAll('.js-cookie-settings-wrap');
    for (var i = 0; i < w.length; i++) w[i].hidden = false;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', revealSettingsLinks);
  else revealSettingsLinks();

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.js-cookie-settings');
    if (!t) return;
    e.preventDefault();
    showBanner();
  });

  var choice = read();
  if (choice === 'granted') {
    loadGA();
  } else if (choice !== 'denied') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showBanner);
    else showBanner();
  }
})();
