// KinéForce — Service Worker v2
// Réseau d'abord pour l'appli (les mises à jour s'affichent dès la première ouverture),
// cache en secours hors connexion. Bibliothèques et polices : cache d'abord.
const VERSION = 'kineforce-v221';
const VOIX = 'kineforce-voix';   // jamais vidé à chaque mise à jour
const POSE = 'kineforce-pose-0.10.35';   // outil d'analyse caméra : téléchargé une fois, gardé entre les versions
const ANATOMIE = 'kineforce-anatomie-1';   // os et muscles de Yass : téléchargés la première fois qu'on les affiche, gardés entre les versions
const APP_FILES = [
  './',
  'index.html',
  'manifest.json',
  'assets/js/kine-flow.js',
  'assets/js/kine-avatar.js',
  'assets/js/kine-muscles.js',
  'assets/js/kine-erreurs.js',
  'assets/js/kine-etat.js',
  'assets/js/kine-accueil.js',
  'assets/js/kine-lecteur.js',
  'assets/js/kine-lecteur-pont.js',
  'assets/kine-lecteur.css',
  'assets/js/kine-navigation.js',
  'assets/kine-navigation.css',
  'assets/js/kine-nav4.js',
  'assets/js/kine-apercu.js',
  'assets/kine-apercu.css',
  'assets/kine-decor.css',
  'assets/js/kine-pro.js',
  'assets/kine-pro.css', 'assets/kine-style.css', 'assets/kine-verre.css',
  'assets/js/kine-routines.js',
  'assets/js/kine-suivi.js',
  'assets/js/kine-programme.js',
  'assets/js/kine-ressenti.js',
  'assets/js/kine-layout.js',
  'assets/js/kine-savoir.js',
  'assets/js/kine-mascotte.js',
  'assets/js/kine-niveau.js',
  'assets/js/kine-biblio.js',
  'assets/js/kine-compose.js',
  'assets/js/kine-glossaire.js',
  'assets/js/kine-officiel.js',
  'assets/js/kine-themes.js',
  'assets/js/kine-nouveaux.js',
  'assets/js/kine-nouveaux2.js',
  'assets/js/kine-nouveaux3.js',
  'assets/js/kine-hopital.js',
  'assets/js/kine-cabpatient.js',
  'assets/hop/hop-global.webp',
  'assets/hop/hop-tronc.webp',
  'assets/hop/hop-jambes.webp',
  'assets/hop/hop-recup.webp',
  'assets/js/kine-salle-ex.js',
  'assets/js/kine-genou-ex.js',
  'assets/js/kine-cheville-ex.js',
  'assets/js/kine-epaule-ex.js',
  'assets/js/kine-hanche-dos-ex.js',
  'assets/js/kine-etirements-ex.js',
  'assets/js/kine-coude-ex.js',
  'assets/js/kine-pas.js',
  'assets/js/kine-elastique-nerf.js',
  'assets/js/kine-mobilite.js',
  'assets/js/kine-renfo-ex.js',
  'assets/js/kine-ischios-ex.js',
  'assets/js/kine-lombaire-ex.js', 'assets/js/kine-epaule2-ex.js', 'assets/js/kine-epaule3-ex.js', 'assets/js/kine-epaule4-ex.js', 'assets/js/kine-epaule-fiches.js', 'assets/js/kine-epaule-zones.js', 'assets/js/kine-aine-ex.js', 'assets/js/kine-variantes-ex.js', 'assets/js/kine-achille-ex.js', 'assets/js/kine-instab-ex.js', 'assets/js/kine-talon-ex.js', 'assets/js/kine-fessiers-ex.js', 'assets/js/kine-poignet-ex.js', 'assets/js/kine-coude2-ex.js', 'assets/js/kine-cou-ex.js', 'assets/js/kine-marches.js', 'assets/js/kine-rouge.js', 'assets/js/kine-coxarthrose-ex.js',
  'assets/js/kine-ischios2-ex.js',
  'assets/js/kine-tibia-ex.js', 'assets/js/kine-entorse-ex.js', 'assets/js/kine-rotule-ex.js', 'assets/js/kine-appuis-ex.js', 'assets/js/kine-flux.js', 'assets/js/kine-echauf.js', 'assets/js/kine-genou2-ex.js', 'assets/js/kine-gainage-ex.js',
  'assets/js/kine-quest.js',
  'assets/js/kine-quest-off.js',
  'assets/js/kine-salle.js',
  'assets/js/kine-parcours.js',
  'assets/js/kine-cabinet.js',
  'assets/js/kine-monsuivi.js', 'assets/js/kine-progressions.js', 'assets/js/kine-dosage.js', 'assets/js/kine-messeances.js', 'assets/js/kine-panneau.js', 'assets/js/kine-bulle.js',
  'assets/js/kine-role.js',
  'assets/js/kine-modefx.js',
  'assets/js/kine-course.js',
  'assets/js/kine-harmonie.js',
  'assets/js/kine-metronome.js',
  'assets/js/kine-celebration.js',
  'assets/js/kine-idees.js',
  'assets/js/kine-notifs.js',
  'assets/js/kine-lexique.js',
  'assets/js/kine-gestes.js',
  'assets/js/kine-souple.js',
  'assets/js/kine-variantes.js',
  'assets/js/kine-reactif.js',
  'assets/js/kine-saut.js', 'assets/js/kine-anklego.js',
  'assets/js/kine-fiches.js',
  'assets/js/kine-reprise.js',
  'assets/js/kine-camsetup.js',
  'assets/js/kine-camera.js',
  'assets/js/kine-explique.js',
  'assets/js/kine-lumiere.js',
  'assets/js/kine-installer.js',
  'assets/js/kine-scenes.js',
  'assets/js/kine-ludique.js',
  'assets/js/kine-stories.js',
  'assets/js/kine-histoires.js',
  'assets/js/kine-vf.js',
  'assets/js/kine-dessin.js',
  'assets/js/kine-decor.js',
  'assets/js/kine-createur.js',
  'assets/js/kine-capture.js',
  'assets/js/kine-eveil.js',
  'assets/js/kine-fiable.js', 'assets/js/kine-stats.js', 'assets/js/kine-recup.js', 'assets/js/kine-legal.js', 'assets/js/kine-textes.js', 'assets/js/kine-demo.js', 'assets/js/kine-anim.js',
  'assets/kine-app.css',
  'assets/fonts/bricolage-grotesque-latin-700-normal.woff2',
  'assets/fonts/bricolage-grotesque-latin-800-normal.woff2',
  'assets/fonts/figtree-latin-400-normal.woff2',
  'assets/fonts/figtree-latin-500-normal.woff2',
  'assets/fonts/figtree-latin-600-normal.woff2',
  'assets/fonts/figtree-latin-700-normal.woff2',
  'assets/lumiere/yass-salut.webp',
  'assets/lumiere/yass-bravo.webp',
  'assets/lumiere/yass-cheveux.webp',
  'assets/lumiere/tshirt-normal.webp',
  'assets/lumiere/jogging-normal.webp',
  'assets/lumiere/video-fente.webp',
  'assets/illus/kf-lancement.webp',
  'assets/illus/kf-lancement-fixe.webp',
  'assets/sons/lancement.mp3',
  'assets/lumiere/yass-anim/salut.webp',
  'assets/lumiere/yass-anim/joie.webp',
  'assets/lumiere/yass-anim/biceps.webp',
  'assets/lumiere/yass-anim/etire.webp',
  'assets/lumiere/yass-anim/pouce.webp',
  'assets/lumiere/yass-anim/course.webp',
  'assets/lumiere/yass-anim/st-marche.webp',
  'assets/illus/walk.webp',
  'assets/illus/back.webp',
  'assets/illus/knee.webp',
  'assets/illus/muscle.webp',
  'assets/illus/brain.webp',
  'assets/illus/moral.webp',
  'assets/illus/sleep.webp',
  'assets/illus/balance.webp',
  'assets/illus/lungs.webp',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png'
];
const STATIC_HOSTS = ['cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'www.gstatic.com'];
const STATIC = 'kineforce-static-1';   // 3D et Firebase : adresses versionnées, gardées entre les mises à jour (Yass reste là hors connexion)

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (cache) {
      // Chaque fichier est mis en cache séparément : un fichier manquant ne bloque pas l'installation
      return Promise.all(APP_FILES.map(function (f) { return cache.add(f).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION && k !== VOIX && k !== POSE && k !== STATIC && k !== ANATOMIE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function saveCopy(request, response) {
  if (response && response.ok && (response.type === 'basic' || response.type === 'cors')) {
    var copy = response.clone();
    caches.open(VERSION).then(function (cache) { cache.put(request, copy); });
  }
  return response;
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);

  // Bibliothèque 3D et polices : ne changent pas → cache d'abord
  if (STATIC_HOSTS.indexOf(url.hostname) >= 0) {
    e.respondWith(caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        if (res && res.ok && (res.type === 'basic' || res.type === 'cors')) { var c = res.clone(); caches.open(STATIC).then(function (cache) { cache.put(req, c); }); }
        return res;
      });
    }));
    return;
  }

  // Histoires en vidéo : le navigateur les lit directement, par morceaux, sans passer par le cache de l'appli
  if (url.origin === self.location.origin && /\/assets\/histoires\/[^/]+\.mp4$/.test(url.pathname)) return;

  // Voix enregistrée : chaque fichier a un nom unique et ne change jamais → cache d'abord, gardé entre les versions
  if (url.origin === self.location.origin && /\/assets\/voix\/[^/]+\.mp3$/.test(url.pathname)) {
    e.respondWith(caches.open(VOIX).then(function (cache) {
      return cache.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) { if (res && res.ok) cache.put(req, res.clone()); return res; });
      });
    }));
    return;
  }

  // Outil d'analyse caméra (gros fichiers qui ne changent pas) → cache d'abord, gardé entre les versions
  if (url.origin === self.location.origin && url.pathname.indexOf('/assets/pose/') >= 0) {
    e.respondWith(caches.open(POSE).then(function (cache) {
      return cache.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) { if (res && res.ok) cache.put(req, res.clone()); return res; });
      });
    }));
    return;
  }

  // Os et muscles de Yass (fichiers lourds, nom versionné) → cache d'abord, gardés entre les versions
  if (url.origin === self.location.origin && url.pathname.indexOf('/assets/anatomie/') >= 0) {
    e.respondWith(caches.open(ANATOMIE).then(function (cache) {
      return cache.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) { if (res && res.ok) cache.put(req, res.clone()); return res; });
      });
    }));
    return;
  }

  // Page d'accueil : réseau d'abord (toujours à jour), cache si hors connexion
  if (url.origin === self.location.origin && req.mode === 'navigate') {
    e.respondWith(
      fetch(req, { cache: 'no-cache' }).then(function (res) { return saveCopy(req, res); }).catch(function () {
        return caches.match(req).then(function (hit) { return hit || caches.match('index.html'); });
      })
    );
    return;
  }

  // Fichiers de l'appli (code, styles, images) : on répond tout de suite avec la copie gardée, et on la remet à jour
  // en arrière-plan. Chaque version de l'appli a son propre cache, donc la copie est celle de la version en cours.
  if (url.origin === self.location.origin) {
    e.respondWith(caches.match(req).then(function (hit) {
      var maj = fetch(req, { cache: 'no-cache' }).then(function (res) { return saveCopy(req, res); }).catch(function () { return hit; });
      if (hit) { e.waitUntil(maj.catch(function () {})); return hit; }
      return maj;
    }));
  }
  // Autres domaines (connexion, communauté) : comportement normal du navigateur
});

// ── Notifications : un seul gestionnaire (l'ancien affichait la notification en double) ──
// ── Notifications du jour (« Le saviez-vous ? », « Vrai ou faux ») ──
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'KinéForce', {
    body: d.body || '', icon: 'assets/icons/icon-192.png', badge: 'assets/icons/icon-192.png',
    tag: d.tag || 'kf-jour', data: { url: d.url || './' }
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  var what = new URL(url).searchParams.get('ouvrir');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].url.indexOf(self.registration.scope) === 0 && 'focus' in list[i]) { list[i].postMessage({ kfOuvrir: what }); return list[i].focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
