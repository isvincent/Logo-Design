/* sw.js — Service Worker：離線快取（App Shell） */
const CACHE = 'logo-json-editor-v2';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css?v=2',
  './js/i18n.js?v=2',
  './js/schema.js?v=2',
  './js/app.js?v=2',
  './examples/sample.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './images/sections/meta.svg',
  './images/sections/brand.svg',
  './images/sections/core.svg',
  './images/sections/style.svg',
  './images/sections/color.svg',
  './images/sections/type.svg',
  './images/sections/comp.svg',
  './images/sections/tech.svg',
  './images/sections/terms.svg',
  './images/sections/neg.svg',
  './images/sections/output.svg',
  './images/sections/reflect.svg',
  './images/sections/prompt.svg',
  './images/picker/wordmark.svg',
  './images/picker/iconmark.svg',
  './images/picker/combination.svg',
  './images/picker/abstract.svg',
  './images/picker/badge.svg',
  './images/picker/layout-stack.svg',
  './images/picker/layout-row.svg',
  './images/picker/layout-center.svg',
  './images/picker/layout-negative.svg',
  './images/picker/ratio-1-1.svg',
  './images/picker/ratio-16-9.svg',
  './images/picker/ratio-4-3.svg',
  './images/picker/ratio-3-4.svg',
  './images/picker/ratio-9-16.svg',
  './images/picker/bg-transparent.svg',
  './images/picker/bg-white.svg',
  './images/picker/bg-solid.svg',
  './images/picker/bg-dark.svg',
  './images/picker/scheme-mono.svg',
  './images/picker/scheme-duo.svg',
  './images/picker/scheme-multi.svg',
  './images/picker/scheme-trio.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* 同源請求：網路優先（線上時永遠取得最新版並更新快取），離線時改用快取；頁面導覽離線時回 index.html */
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  event.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req, { ignoreSearch: req.mode === 'navigate' });
        if (cached) return cached;
        if (req.mode === 'navigate') return caches.match('./index.html');
        return Response.error();
      })
  );
});
