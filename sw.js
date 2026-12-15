/* Cabinet des 6 sources : service worker versionné. Changer VERSION à chaque publication (et dans js/app.js). */
const VERSION = '1.0.6';
const CACHE = 'cabinet-des-6-sources-' + VERSION;
const CORE = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'js/app.js', 'js/data.js', 'js/icons.js', 'js/liens.js', 'liens.json', 'liens.css',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'og.png'];
// Une réponse vide (0 octet, ex. déploiement Pages raté) ou non ok n’est jamais mise en cache ni servie depuis le cache.
async function isEmpty(url, r) {
  if (r.type === 'opaque') return false;
  if (r.headers.get('content-length') === '0') return true;
  return (await r.clone().arrayBuffer()).byteLength === 0;
}
const usable = async (url, r) => !!r && r.ok && !(await isEmpty(url, r));
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    try {
      for (const u of CORE) {
        const req = new Request(u, { cache: 'reload' });
        const r = await fetch(req);
        if (!r.ok || await isEmpty(req.url, r)) throw new Error('install : fichier absent ou vide ' + u);
        await c.put(u, r);
      }
    } catch (err) {
      await caches.delete(CACHE); // pas de cache partiel laissé par une installation ratée (P3b)
      throw err;
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('cabinet-des-6-sources-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const r = await fetch(req);
        if (await usable(req.url, r)) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put('index.html', copy)); return r; }
        const hit = await caches.match('index.html');
        return (await usable('index.html', hit)) ? hit : r;
      } catch (err) {
        const hit = await caches.match('index.html');
        if (hit) return hit;
        throw err;
      }
    })());
    return;
  }
  e.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true });
    // Entrée vide ou en erreur dans le cache : ignorée, on va au réseau.
    if (await usable(req.url, hit)) return hit;
    try {
      const r = await fetch(req.url, { cache: hit ? 'reload' : 'default' });
      if (await usable(req.url, r)) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return r;
    } catch (err) {
      if (hit && hit.ok) return hit;
      throw err;
    }
  })());
});
