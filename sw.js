// Offline-Unterstützung: HTML immer zuerst aus dem Netz (damit Updates ankommen), sonst aus dem Cache. Kommt aus bauen.py, hier nicht ändern
const CACHE = 'hexland-v17';
const APP = '/hexland/index.html';
const TEXTE = ['/hexland/datenschutz.html', '/hexland/impressum.html'];
// Rechtstexte haben einen eigenen Platz, mit und ohne .html und ohne Anhang wie ?x=1. Alles andere ist die App
const platz = (url) => { const p = new URL(url).pathname; return TEXTE.find((t) => t === p || t === p + '.html'); };
// Cloudflare leitet Seiten in der Vorschau um. Browser nehmen eine umgeleitete Antwort für eine Seite nicht an, deshalb neu verpackt
const sauber = (r) => (r && r.redirected ? new Response(r.body, { headers: r.headers }) : r);
self.addEventListener('install', (e) => {
  // Am Zwischenspeicher des Browsers vorbei: Sonst landet kurz nach einem Update die alte Seite hier, deren Bündel es nicht mehr gibt
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/hexland/', '/hexland/index.html', '/hexland/datenschutz.html', '/hexland/impressum.html'].map((u) => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  // Nur eigene Offline-Speicher löschen: Stichblock liegt unter derselben Adresse
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('hexland-') && k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const isPage = e.request.mode === 'navigate';
  const text = isPage && platz(e.request.url);
  // Seiten am HTTP-Cache vorbei laden, damit neue Versionen sofort ankommen
  const fromNet = () =>
    fetch(e.request, isPage ? { cache: 'no-cache' } : undefined).then((res) => {
      if (text && !res.ok) return res; // Fehler und Umleitungen ersetzen keinen Rechtstext
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then((c) => c.put(text || e.request, copy)).catch(() => {}));
      return res;
    });
  const offline = () => caches.open(CACHE).then(async (c) => sauber((text && (await c.match(text))) || (await c.match(APP))));
  e.respondWith(isPage ? fromNet().catch(offline) : caches.match(e.request).then((hit) => hit || fromNet()));
});
