/* ألحان الخير — service worker */
const VERSION = 'alhan-khair-v3';
const AUDIO = 'alhan-audio-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  /* الأغاني المنزّلة بتتخدم من الكاش حتى بدون نت */
  e.respondWith((async () => {
    try {
      const ac = await caches.open(AUDIO);
      const hit = await ac.match(req);
      if (hit) return hit;
    } catch (err) {}
    if (url.origin !== location.origin) return fetch(req);
    if (req.mode === 'navigate') {
      try { const r = await fetch(req); const cp = r.clone(); caches.open(VERSION).then((c) => c.put('./index.html', cp)); return r; }
      catch (err) { return (await caches.match('./index.html')) || Response.error(); }
    }
    const hit = await caches.match(req);
    if (hit) return hit;
    try { const r = await fetch(req); const cp = r.clone(); caches.open(VERSION).then((c) => c.put(req, cp)); return r; }
    catch (err) { return Response.error(); }
  })());
  return;
});
