// Keeps the app on the phone so it opens without internet.
const V = 'yoman-1.0.0';
const FILES = ['./', 'index.html', 'fb.js?v=1.0.0', 'fonts.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('yoman-') && k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(caches.open(V).then(c => c.match('index.html')).then(m => m || fetch(r)).catch(() => fetch(r)));
    return;
  }
  e.respondWith(caches.open(V).then(c => c.match(r).then(m => m || c.match(r, { ignoreSearch: true }))).then(m => m || fetch(r)));
});
