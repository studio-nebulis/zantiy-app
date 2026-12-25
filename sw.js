// Cache simple, mÃƒÂªme principe que Nebula Sky : l'appli reste disponible hors rÃƒÂ©seau.
// Page d'accueil : rÃƒÂ©seau d'abord, pour qu'une nouvelle version s'affiche dÃƒÂ¨s son arrivÃƒÂ©e.
// Le reste : rÃƒÂ©ponse immÃƒÂ©diate depuis le cache, mise ÃƒÂ  jour en arriÃƒÂ¨re-plan.
// Changer CACHE ÃƒÂ  chaque publication : l'ancien cache (vieux fichiers compris) est effacÃƒÂ©.
const CACHE = 'zantiy-20261225T1342';
// Listes remplies à la compilation (vite.config.js, « antilles-hors-reseau »).
// ESSENTIEL : gardé dès l'installation, sans quoi l'appli ne s'ouvre pas hors réseau.
// COMPLEMENT : textes espagnols, jeux, relief, traite ; gardé ensuite, sans bloquer l'appli.
const ESSENTIEL = ["./","./assets/index-CV_wgG-E.js","./assets/index-WePOZ6Wx.css","./assets/fraunces-latin-wght-normal-ukD16Tqj.woff2","./assets/ibm-plex-mono-latin-400-normal-DMJ8VG8y.woff2","./assets/ibm-plex-mono-latin-500-normal-DSY6xOcd.woff2","./assets/inter-latin-wght-normal-Dx4kXJAl.woff2","./manifest.webmanifest"];
const COMPLEMENT = ["./assets/autour-DD9Hqggk.js","./assets/BufferGeometryUtils-P4lVPDIM.js","./assets/carnet-C_ac8sGd.js","./assets/carnet_donnees-AgMWWGR8.css","./assets/carnet_donnees-DXAwAVfP.js","./assets/carte-DYEn9gG0.js","./assets/compagnon-BK--uJ51.js","./assets/compagnon3d-DkM-lST-.js","./assets/compagnon_corps-CCx-hUcv.js","./assets/equirectangular-Bt_EWXWi.js","./assets/es_textes-CLUe-G5o.js","./assets/fonds3d-kneWIbio.js","./assets/fraunces-latin-ext-wght-normal-Ca2vKHc0.woff2","./assets/GLTFLoader-bY3iOBQh.js","./assets/infos_lieu-BCV-i5iu.js","./assets/inter-latin-ext-wght-normal-DO1Apj_S.woff2","./assets/navires-B-vcD_CU.js","./assets/pelee3d-BxXky9lz.js","./assets/ra_hote-HSKcZ55e.js","./assets/ra_scenes-CM43a9jU.js","./assets/ra_son-BH57ijIp.js","./assets/relief3d-BEwDO06s.js","./assets/relief_donnees-DjBtbQmR.js","./assets/three.core-Dn11_J-q.js","./assets/three.module-CF44_76r.js","./assets/traite-Db9tCRPS.js","./assets/trois_liberer-DAY5xHfN.js","./bandeau.webp","./icon-192.png","./favicon-32.png","./relief/guadeloupe.png","./relief/martinique.png","./carte/atlantique.json","./memoire/balisier.webp","./memoire/bois_inde.webp","./memoire/chatrou.webp","./memoire/courbaril.webp","./memoire/couresse.webp","./memoire/gommier_rouge.webp","./memoire/herbe_tension.webp","./memoire/icaquier.webp","./memoire/manicou.webp","./memoire/matoutou.webp","./memoire/poirier_pays.webp","./memoire/raisinier.webp","./memoire/tortue_imbriquee.webp","./memoire/tortue_luth.webp","./memoire/tortue_verte.webp","./memoire/trigonocephale.webp","./sons/compagnon_gecko.mp3","./sons/compagnon_hylode.mp3","./sons/compagnon_matoutou.mp3","./sons/compagnon_zandoli.mp3"];
// Les fichiers d'assets/ ont un nom unique par version ; les autres sont redemandés au serveur.
const demande = (u) => new Request(u, { cache: u.startsWith('./assets/') ? 'default' : 'reload' });

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ESSENTIEL.map(demande))).then(() => self.skipWaiting()));
});
// Demandé par la page à chaque ouverture : ne charge que ce qui manque encore.
self.addEventListener('message', (e) => {
  if (e.data !== 'completer') return;
  e.waitUntil(caches.open(CACHE).then(async (cache) => {
    for (const u of COMPLEMENT) {
      if (await cache.match(u)) continue;
      try { await cache.add(demande(u)); } catch { /* réseau coupé : on reprendra à la prochaine ouverture */ }
    }
  }));
});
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
