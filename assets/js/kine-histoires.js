/* KinéForce — « Les histoires de Yass » : petites vidéos animées, une par fiche « Le savais-tu ? ».
   Trois entrées : le carrousel de l'accueil, la bulle « Le savais-tu ? » (si la fiche du jour a sa vidéo)
   et le bouton en haut de la fiche. Les vidéos sont lues à la demande (jamais gardées dans le cache de
   l'appli) : sans réseau, on retombe sur la fiche. « Déjà vu » reste sur le téléphone. */
(function () {
  "use strict";
  var DIR = "assets/histoires/";
  // tip : numéro de la fiche dans KineSavoir.tips ; d : durée en secondes. La plus récente d'abord.
  var LIST = [
    { id: "semaine", tip: 6, t: "Samedi, enfin", d: 39 },
    { id: "canape", tip: 7, t: "Le canapé a faim", d: 34 },
    { id: "meteo", tip: 22, t: "La météo du dos", d: 37 },
    { id: "cles", tip: 26, t: "Où sont mes clés ?", d: 40 },
    { id: "grince", tip: 17, t: "Le genou qui grince", d: 36 },
    { id: "os", tip: 25, t: "Le squelette s'ennuie", d: 31 },
    { id: "sol", tip: 15, t: "La télécommande", d: 41 },
    { id: "chaise", tip: 27, t: "La chaise collante", d: 35 },
    { id: "sprint", tip: 23, t: "Dernière minute", d: 35 },
    { id: "cerveau", tip: 29, t: "La salle du cerveau", d: 37 },
    { id: "poigne", tip: 14, t: "La poignée de main", d: 34 },
    { id: "feu", tip: 16, t: "Le petit bonhomme vert", d: 34 },
    { id: "chemins", tip: 20, t: "Deux chemins", d: 36 },
    { id: "kilo", tip: 19, t: "Un kilo", d: 34 },
    { id: "chantier", tip: 10, t: "Le chantier", d: 34 },
    { id: "nuage", tip: 11, t: "Le nuage", d: 34 },
    { id: "banc", tip: 28, t: "La place d'à côté", d: 33 },
    { id: "hiver", tip: 24, t: "Moins dix degrés", d: 44 },
    { id: "mamie", tip: 9, t: "Les genoux de Mamie", d: 39 },
    { id: "rene", tip: 13, t: "Le bocal de cornichons", d: 39 },
    { id: "ceinture", tip: 21, t: "La ceinture magique", d: 37 },
    { id: "usure", tip: 18, t: "Un cheveu blanc", d: 37 },
    { id: "flamant", tip: 12, t: "Le flamant et Yass", d: 39 },
    { id: "nuit", tip: 8, t: "Trois heures du matin", d: 40 },
    { id: "sport", tip: 3, t: "La grande finale", d: 38 },
    { id: "bus", tip: 4, t: "Le bus de 8 h 12", d: 38 },
    { id: "agenda", tip: 5, t: "L'agenda plein", d: 37 },
    { id: "cafe", tip: 2, t: "Le café de Yass", d: 53 },
    { id: "chien", tip: 1, t: "Le chien veut sortir", d: 58 },
    { id: "pas", tip: 0, t: "7 000 pas", d: 64 }
  ];
  // Espace hôpital : tip = numéro de la fiche dans KineHopital.tips. Une histoire peut servir aux deux espaces.
  var HOP = [
    { id: "moral", tip: 0, t: "L'envie est en retard", d: 37 },
    { id: "dodo", tip: 1, t: "Deux moutons", d: 40 },
    { id: "prenom", tip: 2, t: "Comment il s'appelle ?", d: 36 },
    { id: "clope", tip: 3, t: "Ouf", d: 39 },
    { id: "assiette", tip: 4, t: "Du beige", d: 39 },
    { id: "chaise", tip: 5, t: "La chaise collante", d: 35 },
    { id: "tirelire", tip: 6, t: "La tirelire", d: 40 }
  ];
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function muet() { try { return localStorage.getItem("kf-mute") === "1"; } catch (e) { return false; } }   // son de l'appli coupé : la vidéo s'ouvre sans son
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function byTip(i) { for (var n = 0; n < LIST.length; n++) if (LIST[n].tip === i) return LIST[n]; return null; }
  function hopTip(i) { for (var n = 0; n < HOP.length; n++) if (HOP[n].tip === i) return HOP[n]; return null; }
  function byId(id) { for (var n = 0; n < LIST.length; n++) if (LIST[n].id === id) return LIST[n]; return null; }
  function seen(id) { return !!jget("kf-hist-vus", {})[id]; }
  function markSeen(id) { var s = jget("kf-hist-vus", {}); s[id] = 1; jset("kf-hist-vus", s); paint(); }
  var PLAY = "<svg viewBox='0 0 24 24' width='16' height='16' fill='currentColor' aria-hidden='true'><path d='M8 5.2v13.6c0 .8.9 1.3 1.6.8l10-6.8a1 1 0 0 0 0-1.6l-10-6.8A1 1 0 0 0 8 5.2z'/></svg>";

  /* ── Carrousel de l'accueil ── */
  function rowHtml(hop) {
    return "<h2 class='khi-h' id='khi-h" + (hop ? "p" : "") + "'>Les histoires de Yass</h2><p class='khi-sub'>Une idée utile en une minute</p>" +
      "<div class='khi-track' role='list'>" + (hop ? HOP : LIST).map(function (h) {
        var v = seen(h.id);
        return "<div role='listitem'><button type='button' class='khi-c" + (v ? " seen" : "") + "' data-h='" + h.id + "'" + (hop ? " onclick=\"KineHistoires.open('" + h.id + "',this,null,true)\"" : "") + " aria-label=\"" + esc(h.t + ", vidéo de " + h.d + " secondes" + (v ? ", déjà vue" : "")) + "\">" +
          "<img src='" + DIR + h.id + ".webp' alt='' loading='lazy' width='270' height='480'><span class='khi-d'>" + PLAY + h.d + " s</span><span class='khi-t'>" + esc(h.t) + "</span></button></div>";
      }).join("") + "</div>";
  }
  function paint() {
    Array.prototype.forEach.call(document.querySelectorAll(".khi-row .khi-c"), function (b) {
      var h = byId(b.getAttribute("data-h")), v = seen(h.id);
      b.classList.toggle("seen", v); b.setAttribute("aria-label", h.t + ", vidéo de " + h.d + " secondes" + (v ? ", déjà vue" : ""));
    });
  }
  function place() {
    var home = document.querySelector("#page-home .ka2-home"); if (!home) return;
    var r = $("khi-row");
    if (r && r.previousElementSibling === home) return;
    if (!r) {
      r = document.createElement("section"); r.id = "khi-row"; r.className = "khi-row"; r.setAttribute("aria-labelledby", "khi-h");
      r.innerHTML = rowHtml();
      r.addEventListener("click", function (e) { var b = e.target.closest(".khi-c"); if (b) open(b.getAttribute("data-h"), b); });
    }
    home.parentNode.insertBefore(r, home.nextSibling);
  }

  /* ── Lecteur plein écran ── */
  var st = null;   // { el, v, h, trigger, raf, onfail }
  function open(id, trigger, onfail, hop) {
    var h = byId(id); if (hop) h = HOP.filter(function (x) { return x.id === id; })[0]; if (!h) return false;
    close(true);
    if (window.kfvStop) try { kfvStop(); } catch (e) {}
    if (window.stopSpeech) try { stopSpeech(); } catch (e) {}
    var el = document.createElement("div"); el.id = "khi"; el.className = "khi";
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Histoire de Yass : " + h.t);
    var m = jget("kf-st-mute", false) || muet();
    el.innerHTML = "<video class='khi-v' playsinline webkit-playsinline preload='auto' poster='" + DIR + h.id + ".webp' src='" + DIR + h.id + ".mp4'></video>" +
      "<button type='button' class='khi-tap' aria-label='Mettre en pause'></button>" +
      "<div class='khi-top'><div class='khi-bar' aria-hidden='true'><i></i></div><div class='khi-ctl'><b>" + esc(h.t) + "</b>" +
      "<button type='button' class='kst-snd" + (m ? " off" : "") + "' aria-label='" + (m ? "Activer le son" : "Couper le son") + "'></button>" +
      "<button type='button' class='kst-x' aria-label='Fermer'>×</button></div></div>" +
      "<div class='khi-end' hidden></div>";
    document.body.appendChild(el); document.body.classList.add("kf-lock");
    var v = el.querySelector("video"); v.muted = m;
    st = { el: el, v: v, h: h, trigger: trigger || document.activeElement, onfail: onfail, hop: !!hop };
    el.querySelector(".kst-x").onclick = function () { close(); };
    el.querySelector(".kst-snd").onclick = function () { v.muted = !v.muted; jset("kf-st-mute", v.muted); this.classList.toggle("off", v.muted); this.setAttribute("aria-label", v.muted ? "Activer le son" : "Couper le son"); };
    el.querySelector(".khi-tap").onclick = function () { if (v.paused) play(); else v.pause(); };
    v.addEventListener("play", state); v.addEventListener("pause", state);
    v.addEventListener("ended", function () { end(false); });
    v.addEventListener("error", function () { fail(el); });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); try { v.currentTime = Math.min((v.duration || 0) - .1, v.currentTime + 5); } catch (x) {} }
      else if (e.key === "ArrowLeft") { e.preventDefault(); try { v.currentTime = Math.max(0, v.currentTime - 5); } catch (x) {} }
      else if (e.key === "Tab") {
        var f = Array.prototype.filter.call(el.querySelectorAll("button"), function (b) { return b.getClientRects().length && !b.disabled; });
        if (f.length && e.target === f[e.shiftKey ? 0 : f.length - 1]) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
      }
    });
    (function loop() { if (!st || st.el !== el) return; if (v.duration) el.querySelector(".khi-bar i").style.transform = "scaleX(" + Math.min(1, v.currentTime / v.duration) + ")"; st.raf = requestAnimationFrame(loop); })();
    play(); el.querySelector(".kst-x").focus({ preventScroll: true });
    return true;
  }
  function play() {
    if (!st) return; var el = st.el; el.querySelector(".khi-end").hidden = true; el.classList.remove("fini");
    var p = st.v.play(); if (p && p.catch) p.catch(function (e) { if (st && st.el === el && e && e.name === "NotAllowedError") state(); });
  }
  function state() {
    if (!st) return; var p = st.v.paused && !st.v.ended;
    st.el.classList.toggle("paused", p); st.el.querySelector(".khi-tap").setAttribute("aria-label", p ? "Reprendre la lecture" : "Mettre en pause");
  }
  // sans réseau (ou vidéo illisible) : la fiche du jour prend le relais, sinon un message clair
  function fail(el) {
    if (!st || st.el !== el) return;
    if (st.onfail) { var f = st.onfail; close(true); f(); return; }
    end(true);
  }
  function end(bad) {
    if (!st) return; var h = st.h, hop = st.hop, L = hop ? HOP : LIST, i = L.indexOf(h), next = null;
    if (!bad) markSeen(h.id);
    for (var n = 1; n < L.length; n++) { var c = L[(i + n) % L.length]; if (!seen(c.id)) { next = c; break; } }
    if (!next && L.length > 1) next = L[(i + 1) % L.length];
    var K = hop ? window.KineHopital : window.KineSavoir, tip = K && K.tips && K.tips[h.tip], box = st.el.querySelector(".khi-end");
    st.el.classList.remove("paused"); st.el.classList.add("fini");
    box.innerHTML = (bad ? "<p class='khi-msg' role='status'>La vidéo ne se charge pas. Vérifie ta connexion.</p>" : "") +
      (tip && !bad ? "<p class='khi-src'>Source : " + esc(tip.source) + "</p>" : "") +
      (tip ? "<button type='button' class='khi-b main' data-a='fiche'>Lire la fiche</button>" : "") +
      "<button type='button' class='khi-b' data-a='re'>" + (bad ? "Réessayer" : "Revoir") + "</button>" +
      (bad || !next ? "" : "<button type='button' class='khi-n' data-a='next'><img src='" + DIR + next.id + ".webp' alt=''><span><small>À suivre</small>" + esc(next.t) + "</span>" + PLAY + "</button>");
    box.hidden = false;
    box.onclick = function (e) {
      var b = e.target.closest("button"); if (!b || !st) return; var a = b.getAttribute("data-a"), tr = st.trigger;
      if (a === "fiche") { close(true); if (hop) { K.tipOpen(h.tip, 1); var sb = document.querySelector("#kh-sheet .kh-sf button:last-child"); if (sb) sb.focus({ preventScroll: true }); } else K.open(h.tip); }
      else if (a === "next") open(next.id, tr, null, hop);
      else if (bad) open(h.id, tr, null, hop);
      else { st.v.currentTime = 0; play(); st.el.querySelector(".khi-tap").focus({ preventScroll: true }); }
    };
    var first = box.querySelector("button"); if (first) first.focus({ preventScroll: true });
  }
  function close(quiet) {
    var s = st; st = null; var el = $("khi"); if (!el) return;
    if (s) { cancelAnimationFrame(s.raf); try { s.v.pause(); s.v.removeAttribute("src"); s.v.load(); } catch (e) {} }
    el.remove(); document.body.classList.remove("kf-lock");
    if (!quiet && s && s.trigger && s.trigger.isConnected && s.trigger.getClientRects().length) s.trigger.focus({ preventScroll: true });
  }

  /* ── Bouton en haut de la fiche ── */
  function btnHtml(h, attr) {
    return "<button type='button' class='khi-f'" + (attr || "") + "><img src='" + DIR + h.id + ".webp' alt=''><span><b>" + esc(h.t) + "</b><small>L'histoire en vidéo, " + h.d + " s</small></span>" + PLAY + "</button>";
  }
  function hopRow() { return "<section class='khi-row khi-hop' aria-labelledby='khi-hp'>" + rowHtml(true) + "</section>"; }   // page « Apprendre » de l'espace hôpital
  function hopHtml(i) { var h = hopTip(i); return h ? btnHtml(h, " onclick=\"KineHistoires.open('" + h.id + "',this,null,true)\"") : ""; }   // premier écran d'une fiche de l'espace hôpital
  function onFiche() {
    var sh = $("ks-sheet"), H = sh && sh.querySelector(".ks-h"), n = sh && sh.querySelector(".ks-count"); if (!H || !n || sh.querySelector(".khi-f")) return;
    var h = byTip((parseInt(n.textContent, 10) || 1) - 1); if (!h) return;
    var d = document.createElement("div"); d.innerHTML = btnHtml(h); var b = d.firstChild;
    b.onclick = function () { open(h.id, b); };
    H.parentNode.insertBefore(b, H.nextSibling);
  }
  function watch() {
    place();
    var pg = $("page-home"); if (pg) new MutationObserver(place).observe(pg, { childList: true, subtree: true });
    var seenSheet = null; new MutationObserver(function () { var sh = $("ks-sheet"); if (sh && sh !== seenSheet) { seenSheet = sh; new MutationObserver(onFiche).observe(sh, { childList: true }); onFiche(); } }).observe(document.body, { childList: true });
  }
  window.KineHistoires = { list: LIST, open: open, close: close, forTip: byTip, hop: HOP, hopHtml: hopHtml, hopRow: hopRow, daily: true, _state: function () { return st && { id: st.h.id, paused: st.v.paused, t: st.v.currentTime }; } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(watch, 80); }); else setTimeout(watch, 80);
})();
