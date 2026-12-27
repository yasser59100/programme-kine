/* ═══════════ KinéForce — Progressions : une pathologie, ses étapes, les exercices en images, du plus facile au plus dur.
   Sert aussi de brique aux autres écrans : carte d'exercice illustrée, vignettes dessinées petit à petit, séances conseillées. ═══════════ */
window.KineProg = (function () {
  "use strict";
  var KP = null, VU = {};   // vignettes déjà dessinées : pas de clignotement quand l'écran se redessine
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function q(t) { return JSON.stringify(t).replace(/&/g, "&amp;").replace(/'/g, "&#39;").replace(/"/g, "&quot;"); }
  function bib(n) { return window.KineBiblio ? KineBiblio.find(n) : null; }
  function gym(n) { var e = bib(n); return !!(e && e.gym); }
  function niveau(n) { return window.KineBiblio ? KineBiblio.color(n) || 1 : 1; }
  var OK = "<svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='m5 12.5 4.5 4.5L19 7.5'/></svg>",
    PLUS = "<svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3' stroke-linecap='round' aria-hidden='true'><path d='M12 5v14M5 12h14'/></svg>",
    LIRE = "<svg width='12' height='12' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'><path d='M7 4.5v15l13-7.5z'/></svg>";

  /* ── Vignettes : une à la fois, seulement celles qu'on voit, sans bloquer le doigt ── */
  function image(n) { return VU[n] ? "<img src='" + VU[n] + "' alt=''>" : "<i class='kpg-im' data-yass='" + esc(n) + "'></i>"; }
  var file = [], enCours = 0, oeil = null;
  function dessine() {
    var el = file.shift(); if (!el) { enCours = 0; return; }
    if (!el.isConnected) { setTimeout(dessine, 0); return; }
    var n = el.getAttribute("data-yass"), u = VU[n] || null;
    try { if (!u && window.KineAvatar && KineAvatar.supports(n)) u = KineAvatar.snapshot(n, 220); } catch (e) {}
    if (u) { VU[n] = u; var i = new Image(); i.alt = ""; i.src = u; el.replaceWith(i); }
    else { var k = +el.getAttribute("data-k") || 0; if (k < 14 && window.KineAvatar && KineAvatar.supports(n)) { el.setAttribute("data-k", k + 1); file.push(el); setTimeout(dessine, 500); return; } }
    setTimeout(dessine, 16);
  }
  function lance() { if (!enCours) { enCours = 1; setTimeout(dessine, 30); } }
  function vignettes(root) {
    if (!root) return;
    var L = root.querySelectorAll(".kpg-im[data-yass]");
    if (!window.IntersectionObserver) { [].forEach.call(L, function (e) { file.push(e); }); lance(); return; }
    if (!oeil) oeil = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { oeil.unobserve(e.target); file.push(e.target); lance(); } }); }, { rootMargin: "240px" });
    [].forEach.call(L, function (e) { oeil.observe(e); });
  }
  // Tout écran qui affiche une case d'image la voit se remplir, sans avoir à le demander
  var tic = 0; function guette() { if (!window.MutationObserver) return; new MutationObserver(function () { if (tic) return; tic = setTimeout(function () { tic = 0; vignettes(document); }, 120); }).observe(document.body, { childList: true, subtree: true }); vignettes(document); }
  if (document.body) guette(); else document.addEventListener("DOMContentLoaded", guette);
  /* ── Une carte : l'image montre l'exercice, le bas l'ajoute à la séance ── */
  function carte(n, on, clic) {
    var e = bib(n) || {};
    return "<div class='kpg-c" + (on ? " on" : "") + "'><button type='button' class='kpg-v' onclick='KineBiblio.demo(" + q(n) + ")' aria-label='" + esc("Voir : " + n) + "'>" + image(n) + "<u aria-hidden='true'>" + LIRE + "</u></button>" +
      "<button type='button' class='kcb-exck" + (on ? " on" : "") + "' aria-pressed='" + !!on + "' onclick='" + clic(n) + "'><span><b>" + esc(n) + "</b><small>" + esc(e.repsLabel || "") + "</small></span><i>" + (on ? OK : PLUS) + "</i></button></div>";
  }
  function grille(L, sel, clic) {   // du plus facile au plus difficile, les machines à la fin
    var N = { 1: "Facile", 2: "Intermédiaire", 3: "Difficile" }, h = "";
    var bloc = function (titre, pt, X) { if (X.length) h += "<h3 class='kpg-h'>" + (pt ? "<i class='kb-dot c" + pt + "' aria-hidden='true'></i>" : "") + titre + "</h3><div class='kpg-g'>" + X.map(function (n) { return carte(n, sel.indexOf(n) >= 0, clic); }).join("") + "</div>"; };
    [1, 2, 3].forEach(function (c) { bloc(N[c], c, L.filter(function (n) { return !gym(n) && niveau(n) === c; })); });
    bloc("Avec une machine", 0, L.filter(gym));
    return h;
  }
  function bande(L) { return "<div class='kpg-b'>" + L.map(function (n) { return "<button type='button' onclick='KineBiblio.demo(" + q(n) + ")'><span>" + image(n) + "</span><b>" + esc(n) + "</b></button>"; }).join("") + "</div>"; }

  /* ── Séances conseillées : 6 exercices par étape, muscles variés, pas deux fois le même geste ──
     L'ordre du parcours compte : les exercices de base passent d'abord, puis la séance est rangée du plus facile au plus dur. */
  var FAM = [[/pompe de cheville/i, "pompe-cheville"], [/chaise contre|la chaise qui/i, "chaise"], [/assis-debout|se relever/i, "assis-debout"], [/squat/i, "squat"], [/fente/i, "fente"], [/pont|hip thrust/i, "pont"], [/planche|plank|gainage|bear/i, "planche"], [/marche$|de marche|step/i, "step"],
    [/élévations? d[ue]s? talon|talons levés|pointe d'un pied/i, "mollet"], [/soulevé|charnière|good morning|valise|ramasser/i, "charniere"], [/unipodal|équilibre|sur un pied|tandem/i, "equilibre"], [/rotation externe/i, "rot-ext"], [/rotation interne/i, "rot-int"], [/saut|bond|kangourou|pogo/i, "saut"],
    [/quatre pattes|quadrupédique/i, "quatre-pattes"], [/dead bug/i, "dead-bug"], [/pallof/i, "pallof"], [/leg extension|extension de genou|extension terminale/i, "extension-genou"], [/nordic|leg curl/i, "curl-ischio"], [/abduction|clamshell|coquillage/i, "abduction"], [/copenhague/i, "copenhague"], [/enroulement/i, "enroulement"], [/pompe/i, "pompe"], [/tirage|rowing/i, "tirage"]];
  var LOURD = /lest[ée]|en \d secondes|lourd|avec une charge|kettlebell|haltères?$/i, FLEX = /genoux vers la poitrine|enroulement|pencher en avant|affaisser/i, EXT = /^extension (couché|en appui|debout|lombaire)|glissement du bassin/i;
  function famille(n) { var V = window.KineVariantesEx; if (V && V.base[n]) n = V.base[n]; for (var i = 0; i < FAM.length; i++) if (FAM[i][0].test(n)) return FAM[i][1]; return n; }
  function seances(pid, i, opts) {
    var P = window.KineParcours; if (!P || !P.P[pid]) return [];
    var all = P.exos(pid, i, opts || {}), home = all.filter(function (n) { return !gym(n); }), reste = (home.length >= 4 ? home : all).slice(), out = [], fin = i >= P.P[pid].etapes.length - 1;
    // charges, lestés et descentes lentes : après les exercices de base, sauf en fin de parcours
    if (!fin) reste = reste.filter(function (n) { return !LOURD.test(n); }).concat(reste.filter(function (n) { return LOURD.test(n); }));
    while (reste.length && out.length < 4) {
      var S = [], mus = {}, fam = {};
      [[1, 2], [1, 3], [9, 9]].forEach(function (R) {   // d'abord bien varié, puis on assouplit s'il en manque
        reste.slice().forEach(function (n) {
          if (S.length >= 6 || S.indexOf(n) >= 0) return;
          var f = famille(n), m = (window.KineMuscles && KineMuscles.of(n) || [n])[0];
          if (pid === "sciatique" && ((FLEX.test(n) && S.some(function (x) { return EXT.test(x); })) || (EXT.test(n) && S.some(function (x) { return FLEX.test(x); })))) return;   // un seul sens à la fois : celui qui soulage
          if ((fam[f] || 0) >= R[0] || (mus[m] || 0) >= R[1]) return;
          S.push(n); fam[f] = (fam[f] || 0) + 1; mus[m] = (mus[m] || 0) + 1;
        });
      });
      if (S.length < 4 && out.length) break;
      reste = reste.filter(function (n) { return S.indexOf(n) < 0; });
      out.push(S.map(function (n, k) { return [n, niveau(n), k]; }).sort(function (a, b) { return a[1] - b[1] || a[2] - b[2]; }).map(function (x) { return x[0]; }));
    }
    return out;
  }
  /* ════════ La page Progressions (kiné) ════════ */
  var Z = "genou", PID = "", ET = 0, SEL = [], TOUR = 0, Q = "";
  var ORD = ["genou", "rachis", "epaule", "cheville", "hanche", "coude"], NOM = { genou: "Genou", rachis: "Dos et cou", epaule: "Épaule", cheville: "Cheville", hanche: "Hanche", coude: "Coude" };
  var AFF = { genou: ["jambes", "Squat bilatéral"], rachis: ["dos", "Superman quadrupédique en gainage"], epaule: ["haut", "Rotation externe d'épaule"], cheville: ["jambes", "Élévation des talons"], hanche: ["fessiers", "Pont de hanche"], coude: ["haut", "Rowing un bras appui chaise"] };
  function norm(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function feuille() {
    var el = document.getElementById("kpg-sheet");
    if (!el) { el = document.createElement("div"); el.id = "kpg-sheet"; el.className = "kf-sheet"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Progressions"); document.body.appendChild(el); }
    return el;
  }
  function liste(z) { return KP.ORDER.filter(function (id) { return KP.P[id].zone === z; }); }
  function vues(id) { var L = []; try { L = JSON.parse(localStorage.getItem("kf-prog-vues") || "[]"); } catch (e) {} if (id) { L = [id].concat(L.filter(function (x) { return x !== id; })).slice(0, 4); try { localStorage.setItem("kf-prog-vues", JSON.stringify(L)); } catch (e) {} } return L.filter(function (x) { return KP.P[x]; }); }
  function rang(id) {
    var P = KP.P[id], n = {}; P.etapes.forEach(function (e, i) { KP.exos(id, i, {}).forEach(function (x) { n[x] = 1; }); });
    var s = (seances(id, Math.min(1, P.etapes.length - 1), {})[0] || [])[0] || P.ref;
    return "<button type='button' class='kpg-p' onclick='KineProg.patho(" + q(id) + ")'><span class='kpg-pi'>" + image(s) + "</span><span><b>" + esc(P.nom) + "</b><small>" + P.etapes.length + " étapes · " + Object.keys(n).length + " exercices</small></span><em aria-hidden='true'>›</em></button>";
  }
  function accueil() {
    var w = norm(Q).trim(), h = "";
    if (w) { var L = KP.ORDER.filter(function (id) { return KP.P[id].zone !== "hopital" && norm(KP.P[id].nom + " " + KP.P[id].long + " " + NOM[KP.P[id].zone]).indexOf(w) >= 0; }); h = L.length ? L.map(rang).join("") : "<p class='kf-none'>Aucune pathologie trouvée. Essaie « genou », « sciatique » ou « coiffe ».</p>"; }
    else {
      var V = vues(); if (V.length) h += "<h2 class='kb-h'>Vues récemment</h2><div class='kpg-r'>" + V.map(function (id) { return "<button type='button' onclick='KineProg.patho(" + q(id) + ")'>" + esc(KP.P[id].nom) + "</button>"; }).join("") + "</div>";
      h += "<div class='kpg-z' role='tablist'>" + ORD.map(function (z) { return "<button type='button' role='tab' aria-selected='" + (z === Z) + "' class='" + (z === Z ? "on" : "") + "' onclick='KineProg.zone(" + q(z) + ")'>" + NOM[z] + "</button>"; }).join("") + "</div>" + liste(Z).map(rang).join("");
    }
    return h;
  }
  function clic(n) { return "KineProg.prend(" + q(n) + ")"; }
  function detail() {
    var P = KP.P[PID], et = P.etapes[ET], T = seances(PID, ET, {}), s = T.length ? T[TOUR % T.length] : [], pris = s.length && s.every(function (n) { return SEL.indexOf(n) >= 0; });
    return "<div class='kpg-e' role='tablist'>" + P.etapes.map(function (e, i) { return "<button type='button' role='tab' aria-selected='" + (i === ET) + "' class='" + (i === ET ? "on" : "") + "' onclick='KineProg.etape(" + i + ")'><i>" + (i + 1) + "</i><b>" + esc(e.nom) + "</b></button>"; }).join("") + "</div>" +
      "<p class='kpg-but'>" + esc(et.but) + "</p>" +
      (s.length ? "<div class='su-card kpg-s'><div class='su-card-h'><b>Séance conseillée</b>" + (T.length > 1 ? "<button type='button' class='kpg-autre' onclick='KineProg.autre()'>En voir une autre</button>" : "") + "</div>" + bande(s) +
        "<button type='button' class='seq-btn-main' onclick='KineProg.seance()'" + (pris ? " disabled" : "") + ">" + (pris ? "Séance choisie" : "Prendre ces " + s.length + " exercices") + "</button></div>" : "") +
      "<h2 class='kb-h'>Tous les exercices de l'étape</h2><p class='kpg-aide'>Touche l'image pour voir le mouvement, le + pour l'ajouter.</p>" + grille(KP.exos(PID, ET, {}), SEL, clic);
  }
  function dessinePage(haut) {
    var el = feuille(), y = el.scrollTop, c = el.querySelector(".kpg-e"), x = c ? c.scrollLeft : 0;
    el.innerHTML = "<div class='kf-sheet-body'><button class='kf-back' onclick='KineProg.retour()' aria-label='Retour'>←</button>" +
      (PID ? "<div class='kf-h1 kcb-h1'>" + esc(KP.P[PID].nom) + "</div>" + detail() :
        "<div class='kf-h1 kcb-h1'>Progressions</div><div class='kf-sub'>Choisis la pathologie : les exercices sont rangés par étape, du plus facile au plus dur.</div>" +
        "<div class='kf-find'><label class='kf-search'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' aria-hidden='true'><circle cx='11' cy='11' r='7'/><path d='m20 20-3.5-3.5'/></svg><input type='search' autocomplete='off' placeholder='Chercher une pathologie' aria-label='Chercher une pathologie' value='" + esc(Q) + "' oninput='KineProg.cherche(this.value)'></label></div><div id='kpg-l'>" + accueil() + "</div>") + "</div>" +
      (SEL.length ? "<div class='kf-sheet-foot kpg-foot'><button type='button' class='seq-btn-main' onclick='KineProg.envoyer()'>Donner à un patient (" + SEL.length + ")</button><button type='button' class='kcb-link' onclick='KineProg.vide()'>Tout retirer</button></div>" : "");
    el.classList.add("open"); el.scrollTop = haut ? 0 : y;
    var on = el.querySelector(".kpg-e"); if (on) { on.scrollLeft = x; var b = on.querySelector(".on"); if (haut && b) on.scrollLeft = b.offsetLeft - 16; }
    vignettes(el);
  }
  function open(z, pid, e) {
    return (window.kfNeed ? kfNeed("suivi") : Promise.resolve()).then(function () {
      KP = window.KineParcours; if (!KP) return;
      if (z) Z = z; PID = pid && KP.P[pid] ? pid : ""; ET = e || 0; TOUR = 0; SEL = []; Q = ""; if (PID) vues(PID); dessinePage(true);
    });
  }
  function ferme() { var el = document.getElementById("kpg-sheet"); if (el) el.classList.remove("open"); }
  var API = {
    zone: function (z) { Z = z; dessinePage(); }, patho: function (id) { PID = id; ET = 0; TOUR = 0; SEL = []; vues(id); dessinePage(true); },
    etape: function (i) { ET = i; TOUR = 0; dessinePage(true); }, autre: function () { TOUR++; dessinePage(); },
    cherche: function (t) { Q = t; var b = document.getElementById("kpg-l"); if (b) { b.innerHTML = accueil(); vignettes(b); } },
    prend: function (n) { var i = SEL.indexOf(n); if (i >= 0) SEL.splice(i, 1); else if (SEL.length < 10) SEL.push(n); else { if (window.showToast) showToast("10 exercices au maximum."); return; } dessinePage(); },
    seance: function () { var T = seances(PID, ET, {}), s = T[TOUR % T.length] || []; s.forEach(function (n) { if (SEL.indexOf(n) < 0 && SEL.length < 10) SEL.push(n); }); dessinePage(); },
    vide: function () { SEL = []; dessinePage(); },
    retour: function () { if (PID) { PID = ""; SEL = []; dessinePage(true); } else ferme(); },
    envoyer: function () { if (SEL.length && window.KineCabinet && KineCabinet.donner) KineCabinet.donner(SEL.slice(), PID); }
  };
  // En haut de la bibliothèque du kiné : une zone, un appui
  function entree() {
    return "<h2 class='kb-h'>Progressions par pathologie</h2><div class='kb-aff kpg-aff'>" + ["genou", "rachis", "epaule", "cheville"].map(function (z) {
      return "<button type='button' data-sc='" + AFF[z][0] + "' onclick='KineProg.open(" + q(z) + ")'><span class='kpg-ai'>" + image(AFF[z][1]) + "</span><b>" + NOM[z] + "</b><small>Étape par étape</small></button>"; }).join("") + "</div>" +
      "<button type='button' class='seq-btn-secondary kpg-tout' onclick='KineProg.open()'>Toutes les pathologies</button>";
  }
  var out = { open: open, ferme: ferme, entree: entree, image: image, vignettes: vignettes, carte: carte, grille: grille, bande: bande, seances: seances, gym: gym, esc: esc, q: q };
  Object.keys(API).forEach(function (k) { out[k] = API[k]; });
  return out;
})();
