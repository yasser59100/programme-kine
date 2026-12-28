/* Barre du bas : une bulle de verre suit l'onglet choisi.
   On touche un onglet : elle glisse et s'étire. On garde le doigt posé et on glisse : elle suit le doigt, grossit l'onglet
   qu'elle survole, et l'écran change quand on lâche. Lâcher loin au-dessus de la barre annule. */
(function () {
  "use strict";
  var SEL = ".bottom-nav,.kcb-tabs", MEM = {}, vus = [];
  function calme() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function onglets(nav) { return [].filter.call(nav.querySelectorAll("button"), function (b) { return b.offsetWidth > 0; }); }
  function actif(L) { return L.filter(function (b) { return b.classList.contains("active") || b.classList.contains("on"); })[0]; }
  function poser(nav) {
    if (nav.__bulle) { nav.__bulle.maj(); return; }
    var cle = nav.classList.contains("kcb-tabs") ? "kine" : "patient", m = MEM[cle] || {};
    var S = { x: m.x == null ? null : m.x, v: 0, l: 0, h: 0, prise: 0, vp: 0, tenu: false, raf: 0, t: 0, doigt: 0, y: 0, survol: null }, D = null, bloque = 0;
    var b = document.createElement("i"); b.className = "kbl"; b.setAttribute("aria-hidden", "true");
    function centre(o) { return o.offsetLeft + o.offsetWidth / 2; }
    function proche(x) { var L = onglets(nav), r = null, d = 1e9; L.forEach(function (o) { var e = Math.abs(centre(o) - x); if (e < d) { d = e; r = o; } }); return r; }
    // onglet visé : celui qu'on vient de choisir, le temps que l'écran arrive ; sinon l'onglet actif
    function vise() { return S.choix && Date.now() < S.fin && S.choix.isConnected ? S.choix : actif(onglets(nav)); }
    function choisir(o) { S.choix = o; S.fin = Date.now() + 1500; setTimeout(function () { S.choix = null; if (nav.isConnected) maj(); }, 1500); va(); }
    function dessin() {
      var e = Math.min(.42, Math.abs(S.v) / 2600), g = 1 + S.prise * .1;   // vitesse → étirement ; doigt posé → la bulle se soulève
      b.style.width = S.l + "px"; b.style.height = S.h + "px";
      b.style.transform = "translate3d(" + (S.x - S.l / 2).toFixed(2) + "px,0,0) scale(" + (g * (1 + e)).toFixed(3) + "," + (g * (1 + S.prise * .06) * (1 - e * .42)).toFixed(3) + ")";
      b.style.setProperty("--p", S.prise.toFixed(3));
      onglets(nav).forEach(function (o) {   // loupe : ce qui est sous la bulle grossit
        var p = Math.max(0, 1 - Math.abs(centre(o) - S.x) / (o.offsetWidth * .85)) * S.prise; o.style.setProperty("--loupe", (1 + p * .16).toFixed(3)); o.classList.toggle("kbl-s", S.tenu && o === S.survol);
      });
    }
    function pas(t) {
      S.raf = 0; if (!nav.isConnected) return;
      var dt = Math.min(.25, S.t ? (t - S.t) / 1000 : .016), n = Math.max(2, Math.ceil(dt / .008)), a = vise(), but = S.tenu ? S.doigt : a ? centre(a) : S.x; S.t = t;
      for (var i = 0; i < n; i++) {   // ressort en petits pas : même durée sur un téléphone lent, et toujours stable
        var k = S.tenu ? 900 : 330, c = S.tenu ? 52 : 25, h = dt / n;
        S.v += ((but - S.x) * k - S.v * c) * h; S.x += S.v * h;
        S.vp += (((S.tenu ? 1 : 0) - S.prise) * 420 - S.vp * 27) * h; S.prise += S.vp * h;
      }
      MEM[cle] = { x: S.x };
      if (!S.tenu && Math.abs(but - S.x) < .3 && Math.abs(S.v) < 4 && Math.abs(S.prise) < .004 && Math.abs(S.vp) < .05) { S.x = but; S.v = S.prise = S.vp = 0; S.t = 0; dessin(); return; }
      dessin(); S.raf = requestAnimationFrame(pas);
    }
    function va() { if (!S.raf) { S.t = 0; S.raf = requestAnimationFrame(pas); } }
    function maj() {
      var a = actif(onglets(nav)); if (!nav.contains(b)) nav.insertBefore(b, nav.firstChild);
      b.style.opacity = a ? "" : "0"; if (!a) return;
      S.l = a.offsetWidth; S.h = a.offsetHeight; b.style.top = a.offsetTop + "px";
      if (S.x == null || calme() && !S.tenu) { S.x = centre(a); S.v = 0; MEM[cle] = { x: S.x }; dessin(); } else va();
    }
    function lache(e, annule) {
      if (!D) return; var d = D; D = null; clearTimeout(d.tm); if (!S.tenu) return;
      S.tenu = false; nav.classList.remove("kbl-t"); var o = S.survol; S.survol = null; va();
      bloque = Date.now(); if (annule || S.y < -90 || !o || o === actif(onglets(nav))) return;
      bloque = 0; choisir(o); o.click(); bloque = Date.now();
    }
    function prendre() { if (!D || S.tenu) return; S.tenu = true; nav.classList.add("kbl-t"); try { nav.setPointerCapture(D.id); } catch (x) {} suivre(); va(); }
    function suivre() {
      var L = onglets(nav); if (!L.length) return;
      var x0 = centre(L[0]), x1 = centre(L[L.length - 1]), x = D.x - nav.getBoundingClientRect().left - nav.clientLeft, r = 22;
      if (x < x0) x = x0 - r * (1 - Math.exp((x - x0) / 60)); if (x > x1) x = x1 + r * (1 - Math.exp((x1 - x) / 60));   // au bord, la bulle résiste
      S.doigt = x; var o = proche(x); if (o !== S.survol) { if (S.survol) { try { if (navigator.vibrate) navigator.vibrate(5); } catch (e) {} } S.survol = o; }
    }
    nav.addEventListener("touchstart", function (e) { e.stopPropagation(); }, { passive: true });   // sinon le geste « glisser pour fermer la fenêtre » se déclenche aussi
    nav.addEventListener("pointerdown", function (e) { if (e.button || !e.isPrimary || !e.target.closest("button")) return; D = { id: e.pointerId, x0: e.clientX, x: e.clientX }; S.y = 0; bloque = 0; D.tm = setTimeout(prendre, 220); });
    nav.addEventListener("pointermove", function (e) { if (!D || e.pointerId !== D.id) return; D.x = e.clientX; S.y = e.clientY - nav.getBoundingClientRect().top; if (!S.tenu && Math.abs(D.x - D.x0) > 9) prendre(); if (S.tenu) { suivre(); va(); } });
    nav.addEventListener("pointerup", function (e) { if (D && e.pointerId === D.id) lache(e); });
    nav.addEventListener("pointercancel", function (e) { if (D && e.pointerId === D.id) lache(e, true); });
    nav.addEventListener("contextmenu", function (e) { if (D) e.preventDefault(); });
    nav.addEventListener("click", function (e) { if (Date.now() - bloque < 350 && e.isTrusted) { e.preventDefault(); e.stopImmediatePropagation(); return; } var o = e.target.closest("button"); if (o && e.isTrusted) choisir(o); }, true);   // le toucher qui suit le glissé ne compte pas deux fois
    nav.__bulle = { maj: maj }; nav.classList.add("kbl-on"); maj();
    new MutationObserver(function (L) { if (L.some(function (x) { return x.target !== b && x.target !== nav || x.type === "childList"; })) maj(); }).observe(nav, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
    if (window.ResizeObserver) new ResizeObserver(maj).observe(nav);
  }
  function chercher() {
    [].forEach.call(document.querySelectorAll(SEL), poser);
    var s = document.getElementById("kcb-sheet"); if (s && vus.indexOf(s) < 0) { vus.push(s); new MutationObserver(function () { [].forEach.call(s.querySelectorAll(".kcb-tabs"), poser); }).observe(s, { childList: true }); }
  }
  function boot() { chercher(); new MutationObserver(chercher).observe(document.body, { childList: true }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
