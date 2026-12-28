// Guarda la aplicación para abrirla sin conexión. No guarda ni las respuestas del script ni imágenes de terceros.
const V = 'periodico-4', FIJO = ['./', 'index.html', 'estilo.css?v=4', 'app.js?v=4', 'escena.json?v=1', 'manifest.json', 'icono-192.png', 'img/tele.webp?v=1', 'img/radio.webp?v=1', 'img/kiosco-dia.webp?v=1', 'img/kiosco-tarde.webp?v=1', 'img/kiosco-noche.webp?v=1'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FIJO)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('periodico-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const guarda = r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; };
  e.respondWith(e.request.mode === 'navigate' ? fetch(e.request).then(guarda).catch(() => caches.match('index.html')) : caches.match(e.request).then(r => r || fetch(e.request).then(guarda)));
});
