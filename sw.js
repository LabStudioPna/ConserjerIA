/* ==========================================================================
   ConserjerIA — Offline-First Service Worker (Network-First + Offline Cache)
   ========================================================================== */

const CACHE_NAME = 'conserjeria-v4';
const CORE_ASSETS = [
  './',
  './index.html',
  './app.html',
  './hotel-demo.html',
  './guia-completa.html',
  './terminos.html',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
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
    caches.open(CACHE_NAME).then((cache) => Promise.allSettled(CORE_ASSETS.map((u) => cache.add(u).catch(() => {}))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && (response.status === 200 || response.type === 'opaque')) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true }))
  );
});
