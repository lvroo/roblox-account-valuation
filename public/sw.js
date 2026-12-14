'use strict';
/* v5.0 PWA service worker: app-shell cache only.
   策略：
   - 頁面導航、JS、CSS、manifest：network-first（有網路一定拿最新版，
     避免新 HTML 配舊 JS 的版本錯位），離線才用快取。
   - 圖片與 game-assets.json：stale-while-revalidate（先給快取、背景更新）。
   - /api/：永遠走網路、永不快取（不存個人資料），離線回 JSON 錯誤。
   每次改版請同步 bump CACHE 版本，舊快取會在 activate 時清除。 */
const CACHE = 'rv-shell-v50';
const SHELL = ['/', '/index.html', '/app.js', '/platform.js', '/platform.css',
  '/extreme.css', '/extreme.js', '/404.html', '/manifest.webmanifest',
  '/icon.svg', '/game-assets.json'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      /* 逐一加入：單一檔案失敗不拖垮整個 app shell 快取 */
      .then(cache => Promise.all(SHELL.map(url =>
        cache.add(url).catch(() => {}))))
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

function cachePut(req, res) {
  if (!res || !res.ok) return;
  const copy = res.clone();
  caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // third-party: browser default
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(req).catch(() => new Response(
        JSON.stringify({ error: '目前離線，請連上網路後再試' }),
        { status: 503, headers: { 'content-type': 'application/json' } }
      ))
    );
    return;
  }
  if (req.mode === 'navigate') {
    /* network-first；只有首頁的成功回應才更新 shell 快取，
       404/admin/privacy 的回應不會覆蓋首頁快取 */
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok && (url.pathname === '/' || url.pathname === '/index.html')) {
            cachePut('/index.html', res);
          }
          return res;
        })
        .catch(() => caches.match('/index.html').then(cached => cached ||
          new Response('目前離線，且裝置上還沒有快取的頁面。請連上網路後重新整理。',
            { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } })))
    );
    return;
  }
  const isCode = /\.(?:js|css|webmanifest)$/.test(url.pathname);
  if (isCode) {
    /* 程式碼 network-first：部署後第一次載入就拿到新版 */
    event.respondWith(
      fetch(req)
        .then(res => { cachePut(req, res); return res; })
        .catch(() => caches.match(req).then(cached => cached ||
          new Response('', { status: 503 })))
    );
    return;
  }
  /* 其他靜態資源（圖示、game-assets.json）：stale-while-revalidate */
  event.respondWith(
    caches.match(req).then(cached => {
      const network = fetch(req).then(res => {
        cachePut(req, res);
        return res;
      }).catch(() => cached || new Response('', { status: 503 }));
      return cached || network;
    })
  );
});
