'use strict';
/* v4.0 PWA service worker: app-shell cache only.
   API requests are network-first and never cached (no personal data). */
const CACHE = 'rv-shell-v43';
const SHELL = ['/', '/index.html', '/app.js', '/platform.js', '/platform.css', '/extreme.css', '/extreme.js', '/404.html', '/manifest.webmanifest', '/icon.svg', '/game-assets.json'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // third-party: browser default
  if (url.pathname.startsWith('/api/')) {
    // network-first, never cache API/personal data; offline -> JSON error
    event.respondWith(
      fetch(req).catch(() => new Response(
        JSON.stringify({ error: '目前離線，請連上網路後再試' }),
        { status: 503, headers: { 'content-type': 'application/json' } }
      ))
    );
    return;
  }
  if (req.mode === 'navigate') {
    // network-first for pages, fall back to cached shell when offline
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put('/index.html', copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }
  // static shell assets: stale-while-revalidate
  event.respondWith(
    caches.match(req).then(cached => {
      const network = fetch(req).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
