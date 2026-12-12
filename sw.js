// Cache simple, mÃƒÂªme principe que Nebula Sky : l'appli reste disponible hors rÃƒÂ©seau.
// Page d'accueil : rÃƒÂ©seau d'abord, pour qu'une nouvelle version s'affiche dÃƒÂ¨s son arrivÃƒÂ©e.
// Le reste : rÃƒÂ©ponse immÃƒÂ©diate depuis le cache, mise ÃƒÂ  jour en arriÃƒÂ¨re-plan.
// Changer CACHE ÃƒÂ  chaque publication : l'ancien cache (vieux fichiers compris) est effacÃƒÂ©.
const CACHE = 'zantiy-20261212T1202';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.headers.has('range')) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const cached = await cache.match(req);
    const fresh = fetch(req).then((res) => {
      if (res.ok) e.waitUntil(cache.put(req, res.clone()));
      return res;
    }).catch(() => cached || Response.error());
    // Page d'accueil : la version du rÃƒÂ©seau d'abord.
    if (req.mode === 'navigate') return fresh;
    return cached || fresh;
  }));
});
