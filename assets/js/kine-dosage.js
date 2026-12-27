/* Dosage d'un exercice : panneau à molettes (séries, répétitions ou durée, charge).
   KineDosage.open(nom, réglage, rendu, vignette) ; rendu(réglage) reçoit {} si tout est au dosage de base. */
var KineDosage = (function () {
  "use strict";
  var H = 44, el = null, S = null;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fr(v) { return String(v).replace(".", ","); }
  function calme() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function kilos() { var L = [0], v; for (v = 0.5; v < 5; v += 0.5) L.push(v); for (v = 5; v < 20; v++) L.push(v); for (v = 20; v <= 100; v += 2.5) L.push(v); return L; }
  function absolues(v) {   // séance au cabinet : on note ce qui est fait, sans dosage de base
    var S1 = [], N = [], K = kilos(), i; for (i = 1; i <= 10; i++) S1.push(i); for (i = 1; i <= 60; i++) N.push(i); for (i = 105; i <= 250; i += 5) K.push(i);
    [[S1, v.s], [N, v.n], [K, v.kg]].forEach(function (x) { if (x[0].indexOf(x[1]) < 0) { x[0].push(x[1]); x[0].sort(function (a, c) { return a - c; }); } });
    var l = function (L, u) { return L.map(function (y) { return { v: y, l: fr(y), u: u || "" }; }); };
    return [{ k: "s", t: "Séries", L: l(S1) }, { k: "n", t: "Répétitions", L: l(N) }, { k: "kg", t: "Charge", L: l(K, "kg") }];
  }
  function colonnes(b) {
    var C = [{ k: "s", t: "Séries", base: 0, L: [0, 1, 2, 3, 4, 5, 6].map(function (v) { return { v: v, l: v ? String(v) : "Auto" }; }) }], N = [], v;
    for (v = b.min; v <= b.max; v += b.pas) N.push(v);
    if (N.indexOf(b.n) < 0) { N.push(b.n); N.sort(function (x, y) { return x - y; }); }
    C.push({ k: "n", t: b.mot, u: b.cote, base: b.n, L: N.map(function (v) { return { v: v, l: v === b.n && b.txt ? b.txt : String(v), u: b.u.trim() }; }) });
    if (b.charge) C.push({ k: "kg", t: "Charge", base: 0, L: kilos().map(function (v) { return { v: v, l: v ? fr(v) : "Sans", u: v ? "kg" : "" }; }) });
    return C;
  }
  function rang(c, v) { var i = 0; c.L.forEach(function (x, k) { if (x.v === v) i = k; }); return i; }
  function peindre(c) {   // cylindre : chaque ligne tourne et s'efface en s'éloignant du centre
    var p = c.el.scrollTop / H, k = Math.max(0, Math.min(c.L.length - 1, Math.round(p)));
    for (var i = 0; i < c.it.length; i++) {
      var d = i - p, a = Math.abs(d); if (a > 4) { if (c.it[i].style.opacity !== "0") c.it[i].style.opacity = "0"; continue; }
      c.it[i].style.transform = "translateY(" + (-d * a * 2.6).toFixed(1) + "px) rotateX(" + (-d * 19).toFixed(1) + "deg) scale(" + Math.max(.72, 1.16 - a * .15).toFixed(3) + ")";
      c.it[i].style.opacity = Math.max(0, 1 - a * .36).toFixed(2);
    }
    if (k !== c.i) {
      if (c.i >= 0) c.it[c.i].classList.remove("on");
      c.i = k; c.it[k].classList.add("on");
      c.el.setAttribute("aria-valuenow", c.L[k].v); c.el.setAttribute("aria-valuetext", c.L[k].l + (c.L[k].u ? " " + c.L[k].u : ""));
      if (!c.auto) { try { if (navigator.vibrate) navigator.vibrate(4); } catch (e) {} etat(); }
    }
  }
  function rouler(c, i, ms, attente) {
    cancelAnimationFrame(c.raf); clearTimeout(c.tm);
    var fin = i * H; c.but = i;
    if (!ms || calme()) { c.el.scrollTop = fin; c.auto = false; peindre(c); etat(); return; }
    c.auto = true; c.el.style.scrollSnapType = "none";
    var de = c.el.scrollTop, t0 = 0;
    function pas(t) {
      if (!t0) t0 = t; var x = Math.min(1, (t - t0) / ms); c.el.scrollTop = de + (fin - de) * (1 - Math.pow(1 - x, 4)); peindre(c);
      if (x < 1) c.raf = requestAnimationFrame(pas); else { c.el.style.scrollSnapType = ""; c.auto = false; peindre(c); etat(); }
    }
    c.tm = setTimeout(function () { c.raf = requestAnimationFrame(pas); }, attente || 0);
  }
  function lire() {
    var o = {}; S.C.forEach(function (c) { var v = c.L[c.auto ? c.but : Math.max(0, c.i)].v; if (v !== c.base) o[c.k] = v; }); return o;
  }
  function etat() {
    if (!S || !el || S.abs) return; var o = lire(), mod = Object.keys(o).length > 0, r = el.querySelector(".kdz-r"), a = el.querySelector(".kdz-a");
    r.classList.toggle("vu", mod); r.tabIndex = mod ? 0 : -1; r.setAttribute("aria-hidden", mod ? "false" : "true");
    a.textContent = o.s ? (o.s > 1 ? o.s + " séries, une à chaque tour de la séance." : "Une seule série, au premier tour de la séance.") : "Séries en auto : l'appli adapte selon l'effort du patient.";
  }
  function brancher(c, host) {
    c.el = host; c.it = [].slice.call(host.querySelectorAll(".kdz-i")); c.i = -1;
    var att = 0; host.addEventListener("scroll", function () { if (c.auto || att) return; att = requestAnimationFrame(function () { att = 0; if (S) peindre(c); }); }, { passive: true });
    ["pointerdown", "touchstart", "wheel"].forEach(function (e) { host.addEventListener(e, function () { if (c.auto) { cancelAnimationFrame(c.raf); clearTimeout(c.tm); c.auto = false; host.style.scrollSnapType = ""; peindre(c); etat(); } }, { passive: true }); });
    host.addEventListener("click", function (e) { var x = e.target.closest(".kdz-i"); if (x) rouler(c, c.it.indexOf(x), 320); });
    host.addEventListener("keydown", function (e) {
      var p = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 }[e.key]; if (!p) return; e.preventDefault();
      rouler(c, Math.max(0, Math.min(c.L.length - 1, (c.auto ? c.but : c.i) + p)), 180);
    });
  }
  // Yass fait le mouvement dans l'en-tête, une fois le panneau posé
  function vivre(nom) {
    var st = el && el.querySelector(".kdz-y"), moi = S; if (!st || !window.KineAvatar || !KineAvatar.supports(nom) || calme()) return;
    if (!KineAvatar.show(st, nom)) return;
    st.classList.add("vif"); var inf = KineAvatar.info(nom, (KineBiblio.find(nom) || {}).repsLabel, 1), n = 0;
    (function tour() {
      if (S !== moi) return; n++;
      var pas = inf.mode === "timed" && !KineAvatar.hasSteps(nom) ? [{ pose: "hold", dur: 4 }, { pose: KineAvatar.startOf(nom), dur: 2 }] : KineAvatar.plan(nom, n, inf, 1).steps, i = 0;
      (function suite() { if (S !== moi) return; if (i >= pas.length) { setTimeout(tour, 400); return; } var p = pas[i++]; KineAvatar.step(p); setTimeout(suite, p.dur * 1000); })();
    })();
  }
  function fermer() {
    if (!S) return; var f = S, o = lire(); S = null;
    f.C.forEach(function (c) { cancelAnimationFrame(c.raf); clearTimeout(c.tm); });
    document.removeEventListener("keydown", clavier, true); el.classList.remove("open");
    var y = el.querySelector(".kdz-y.vif");
    f.rendu(o); var e = el;
    setTimeout(function () { if (y && y.querySelector("canvas") && window.KineAvatar) KineAvatar.hide(); if (!S) e.innerHTML = ""; }, calme() ? 0 : 340);
    try { if (f.foyer && f.foyer.isConnected) f.foyer.focus({ preventScroll: true }); } catch (x) {}
  }
  function clavier(e) { if (e.key === "Escape") { e.stopPropagation(); fermer(); } }
  function open(nom, reglage, rendu, vignette, abs) {
    var b = abs ? {} : window.KineProg && KineProg.doseBase(nom); if (!b) return;
    if (!el) { el = document.createElement("div"); el.id = "kdz"; el.className = "kdz-o"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); document.body.appendChild(el); el.addEventListener("click", function (e) { if (e.target === el) fermer(); }); }
    var d = reglage || {}, C = abs ? absolues(reglage) : colonnes(b), im = window.KineAvatar && KineAvatar.snapshot ? KineAvatar.snapshot(nom, 320) : null;
    S = { C: C, abs: abs, rendu: rendu, foyer: document.activeElement };
    el.setAttribute("aria-label", "Dosage : " + nom);
    el.innerHTML = "<div class='kdz-c'><i class='kdz-g' aria-hidden='true'></i><div class='kdz-h'><div class='kdz-y'>" + (im ? "<img alt='' src='" + im + "'>" : "") + "</div></div>" +
      "<div class='kdz-t'><b>" + esc(nom) + "</b><button type='button' class='kdz-r'" + (abs ? " hidden" : "") + ">Dosage de base</button></div>" +
      "<div class='kdz-m n" + C.length + "'><i class='kdz-b' aria-hidden='true'></i>" + C.map(function (c) {
        return "<div class='kdz-k'><span>" + esc(c.t) + (c.u ? "<small>" + esc(c.u) + "</small>" : "") + "</span><div class='kdz-w' tabindex='0' role='spinbutton' aria-label='" + esc(c.t + (c.u ? " " + c.u : "")) + "' aria-valuemin='" + c.L[0].v + "' aria-valuemax='" + c.L[c.L.length - 1].v + "'>" +
          c.L.map(function (x) { return "<div class='kdz-i'><b>" + esc(x.l) + "</b>" + (x.u ? "<small>" + esc(x.u) + "</small>" : "") + "</div>"; }).join("") + "</div></div>"; }).join("") + "</div>" +
      "<p class='kdz-a' aria-live='polite'>" + esc(abs && abs.note || "") + "</p><button type='button' class='seq-btn-main kdz-ok'>Valider</button></div>";
    el.querySelector(".kdz-ok").onclick = fermer;
    el.querySelector(".kdz-r").onclick = function () { S.C.forEach(function (c, i) { rouler(c, rang(c, c.base), 520, i * 60); }); };
    var W = el.querySelectorAll(".kdz-w"); C.forEach(function (c, i) { brancher(c, W[i]); });
    glisser(el.querySelector(".kdz-c"));
    void el.offsetWidth; el.classList.add("open");
    C.forEach(function (c, i) {   // les molettes arrivent en roulant, l'une après l'autre
      var k = rang(c, d[c.k] == null ? c.base : d[c.k]); if (!calme()) { c.auto = true; c.el.style.scrollSnapType = "none"; c.el.scrollTop = Math.max(0, k > 6 ? k - 7 : k + 5) * H; peindre(c); }
      rouler(c, k, 760, 170 + i * 90);
    });
    // la vignette de la liste grandit jusqu'à l'en-tête
    var y = el.querySelector(".kdz-y img"), r = vignette && vignette.getBoundingClientRect();
    if (y && r && r.width && y.animate && !calme()) {
      var h = el.querySelector(".kdz-c").offsetHeight, z = y.getBoundingClientRect(), fin = innerHeight - h + (z.top - el.querySelector(".kdz-c").getBoundingClientRect().top);
      y.animate([{ transform: "translate(" + (r.left + r.width / 2 - z.left - z.width / 2) + "px," + (r.top + r.height / 2 - fin - z.height / 2 - h * .35) + "px) scale(" + (r.width / z.width) + ")", opacity: .2 }, { transform: "none", opacity: 1 }], { duration: 560, easing: "cubic-bezier(.2,.9,.25,1)" });
    }
    var moi = S; setTimeout(function () { if (S === moi) vivre(nom); }, 1150);
    document.addEventListener("keydown", clavier, true); el.querySelector(".kdz-ok").focus({ preventScroll: true });
  }
  function glisser(c) {   // tirer l'en-tête vers le bas pour fermer
    var y0 = null, dy = 0;
    c.addEventListener("pointerdown", function (e) { if (e.target.closest(".kdz-m,button")) return; y0 = e.clientY; dy = 0; c.style.transition = "none"; try { c.setPointerCapture(e.pointerId); } catch (x) {} });
    c.addEventListener("pointermove", function (e) { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); c.style.transform = "translateY(" + dy + "px)"; });
    function lache() { if (y0 == null) return; y0 = null; c.style.transition = ""; c.style.transform = ""; if (dy > 90) fermer(); }
    c.addEventListener("pointerup", lache); c.addEventListener("pointercancel", lache);
  }
  return { open: open, close: fermer, ouvert: function () { return !!S; } };
})();
window.KineDosage = KineDosage;
