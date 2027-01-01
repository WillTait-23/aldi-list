// Keeps a copy on the phone so the list still opens with no signal in the shop.
const C = 'aldi-list-3', FILES = ['./', 'app.css', 'data.js', 'more.js', 'photos.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('aldi-list-') && k !== C).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  // Tea photos: keep each one after it has been seen once.
  if (e.request.url.startsWith('https://thumb.wikimedia.org/')) {
    e.respondWith(caches.open('aldi-photos').then(async c => {
      const had = await c.match(e.request.url); if (had) return had;
      const r = await fetch(e.request); if (r.ok && r.type === 'cors') c.put(e.request.url, r.clone());
      return r;
    }));
    return;
  }
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const fresh = fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; });
  const slow = new Promise(r => setTimeout(r, 2500)).then(() => caches.match(e.request, { ignoreSearch: true }));
  e.respondWith(Promise.race([fresh, slow.then(r => r || fresh)]).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
