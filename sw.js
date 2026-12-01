// Offline cache for the TOEIC word game. VERSION is replaced by tools/publish-game.js on each publish.
const VERSION = '202612010801';
const FILES = ['./', 'index.html', 'data.js', 'manifest.json', 'icon.svg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open('tw-' + VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== 'tw-' + VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// network first (so new words arrive when online), cache when offline
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open('tw-' + VERSION).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
