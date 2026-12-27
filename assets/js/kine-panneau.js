/* Question ou confirmation, dans le style de l'appli (remplace les fenêtres grises du téléphone).
   KinePanneau.demander({ t: titre, p: détail, oui, non, danger, saisie, valeur, copie }) → Promise :
   true ou false ; avec « saisie », le texte tapé ou null. */
var KinePanneau = (function () {
  "use strict";
  var el = null, C = null;
  var I = {
    alerte: "<path d='M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7'/>", oui: "<path d='m5.5 12.5 4.3 4.3L18.5 8'/>", mot: "<path d='M5 19h14M7 15l9.5-9.5 2.5 2.5L9.5 17.5 6 18z'/>",
    quitter: "<path d='M14 5H6v14h8M11 12h9m-3.5-3.5L20 12l-3.5 3.5'/>", porte: "<path d='M7 11V8a5 5 0 0 1 9.7-1.5M6 11h12v8.5H6z'/>"
  };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fin(v) { if (!C) return; var f = C; C = null; el.classList.remove("open"); el.style.paddingBottom = ""; try { if (f.foyer && f.foyer.isConnected) f.foyer.focus({ preventScroll: true }); } catch (e) {} f.ok(v); }
  function demander(o) {
    var non = o.saisie ? null : false; if (C) fin(C.non);
    if (!el) {
      el = document.createElement("div"); el.id = "kpn"; el.className = "kdz-o"; el.setAttribute("role", "alertdialog"); el.setAttribute("aria-modal", "true"); document.body.appendChild(el);
      el.addEventListener("click", function (e) { if (e.target === el && C) fin(C.non); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && C) { e.stopPropagation(); fin(C.non); } }, true);
      if (window.visualViewport) { var v = visualViewport; v.addEventListener("resize", function () { el.style.paddingBottom = C ? Math.max(0, Math.round(innerHeight - v.height - v.offsetTop)) + "px" : ""; }); }
    }
    el.setAttribute("aria-label", o.t);
    var ico = o.icone || (o.danger ? "alerte" : o.saisie || o.copie ? "mot" : "oui");
    el.innerHTML = "<form class='kdz-c kpn-c" + (o.danger ? " danger" : "") + "'><i class='kdz-g' aria-hidden='true'></i><span class='kpn-i' aria-hidden='true'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'>" + (I[ico] || I.oui) + "</svg></span>" +
      "<b class='kpn-t'>" + esc(o.t) + "</b>" + (o.p ? "<p>" + esc(o.p) + "</p>" : "") +
      (o.saisie ? "<label class='kms-n'><span>" + esc(o.saisie) + "</span><input type='text' maxlength='" + (o.max || 60) + "' autocomplete='off' enterkeyhint='done' value='" + esc(o.valeur || "") + "'></label>" : "") +
      (o.copie ? "<textarea class='kpn-x' readonly rows='6' aria-label='Texte à copier'>" + esc(o.copie) + "</textarea>" : "") +
      "<div class='kpn-b'>" + (o.copie ? "" : "<button type='button' class='seq-btn-secondary'>" + esc(o.non || "Annuler") + "</button>") + "<button type='submit' class='seq-btn-main kdz-ok'>" + esc(o.oui || "Confirmer") + "</button></div></form>";
    var f = el.querySelector("form"), i = f.querySelector("input"), x = f.querySelector("textarea"), n = f.querySelector(".seq-btn-secondary");
    if (n) n.onclick = function () { fin(non); };
    if (x) x.onfocus = function () { x.select(); };
    f.onsubmit = function (e) { e.preventDefault(); fin(o.saisie ? i.value.trim() : true); };
    void el.offsetWidth; el.classList.add("open");
    return new Promise(function (ok) { C = { ok: ok, non: non, foyer: document.activeElement }; (i || x || (o.danger ? n : f.querySelector(".kdz-ok"))).focus({ preventScroll: true }); });
  }
  return { demander: demander, ouvert: function () { return !!C; }, fermer: function () { if (C) fin(C.non); } };
})();
window.KinePanneau = KinePanneau;

/* Le flou du verre coûte cher : sur un petit Android, ou si le premier défilement saccade, on passe au blanc sans flou. */
(function () {
  "use strict";
  var K = "kf-verre-mat", R = document.documentElement;
  function mat() { R.classList.add("verre-mat"); }
  try { if (localStorage.getItem(K) === "1") { mat(); return; } } catch (e) {}
  if (/Android/i.test(navigator.userAgent) && (navigator.deviceMemory && navigator.deviceMemory <= 3 || navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)) { mat(); return; }
  var actif = false, dernier = 0, T = [];
  function image(t) {
    if (T.length && T.last) { T.push(t - T.last); } else if (!T.length) T.push(0);
    T.last = t;
    if (T.length > 45) {   // la médiane ignore une saccade isolée (chargement d'une image)
      var L = T.slice(1).sort(function (a, b) { return a - b; }); document.removeEventListener("scroll", bouge, true);
      if (L[22] > 34) { mat(); try { localStorage.setItem(K, "1"); } catch (e) {} } return;
    }
    if (t - dernier < 200 && !document.hidden) requestAnimationFrame(image); else { actif = false; T = []; }
  }
  function bouge() { dernier = performance.now(); if (!actif) { actif = true; requestAnimationFrame(image); } }
  setTimeout(function () { document.addEventListener("scroll", bouge, { passive: true, capture: true }); }, 6000);   // après le démarrage
})();
