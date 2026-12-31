/* ConserjerIA — Tracker de visitas en vivo (privacy-first, sin cookies ni terceros)
   Envía ping GET liviano al Contador de Visitas en Vivo (n8n: /webhook/labstudio-visitas). */
(function () {
  'use strict';
  if (window.__conserjeriaTracked) return;
  window.__conserjeriaTracked = true;
  window.__conserjeriaVersion = '1.0.0';

  const WEBHOOK_URL = 'https://vps-6064485-x.dattaweb.com/webhook/labstudio-visitas';

  const trackView = () => {
    try {
      const params = new URLSearchParams({
        landing: 'ConserjerIA',
        pagina: window.location.href
      });
      fetch(`${WEBHOOK_URL}?${params.toString()}`, {
        method: 'GET',
        mode: 'cors',
        keepalive: true
      }).catch(() => {});
    } catch (_) {}
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', trackView, { once: true });
  } else {
    trackView();
  }
})();
