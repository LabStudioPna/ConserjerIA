/* ==========================================================================
   ConserjerIA — Offline-First Service Worker (FiscoIA Dual Caching Model)
   Network-First for HTML/JS/CSS (always fresh + offline fallback to app.html)
   Cache-First for static icons & hotel photography
   ========================================================================== */

const CACHE_NAME = 'conserjeria-v11';
const CORE_ASSETS = [
  './',
  './index.html',
  './app.html',
  './hotel-demo.html',
  './guia-completa.html',
  './terminos.html',
  './manifest.json',
  './favicon.ico',
  './favicon-32.png',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './hero-hotel.jpg',
  './room-king.jpg',
  './room-queen.jpg',
  './hotel-pool.jpg',
  './tokens.css',
  './landing.css',
  './app.css',
  './fisco-style-mobile.css',
  './fisco-style-mobile.js',
  './pwa-install.js',
  './hotel-presets.js',
  './concierge-ai.js',
  './landing.js',
  './app.js',
  './saas-gate.js',
  './bot-widget.js',
  './tracker.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(CORE_ASSETS.map((u) => cache.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isDocOrCode =
    req.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.json');

  if (isDocOrCode) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./app.html')))
    );
    return;
  }

  // Cache-first for static images & icons with background refresh
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
