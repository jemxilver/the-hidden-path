/* Offline copy of the game. Network first, but a weak signal waits only 3 seconds before the saved copy opens. */
const NAME = 'hidden-path-v17', WAIT = 3000;
self.addEventListener('install', e => { e.waitUntil(caches.open(NAME).then(c => c.add('./'))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('hidden-path-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const saved = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : undefined));
  const net = fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); return caches.open(NAME).then(c => c.put(e.request, copy)).then(() => r, () => r); } return r; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(Promise.race([net.catch(() => null), new Promise(f => setTimeout(f, WAIT, null))]).then(r => r || saved().then(c => c || net)));
});
