// Cache simple, mÃƒÂªme principe que Nebula Sky : l'appli reste disponible hors rÃƒÂ©seau.
// Page d'accueil : rÃƒÂ©seau d'abord, pour qu'une nouvelle version s'affiche dÃƒÂ¨s son arrivÃƒÂ©e.
// Le reste : rÃƒÂ©ponse immÃƒÂ©diate depuis le cache, mise ÃƒÂ  jour en arriÃƒÂ¨re-plan.
// Changer CACHE ÃƒÂ  chaque publication : l'ancien cache (vieux fichiers compris) est effacÃƒÂ©.
const CACHE = 'zantiy-20261225T2343';
// Listes remplies à la compilation (vite.config.js, « antilles-hors-reseau »).
// ESSENTIEL : gardé dès l'installation, sans quoi l'appli ne s'ouvre pas hors réseau.
// COMPLEMENT : textes espagnols, jeux, relief, traite ; gardé ensuite, sans bloquer l'appli.
const ESSENTIEL = ["./","./assets/index-DUVtf6Jn.js","./assets/index-WePOZ6Wx.css","./assets/fraunces-latin-wght-normal-ukD16Tqj.woff2","./assets/ibm-plex-mono-latin-400-normal-DMJ8VG8y.woff2","./assets/ibm-plex-mono-latin-500-normal-DSY6xOcd.woff2","./assets/inter-latin-wght-normal-Dx4kXJAl.woff2","./manifest.webmanifest"];
const COMPLEMENT = ["./assets/autour-BuPV1Hd3.js","./assets/BufferGeometryUtils-Dh0Praws.js","./assets/carnet-XoI_QI4V.js","./assets/carnet_donnees-AgMWWGR8.css","./assets/carnet_donnees-DDKBGY3J.js","./assets/carte-CfLqAFEb.js","./assets/compagnon-Bo-DIMW2.js","./assets/compagnon3d-9H1SjGSi.js","./assets/compagnon_corps-oxyorwBT.js","./assets/compagnon_rendu-CCeayYLG.js","./assets/equirectangular-Bt_EWXWi.js","./assets/es_textes-CLUe-G5o.js","./assets/fonds3d-DppLpetG.js","./assets/fraunces-latin-ext-wght-normal-Ca2vKHc0.woff2","./assets/GLTFLoader-Dg3QO3Rz.js","./assets/infos_lieu-DDI0zASO.js","./assets/inter-latin-ext-wght-normal-DO1Apj_S.woff2","./assets/navires-dWMuIzdk.js","./assets/pelee3d-CY0E-Qie.js","./assets/ra_hote-C_O9BNa9.js","./assets/ra_scenes-UtogkYLh.js","./assets/ra_son-BH57ijIp.js","./assets/relief3d-DCgfNDfj.js","./assets/relief_donnees-DjBtbQmR.js","./assets/three.core-B-Q_R1wK.js","./assets/three.module-BN6QrTo-.js","./assets/traite-oJgg-4Mc.js","./assets/trois_liberer-BgL6p64-.js","./bandeau.webp","./icon-192.png","./favicon-32.png","./relief/guadeloupe.png","./relief/martinique.png","./carte/atlantique.json","./memoire/balisier.webp","./memoire/bois_inde.webp","./memoire/chatrou.webp","./memoire/courbaril.webp","./memoire/couresse.webp","./memoire/gommier_rouge.webp","./memoire/herbe_tension.webp","./memoire/icaquier.webp","./memoire/manicou.webp","./memoire/matoutou.webp","./memoire/poirier_pays.webp","./memoire/raisinier.webp","./memoire/tortue_imbriquee.webp","./memoire/tortue_luth.webp","./memoire/tortue_verte.webp","./memoire/trigonocephale.webp","./sons/compagnon_gecko.mp3","./sons/compagnon_hylode.mp3","./sons/compagnon_matoutou.mp3","./sons/compagnon_zandoli.mp3"];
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
