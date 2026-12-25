/* KinéForce · décor : donne à chaque séance sa couleur et installe la scène de l'accueil. Le dessin est dans kine-decor.css. */
(function () {
  "use strict";
  // La couleur vient du titre de la séance ; un titre inconnu garde le bleu nuit d'origine.
  var CLES = [["fessiers", /fessier|bassin|hanche/i], ["jambes", /inférieur|jambe|genou|cheville|mollet|cuisse|course/i],
    ["haut", /supérieur|haut du corps|épaule|bras|poitrine|coude|poignet/i], ["dos", /gainage|rachi|dos|lomb|cervic|abdo|tronc|posture/i], ["global", /global|complet|fonctionnel|équilibre|cardio/i]];
  function cle(titre) { for (var i = 0; i < CLES.length; i++) if (CLES[i][1].test(titre || "")) return CLES[i][0]; return ""; }
  function poser(el, titre) { if (!el) return; var k = cle(titre); if (k) el.setAttribute("data-sc", k); else el.removeAttribute("data-sc"); }
  function enCours() { try { var d = SEQ_DAYS[seqCurrentDay]; return d && document.getElementById("seq-overlay").classList.contains("open") ? d.label : ""; } catch (e) { return ""; } }
  function pluie() {
    var h = "", c = ["#ffd15c", "#ff6b52", "#8ff2dd", "#ffffff", "#aab6ff"];
    for (var i = 0; i < 26; i++) h += "<i style='--x:" + (i * 37 % 100) + "%;--c:" + c[i % 5] + ";--d:" + (2.6 + (i * 7 % 10) / 6) + "s;--r:" + (i * 13 % 20) / 10 + "s;--v:" + (i * 29 % 70 - 35) + "px'></i>";
    return "<div class='cele-pluie' aria-hidden='true'>" + h + "</div>";
  }
  var HALT = "<svg class='kd-halt' viewBox='0 0 74 24' aria-hidden='true'><rect x='14' y='10' width='46' height='5' rx='2' fill='#c5cbf5'/><rect x='4' y='4' width='8' height='17' rx='3' fill='#1f2750'/><rect x='12' y='1' width='8' height='23' rx='3' fill='#2f3870'/><rect x='54' y='1' width='8' height='23' rx='3' fill='#2f3870'/><rect x='62' y='4' width='8' height='17' rx='3' fill='#1f2750'/></svg>";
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
  function lancer() {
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
