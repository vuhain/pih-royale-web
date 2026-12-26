// Keeps the app working without a connection. The page is fetched fresh when there is one, and the last copy is used when there is not.
// build.js fills in the names. PihTools, PihMaps and the game share one website, so this only touches its own copies.
const CACHE = 'pihtools-2.1', MINE = 'pihtools-';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(MINE) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // no-store: always ask the server, not the browser's own copy (GitHub keeps pages for 10 minutes), so a new version shows up at once.
  e.respondWith(caches.open(CACHE).then(cache => fetch(e.request.url, { cache: 'no-store', credentials: 'same-origin' }).then(res => {
    if (!res.ok) throw new Error(res.status);
    cache.put(e.request, res.clone());
    return res;
  }).catch(() => cache.match(e.request, { ignoreSearch: true }).then(hit => hit || cache.match('./')))));
});
