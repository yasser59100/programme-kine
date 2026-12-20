/* ═══════════ KinéForce — mouvements de l'interface ═══════════
   1. Changement d'onglet : la page glisse dans le sens de la navigation (vers la gauche si on va vers un onglet à droite).
   2. Les grands chiffres (séances faites, points de douleur, pourcentages) montent jusqu'à leur valeur à l'ouverture.
   3. Les courbes se dessinent de gauche à droite.
   Rien ne bouge si le téléphone demande moins d'animations (réglage d'accessibilité). */
(function () {
  "use strict";
  var motion;
  try { motion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)"); } catch (e) {}
  var slideTimers = new WeakMap();

  function navIndex(id) {
    var bn = window.pageMap && pageMap[id], el = bn && document.getElementById(bn);
    if (!el) return -1;
    return [].indexOf.call(document.querySelectorAll(".bottom-nav .bnav-btn"), el);
  }
  var cur = null;
  function slide(id) {
    var page = document.getElementById("page-" + id); if (!page) return;
    var a = navIndex(cur), b = navIndex(id); cur = id;
    if ((motion && motion.matches) || a < 0 || b < 0 || a === b) return;
    clearTimeout(slideTimers.get(page));
    page.classList.remove("kf-in-r", "kf-in-l"); void page.offsetWidth;
    page.classList.add(b > a ? "kf-in-r" : "kf-in-l");
    slideTimers.set(page, setTimeout(function () { page.classList.remove("kf-in-r", "kf-in-l"); }, 300));
  }

  // Chiffres : seulement les grands nombres seuls (« 21 », « 81 % », « −3 »), visibles à l'écran
  var NUM = /^([−-]?)(\d{1,4})(?:([,.])(\d))?(\s?%|\/\d+)?$/;
  function countUp(root) {
    [].forEach.call(root.querySelectorAll("b, strong, .kf-num"), function (el) {
      if (el.dataset.kfCount || el.children.length) return;
      var t = (el.textContent || "").trim(), m = t.match(NUM); if (!m) return;
      var fs = parseFloat(getComputedStyle(el).fontSize) || 0; if (fs < 22) return;
      var r = el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
      var sign = m[1], end = +(m[2] + (m[4] ? "." + m[4] : "")), dec = m[4] ? 1 : 0, sep = m[3] || ",", tail = m[5] || "";
      if (!end) return;
      el.dataset.kfCount = "1";
      var t0 = performance.now(), dur = Math.min(900, 420 + end * 12);
      el.style.fontVariantNumeric = "tabular-nums";
      (function step(now) {
        var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = end * e;
        el.textContent = sign + (dec ? v.toFixed(1).replace(".", sep) : Math.round(v)) + tail;
        if (k < 1) requestAnimationFrame(step); else el.textContent = t;
      })(t0);
    });
  }
  // Courbes : un trait sans remplissage, assez large pour être un graphique
  function drawLines(root) {
    [].forEach.call(root.querySelectorAll("svg polyline, svg path"), function (p) {
      if (p.dataset.kfDraw) return;
      var cs = getComputedStyle(p); if (cs.fill !== "none" && p.getAttribute("fill") !== "none") return;
      var svg = p.ownerSVGElement, r = svg && svg.getBoundingClientRect(); if (!r || r.width < 110 || r.bottom < 0 || r.top > innerHeight) return;
      var L = 0; try { L = p.getTotalLength(); } catch (e) {} if (!L || L < 40) return;
      p.dataset.kfDraw = "1";
      p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
      p.getBoundingClientRect();
      p.style.transition = "stroke-dashoffset .9s cubic-bezier(.32,.72,0,1)";
      requestAnimationFrame(function () { p.style.strokeDashoffset = "0"; });
      setTimeout(function () { p.style.strokeDasharray = ""; p.style.strokeDashoffset = ""; p.style.transition = ""; }, 1100);
    });
  }
  function enliven(id) {
    var page = document.getElementById("page-" + id); if (!page) return;
    setTimeout(function () { if (page.classList.contains("active") && !(motion && motion.matches)) { countUp(page); drawLines(page); } }, 60);
  }

  function hook() {
    var base = window.showPage; if (!base || base.__kfAnim) return;
    var wrapped = function (id) { var r = base.apply(this, arguments); try { slide(id); enliven(id); } catch (e) {} return r; };
    wrapped.__kfAnim = true; window.showPage = wrapped;
    try { showPage = wrapped; } catch (e) {}
    var act = document.querySelector(".page.active"); if (act) cur = act.id.replace(/^page-/, "");
  }
  // les autres modules remplacent showPage au démarrage : on s'installe après eux, et on se réinstalle si besoin
  function boot() { hook(); setTimeout(hook, 1500); setTimeout(hook, 4000); var act = document.querySelector(".page.active"); if (act) enliven(act.id.replace(/^page-/, "")); }
  if (document.readyState === "complete") setTimeout(boot, 600); else window.addEventListener("load", function () { setTimeout(boot, 600); });
  window.KineAnim = { count: countUp, draw: drawLines };
})();
