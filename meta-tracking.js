// Meta Pixel: this page sends browsing events only. Cakto owns checkout/purchase.
// No access token, email, phone or customer identifiers belong in this file.
(() => {
  'use strict';
  const pixelId = String(window.IMPERIO_CONFIG?.metaPixelId || '');
  if (!/^\d{8,25}$/.test(pixelId)) return;

  const STORAGE_KEY = 'imperio-marketing-consent-v1';
  const banner = document.getElementById('marketing-consent');
  const preferences = document.getElementById('marketing-preferences');
  let initialized = false;
  let sent = false;
  let choice = null;
  try { choice = localStorage.getItem(STORAGE_KEY); } catch (_) {}

  function setCheckoutAttribution(enabled) {
    // Send the campaign click ID only when the visitor agrees to ad measurement.
    const id = new URLSearchParams(location.search).get('fbclid');
    document.querySelectorAll('a[data-compra]').forEach(link => {
      const url = new URL(link.href);
      if (enabled && id) url.searchParams.set('fbclid', id);
      else url.searchParams.delete('fbclid');
      link.href = url.href;
    });
  }

  function startPixel() {
    if (!initialized) {
      const fbq = window.fbq = window.fbq || function () {
        fbq.callMethod ? fbq.callMethod.apply(fbq, arguments) : fbq.queue.push(arguments);
      };
      if (!fbq.loaded) {
        window._fbq = window._fbq || fbq;
        fbq.push = fbq;
        fbq.loaded = true;
        fbq.version = '2.0';
        fbq.queue = [];
        const pixelScript = document.createElement('script');
        pixelScript.async = true;
        pixelScript.src = 'https://connect.facebook.net/en_US/fbevents.js';
        document.head.appendChild(pixelScript);
      }
      fbq('consent', 'grant');
      fbq('init', pixelId);
      initialized = true;
    } else window.fbq('consent', 'grant');
    if (!sent) {
      window.fbq('trackSingle', pixelId, 'PageView');
      window.fbq('trackSingle', pixelId, 'ViewContent', {
        content_name: 'Imperio de Postres',
        content_ids: ['imperio-de-postres'],
        content_type: 'product',
        currency: 'USD',
        value: 14.90
      });
      sent = true;
    }
  }

  function apply(next, persist = true) {
    choice = next;
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, choice); } catch (_) {}
    }
    setCheckoutAttribution(choice === 'accepted');
    if (choice === 'accepted') startPixel();
    else if (initialized) {
      window.fbq('consent', 'revoke');
      for (const name of ['_fbp', '_fbc']) document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax';
    }
    banner.hidden = true;
  }

  banner.querySelector('[data-consent-accept]').addEventListener('click', () => apply('accepted'));
  banner.querySelector('[data-consent-reject]').addEventListener('click', () => apply('rejected'));
  preferences.hidden = false;
  preferences.addEventListener('click', () => { banner.hidden = false; banner.querySelector('[data-consent-reject]').focus(); });
  if (choice === 'accepted' || choice === 'rejected') apply(choice, false);
  else { setCheckoutAttribution(false); banner.hidden = false; }
})();
