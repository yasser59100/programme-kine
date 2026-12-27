/* KinéForce · décor : donne à chaque séance sa couleur et installe la scène de l'accueil. Le dessin est dans kine-decor.css. */
(function () {
  "use strict";
  // La couleur vient du titre de la séance ; un titre inconnu garde le bleu nuit d'origine.
  var CLES = [["fessiers", /fessier|bassin|hanche/i], ["jambes", /inférieur|jambe|jambier|genou|cheville|mollet|cuisse|course/i],
    ["haut", /supérieur|haut du corps|épaule|bras|poitrine|coude|poignet|poussée|tirage/i], ["dos", /gainage|rachi|\bdos\b|lomb|cervic|\bcou\b|abdo|tronc|posture/i], ["global", /global|complet|fonctionnel|équilibre|cardio|mobilité/i]];
  function cle(titre) { for (var i = 0; i < CLES.length; i++) if (CLES[i][1].test(titre || "")) return CLES[i][0]; return ""; }
  function poser(el, titre) { if (!el) return; var k = cle(titre); if (k) el.setAttribute("data-sc", k); else el.removeAttribute("data-sc"); }
  function enCours() { try { var d = SEQ_DAYS[seqCurrentDay]; return d && document.getElementById("seq-overlay").classList.contains("open") ? d.label : ""; } catch (e) { return ""; } }
  function pluie() {
    var h = "", c = ["#ffd15c", "#ff6b52", "#8ff2dd", "#ffffff", "#aab6ff"];
    for (var i = 0; i < 26; i++) h += "<i style='--x:" + (i * 37 % 100) + "%;--c:" + c[i % 5] + ";--d:" + (2.6 + (i * 7 % 10) / 6) + "s;--r:" + (i * 13 % 20) / 10 + "s;--v:" + (i * 29 % 70 - 35) + "px'></i>";
    return "<div class='cele-pluie' aria-hidden='true'>" + h + "</div>";
  }
  var HALT = "<svg class='kd-halt' viewBox='0 0 74 24' aria-hidden='true'><rect x='14' y='10' width='46' height='5' rx='2' fill='#c5cbf5'/><rect x='4' y='4' width='8' height='17' rx='3' fill='#1f2750'/><rect x='12' y='1' width='8' height='23' rx='3' fill='#2f3870'/><rect x='54' y='1' width='8' height='23' rx='3' fill='#2f3870'/><rect x='62' y='4' width='8' height='17' rx='3' fill='#1f2750'/></svg>";
  // Relance une mise en scène quand la page se redessine (une seule fois par image)
  function suivre(id, fn, essai) {
    var el = document.getElementById(id);
    if (!el) { if (essai < 4000) setTimeout(function () { suivre(id, fn, essai + 1); }, essai < 400 ? 250 : 1500); return; }
    var prevu = 0, plus = function () { if (prevu) return; prevu = 1; requestAnimationFrame(function () { prevu = 0; try { fn(); } catch (e) {} }); };
    new MutationObserver(plus).observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] }); window.addEventListener("resize", plus); plus();
  }
  function accueil() {
    var home = document.querySelector("#page-home.ka2-on .ka2-home"); if (!home) return;
    var h = new Date().getHours(), soir = h >= 20 || h < 6;
    if (soir) home.setAttribute("data-moment", "soir"); else home.removeAttribute("data-moment");
    var hero = home.querySelector(".ka2-hero");
    if (hero && home.dataset.kind !== "repos" && !hero.querySelector(".kd-halt")) hero.insertAdjacentHTML("beforeend", HALT);
    // la scène va d'un bord à l'autre de l'écran, quelle que soit la marge de la page
    var g = 0; for (var e = home.parentElement.querySelector(".ka2-welcome") || home.parentElement; e; e = e.offsetParent) g += e.offsetLeft;
    if (g > 0 && g < 60) home.parentElement.style.setProperty("--kd-bord", g + "px");
  }
  /* ── Programme : quatre semaines sur un chemin, une affiche par séance ── */
  var MONTEE = [[52, 104], [134, 88], [216, 64], [298, 36]];
  function pente(x) { for (var i = 1; i < MONTEE.length; i++) if (x <= MONTEE[i][0] || i === MONTEE.length - 1) { var a = MONTEE[i - 1], b = MONTEE[i], k = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * k; } }
  function chemin(n, now) {   // n drapeaux, « now » = étape en cours (à partir de 0)
    var P = []; for (var i = 0; i < n; i++) { var x = n === 1 ? 175 : 52 + 246 * i / (n - 1); P.push([x, pente(x)]); }
    now = Math.max(0, Math.min(n - 1, now));
    return "<svg class='kd-chemin' viewBox='0 0 350 150' preserveAspectRatio='xMidYMax slice' aria-hidden='true'>" +
      "<path d='M-400 150V96Q-60 60 60 92T260 60T760 20V150Z' fill='#7d8bf0'/><path d='M-400 150V118C-40 122 20 116 60 110S130 98 150 92 210 74 232 66 290 44 320 36 420 14 760-10V150Z' fill='#5fb985'/>" +
      "<path d='M-400 122C-40 124 20 118 60 112S130 100 150 94 210 76 232 68 290 46 320 38 420 16 760-8' fill='none' stroke='#f6deae' stroke-width='11'/>" +
      P.map(function (q, i) { return drapeau(q[0], q[1] + 3, i < now ? "ok" : i === now ? "now" : "", i + 1); }).join("") +
      "<image href='assets/lumiere/yass-salut.webp' x='" + (P[now][0] - 58) + "' y='" + (P[now][1] - 72) + "' width='62' height='78' preserveAspectRatio='xMidYMax meet'/></svg>";
  }
  function drapeau(x, y, etat, n) {
    var c = etat === "ok" ? "#ff6b52" : etat === "now" ? "#ffd15c" : "#dfe5ff", h = "<path d='M" + x + " " + y + "V" + (y - 40) + "' stroke='" + (etat ? "#6b3f33" : "#8d99d8") + "' stroke-width='3.4' stroke-linecap='round'/>" +
      "<path d='M" + (x + 1) + " " + (y - 40) + "q12-4 26 1l-6 8 6 9q-14-5-26-1z' fill='" + c + "'/>";
    return h + (etat === "ok" ? "<path d='M" + (x + 7) + " " + (y - 31) + "l3.4 3.4 7-7' fill='none' stroke='#fff' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'/>" :
      "<text x='" + (x + 11) + "' y='" + (y - 27.5) + "' text-anchor='middle' font-family='Bricolage,system-ui,sans-serif' font-size='11' font-weight='800' fill='#1b2a5a'>" + n + "</text>");
  }
  function programme() {
    var slab = document.querySelector("#prog-v2 .lu-pslab");
    if (slab && !slab.querySelector(".kd-chemin")) {
      var w = [].map.call(slab.querySelectorAll(".lu-ptrack i"), function (i) { return parseFloat(i.style.width) || 0; });
      if (w.length === 4) {
        var now = w.findIndex(function (v) { return v < 100; }); if (now < 0) now = 3;
        var t = slab.querySelector(".lu-t"), m = t && t.textContent.match(/Semaine (\d)/); if (m) now = Math.min(3, m[1] - 1);
        slab.insertAdjacentHTML("beforeend", chemin(4, now));
      }
    }
    document.querySelectorAll("#prog-v2 .lu-ses:not([data-kd])").forEach(function (b) { b.setAttribute("data-kd", "1"); var t = b.querySelector(".lu-ses-t b"); poser(b, t && t.textContent); if (!b.hasAttribute("data-sc")) b.setAttribute("data-sc", ""); });
  }
  /* ── Une scène en haut des pages Progrès et Mon kiné ── */
  var FOND = {
    vide: "",
    sommet: "<svg class='kd-fond' viewBox='0 0 390 330' preserveAspectRatio='xMidYMax slice' aria-hidden='true'><defs><linearGradient id='kdS' x2='0' y2='1'><stop stop-color='#2b4fa8'/><stop offset='.5' stop-color='#4f64bd'/><stop offset='.72' stop-color='#8a7fc4'/><stop offset='1' stop-color='#f0a48e'/></linearGradient></defs><path fill='url(#kdS)' d='M-600 0H1000V330H-600z'/>" +
      "<path d='M-40 330L70 150 160 258 262 118 470 330Z' fill='#6558a6'/><path d='M262 118l-32 44 17-8 15 13 15-14 17 9z' fill='#fff4ea'/><path d='M-600 330V286Q40 292 130 268T300 214T1000 150V330Z' fill='#4fa57f'/><path d='M-600 292Q40 296 130 272T300 218T1000 154' fill='none' stroke='#f6deae' stroke-width='12'/><path d='M338 208V142' stroke='#6b3f33' stroke-width='4.5' stroke-linecap='round'/><path d='M340 143q18-6 40 2l-9 12 9 13q-21-7-40-1z' fill='#ff6b52'/></svg>",
    porte: "<svg class='kd-fond' viewBox='0 0 390 330' preserveAspectRatio='xMidYMax slice' aria-hidden='true'><defs><linearGradient id='kdP' x2='0' y2='1'><stop stop-color='#4050da'/><stop offset='.7' stop-color='#5f6df0'/><stop offset='1' stop-color='#a9b4f6'/></linearGradient></defs><path fill='url(#kdP)' d='M-600 0H1000V330H-600z'/><circle cx='300' cy='176' r='140' fill='#fff' opacity='.08'/><circle cx='300' cy='176' r='96' fill='#fff' opacity='.1'/><path d='M-600 296H1000V330H-600z' fill='#7f8bea'/></svg>"
  };
  // Marges réelles du parent : la scène doit toucher les bords de l'écran (mesuré seulement quand la page est visible)
  function mesure(d) {
    var box = d && d.parentElement; if (!box || !box.offsetWidth) return;
    var x = 0, y = 0, c = getComputedStyle(box); for (var e = box; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    x += parseFloat(c.paddingLeft) || 0; y += parseFloat(c.paddingTop) || 0;
    if (x > 0 && x < 60) d.style.setProperty("--kd-bord", x + "px");
    d.style.setProperty("--kd-haut", Math.max(0, Math.min(120, y)) + "px");
  }
  function tete(box, fond, dedans) {
    var d = document.createElement("div"); d.className = "kd-tete"; d.innerHTML = FOND[fond] + dedans; box.insertBefore(d, box.firstChild); mesure(d);
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function progres() {
    var box = document.getElementById("suivi-v2"), k = box && box.querySelectorAll(".lu-kpi b"); if (!box || !k || k.length < 2) return;
    var n = parseInt(k[0].getAttribute("data-kd-v") || total() || k[0].textContent, 10) || 0; if (!n) return;
    var sem = semaine(), evo = [].map.call(box.querySelectorAll(".kr-ins"), function (e) { return e.textContent.trim(); }).filter(function (t) { return /^Ta douleur a baissé/.test(t); })[0];
    var dit = evo || (sem ? sem + " cette semaine. Chaque séance compte." : "Chaque séance compte."), t = box.querySelector(".kd-tete"), cle2 = n + "|" + dit;
    if (t) { if (t.getAttribute("data-c") === cle2) return mesure(t); t.remove(); }
    tete(box, "sommet", "<h1 class='lx-title'>Progrès</h1><p class='kd-gros'>" + n + " séance" + (n > 1 ? "s" : "") + "</p><p class='kd-dit'>" + esc(dit) + "</p><img class='kd-yass' alt='' src='assets/lumiere/yass-bravo.webp' style='right:17%;bottom:19%;height:118px;width:80px'>");
    box.querySelector(".kd-tete").setAttribute("data-c", cle2);
  }
  function liste() { try { return typeof sessions !== "undefined" && sessions ? sessions : JSON.parse(localStorage.getItem("kf-sessions") || "[]"); } catch (e) { return []; } }
  function total() { return liste().length; }
  function semaine() {
    var d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); var l = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    return liste().filter(function (s) { return String(s.date).slice(0, 10) >= l; }).length;
  }
  function kine() {
    var box = document.getElementById("monkine-body"); if (!box) return;
    var j = box.querySelector(".kmk-join"), t = box.querySelector(".kd-tete");
    if (!j) {   // patient relié : son parcours, étape par étape
      var et = box.querySelectorAll(".kms-et"), carte = box.querySelector(".kmk-step");
      if (!carte || et.length < 2) { if (t) t.remove(); return; }
      var no = -1; [].forEach.call(et, function (e, i) { if (e.classList.contains("now")) no = i; }); if (no < 0) no = box.querySelectorAll(".kms-et.done").length;
      var lire = function (q) { var e = carte.querySelector(q); return e ? e.textContent.trim() : ""; }, sg = no + "/" + et.length + lire(".kms-ck") + lire(".kms-ct");
      if (t && t.getAttribute("data-c") === sg) return mesure(t);
      if (t) t.remove();
      tete(box, "vide", "<h1 class='lx-title'>Mon parcours</h1><p class='kd-kick'>" + esc(lire(".kms-ck span")) + " · " + esc(lire(".kms-ck span:last-child")) + "</p><p class='kd-gros'>" + esc(lire(".kms-ct")) + "</p><p class='kd-dit'>" + esc(lire(".kms-cm")) + "</p>" + chemin(et.length, no));
      t = box.querySelector(".kd-tete"); t.classList.add("kd-parcours"); t.setAttribute("data-c", sg); return;
    }
    if (t && t.classList.contains("kd-parcours")) { t.remove(); t = null; }
    if (t) return mesure(t);
    tete(box, "porte", "<h1 class='lx-title'>Mon kiné</h1><p class='kd-gros' style='font-size:1.7rem'>Et si ton kiné te suivait ici&nbsp;?</p><p class='kd-dit'>Il prépare tes séances et voit tes bilans.</p><img class='kd-yass' alt='' src='assets/lumiere/yass-salut.webp' style='right:4%;bottom:9%;height:214px;width:38%'>");
  }
  function cabinet() {
    var h = document.querySelector("#page-cab-today .ka2-home"); if (!h) return;
    if (!h.offsetWidth) return; var x = 0; for (var e = h.parentElement; e; e = e.offsetParent) x += e.offsetLeft;
    if (x > 0 && x < 60) h.parentElement.style.setProperty("--kd-bord", x + "px");
  }
  function seances() {   // onglet Séances : une couleur par zone, et le premier exercice du kiné en image
    document.querySelectorAll("#page-mes .mx-grp:not([data-kd])").forEach(function (b) { b.setAttribute("data-kd", "1"); var t = b.querySelector("b"); poser(b, t && t.textContent); if (!b.hasAttribute("data-sc")) b.setAttribute("data-sc", ""); });
    var s = document.querySelector("#page-mes .kc-ses"), li = s && s.querySelector(".kc-ses-l li"); if (li) vignette(s, li.textContent, 0);
  }
  function vignette(el, nom, essai) {
    if (!el.isConnected || el.querySelector(".kd-vig")) return;
    var u = null; try { u = window.KineAvatar && KineAvatar.supports(nom) ? KineAvatar.snapshot(nom, 260) : null; } catch (e) {}
    if (u) { var i = new Image(); i.className = "kd-vig"; i.alt = ""; i.src = u; el.insertBefore(i, el.firstChild); return; }
    if (essai < 12 && el.offsetWidth) setTimeout(function () { vignette(el, nom, essai + 1); }, 900);
  }
  /* ── Espace kiné ── */
  var GUIDE = { genou: "Squat bilatéral", cheville: "Élévation des talons", epaule: "Rotation externe d'épaule", hanche: "Pont de hanche", rachis: "Dead bug", hopital: "Marche arrière" };
  function kineEspace() {
    var sh = document.getElementById("kcb-sheet"); if (!sh || !sh.classList.contains("open")) return;
    var c = sh.querySelector(".kf-sheet-body"); if (!c) return;
    var g = getComputedStyle(c); sh.style.setProperty("--kd-bord", g.paddingLeft); sh.style.setProperty("--kd-haut", g.paddingTop);
    sh.querySelectorAll(".kcb-pat:not([data-kd])").forEach(function (b) { b.setAttribute("data-kd", "1"); var t = b.querySelector("div span"); poser(b, t && t.textContent); });
    var slab = sh.querySelector(".kcb-slab-b"), bars = slab && slab.querySelectorAll(".kcb-bars i");
    if (bars && bars.length > 1 && !slab.querySelector(".kd-chemin")) slab.insertAdjacentHTML("beforeend", chemin(bars.length, slab.querySelectorAll(".kcb-bars i.done").length));
    sh.querySelectorAll(".kgq-tile").forEach(function (b) {
      var m = /gqZone\("(\w+)"\)/.exec(b.getAttribute("onclick") || ""); if (!m || !GUIDE[m[1]] || b.hasAttribute("data-kd")) return;
      b.setAttribute("data-kd", "1"); poser(b, b.textContent); if (!b.hasAttribute("data-sc")) b.setAttribute("data-sc", ""); vignette(b, GUIDE[m[1]], 0);
    });
  }
  function bilan() {
    var b = document.getElementById("seq-bilan"); if (!b || !b.classList.contains("open")) return;
    var s = b.querySelector(".kf-sub"); poser(b, s && s.textContent); if (!b.hasAttribute("data-sc")) b.setAttribute("data-sc", "");
    var c = b.querySelector(".kf-sheet-body"); if (!c) return; var g = getComputedStyle(c);
    b.style.setProperty("--kd-bord", g.paddingLeft); b.style.setProperty("--kd-haut", g.paddingTop);
  }
  function lancer() {
    // la marge de page change avec la hauteur de l'écran (rotation, barre du navigateur) : on remesure
    var rz = 0; window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { try { accueil(); cabinet(); } catch (e) {} }, 120); });
    [["page-guide", programme], ["page-suivi", progres], ["page-monkine", kine], ["page-cab-today", cabinet], ["seq-bilan", bilan], ["page-mes", seances], ["kcb-sheet", kineEspace]].forEach(function (q) { suivre(q[0], q[1], 0); });
    var t = document.getElementById("page-home"); if (!t) return;
    var prevu = 0, plus = function () { if (prevu) return; prevu = 1; requestAnimationFrame(function () { prevu = 0; accueil(); }); };
    new MutationObserver(plus).observe(t, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", plus); document.addEventListener("visibilitychange", plus); plus();
    var o = document.getElementById("seq-overlay");
    if (o) new MutationObserver(function () { poser(o, enCours()); }).observe(o, { attributes: true, attributeFilter: ["class"] });
  }
  window.KineDecor = { cle: cle, poser: poser, enCours: enCours, pluie: pluie };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", lancer); else lancer();
})();
