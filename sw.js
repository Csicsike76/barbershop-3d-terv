// Offline gyorsítótár: mindig a friss változat jön, internet nélkül az utoljára látott (a 3D is, ha egyszer már megnyílt).
const V = 'barber-szin-v8';
const VAZ = ['./', 'index.html', 'style.css', 'js/app.js', 'i18n/hu.json', 'data/paletta.json', 'data/termekek.json', 'assets/ikon.svg', 'manifest.webmanifest'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(VAZ.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('barber-szin-') && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, e.request.mode === 'navigate' ? undefined : { cache: 'no-cache' }).then((res) => {
    const html = (res.headers.get('content-type') || '').includes('text/html');
    // idegen belépőoldal (pl. plázás wifi) ne kerüljön az adatok helyére
    if (res.status === 200 && res.type === 'basic' && (!html || e.request.mode === 'navigate')) { const c = res.clone(); e.waitUntil(caches.open(V).then((ca) => ca.put(e.request, c)).catch(() => {})); }
    return res;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
