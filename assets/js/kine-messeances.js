/* « Mes séances » du kiné : garder une séance (avec ses dosages), la retrouver, la supprimer.
   Une séance : { id, nom, exos: [noms], exosR: { nom: réglage } }. */
var KineMesSeances = (function () {
  "use strict";
  var el = null, F = null;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function q(s) { return "&quot;" + esc(String(s).replace(/\\/g, "\\\\").replace(/"/g, "\\\"")) + "&quot;"; }
  function ex(n) { return n + (n > 1 ? " exercices" : " exercice"); }
  var MARQUE = "<svg viewBox='0 0 24 24' width='20' height='20' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linejoin='round' aria-hidden='true'><path d='M7 4h10a1 1 0 0 1 1 1v15l-6-4.2L6 20V5a1 1 0 0 1 1-1z'/></svg>";
  var POUB = "<svg viewBox='0 0 24 24' width='19' height='19' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7'/></svg>";
  function pile(L, n) { return "<span class='kms-pl' aria-hidden='true'>" + L.slice(0, n || 3).map(function (x) { return "<i>" + KineProg.image(x) + "</i>"; }).join("") + "</span>"; }
  function meme(a, b) { return a.length === b.length && a.every(function (n) { return b.indexOf(n) >= 0; }); }
  function pareil(L, m, R) { var r = m.exosR || {}; return meme(L, m.exos || []) && L.every(function (n) { var a = (R || {})[n] || {}, b = r[n] || {}; return ["s", "n", "kg"].every(function (k) { return (a[k] || 0) === (b[k] || 0); }); }); }
  /* Au pied de la sélection : garder la séance, ou dire qu'elle l'est déjà */
  function pied(L, R, M, clic) {
    if (!L.length) return "";
    var d = (M || []).filter(function (m) { return pareil(L, m, R); })[0];
    return d ? "<div class='kms-p ok'><i>" + MARQUE + "</i><span><b>" + esc(d.nom) + "</b><small>Dans tes séances</small></span></div>"
      : "<button type='button' class='kms-p' onclick='" + clic + "'><i>" + MARQUE + "</i><span><b>Garder cette séance</b><small>Pour la redonner en un geste</small></span></button>";
  }
  /* Bande « Mes séances » : une carte par séance gardée */
  function bande(M, utiliser) {
    if (!M || !M.length) return "";
    return "<div class='kms-b'><div class='su-card-h'><b>Mes séances</b><button type='button' onclick='KineCabinet.modGerer()'>Gérer</button></div><div class='kms-l'>" + M.slice().reverse().map(function (m) {
      return "<button type='button' class='kms-c' onclick='" + utiliser(m.id) + "' aria-label='" + esc("Ajouter la séance " + m.nom) + "'>" + pile(m.exos || []) + "<b>" + esc(m.nom) + "</b><small>" + ex((m.exos || []).length) + "</small></button>"; }).join("") + "</div></div>";
  }
  function socle() {
    if (!el) {
      el = document.createElement("div"); el.id = "kms"; el.className = "kdz-o"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); document.body.appendChild(el);
      el.addEventListener("click", function (e) { if (e.target === el) fermer(); });
      el.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); fermer(); } });
      // le clavier du téléphone ne cache ni le nom ni le bouton
      if (window.visualViewport) { var v = visualViewport, cale = function () { el.style.paddingBottom = F ? Math.max(0, Math.round(innerHeight - v.height - v.offsetTop)) + "px" : ""; }; v.addEventListener("resize", cale); v.addEventListener("scroll", cale); }
    }
    F = document.activeElement; return el;
  }
  function montrer() { void el.offsetWidth; el.classList.add("open"); }
  function fermer() { if (!el) return; el.classList.remove("open"); el.style.paddingBottom = ""; var f = F; F = null; try { if (f && f.isConnected) f.focus({ preventScroll: true }); } catch (e) {} }
  /* o = { exos, exosR, nom, fait(séance), rate(erreur) } */
  function garder(o) {
    socle(); el.setAttribute("aria-label", "Garder cette séance");
    var t = o.exos.slice(0, 5), m = (t.length - 1) / 2;
    el.innerHTML = "<form class='kdz-c kms-g'><i class='kdz-g' aria-hidden='true'></i><div class='kdz-h kms-h' aria-hidden='true'>" + t.map(function (n, i) {
        return "<i style='--x:" + ((i - m) * 58) + "px;--r:" + ((i - m) * 7) + "deg;--y:" + (Math.abs(i - m) * Math.abs(i - m) * 5) + "px;--d:" + (140 + i * 55) + "ms;z-index:" + (9 - Math.round(Math.abs(i - m) * 2)) + "'>" + KineProg.image(n) + "</i>"; }).join("") +
      "<em>" + MARQUE + "</em></div><div class='kms-t'><b>Garder cette séance</b><span>" + ex(o.exos.length) + (Object.keys(o.exosR || {}).length ? ", avec tes dosages" : "") + "</span></div>" +
      "<label class='kms-n'><span>Nom</span><input type='text' maxlength='40' autocomplete='off' enterkeyhint='done' value='" + esc(o.nom || "") + "'></label>" +
      "<button type='submit' class='seq-btn-main kdz-ok'>Garder</button></form>";
    var f = el.querySelector("form"), i = f.querySelector("input"), b = f.querySelector(".kdz-ok");
    f.onsubmit = function (e) {
      e.preventDefault(); if (b.disabled) return;
      var nom = i.value.trim().slice(0, 40); if (!nom) { i.focus(); return; }
      b.disabled = true; i.blur(); var d = { nom: nom, exos: o.exos.slice(0, 15), exosR: o.exosR || {} };
      fbCab.modeleSave(Object.assign({}, d)).then(function (id) {
        d.id = id; f.classList.add("fait"); b.textContent = "C'est gardé";
        setTimeout(function () { fermer(); o.fait(d); }, 850);
      }, function (e2) { b.disabled = false; fermer(); o.rate(e2); });
    };
    montrer();
  }
  function gerer(M, supprime) {
    socle(); el.setAttribute("aria-label", "Mes séances");
    el.innerHTML = "<div class='kdz-c'><i class='kdz-g' aria-hidden='true'></i><div class='kms-t haut'><b>Mes séances</b><span>" + M.length + (M.length > 1 ? " séances gardées" : " séance gardée") + "</span></div><div class='kms-s'>" + M.map(function (m) {
      return "<div class='kms-r' data-id='" + esc(m.id) + "'>" + pile(m.exos || []) + "<span><b>" + esc(m.nom) + "</b><small>" + ex((m.exos || []).length) + "</small></span><button type='button' aria-label='" + esc("Supprimer " + m.nom) + "'>" + POUB + "</button></div>"; }).join("") +
      "</div><button type='button' class='seq-btn-secondary kdz-ok'>Fermer</button></div>";
    el.querySelector(".kdz-ok").onclick = fermer;
    [].forEach.call(el.querySelectorAll(".kms-r"), function (r) {
      var b = r.querySelector("button"), t = 0;
      b.onclick = function () {   // deux touches : la première demande, la seconde supprime
        if (!b.classList.contains("sur")) { var ico = b.innerHTML; b.classList.add("sur"); b.textContent = "Supprimer"; t = setTimeout(function () { b.classList.remove("sur"); b.innerHTML = ico; }, 3500); return; }
        clearTimeout(t); b.disabled = true;
        supprime(r.getAttribute("data-id"), function (reste) { r.classList.add("part"); setTimeout(function () { r.remove(); if (!reste) fermer(); else el.querySelector(".kms-t span").textContent = reste + (reste > 1 ? " séances gardées" : " séance gardée"); }, 260); }, function () { b.disabled = false; });
      };
    });
    montrer();
  }
  return { pied: pied, bande: bande, garder: garder, gerer: gerer, fermer: fermer };
})();
window.KineMesSeances = KineMesSeances;
