'use strict';
const PREFIX = "x-sim-";
const CACHE = "x-sim-18cc57";
const FILES = ["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) =>
    Promise.all(FILES.map((f) => fetch(new Request(f, { cache: 'reload' })).then((r) => {
      if (!r.ok) throw new Error(f + ' ' + r.status);
      return c.put(f, r);
    })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'skipWaiting') self.skipWaiting();
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true })
    .then((hit) => hit || (req.mode === 'navigate' ? c.match('./') : undefined))
    .then((hit) => hit || fetch(req))));
});
