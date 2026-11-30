/* Cache the heavy CV assets after the first visit so the Giant is not re-downloaded. */
var CACHE = 'cv-v2';
var PRECACHE = [
  './',
  './index.html',
  './style.css',
  './data.js',
  './world.js',
  './manifest.json',
  './favicon.png',
  './favicon.ico',
  './icons/Icon-192.png',
  './icons/Icon-512.png',
  './icons/apple-touch-icon.png',
  './assets/env/night-sky.jpg'
];
// giant_robot.glb is fetched on demand and put in CACHE by the fetch handler

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(PRECACHE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // leave unpkg / CDNs alone
  var isModel = /giant_robot\.glb$/.test(url.pathname);
  var isShell = /\/(index\.html)?$/.test(url.pathname) || /\/(style|data|world)\.(css|js)$/.test(url.pathname);
  if (isModel) {
    // Cache-first: once the 42 MB model is in, never hit the network again for it
    e.respondWith(caches.open(CACHE).then(function (c) {
      return c.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.ok) c.put(req, res.clone());
          return res;
        });
      });
    }));
    return;
  }
  if (isShell) {
    // Network-first so HTML/CSS/JS updates still land; fall back to cache offline
    e.respondWith(fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () { return caches.match(req); }));
    return;
  }
  // Everything else (icons, sky, train art): cache-first
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        if (res && res.ok) c.put(req, res.clone());
        return res;
      });
    });
  }));
});
