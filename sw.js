/* CAPITAL — offline shell */
const VERSION = 'capital-shell-v24';
const SHELL = [
  './', './index.html', './styles.css', './script.js', './manifest.webmanifest',
  './brand/logo-capital.png', './brand/logo-capital.webp', './brand/icon-192.png',
  './brand/icon-512.png', './brand/icon-maskable-512.png', './brand/apple-touch-icon.png',
  './brand/favicon.png', './brand/ehab.jpg',
  './fonts/almarai-700-ar.woff2', './fonts/almarai-700-latin.woff2', './fonts/almarai-800-ar.woff2',
  './fonts/plexar-400-ar.woff2', './fonts/plexar-400-latin.woff2', './fonts/plexar-600-ar.woff2'
];

const OFFLINE_HTML = '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">'
  + '<meta name="viewport" content="width=device-width,initial-scale=1">'
  + '<title>CAPITAL</title>'
  + '<body style="margin:0;background:#08080a;color:#fff;font-family:system-ui,-apple-system,Segoe UI,Tahoma,sans-serif;'
  + 'display:flex;align-items:center;justify-content:center;min-height:100vh;text-align:center;padding:24px">'
  + '<div><h1 style="font-size:20px;margin:0 0 10px">الصفحة مش محمّلة على الجهاز ده لسه</h1>'
  + '<p style="color:#b9b9bf;font-size:14px;line-height:1.8;margin:0">افتح الصفحة مرة واحدة وإنت متصل بالنت، وبعدها هتفتح من غير نت. '
  + 'وللتواصل مع المكتب: 0109 287 5781</p></div></body></html>';

const withTimeout = (promise, ms) => new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error('timeout')), ms);
  promise.then(v => { clearTimeout(timer); resolve(v); }, e => { clearTimeout(timer); reject(e); });
});

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(VERSION)
      .then(cache => Promise.all(SHELL.map(url => cache.add(new Request(url, {cache: 'reload'})).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') { return; }
  const url = new URL(request.url);
  if (url.origin !== location.origin) { return; }

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(VERSION);
      try {
        const fresh = await withTimeout(fetch(request), 4000);
        if (fresh && fresh.ok) { cache.put('./index.html', fresh.clone()); }
        return fresh;
      } catch (error) {
        const hit = await cache.match('./index.html', {ignoreSearch: true})
          || await cache.match('./', {ignoreSearch: true});
        return hit || new Response(OFFLINE_HTML, {headers: {'Content-Type': 'text/html; charset=utf-8'}});
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(request, {ignoreSearch: true});
    const cacheFirst = request.destination === 'font' || request.destination === 'image';
    if (cacheFirst && hit) {
      fetch(request).then(res => { if (res && res.ok) { cache.put(request, res.clone()); } }).catch(() => {});
      return hit;
    }
    try {
      const res = await fetch(request);
      if (res && res.ok) { cache.put(request, res.clone()); }
      return res;
    } catch (error) {
      if (hit) { return hit; }
      return new Response('', {status: 504, statusText: 'offline'});
    }
  })());
});
