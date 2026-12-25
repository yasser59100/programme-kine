/* KinéForce — « Les histoires de Yass » : une seule collection de petites vidéos animées, rangée par thème,
   la même au cabinet (accueil) et à l'hôpital (page « Apprendre »). Chaque histoire raconte une fiche « Le savais-tu ? » :
   on l'ouvre depuis la rangée, la bulle du jour ou le haut de la fiche. Les vidéos sont lues à la demande (jamais gardées
   dans le cache de l'appli) : sans réseau, on retombe sur la fiche. « Déjà vu » reste sur le téléphone. */
(function () {
  "use strict";
  var DIR = "assets/histoires/";
  // th : thème ; tip : fiche du cabinet (KineSavoir.tips) ; hop : fiche de l'hôpital (KineHopital.tips) ; d : durée en secondes
  var THEMES = [["bouger", "Bouger un peu"], ["dos", "Mal de dos"], ["moral", "Moral"], ["nuit", "Sommeil et mémoire"], ["force", "Force et équilibre"], ["genou", "Genoux"], ["sante", "Tabac et assiette"], ["sport", "Sport"]];
  var ORDRE_HOP = ["moral", "nuit", "bouger", "sante", "force", "dos", "genou", "sport"];   // mêmes histoires, thèmes du séjour d'abord
  var LIST = [
    { id: "tirelire", th: "bouger", hop: 6, t: "La tirelire", d: 40 },
    { id: "pas", th: "bouger", tip: 0, t: "7 000 pas", d: 64 },
    { id: "bus", th: "bouger", tip: 4, t: "Le bus de 8 h 12", d: 38 },
    { id: "semaine", th: "bouger", tip: 6, t: "Samedi, enfin", d: 39 },
    { id: "canape", th: "bouger", tip: 7, t: "Le canapé a faim", d: 34 },
    { id: "chaise", th: "bouger", tip: 27, hop: 5, t: "La chaise collante", d: 35 },
    { id: "feu", th: "bouger", tip: 16, t: "Le petit bonhomme vert", d: 34 },
    { id: "chien", th: "dos", tip: 1, t: "Le chien veut sortir", d: 58 },
    { id: "cafe", th: "dos", tip: 2, t: "Le café de Yass", d: 53 },
    { id: "sport", th: "dos", tip: 3, t: "La grande finale", d: 38 },
    { id: "meteo", th: "dos", tip: 22, t: "La météo du dos", d: 37 },
    { id: "ceinture", th: "dos", tip: 21, t: "La ceinture magique", d: 37 },
    { id: "usure", th: "dos", tip: 18, t: "Un cheveu blanc", d: 37 },
    { id: "moral", th: "moral", hop: 0, t: "L'envie est en retard", d: 37 },
    { id: "nuage", th: "moral", tip: 11, t: "Le nuage", d: 34 },
    { id: "banc", th: "moral", tip: 28, t: "La place d'à côté", d: 33 },
    { id: "dodo", th: "nuit", hop: 1, t: "Deux moutons", d: 40 },
    { id: "nuit", th: "nuit", tip: 8, t: "Trois heures du matin", d: 40 },
    { id: "prenom", th: "nuit", hop: 2, t: "Comment il s'appelle ?", d: 36 },
    { id: "cles", th: "nuit", tip: 26, t: "Où sont mes clés ?", d: 40 },
    { id: "cerveau", th: "nuit", tip: 29, t: "La salle du cerveau", d: 37 },
    { id: "agenda", th: "force", tip: 5, t: "L'agenda plein", d: 37 },
    { id: "rene", th: "force", tip: 13, t: "Le bocal de cornichons", d: 39 },
    { id: "poigne", th: "force", tip: 14, t: "La poignée de main", d: 34 },
    { id: "flamant", th: "force", tip: 12, t: "Le flamant et Yass", d: 39 },
    { id: "sol", th: "force", tip: 15, t: "La télécommande", d: 41 },
    { id: "os", th: "force", tip: 25, t: "Le squelette s'ennuie", d: 31 },
    { id: "mamie", th: "genou", tip: 9, t: "Les genoux de Mamie", d: 39 },
    { id: "grince", th: "genou", tip: 17, t: "Le genou qui grince", d: 36 },
    { id: "kilo", th: "genou", tip: 19, t: "Un kilo", d: 34 },
    { id: "chemins", th: "genou", tip: 20, t: "Deux chemins", d: 36 },
    { id: "clope", th: "sante", hop: 3, t: "Ouf", d: 39 },
    { id: "chantier", th: "sante", tip: 10, t: "Le chantier", d: 34 },
    { id: "assiette", th: "sante", hop: 4, t: "Du beige", d: 39 },
    { id: "sprint", th: "sport", tip: 23, t: "Dernière minute", d: 35 },
    { id: "hiver", th: "sport", tip: 24, t: "Moins dix degrés", d: 44 }
  ];
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function muet() { try { return localStorage.getItem("kf-mute") === "1"; } catch (e) { return false; } }   // son de l'appli coupé : la vidéo s'ouvre sans son
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function byTip(i) { for (var n = 0; n < LIST.length; n++) if (LIST[n].tip === i) return LIST[n]; return null; }
  function hopTip(i) { for (var n = 0; n < LIST.length; n++) if (LIST[n].hop === i) return LIST[n]; return null; }
  function enHop() { return document.body.classList.contains("kf-hosp"); }
  function ranges() { return enHop() ? ORDRE_HOP.reduce(function (a, th) { return a.concat(LIST.filter(function (h) { return h.th === th; })); }, []) : LIST; }
  function byId(id) { for (var n = 0; n < LIST.length; n++) if (LIST[n].id === id) return LIST[n]; return null; }
  function seen(id) { return !!jget("kf-hist-vus", {})[id]; }
  function markSeen(id) { var s = jget("kf-hist-vus", {}); s[id] = 1; jset("kf-hist-vus", s); paint(); }
  var PLAY = "<svg viewBox='0 0 24 24' width='16' height='16' fill='currentColor' aria-hidden='true'><path d='M8 5.2v13.6c0 .8.9 1.3 1.6.8l10-6.8a1 1 0 0 0 0-1.6l-10-6.8A1 1 0 0 0 8 5.2z'/></svg>";

  /* ── Carrousel de l'accueil ── */
  var filtre = "";   // thème choisi ("" : tout)
  function rowHtml(k) {
    var th = enHop() ? ORDRE_HOP.map(function (i) { return THEMES.filter(function (x) { return x[0] === i; })[0]; }) : THEMES;
    return "<h2 class='khi-h' id='khi-h" + k + "'>Les histoires de Yass</h2><p class='khi-sub'>Une idée utile en une minute</p>" +
      "<div class='khi-ths' role='group' aria-label='Choisir un thème'>" + [["", "Toutes"]].concat(th).map(function (x) {
        return "<button type='button' class='khi-th' data-th='" + x[0] + "' aria-pressed='" + (x[0] === filtre) + "' onclick='KineHistoires.theme(this)'>" + x[1] + "</button>"; }).join("") + "</div>" +
      "<div class='khi-track' role='list'>" + ranges().map(function (h) {
        var v = seen(h.id);
        return "<div role='listitem' data-th='" + h.th + "'" + (filtre && filtre !== h.th ? " hidden" : "") + "><button type='button' class='khi-c" + (v ? " seen" : "") + "' data-h='" + h.id + "' onclick=\"KineHistoires.open('" + h.id + "',this)\" aria-label=\"" + esc(h.t + ", vidéo de " + h.d + " secondes" + (v ? ", déjà vue" : "")) + "\">" +
          "<img src='" + DIR + h.id + ".webp' alt='' loading='lazy' width='270' height='480'><span class='khi-d'>" + PLAY + h.d + " s</span><span class='khi-t'>" + esc(h.t) + "</span></button></div>";
      }).join("") + "</div>";
  }
  function theme(b) {
    filtre = b.getAttribute("data-th"); var r = b.closest(".khi-row"), t = r.querySelector(".khi-track");
    Array.prototype.forEach.call(r.querySelectorAll(".khi-th"), function (x) { x.setAttribute("aria-pressed", x === b); });
    Array.prototype.forEach.call(t.children, function (x) { x.hidden = !!filtre && x.getAttribute("data-th") !== filtre; });
    t.scrollLeft = 0; b.scrollIntoView({ block: "nearest", inline: "center" });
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
      r.innerHTML = rowHtml("");
    }
    home.parentNode.insertBefore(r, home.nextSibling);
  }

  /* ── Lecteur plein écran ── */
  var st = null;   // { el, v, h, trigger, raf, onfail }
  function open(id, trigger, onfail) {
    var h = byId(id); if (!h) return false;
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
    st = { el: el, v: v, h: h, trigger: trigger || document.activeElement, onfail: onfail };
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
    if (!st) return; var h = st.h, i, next = null, tr0 = st.trigger;
    // à suivre : le même thème d'abord, puis les autres
    var L = ranges(); L = L.filter(function (x) { return x.th === h.th; }).concat(L.filter(function (x) { return x.th !== h.th; })); i = L.indexOf(h);
    // sa fiche : celle de l'espace où l'on se trouve quand l'histoire en a deux
    var hop = h.hop != null && (h.tip == null || enHop() || !!(tr0 && tr0.closest && tr0.closest("#kh-sheet"))), num = hop ? h.hop : h.tip;
    if (!bad) markSeen(h.id);
    for (var n = 1; n < L.length; n++) { var c = L[(i + n) % L.length]; if (!seen(c.id)) { next = c; break; } }
    if (!next) next = L[(i + 1) % L.length];
    var K = hop ? window.KineHopital : window.KineSavoir, tip = K && K.tips && K.tips[num], box = st.el.querySelector(".khi-end");
    st.el.classList.remove("paused"); st.el.classList.add("fini");
    box.innerHTML = (bad ? "<p class='khi-msg' role='status'>La vidéo ne se charge pas. Vérifie ta connexion.</p>" : "") +
      (tip && !bad ? "<p class='khi-src'>Source : " + esc(tip.source) + "</p>" : "") +
      (tip ? "<button type='button' class='khi-b main' data-a='fiche'>Lire la fiche</button>" : "") +
      "<button type='button' class='khi-b' data-a='re'>" + (bad ? "Réessayer" : "Revoir") + "</button>" +
      (bad ? "" : "<button type='button' class='khi-n' data-a='next'><img src='" + DIR + next.id + ".webp' alt=''><span><small>À suivre</small>" + esc(next.t) + "</span>" + PLAY + "</button>");
    box.hidden = false;
    box.onclick = function (e) {
      var b = e.target.closest("button"); if (!b || !st) return; var a = b.getAttribute("data-a"), tr = st.trigger;
      if (a === "fiche") { close(true); if (hop) { K.tipOpen(num, 1); var sb = document.querySelector("#kh-sheet .kh-sf button:last-child"); if (sb) sb.focus({ preventScroll: true }); } else K.open(num); }
      else if (a === "next") open(next.id, tr);
      else if (bad) open(h.id, tr);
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
  function hopRow() { return "<section class='khi-row khi-hop' aria-labelledby='khi-hp'>" + rowHtml("p") + "</section>"; }   // page « Apprendre » de l'espace hôpital
  function hopHtml(i) { var h = hopTip(i); return h ? btnHtml(h, " onclick=\"KineHistoires.open('" + h.id + "',this)\"") : ""; }   // premier écran d'une fiche de l'espace hôpital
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
  window.KineHistoires = { list: LIST, open: open, close: close, forTip: byTip, themes: THEMES, theme: theme, forHop: hopTip, hopHtml: hopHtml, hopRow: hopRow, daily: true, _state: function () { return st && { id: st.h.id, paused: st.v.paused, t: st.v.currentTime }; } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(watch, 80); }); else setTimeout(watch, 80);
})();
