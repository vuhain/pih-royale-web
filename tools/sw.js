// Keeps PihTools working without a connection. The page is fetched fresh when there is one, and the last copy is used when there is not.
const CACHE = 'pihtools-v2';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // no-store: always ask the server, not the browser's own copy (GitHub keeps pages for 10 minutes), so a new version shows up at once.
  e.respondWith(fetch(e.request.url, { cache: 'no-store', credentials: 'same-origin' }).then(res => {
    if (!res.ok) throw new Error(res.status);
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy));
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || caches.match('./'))));
});
