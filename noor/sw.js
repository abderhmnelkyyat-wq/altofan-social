/* نور — service worker */
const VERSION = 'noor-v9';
const SHELL = [
  './', './index.html', './css/app.css', './manifest.webmanifest',
  './js/config.js', './js/core.js', './js/audio.js', './js/quran.js', './js/adhkar.js',
  './js/hadith.js', './js/hifz.js', './js/jannah.js', './js/muhasaba.js', './js/menu.js', './js/fav.js', './js/gsearch.js', './js/remind.js', './js/dreams.js', './js/fiqh.js', './js/signs.js', './js/zakat.js', './js/ward.js', './js/salah.js', './js/hijri.js', './js/prayer.js', './js/tasbih.js', './js/apps.js', './js/app.js',
  './vendor/adhan.umd.min.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/favicon.png', './icons/apple-touch-icon.png',
  './icons/app-alhan.png',
  './fonts/tajawal-400-ar.woff2', './fonts/tajawal-400-lat.woff2',
  './fonts/tajawal-500-ar.woff2', './fonts/tajawal-700-ar.woff2', './fonts/tajawal-700-lat.woff2',
  './fonts/tajawal-800-ar.woff2', './fonts/amiri-400-ar.woff2', './fonts/amiri-700-ar.woff2',
  './data/adhkar.json', './data/quran.json', './data/cities.json', './data/hadith/index.json'
];
const AUDIO_CACHE = 'noor-audio-v1';

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL).catch(() => { })));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION && k !== AUDIO_CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  /* downloaded recitations: cache-first */
  if (url.hostname.endsWith('everyayah.com')) {
    e.respondWith((async () => {
      const c = await caches.open(AUDIO_CACHE);
      const hit = await c.match(req.url);
      if (hit) return hit;
      return fetch(req);
    })());
    return;
  }

  /* same-origin: cache-first for data/fonts/icons, network-first for pages */
  if (url.origin === location.origin) {
    if (req.mode === 'navigate') {
      e.respondWith((async () => {
        try { return await fetch(req); }
        catch (err) { return (await caches.match('./index.html')) || Response.error(); }
      })());
      return;
    }
    e.respondWith((async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res && res.status === 200 && res.type === 'basic') {
          const c = await caches.open(VERSION);
          c.put(req, res.clone());
        }
        return res;
      } catch (err) {
        return (await caches.match(req)) || Response.error();
      }
    })());
  }
});
