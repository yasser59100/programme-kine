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
  function vue(n) { if (!VU[n]) try { if (window.KineAvatar && KineAvatar.supports(n)) VU[n] = KineAvatar.snapshot(n, 220) || ""; } catch (e) {} return VU[n] || ""; }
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
  /* ── Dosage choisi par le kiné : { n: répétitions ou secondes, kg: charge }. Sans réglage, le dosage de base de l'exercice. ── */
  var RXS = /^\s*\d+\s*(?:×|fois|séries? de)\s*(?=\d)/i, RXN = /(\d+)(?:\s*à\s*\d+)?/;
  function doseBase(n) {
    var b = String((bib(n) || {}).repsLabel || ""), s = (b.match(RXS) || [""])[0];
    var t = b.slice(s.length).replace(/^(\d+) minutes?( \d+)?(?: secondes?)?/i, function (x, m, z) { return (+m * 60 + (+z || 0)) + " secondes"; }), m = t.match(RXN);
    if (!m) return null;
    var sec = /seconde/i.test(t), min = /minute/i.test(t), v = +m[1], met = /mètre/i.test(t);
    return { s: s, t: t, n: v, txt: m[0] !== m[1] ? m[0].replace(/\s*à\s*/, "–") : "", u: sec ? " s" : min ? " min" : met ? " m" : "", pas: sec ? (v >= 120 ? 30 : 5) : met ? 5 : 1, min: sec || met ? 5 : 1, max: sec ? 900 : met ? 200 : 60,
      mot: sec || min ? "Durée" : met ? "Distance" : /répétition/i.test(t) || !/[a-z]/i.test(t.replace(RXN, "").replace(/par .*/, "")) ? "Répétitions" : "Nombre",
      cote: (t.match(/par (jambe|côté|bras|pied|main)/i) || [""])[0], charge: type(n) === "renfo" && !gym(n) };
  }
  // d = { s: séries, n: répétitions ou durée, kg: charge }. court : pour la liste du kiné. Sans d.s, l'appli choisit le nombre de tours.
  function dose(n, d, court) {
    var b = String((bib(n) || {}).repsLabel || ""), x = doseBase(n); if (!d || !x) return b;
    var t = d.n ? x.t.replace(RXN, String(d.n)) : d.s ? x.t : b.slice(x.s.length);
    if (d.n === 1) t = t.replace(/répétitions/i, "répétition").replace(/minutes/i, "minute");
    return (d.s ? d.s + (court ? " × " : d.s > 1 ? " séries de " : " série de ") : x.s) + t + (d.kg ? (court ? " · " : " avec ") + String(d.kg).replace(".", ",") + " kg" : "");
  }
  /* ── Une carte : l'image montre l'exercice, le bas l'ajoute à la séance ── */
  function carte(n, on, clic, note) {
    var e = bib(n) || {};
    return "<div class='kpg-c" + (on ? " on" : "") + "'><button type='button' class='kpg-v' onclick='KineBiblio.demo(" + q(n) + ")' aria-label='" + esc("Voir : " + n) + "'>" + image(n) + "<u aria-hidden='true'>" + LIRE + "</u></button>" +
      "<button type='button' class='kcb-exck" + (on ? " on" : "") + "' aria-pressed='" + !!on + "' onclick='" + clic(n) + "'><span><b>" + esc(n) + "</b><small>" + esc(e.repsLabel || "") + "</small>" + (note ? "<em class='kpg-ou'>" + esc(note) + "</em>" : "") + "</span><i>" + (on ? OK : PLUS) + "</i></button></div>";
  }
  function grille(L, sel, clic, note) {   // du plus facile au plus difficile, les machines à la fin
    var N = { 1: "Facile", 2: "Intermédiaire", 3: "Difficile" }, h = "";
    var bloc = function (titre, pt, X) { if (X.length) h += "<h3 class='kpg-h'>" + (pt ? "<i class='kb-dot c" + pt + "' aria-hidden='true'></i>" : "") + titre + " <small>" + X.length + "</small></h3><div class='kpg-g'>" + X.map(function (n) { return carte(n, sel.indexOf(n) >= 0, clic, note && note(n)); }).join("") + "</div>"; };
    [1, 2, 3].forEach(function (c) { bloc(N[c], c, L.filter(function (n) { return !gym(n) && niveau(n) === c; })); });
    bloc("Avec une machine", 0, L.filter(gym));
    return h;
  }
  function bande(L, D) { return "<div class='kpg-b'>" + L.map(function (n) { return "<button type='button' onclick='KineBiblio.demo(" + q(n) + ")'><span>" + image(n) + "</span><b>" + esc(n) + "</b>" + (D && D[n] ? "<small>" + esc(dose(n, D[n])) + "</small>" : "") + "</button>"; }).join("") + "</div>"; }

  /* ── Séances conseillées : 6 exercices par étape, muscles variés, pas deux fois le même geste ──
     L'ordre du parcours compte : les exercices de base passent d'abord, puis la séance est rangée du plus facile au plus dur. */
  var FAM = [[/pompe de cheville/i, "pompe-cheville"], [/chaise contre|la chaise qui/i, "chaise"], [/assis-debout|se relever/i, "assis-debout"], [/squat/i, "squat"], [/fente/i, "fente"], [/pont|hip thrust/i, "pont"], [/planche|plank|gainage|bear/i, "planche"], [/marche$|de marche|step/i, "step"],
    [/élévations? d[ue]s? talon|talons levés|pointe d'un pied/i, "mollet"], [/soulevé|charnière|good morning|valise|ramasser/i, "charniere"], [/unipodal|équilibre|sur un pied|tandem/i, "equilibre"], [/rotation externe/i, "rot-ext"], [/rotation interne/i, "rot-int"], [/saut|bond|kangourou|pogo/i, "saut"],
    [/quatre pattes|quadrupédique/i, "quatre-pattes"], [/dead bug/i, "dead-bug"], [/pallof/i, "pallof"], [/leg extension|extension de genou|extension terminale/i, "extension-genou"], [/nordic|leg curl/i, "curl-ischio"], [/abduction|clamshell|coquillage/i, "abduction"], [/copenhague/i, "copenhague"], [/enroulement/i, "enroulement"], [/pompe/i, "pompe"], [/tirage|rowing/i, "tirage"]];
  var LOURD = /lest[ée]|en \d secondes|lourd|avec une charge|kettlebell|haltères?$/i, FLEX = /genoux vers la poitrine|enroulement|pencher en avant|affaisser/i, EXT = /^extension (couché|en appui|debout|lombaire)|glissement du bassin/i;
  function famille(n) { var V = window.KineVariantesEx; if (V && V.base[n]) n = V.base[n]; for (var i = 0; i < FAM.length; i++) if (FAM[i][0].test(n)) return FAM[i][1]; return n; }
  /* ── Type d'un exercice : mobilité, renforcement, équilibre ou souffle ── */
  var MOBI = null, RX_MOB = /étirement|glissement d|chat-vache|pendulaire|aidée, couché|livre ouvert|enfiler l'aiguille|genoux vers la poitrine|position de l'enfant|essuie-glace|bascule du bassin|respiration|rotation du (cou|tronc|buste)|inclinaison du cou|extension couché|extension passive|flexion assise|qui se balance|^alphabet|jambes sur la chaise|s'affaisser|se pencher en avant|^enroulement du dos, debout|extension debout, mains|reculer le bassin|mains? sur (la|le) (table|côté)|dans le dos$|au bâton|du bâton|avec un bâton|grimper avec la main|grand cercle lent|ange au sol|jambe qui descend|pompe de cheville|pied qui glisse|flexion du genou, pied/i;
  function type(n) {
    if (!MOBI) { MOBI = {}; if (window.KineMob) KineMob.S.forEach(function (x) { x.ex.forEach(function (m) { if (!/contraction|rentrer le menton/i.test(m)) MOBI[m] = 1; }); }); }
    var g = (bib(n) || {}).group; if (g === "mobilite" || MOBI[n] || RX_MOB.test(n)) return "mobilite";
    return g === "equilibre" ? "equilibre" : g === "cardio" || g === "reactif" ? "souffle" : "renfo";
  }
  function seances(pid, i, opts, genre) {
    var P = window.KineParcours; if (!P || !P.P[pid]) return [];
    var all = P.exos(pid, i, opts || {}), home = all.filter(function (n) { return !gym(n); }), reste = (home.length >= 4 ? home : all).slice(), out = [], fin = i >= P.P[pid].etapes.length - 1;
    // séance d'un seul type : on complète la mobilité avec les étirements prévus pour cette pathologie
    if (genre === "mobilite") { reste = reste.filter(function (n) { return type(n) === "mobilite"; }); if (window.KineMob) KineMob.forParcours(pid).forEach(function (x) { x.ex.forEach(function (n) { if (reste.indexOf(n) < 0 && type(n) === "mobilite" && bib(n)) reste.push(n); }); }); }
    else if (genre === "renfo") reste = reste.filter(function (n) { return type(n) === "renfo"; });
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
      if (!S.length || (S.length < 4 && out.length)) break;
      reste = reste.filter(function (n) { return S.indexOf(n) < 0; });
      out.push(S.map(function (n, k) { return [n, niveau(n), k]; }).sort(function (a, b) { return a[1] - b[1] || a[2] - b[2]; }).map(function (x) { return x[0]; }));
    }
    return out;
  }
  /* ════════ La page Progressions (kiné) ════════ */
  var Z = "genou", PID = "", ET = 0, SEL = [], TOUR = 0, Q = "";
  var ORD = ["genou", "rachis", "epaule", "cheville", "hanche", "coude", "poignet"], NOM = { genou: "Genou", rachis: "Dos et cou", epaule: "Épaule", cheville: "Cheville", hanche: "Hanche", coude: "Coude", poignet: "Poignet" };
  var AFF = { genou: ["jambes", "Squat bilatéral"], rachis: ["dos", "Superman quadrupédique en gainage"], epaule: ["haut", "Rotation externe d'épaule"], cheville: ["jambes", "Élévation des talons"], hanche: ["fessiers", "Pont de hanche"], coude: ["haut", "Rowing un bras appui chaise"], poignet: ["haut", "Lever et baisser le poignet, main dans le vide"] };
  function norm(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function feuille() {
    var el = document.getElementById("kpg-sheet");
    if (!el) { el = document.createElement("div"); el.id = "kpg-sheet"; el.className = "kf-sheet"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Progressions"); document.body.appendChild(el); }
    return el;
  }
  function liste(z) { return KP.ORDER.filter(function (id) { return KP.P[id].zone === z; }); }
  function vues(id) { var L = []; try { L = JSON.parse(localStorage.getItem("kf-prog-vues") || "[]"); } catch (e) {} if (id) { L = [id].concat(L.filter(function (x) { return x !== id; })).slice(0, 4); try { localStorage.setItem("kf-prog-vues", JSON.stringify(L)); } catch (e) {} } return L.filter(function (x) { return KP.P[x]; }); }
  function rang(id, f) {
    var P = KP.P[id], n = {}; P.etapes.forEach(function (e, i) { KP.exos(id, i, {}).forEach(function (x) { n[x] = 1; }); });
    var s = (seances(id, Math.min(1, P.etapes.length - 1), {})[0] || [])[0] || P.ref;
    return "<button type='button' class='kpg-p' onclick='" + (typeof f === "string" ? f : "KineProg.patho") + "(" + q(id) + ")'><span class='kpg-pi'>" + image(s) + "</span><span><b>" + esc(P.nom) + "</b><small>" + P.etapes.length + " étapes · " + Object.keys(n).length + " exercices</small></span><em aria-hidden='true'>›</em></button>";
  }
  function accueil() {
    var w = norm(Q).trim(), h = "";
    if (w) { var L = KP.ORDER.filter(function (id) { return KP.P[id].zone !== "hopital" && norm(KP.P[id].nom + " " + KP.P[id].long + " " + NOM[KP.P[id].zone]).indexOf(w) >= 0; }); h = L.length ? L.map(function (x) { return rang(x); }).join("") : "<p class='kf-none'>Aucune pathologie trouvée. Essaie « genou », « sciatique » ou « coiffe ».</p>"; }
    else {
      h += miennes(); var V = vues(); if (V.length) h += "<h2 class='kb-h'>Vues récemment</h2><div class='kpg-r'>" + V.map(function (id) { return "<button type='button' onclick='KineProg.patho(" + q(id) + ")'>" + esc(KP.P[id].nom) + "</button>"; }).join("") + "</div>";
      h += "<div class='kpg-z' role='tablist'>" + ORD.map(function (z) { return "<button type='button' role='tab' aria-selected='" + (z === Z) + "' class='" + (z === Z ? "on" : "") + "' onclick='KineProg.zone(" + q(z) + ")'>" + NOM[z] + "</button>"; }).join("") + "</div>" + liste(Z).map(function (x) { return rang(x); }).join("");
    }
    return h;
  }
  var GENRE = "", GEN = [["", "Mixte"], ["mobilite", "Mobilité"], ["renfo", "Renforcement"]];
  function genres(on, f) { return "<div class='kcb-seg' role='group' aria-label='Type de séance'>" + GEN.map(function (g) { return "<button type='button' class='" + (on === g[0] ? "on" : "") + "' aria-pressed='" + (on === g[0]) + "' onclick='" + f + "(" + q(g[0]) + ")'>" + g[1] + "</button>"; }).join("") + "</div>"; }

  /* ── Créer sa séance : choisir parmi tous les exercices, ranger, nommer, garder ── */
  var CREE = "", FT = "", FZ = "", NOMS = "", MID = "", REG = {}, MES = null, PLUSN = 24;
  var TYPES = [["", "Tout"], ["mobilite", "Mobilité"], ["renfo", "Renforcement"], ["equilibre", "Équilibre"], ["souffle", "Souffle"]];
  var ZG = [["", "Tout le corps"], ["genou ischio mollet", "Jambes"], ["hanche", "Hanche"], ["dos gainage", "Dos et ventre"], ["epaule poussee tirage bras", "Épaule et bras"], ["cou", "Cou"], ["main", "Main"], ["salle", "Machines"]];
  function puces(L, on, f) { return "<div class='kpg-pu'>" + L.map(function (x) { return "<button type='button' class='" + (on === x[0] ? "on" : "") + "' aria-pressed='" + (on === x[0]) + "' onclick='" + f + "(" + q(x[0]) + ")'>" + x[1] + "</button>"; }).join("") + "</div>"; }
  // zone d'un exercice de mobilité, d'équilibre… : d'après ses muscles et les mots de son nom
  function dansZone(e, FZ) {
    if (!FZ) return true; if (FZ.split(" ").indexOf(e.group) >= 0) return true;
    if (!/^(mobilite|equilibre|cardio|reactif)$/.test(e.group)) return false;
    var t = norm(e.name + " " + (window.KineMuscles && KineMuscles.of(e.name) || []).join(" "));
    return { "genou ischio mollet": /genou|cheville|mollet|talon|ischio|quadri|pied|jambe|squat|fente|releveur/, hanche: /hanche|fess|psoas|adduct|flechisseurs_hanche/, "dos gainage": /dos|lomb|bassin|chat|tronc|buste|abdo|obliq|enfant/, "epaule poussee tirage bras": /epaule|pector|triceps|bras|delto|coiffe|omoplate/, cou: /cou\b|menton|cervic/, main: /poignet|main|doigt/, salle: /machine/ }[FZ].test(t);
  }
  function resultats() {
    var w = norm(Q).trim().split(/\s+/).filter(Boolean);
    return KineBiblio.all().filter(function (e) { return !(e.reactif || e.group === "reactif") && (!FT || type(e.name) === FT) && dansZone(e, FZ) && w.every(function (x) { return norm(e.name).indexOf(x) >= 0; }); }).map(function (e) { return e.name; });
  }
  function listeCree() { var L = resultats(); return "<p class='kpg-aide'>" + (L.length ? L.length + " exercices. Touche l'image pour voir le mouvement, le + pour l'ajouter." : "Aucun exercice trouvé. Retire un filtre ou essaie un autre mot.") + "</p>" + grille(L.slice(0, PLUSN), SEL, clic) + (L.length > PLUSN ? "<button type='button' class='seq-btn-secondary' onclick='KineProg.suite()'>Voir la suite</button>" : ""); }
  function pageCree() {
    return "<div class='kf-h1 kcb-h1'>" + (MID ? "Modifier ma séance" : "Créer ma séance") + "</div><div class='kf-sub'>Mobilité, renforcement ou les deux : tu mélanges comme tu veux, 10 exercices au plus.</div>" +
      cherche("Chercher un exercice", "KineProg.chercheEx") + "<div><span class='kcb-lab'>Type</span>" + puces(TYPES, FT, "KineProg.typeF") + "</div><div><span class='kcb-lab'>Zone</span>" + puces(ZG, FZ, "KineProg.zoneF") + "</div><div id='kpg-l'>" + listeCree() + "</div>";
  }
  function bilan() {   // ce que contient la séance, d'un coup d'œil
    var n = {}, c = [0, 0, 0, 0]; SEL.forEach(function (x) { var t = type(x); n[t] = (n[t] || 0) + 1; c[niveau(x)]++; });
    var T = TYPES.slice(1).filter(function (t) { return n[t[0]]; }).map(function (t) { return n[t[0]] + " " + t[1].toLowerCase(); }), m = window.KineCompose && KineCompose.minutes ? KineCompose.minutes(SEL) : 0;
    return "<div class='kpg-bil'><b>" + T.join(" · ") + (m ? "<em>≈ " + m + " min</em>" : "") + "</b><span>" + [["Facile", 1], ["Intermédiaire", 2], ["Difficile", 3]].filter(function (x) { return c[x[1]]; }).map(function (x) { return "<i class='kb-dot c" + x[1] + "' aria-hidden='true'></i>" + c[x[1]] + " " + x[0].toLowerCase() + (c[x[1]] > 1 ? "s" : ""); }).join(" ") + "</span></div>";
  }
  function pageRange() {
    return "<div class='kf-h1 kcb-h1'>Ma séance</div>" + bilan() +
      "<label class='kcb-field'><span class='kcb-lab'>Nom de la séance</span><input class='kcb-in' maxlength='40' placeholder='Par exemple : genou, semaine 3' value='" + esc(NOMS) + "' oninput='KineProg.nom(this.value)'></label>" +
      "<div class='su-card kpg-o'>" + SEL.map(function (n, i) { var e = bib(n) || {}; return "<div><span class='kpg-oi'>" + image(n) + "</span><p><b>" + esc(n) + "</b><small>" + esc(e.repsLabel || "") + "</small></p>" +
        "<button type='button' aria-label='" + esc("Monter " + n) + "'" + (i ? "" : " disabled") + " onclick='KineProg.bouge(" + i + ",-1)'>↑</button><button type='button' aria-label='" + esc("Descendre " + n) + "'" + (i < SEL.length - 1 ? "" : " disabled") + " onclick='KineProg.bouge(" + i + ",1)'>↓</button><button type='button' aria-label='" + esc("Retirer " + n) + "' onclick='KineProg.prend(" + q(n) + ")'>×</button></div>"; }).join("") + "</div>" +
      "<button type='button' class='seq-btn-secondary' onclick='KineProg.creer(1)'>Ajouter un exercice</button>";
  }
  function charge() { if (MES || !window.fbCab || !fbCab.modeles) return; MES = []; fbCab.modeles().then(function (l) { MES = l; if (!PID && !CREE) dessinePage(); }, function () { MES = null; }); }
  function miennes() {
    charge();
    return "<button type='button' class='kpg-new' onclick='KineProg.creer()'><i aria-hidden='true'>" + PLUS + "</i><span><b>Créer ma séance</b><small>Tu choisis les exercices, tu la gardes, tu la donnes à qui tu veux</small></span></button>" +
      (MES && MES.length ? "<h2 class='kb-h'>Mes séances</h2>" + MES.map(function (m) { return "<button type='button' class='kpg-p' onclick='KineProg.ouvre(" + q(m.id) + ")'><span class='kpg-pi'>" + image((m.exos || [])[0] || "") + "</span><span><b>" + esc(m.nom) + "</b><small>" + (m.exos || []).length + " exercices</small></span><em aria-hidden='true'>›</em></button>"; }).join("") : "");
  }
  function cherche(ph, f) { return "<div class='kf-find'><label class='kf-search'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' aria-hidden='true'><circle cx='11' cy='11' r='7'/><path d='m20 20-3.5-3.5'/></svg><input type='search' autocomplete='off' placeholder='" + ph + "' aria-label='" + ph + "' value='" + esc(Q) + "' oninput='" + f + "(this.value)'></label></div>"; }
  function garde() {
    var nom = NOMS.trim().slice(0, 40); if (!nom) { if (window.showToast) showToast("Donne un nom à ta séance."); var i = document.querySelector("#kpg-sheet .kcb-in"); if (i) i.focus(); return; }
    var vieux = MID; var rg = {}; SEL.forEach(function (n) { if (REG[n]) rg[n] = REG[n]; }); fbCab.modeleSave({ nom: nom, exos: SEL.slice(), exosR: rg }).then(function (id) {
      MES = (MES || []).filter(function (m) { return m.id !== vieux; }).concat([{ id: id, nom: nom, exos: SEL.slice(), exosR: rg }]); MID = id; if (window.KineCabinet && KineCabinet.modOublie) KineCabinet.modOublie();
      if (vieux) fbCab.modeleDel(vieux).catch(function () {}); if (window.showToast) showToast("Séance enregistrée : " + nom); dessinePage();
    }, function () { if (window.showToast) showToast("Pas enregistrée : vérifie ta connexion, puis réessaie."); });
  }
  function clic(n) { return "KineProg.prend(" + q(n) + ")"; }
  /* ── Une pathologie : tout ce qu'on peut proposer, par étape du traitement ou du plus facile au plus dur ── */
  var VUE = "etape", PT = "", PK = "", KITS = [["", ""], ["sans", "Sans matériel"], ["elastique", "Élastique"], ["charge", "Charge"], ["step", "Marche"], ["coussin", "Coussin"], ["ballon", "Ballon"], ["machine", "Machine"]];
  function materiel(n) {
    var e = bib(n) || {}, k = norm((e.kit || []).join(" ") + " " + n);
    if (gym(n)) return ["machine"]; var o = [];
    if (/elastique/.test(k)) o.push("elastique"); if (/halt|kettlebell|charge|leste|lourd|bouteille|sac /.test(k)) o.push("charge"); if (/marche(?! )|\bstep\b|une marche|la marche/.test(k) && !/^marche/.test(norm(n))) o.push("step"); if (/coussin/.test(k)) o.push("coussin"); if (/ballon|balle/.test(k)) o.push("ballon");
    return o.length ? o : (e.kit || []).every(function (x) { return /tapis|mur|sol|espace|lit|couloir|chaise|appui stable|table/i.test(x); }) ? ["sans"] : [];
  }
  function passe(n) { return (!PT || type(n) === PT) && (!PK || materiel(n).indexOf(PK) >= 0); }
  function etapesDe(id) { var o = {}; KP.P[id].etapes.forEach(function (e, i) { KP.exos(id, i, {}).forEach(function (n) { (o[n] = o[n] || []).push(i + 1); }); }); return o; }
  function detail() {
    var P = KP.P[PID], O = etapesDe(PID), tous = Object.keys(O), vus = tous.filter(passe), K = {}; tous.forEach(function (n) { materiel(n).forEach(function (k) { K[k] = 1; }); });
    var h = "<div class='kcb-seg kpg-vue' role='group' aria-label='Ranger les exercices'>" + [["etape", "Par étape"], ["niveau", "Par difficulté"], ["idee", "Une idée"]].map(function (v) { return "<button type='button' class='" + (VUE === v[0] ? "on" : "") + "' aria-pressed='" + (VUE === v[0]) + "' onclick='KineProg.vuePar(" + q(v[0]) + ")'>" + v[1] + "</button>"; }).join("") + "</div>";
    var bandeE = "<div class='kpg-e' role='tablist'>" + P.etapes.map(function (e, i) { var n = KP.exos(PID, i, {}).filter(VUE === "idee" ? Boolean : passe).length; return "<button type='button' role='tab' aria-selected='" + (i === ET) + "' class='" + (i === ET ? "on" : "") + "' onclick='KineProg.etape(" + i + ")'><i>" + (i + 1) + "</i><b>" + esc(e.nom) + "</b><small>" + n + "</small></button>"; }).join("") + "</div>";
    if (VUE === "idee") {
      var T = seances(PID, ET, {}, GENRE), s = T.length ? T[TOUR % T.length] : [], pris = s.length && s.every(function (n) { return SEL.indexOf(n) >= 0; });
      return h + bandeE + "<p class='kpg-but'>" + esc(P.etapes[ET].but) + "</p><div class='su-card kpg-s'><div class='su-card-h'><b>Séance conseillée</b>" + (T.length > 1 ? "<button type='button' class='kpg-autre' onclick='KineProg.autre()'>En voir une autre</button>" : "") + "</div>" + genres(GENRE, "KineProg.genre") +
        (s.length ? bande(s) + "<button type='button' class='seq-btn-main' onclick='KineProg.seance()'" + (pris ? " disabled" : "") + ">" + (pris ? "Séance choisie" : "Prendre " + (s.length > 1 ? "ces " + s.length + " exercices" : "cet exercice")) + "</button>" : "<p class='kpg-aide'>Pas d'exercice de ce type à cette étape.</p>") + "</div>";
    }
    h += "<div class='kpg-pu kpg-fil' role='group' aria-label='Filtrer'>" + TYPES.slice(1).filter(function (t) { return tous.some(function (n) { return type(n) === t[0]; }); }).map(function (t) { return [t, PT, "pType"]; }).concat(KITS.slice(1).filter(function (k) { return K[k[0]]; }).map(function (k) { return [k, PK, "pKit"]; })).map(function (x) { var on = x[1] === x[0][0]; return "<button type='button' class='" + (on ? "on" : "") + "' aria-pressed='" + on + "' onclick='KineProg." + x[2] + "(" + q(on ? "" : x[0][0]) + ")'>" + x[0][1] + "</button>"; }).join("") + "</div>";
    var vide = "<p class='kpg-aide'>Aucun exercice avec ces filtres" + (VUE === "etape" ? " à cette étape" : "") + ".</p><button type='button' class='seq-btn-secondary' onclick='KineProg.pVide()'>Retirer les filtres</button>";
    if (VUE === "niveau") return h + "<p class='kpg-aide'>" + vus.length + " exercices, du plus facile au plus dur</p>" + (vus.length ? grille(vus, SEL, clic, function (n) { return "Étape " + O[n].join(" et "); }) : vide);
    var L = KP.exos(PID, ET, {}).filter(passe);
    return h + bandeE + "<p class='kpg-but'>" + esc(P.etapes[ET].but) + "</p><p class='kpg-aide'>" + L.length + " exercice" + (L.length > 1 ? "s" : "") + " à cette étape</p>" + (L.length ? grille(L, SEL, clic) : vide) +
      (ET < P.etapes.length - 1 ? "<button type='button' class='seq-btn-secondary' onclick='KineProg.etape(" + (ET + 1) + ")'>Étape suivante : " + esc(P.etapes[ET + 1].nom) + "</button>" : "");
  }

  /* ════════ Le menu « Ajouter un exercice » : toute la bibliothèque, en images, par zone ou par pathologie ════════
     o = { sel: function qui rend la liste choisie, clic: function (nom), max, un: un seul choix, titre } */
  var M = null, MZG = [["genou ischio mollet", "Jambes", "jambes", "Squat bilatéral"], ["mollet cheville", "Cheville et pied", "jambes", "Élévation des talons"], ["hanche", "Hanche et fessiers", "fessiers", "Pont de hanche"], ["dos gainage", "Dos et ventre", "dos", "Superman quadrupédique en gainage"], ["epaule poussee tirage bras", "Épaule et bras", "haut", "Rotation externe d'épaule"], ["cou", "Cou", "dos", "Rentrer le menton"], ["main", "Main et poignet", "haut", ""], ["equilibre", "Équilibre", "jambes", "Équilibre unipodal"], ["mobilite", "Mobilité", "dos", "Chat-vache"], ["cardio", "Souffle", "jambes", ""], ["salle", "Machines", "haut", ""]];
  function mFeuille() {
    var el = document.getElementById("kpg-menu");
    if (!el) { el = document.createElement("div"); el.id = "kpg-menu"; el.className = "kf-sheet"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Ajouter un exercice"); document.body.appendChild(el); }
    return el;
  }
  function mDans(e, z) {
    if (!z) return true; if (z === "mollet cheville") return e.group === "mollet" || /cheville|mollet|talon|orteil|pointe|pied/.test(norm(e.name)) && /^(mobilite|equilibre)$/.test(e.group) || (window.KineMuscles && KineMuscles.of(e.name) || []).indexOf("fibulaires") >= 0;
    if (z === "mobilite" || z === "cardio" || z === "equilibre") return e.group === z || (z === "mobilite" && type(e.name) === "mobilite");
    return dansZone(e, z);
  }
  function mListe() { return KineBiblio.all().filter(function (e) { return !KineBiblio.isReact(e) && (!M.type || type(e.name) === M.type) && mDans(e, M.q.trim() ? "" : M.zone) && KineBiblio.matches(e, M.q, ""); }).map(function (e) { return e.name; }); }
  function mClic(n) { return "KineProg.mPrend(" + q(n) + ")"; }
  function mOu(n) { var e = bib(n) || {}; return KineBiblio.groupName(e.group); }
  function mCorps() {
    var sel = M.sel() || [], w = M.q.trim(), h = "";
    if (w || (M.par === "zone" && M.zone)) {
      var L = mListe(), nz = norm(w), B = w ? L.filter(function (n) { return norm(n).indexOf(nz) >= 0; }).concat(L.filter(function (n) { return norm(n).indexOf(nz) < 0; })) : L, vus = B.slice(0, M.n);
      if (!w) h += puces(MZG.map(function (z) { return [z[0], z[1]]; }), M.zone, "KineProg.mZone");
      h += puces(TYPES, M.type, "KineProg.mType") + "<p class='kpg-aide' role='status'>" + (L.length ? L.length + " exercice" + (L.length > 1 ? "s" : "") + ". Touche l'image pour voir le mouvement, le + pour l'ajouter." : "Aucun exercice trouvé. Essaie « genou », « fesses » ou « élastique ».") + "</p>";
      if (w) h += "<div class='kpg-g'>" + vus.map(function (n) { return carte(n, sel.indexOf(n) >= 0, mClic, mOu(n)); }).join("") + "</div>";
      else { var R = L.map(function (n, i) { return [n, gym(n) ? 4 : niveau(n), i]; }).sort(function (a, b) { return a[1] - b[1] || a[2] - b[2]; }).map(function (x) { return x[0]; }).slice(0, M.n); h += grille(R, sel, mClic); }
      if (L.length > M.n) h += "<button type='button' class='seq-btn-secondary' onclick='KineProg.mSuite()'>Voir la suite (" + (L.length - M.n) + ")</button>";
      return h;
    }
    h += "<div class='kcb-seg' role='group' aria-label='Chercher par'>" + [["zone", "Par zone"], ["patho", "Par pathologie"]].map(function (v) { return "<button type='button' class='" + (M.par === v[0] ? "on" : "") + "' aria-pressed='" + (M.par === v[0]) + "' onclick='KineProg.mPar(" + q(v[0]) + ")'>" + v[1] + "</button>"; }).join("") + "</div>";
    if (M.par === "zone") return h + "<div class='kb-aff kpg-aff'>" + MZG.map(function (z) {
      var L = KineBiblio.all().filter(function (e) { return !KineBiblio.isReact(e) && mDans(e, z[0]); }); if (!L.length) return "";
      return "<button type='button' data-sc='" + z[2] + "' onclick='KineProg.mZone(" + q(z[0]) + ")'><span class='kpg-ai'>" + image(z[3] && bib(z[3]) ? z[3] : L[0].name) + "</span><b>" + z[1] + "</b><small>" + L.length + " exercices</small></button>"; }).join("") + "</div>";
    if (!M.pid) return h + "<div class='kpg-z' role='tablist'>" + ORD.map(function (z) { return "<button type='button' role='tab' aria-selected='" + (z === M.pz) + "' class='" + (z === M.pz ? "on" : "") + "' onclick='KineProg.mPz(" + q(z) + ")'>" + NOM[z] + "</button>"; }).join("") + "</div>" + liste(M.pz).map(function (id) { return rang(id, "KineProg.mPatho"); }).join("");
    var P = KP.P[M.pid];
    return h + "<button type='button' class='kcb-link kpg-chg' onclick='KineProg.mPatho(\"\")'>‹ Changer de pathologie</button><h2 class='kb-h'>" + esc(P.nom) + "</h2><div class='kpg-e' role='tablist'>" + P.etapes.map(function (e, i) { return "<button type='button' role='tab' aria-selected='" + (i === M.et) + "' class='" + (i === M.et ? "on" : "") + "' onclick='KineProg.mEtape(" + i + ")'><i>" + (i + 1) + "</i><b>" + esc(e.nom) + "</b></button>"; }).join("") + "</div>" + grille(KP.exos(M.pid, M.et, {}), sel, mClic);
  }
  function mPied() { var n = (M.sel() || []).length; return M.un ? "" : "<button type='button' class='seq-btn-main' onclick='KineProg.mFin()'>" + (n ? "Terminé (" + n + (M.max ? " sur " + M.max : "") + ")" : "Fermer") + "</button>"; }
  function mPeint(haut) {
    var b = document.getElementById("kpg-ml"), el = mFeuille(), x = [].map.call(b.querySelectorAll(".kpg-pu,.kpg-e"), function (e) { return e.scrollLeft; }), y = el.scrollTop;
    b.innerHTML = mCorps(); el.scrollTop = haut ? 0 : y; if (!haut) [].forEach.call(b.querySelectorAll(".kpg-pu,.kpg-e"), function (e, i) { e.scrollLeft = x[i] || 0; });
    else [].forEach.call(b.querySelectorAll(".kpg-pu,.kpg-e"), function (e) { var o = e.querySelector(".on"); if (o) e.scrollLeft = o.offsetLeft - 16; });
    var f = el.querySelector(".kf-sheet-foot"); if (f) f.innerHTML = mPied(); vignettes(b);
  }
  function choisir(o) {
    return (window.kfNeed ? kfNeed("suivi") : Promise.resolve()).then(function () {
      KP = window.KineParcours; M = Object.assign({ q: "", zone: "", type: "", par: "zone", pz: "genou", pid: "", et: 0, n: 24 }, o);
      var el = mFeuille();
      el.innerHTML = "<div class='kf-sheet-body'><button class='kf-back' onclick='KineProg.mRetour()' aria-label='Retour'>←</button><div class='kf-h1 kcb-h1'>" + esc(o.titre || "Ajouter un exercice") + "</div><div class='kf-sub'>Toute la bibliothèque, quelle que soit la pathologie du patient.</div>" + "<div class='kf-find'><label class='kf-search'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' aria-hidden='true'><circle cx='11' cy='11' r='7'/><path d='m20 20-3.5-3.5'/></svg><input type='search' autocomplete='off' autocorrect='off' placeholder='Muscle, geste ou matériel' aria-label='Chercher un exercice' oninput='KineProg.mCherche(this.value)'></label></div><div id='kpg-ml'></div></div>" + (o.un ? "" : "<div class='kf-sheet-foot kpg-foot'></div>");
      el.classList.add("open"); mPeint(true);
    });
  }
  function mFin() { var el = document.getElementById("kpg-menu"); if (el) { el.classList.remove("open"); el.innerHTML = ""; } var f = M && M.fini; M = null; if (f) f(); }

  function dessinePage(haut) {
    var el = feuille(), y = el.scrollTop, c = el.querySelector(".kpg-e"), x = c ? c.scrollLeft : 0, cf = el.querySelector(".kpg-fil"), xf = cf ? cf.scrollLeft : 0;
    el.innerHTML = "<div class='kf-sheet-body'><button class='kf-back' onclick='KineProg.retour()' aria-label='Retour'>←</button>" +
      (CREE === "choix" ? pageCree() : CREE === "range" ? pageRange() : PID ? "<div class='kf-h1 kcb-h1'>" + esc(KP.P[PID].nom) + "</div><div class='kf-sub'>" + Object.keys(etapesDe(PID)).length + " exercices, " + KP.P[PID].etapes.length + " étapes</div>" + detail() :
        "<div class='kf-h1 kcb-h1'>Par pathologie</div><div class='kf-sub'>Une panne d'idées ? Choisis la pathologie : tous ses exercices s'ouvrent en images, par étape ou par difficulté.</div>" +
        cherche("Chercher une pathologie", "KineProg.cherche") + "<div id='kpg-l'>" + accueil() + "</div>") + "</div>" +
      (!SEL.length ? "" : "<div class='kf-sheet-foot kpg-foot'>" + (CREE === "choix" ? "<button type='button' class='seq-btn-main' onclick='KineProg.range()'>Voir ma séance (" + SEL.length + ")</button>" :
        CREE === "range" ? "<div class='kcb-two'><button type='button' class='seq-btn-secondary' onclick='KineProg.garde()'>Enregistrer</button><button type='button' class='seq-btn-main' onclick='KineProg.envoyer()'>Donner</button></div>" + (MID ? "<button type='button' class='kcb-link kcb-danger' onclick='KineProg.jette()'>Supprimer cette séance</button>" : "") :
        "<button type='button' class='seq-btn-main' onclick='KineProg.envoyer()'>Donner à un patient (" + SEL.length + ")</button><button type='button' class='kcb-link' onclick='KineProg.vide()'>Tout retirer</button>") + "</div>");
    el.classList.add("open"); el.scrollTop = haut ? 0 : y;
    var on = el.querySelector(".kpg-e"); if (on) { on.scrollLeft = x; var b = on.querySelector(".on"); if (haut && b) on.scrollLeft = b.offsetLeft - 16; }
    cf = el.querySelector(".kpg-fil"); if (cf) cf.scrollLeft = xf;
    vignettes(el);
  }
  function open(z, pid, e) {
    return (window.kfNeed ? kfNeed("suivi") : Promise.resolve()).then(function () {
      KP = window.KineParcours; if (!KP) return;
      if (z) Z = z; PID = pid && KP.P[pid] ? pid : ""; ET = e || 0; TOUR = 0; SEL = []; Q = ""; CREE = ""; GENRE = ""; VUE = "etape"; PT = PK = ""; MES = null; if (PID) vues(PID); dessinePage(true);
    });
  }
  function ferme() { var el = document.getElementById("kpg-sheet"); if (el) el.classList.remove("open"); }
  var API = {
    zone: function (z) { Z = z; dessinePage(); }, patho: function (id) { PID = id; ET = 0; TOUR = 0; SEL = []; VUE = "etape"; PT = PK = ""; vues(id); dessinePage(true); },
    etape: function (i) { ET = i; TOUR = 0; dessinePage(true); }, autre: function () { TOUR++; dessinePage(); },
    cherche: function (t) { Q = t; var b = document.getElementById("kpg-l"); if (b) { b.innerHTML = accueil(); vignettes(b); } },
    prend: function (n) { var i = SEL.indexOf(n); if (i >= 0 && CREE === "range" && SEL.length === 1) { SEL = []; CREE = "choix"; dessinePage(true); return; } if (i >= 0) SEL.splice(i, 1); else if (SEL.length < 10) SEL.push(n); else { if (window.showToast) showToast("10 exercices au maximum."); return; } dessinePage(); },
    seance: function () { var T = seances(PID, ET, {}, GENRE), s = T[TOUR % T.length] || []; s.forEach(function (n) { if (SEL.indexOf(n) < 0 && SEL.length < 10) SEL.push(n); }); dessinePage(); },
    vide: function () { SEL = []; dessinePage(); },
    vuePar: function (v) { VUE = v; dessinePage(true); }, pType: function (t) { PT = t; dessinePage(); }, pKit: function (k) { PK = k; dessinePage(); }, pVide: function () { PT = PK = ""; dessinePage(); },
    mCherche: function (t) { M.q = t; M.n = 24; mPeint(true); }, mPar: function (v) { M.par = v; mPeint(true); }, mZone: function (z) { M.zone = z; M.n = 24; M.type = ""; mPeint(true); }, mType: function (t) { M.type = t; M.n = 24; mPeint(); }, mSuite: function () { M.n += 24; mPeint(); },
    mPz: function (z) { M.pz = z; mPeint(); }, mPatho: function (id) { M.pid = id; M.et = 0; mPeint(true); }, mEtape: function (i) { M.et = i; mPeint(); }, mFin: mFin,
    mPrend: function (n) { var o = M; o.clic(n); if (o.un) { mFin(); return; } mPeint(); },
    mRetour: function () { var i = document.querySelector("#kpg-menu input"); if (M.q) { M.q = ""; i.value = ""; mPeint(true); } else if (M.par === "zone" && M.zone) { M.zone = ""; M.type = ""; mPeint(true); } else if (M.pid) { M.pid = ""; mPeint(true); } else mFin(); },
    genre: function (g) { GENRE = g; TOUR = 0; dessinePage(); },
    creer: function (garder) { if (!garder) { SEL = []; REG = {}; NOMS = ""; MID = ""; FT = ""; FZ = ""; } Q = ""; PLUSN = 24; PID = ""; CREE = "choix"; dessinePage(true); },
    range: function () { CREE = "range"; dessinePage(true); },
    ouvre: function (id) { var m = (MES || []).filter(function (x) { return x.id === id; })[0]; if (!m) return; SEL = (m.exos || []).filter(bib).slice(0, 10); NOMS = m.nom; MID = id; REG = m.exosR || {}; CREE = "range"; dessinePage(true); },
    typeF: function (t) { FT = t; PLUSN = 24; dessinePage(); }, zoneF: function (z) { FZ = z; PLUSN = 24; dessinePage(); }, suite: function () { PLUSN += 24; dessinePage(); },
    chercheEx: function (t) { Q = t; PLUSN = 24; var b = document.getElementById("kpg-l"); if (b) { b.innerHTML = listeCree(); vignettes(b); } },
    nom: function (t) { NOMS = t; }, bouge: function (i, d) { var x = SEL.splice(i, 1)[0]; SEL.splice(i + d, 0, x); dessinePage(); }, garde: garde,
    jette: function () { KinePanneau.demander({ t: "Supprimer cette séance ?", p: "Les patients qui l'ont déjà reçue la gardent.", oui: "Supprimer", non: "Garder", danger: 1 }).then(function (ok) { if (!ok) return; var id = MID; fbCab.modeleDel(id).then(function () { MES = (MES || []).filter(function (m) { return m.id !== id; }); if (window.KineCabinet && KineCabinet.modOublie) KineCabinet.modOublie(); CREE = ""; SEL = []; MID = ""; Q = ""; dessinePage(true); }, function () { if (window.showToast) showToast("Pas supprimée : vérifie ta connexion."); }); }); },
    oublie: function () { MES = null; },
    retour: function () { if (CREE === "range" && !MID && SEL.length) { CREE = "choix"; dessinePage(true); } else if (CREE) { CREE = ""; SEL = []; Q = ""; dessinePage(true); } else if (PID) { PID = ""; SEL = []; dessinePage(true); } else ferme(); },
    envoyer: function () { if (SEL.length && window.KineCabinet && KineCabinet.donner) KineCabinet.donner(SEL.slice(), PID, MID ? REG : null); }
  };
  // En haut de la bibliothèque du kiné : une zone, un appui
  function entree() {
    return "<h2 class='kb-h'>Bibliothèque par pathologie</h2><div class='kb-aff kpg-aff'>" + ORD.map(function (z) {
      return "<button type='button' data-sc='" + AFF[z][0] + "' onclick='KineProg.open(" + q(z) + ")'><span class='kpg-ai'>" + image(AFF[z][1]) + "</span><b>" + NOM[z] + "</b><small>Toutes ses pathologies</small></button>"; }).join("") + "</div>" +
      "<button type='button' class='seq-btn-secondary kpg-tout' onclick='KineProg.open()'>Toutes les pathologies et mes séances</button>";
  }
  var out = { choisir: choisir, open: open, ferme: ferme, entree: entree, vue: vue, image: image, vignettes: vignettes, carte: carte, grille: grille, bande: bande, seances: seances, genres: genres, type: type, dose: dose, doseBase: doseBase, gym: gym, esc: esc, q: q };
  Object.keys(API).forEach(function (k) { out[k] = API[k]; });
  return out;
})();
