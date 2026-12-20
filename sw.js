// Guarda el panel para que abra sin cobertura. Con red, usa siempre la versión nueva.
// El mapa lo guarda la propia página en «panel-mapa», que aquí no se toca.
const CACHE = 'panel-moto-3';
const LIB = ['maplibre-gl.js', 'maplibre-gl.css'];   // pesan y no cambian: primero la copia guardada
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'manifest.webmanifest', 'icon.png', ...LIB])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('panel-moto-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (LIB.some(f => e.request.url.endsWith('/' + f))) return (await cache.match(e.request)) || fetch(e.request);
    try {
      const r = await fetch(e.request, { signal: AbortSignal.timeout(4000) });
      if (r.ok) cache.put(e.request, r.clone());
      return r;
    } catch {
      return (await cache.match(e.request, { ignoreSearch: true })) ||
        (e.request.mode === 'navigate' ? cache.match('./') : Response.error());
    }
  })());
});
