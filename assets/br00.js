// BR-00. One visible document, at most one App Store activation.
(() => {
  'use strict';
  const endpoint = 'https://verbi-br00.mustafaonurilgaz.workers.dev/v1';
  const until = Date.UTC(2027, 0, 11);
  const path = '/pt/apps-para-transcrever-audio-em-portugues/';
  const store = 'https://apps.apple.com/app/apple-store/id6752242891?pt=120605679&ct=site_pt_comparativo&mt=8';
  const installed = Symbol.for('verbi.br00');
  const day = now => Math.floor(now / 86400000);
  const optedOut = value => /^(1|yes|true)$/i.test(String(value).trim());

  function eligible(now) {
    if (!(now < until) || window.top !== window || !window.isSecureContext ||
        location.origin !== 'https://theverbi.com' || location.pathname !== path ||
        typeof window.fetch !== 'function' || navigator.webdriver ||
        navigator.globalPrivacyControl || optedOut(navigator.doNotTrack) ||
        optedOut(window.doNotTrack) || optedOut(navigator.msDoNotTrack)) return false;
    const ua = navigator.userAgent || '';
    if (/bot|crawl|spider|slurp|headless|preview|prerender|phantom|lighthouse|automation|scraper|facebookexternalhit|android|windows|linux/i.test(ua)) return false;
    return /\b(iPhone|iPad|iPod)\b/.test(ua) ||
      (/\bMacintosh\b/.test(ua) && navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function post(body) {
    // Country filtering happens at the receiver. No location lookup in the page.
    window.fetch(endpoint, {
      method: 'POST', mode: 'cors', keepalive: true, credentials: 'omit',
      redirect: 'error', referrerPolicy: 'no-referrer',
      headers: {'Content-Type': 'text/plain'}, body
    }).catch(() => {});
  }

  let entryDay = null, tapped = false;
  function visible() {
    const now = Date.now();
    if (document.visibilityState !== 'visible' || document.prerendering || !eligible(now)) return false;
    if (entryDay === null) {
      entryDay = day(now);
      post('entry');
    }
    // Do not create a new visit on history restoration or a cross-midnight tap.
    return day(now) === entryDay;
  }

  function onVisible() {
    try { if (entryDay === null) visible(); } catch { tapped = true; }
  }
  function activate(event) {
    try {
      // A native click covers touch, keyboard and assistive activation. A raw
      // touchend or keydown might still be a scroll or cancelled navigation.
      if (tapped || !event.isTrusted || event.defaultPrevented || event.button !== 0) return;
      const link = event.target?.closest?.('a.store');
      if (!link || link.getAttribute('href') !== store || !visible()) return;
      tapped = true;
      post('tap');
    } catch { tapped = true; }
  }

  try {
    if (document[installed] || !eligible(Date.now())) return;
    document[installed] = true;
    document.addEventListener('visibilitychange', onVisible, {passive: true});
    document.addEventListener('prerenderingchange', onVisible, {passive: true});
    window.addEventListener('pageshow', onVisible, {passive: true});
    document.addEventListener('click', activate, {passive: true});
    onVisible();
  } catch { /* An unavailable counter must never affect navigation. */ }
})();
