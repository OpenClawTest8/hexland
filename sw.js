// Offline-Unterstützung: HTML immer zuerst aus dem Netz (damit Updates ankommen), sonst aus dem Cache.
const CACHE = 'hexland-v10';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/hexland/', '/hexland/index.html'].map((u) => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('hexland-') && k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const isPage = e.request.mode === 'navigate';
  // Seiten am HTTP-Cache vorbei laden, damit neue Versionen sofort ankommen
  const fromNet = () =>
    fetch(e.request, isPage ? { cache: 'no-cache' } : undefined).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    });
  e.respondWith(
    isPage
      ? fromNet().catch(() => caches.match('/hexland/index.html').then((r) => (r && r.redirected ? new Response(r.body, { headers: r.headers }) : r)))
      : caches.match(e.request).then((hit) => hit || fromNet()),
  );
});
