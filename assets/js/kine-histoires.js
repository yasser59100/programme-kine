/* KinéForce — « Les histoires de Yass » : une seule collection de petites vidéos animées, rangée par thème,
   la même au cabinet (accueil) et à l'hôpital (page « Apprendre »). Chaque histoire raconte une fiche « Le savais-tu ? » :
   on l'ouvre depuis la rangée, la bulle du jour ou le haut de la fiche. Les vidéos sont lues à la demande (jamais gardées
   dans le cache de l'appli) : sans réseau, on retombe sur la fiche. « Déjà vu » reste sur le téléphone. */
(function () {
  "use strict";
  var DIR = "assets/histoires/";
  // th : thème ; tip : fiche du cabinet (KineSavoir.tips) ; hop : fiche de l'hôpital (KineHopital.tips) ; d : durée en secondes ;
  // s : débuts des séquences (toucher à droite : la suivante), calculés par tools/histoires/sequences.py
  var THEMES = [["bouger", "Bouger un peu"], ["dos", "Mal de dos"], ["moral", "Moral"], ["nuit", "Sommeil et mémoire"], ["force", "Force et équilibre"], ["genou", "Genoux"], ["sante", "Tabac et assiette"], ["sport", "Sport"]];
  var ORDRE_HOP = ["moral", "nuit", "bouger", "sante", "force", "dos", "genou", "sport"];   // mêmes histoires, thèmes du séjour d'abord
  var LIST = [
    { id: "tirelire", th: "bouger", hop: 6, t: "La tirelire", d: 40, s: [6.64, 13.12, 21.03, 27.29, 32.29] },
    { id: "pas", th: "bouger", tip: 0, t: "7 000 pas", d: 64, s: [8.82, 17.39, 24.3, 31.4, 39.52, 48.62, 55.58] },
    { id: "bus", th: "bouger", tip: 4, t: "Le bus de 8 h 12", d: 38, s: [6.61, 12.71, 22.97, 26.8, 31.81] },
    { id: "semaine", th: "bouger", tip: 6, t: "Samedi, enfin", d: 39, s: [6.84, 10.73, 16.08, 25.16, 32.66] },
    { id: "canape", th: "bouger", tip: 7, t: "Le canapé a faim", d: 34, s: [4.98, 11.8, 16.28, 23.28, 28.46] },
    { id: "chaise", th: "bouger", tip: 27, hop: 5, t: "La chaise collante", d: 35, s: [8.95, 20.4, 24.14, 28.44] },
    { id: "feu", th: "bouger", tip: 16, t: "Le petit bonhomme vert", d: 34, s: [5.79, 16.87, 21.08, 26.64] },
    { id: "chien", th: "dos", tip: 1, t: "Le chien veut sortir", d: 58, s: [6.43, 12.72, 21.8, 27.52, 36.24, 44.59, 50.62] },
    { id: "cafe", th: "dos", tip: 2, t: "Le café de Yass", d: 53, s: [7.3, 12.85, 19.89, 26.71, 33.69, 38.54, 46.75] },
    { id: "sport", th: "dos", tip: 3, t: "La grande finale", d: 38, s: [6.88, 12.5, 19.79, 24.38, 33.36] },
    { id: "meteo", th: "dos", tip: 22, t: "La météo du dos", d: 37, s: [6.71, 12.84, 22.33, 25.4, 29.5] },
    { id: "ceinture", th: "dos", tip: 21, t: "La ceinture magique", d: 37, s: [8.96, 12.74, 19.29, 27.1, 31.05] },
    { id: "usure", th: "dos", tip: 18, t: "Un cheveu blanc", d: 37, s: [4.99, 9.97, 13.9, 21.32, 26.55, 32.83] },
    { id: "moral", th: "moral", hop: 0, t: "L'envie est en retard", d: 37, s: [5.25, 11.47, 17.51, 23.95, 30.16] },
    { id: "nuage", th: "moral", tip: 11, t: "Le nuage", d: 34, s: [5.8, 10.17, 13.64, 21.21, 25.59] },
    { id: "banc", th: "moral", tip: 28, t: "La place d'à côté", d: 33, s: [4.27, 10.34, 17.88, 25.99] },
    { id: "dodo", th: "nuit", hop: 1, t: "Deux moutons", d: 40, s: [7.14, 10.98, 13.99, 17.31, 24.35, 29.37, 32.79] },
    { id: "nuit", th: "nuit", tip: 8, t: "Trois heures du matin", d: 40, s: [7.07, 13.47, 23.55, 26.65, 33.59] },
    { id: "prenom", th: "nuit", hop: 2, t: "Comment il s'appelle ?", d: 36, s: [5.25, 11.39, 17.61, 25.01, 28.56] },
    { id: "cles", th: "nuit", tip: 26, t: "Où sont mes clés ?", d: 40, s: [6.38, 11.76, 20.86, 29.06, 34.45] },
    { id: "cerveau", th: "nuit", tip: 29, t: "La salle du cerveau", d: 37, s: [6.69, 12.51, 17.5, 24.51, 29.31] },
    { id: "agenda", th: "force", tip: 5, t: "L'agenda plein", d: 37, s: [5.64, 12.68, 17.08, 24.68, 31.33] },
    { id: "rene", th: "force", tip: 13, t: "Le bocal de cornichons", d: 39, s: [5.13, 10.36, 15.16, 22.17, 29.29, 33.79] },
    { id: "poigne", th: "force", tip: 14, t: "La poignée de main", d: 34, s: [4.95, 13.62, 20.91, 25.41] },
    { id: "flamant", th: "force", tip: 12, t: "Le flamant et Yass", d: 39, s: [7.65, 13.52, 18.88, 25.34, 32.8] },
    { id: "sol", th: "force", tip: 15, t: "La télécommande", d: 41, s: [5.77, 10.09, 17.91, 27.11, 35.65] },
    { id: "os", th: "force", tip: 25, t: "Le squelette s'ennuie", d: 31, s: [6.47, 10.83, 19.62, 25.7] },
    { id: "mamie", th: "genou", tip: 9, t: "Les genoux de Mamie", d: 39, s: [7.39, 14.07, 23.48, 32.21] },
    { id: "grince", th: "genou", tip: 17, t: "Le genou qui grince", d: 36, s: [9.63, 18.54, 24.48, 28.06] },
    { id: "kilo", th: "genou", tip: 19, t: "Un kilo", d: 34, s: [4.84, 16.35, 19.65, 23.85, 28.25] },
    { id: "chemins", th: "genou", tip: 20, t: "Deux chemins", d: 36, s: [5.3, 10.42, 16.15, 22.1, 29.3] },
    { id: "clope", th: "sante", hop: 3, t: "Ouf", d: 39, s: [7.05, 11.17, 21.32, 25.49, 32.72] },
    { id: "chantier", th: "sante", tip: 10, t: "Le chantier", d: 34, s: [8.08, 14.06, 20.56, 29.55] },
    { id: "assiette", th: "sante", hop: 4, t: "Du beige", d: 39, s: [7.45, 14.13, 19.16, 29.08] },
    { id: "sprint", th: "sport", tip: 23, t: "Dernière minute", d: 35, s: [7.31, 11.83, 18.68, 26.64, 29.89] },
    { id: "hiver", th: "sport", tip: 24, t: "Moins dix degrés", d: 44, s: [8.53, 12.59, 18.27, 27.51, 33.84, 39.27] }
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
    var home = document.querySelector(document.body.classList.contains("kf-cabp") ? "#page-cab-today .ka2-home" : "#page-home .ka2-home"); if (!home) return;
    var r = $("khi-row");
    if (r && r.previousElementSibling === home) return;
    if (!r) {
      r = document.createElement("section"); r.id = "khi-row"; r.className = "khi-row"; r.setAttribute("aria-labelledby", "khi-h");
      r.innerHTML = rowHtml("");
    }
    home.parentNode.insertBefore(r, home.nextSibling);
  }

  /* ── Lecteur plein écran, comme une story ──
     Toucher à droite : séquence suivante (puis l'histoire suivante) ; à gauche : la précédente ; doigt posé : pause ;
     glisser vers le bas : fermer ; glisser de côté : changer d'histoire. Depuis la rangée, les histoires s'enchaînent. */
  var st = null;   // { el, v, h, list, trigger, raf, onfail, ph }
  function dansFiche(tr) { return !!(tr && tr.closest && tr.closest("#kh-sheet.open,#ks-sheet.open,#kvf")); }
  function open(id, trigger, onfail) {
    var h = byId(id); if (!h) return false;
    close(true);
    if (window.kfvStop) try { kfvStop(); } catch (e) {}
    if (window.stopSpeech) try { stopSpeech(); } catch (e) {}
    trigger = trigger || document.activeElement;
    var rangee = trigger && trigger.classList && trigger.classList.contains("khi-c");
    var el = document.createElement("div"); el.id = "khi"; el.className = "khi";
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
    var m = jget("kf-st-mute", false) || muet();
    el.innerHTML = "<video class='khi-v' playsinline webkit-playsinline preload='auto'></video>" +
      "<button type='button' class='khi-z khi-prev' data-zone aria-label='Séquence précédente'></button><button type='button' class='khi-z khi-next' data-zone aria-label='Séquence suivante'></button>" +
      "<div class='khi-top'><div class='khi-bars' aria-hidden='true'></div><div class='khi-ctl'><b></b>" +
      "<button type='button' class='kst-snd" + (m ? " off" : "") + "' aria-label='" + (m ? "Activer le son" : "Couper le son") + "'></button>" +
      "<button type='button' class='kst-pp' aria-label='Pause'></button>" +
      "<button type='button' class='kst-x' aria-label='Fermer'>×</button></div></div>" +
      "<button type='button' class='khi-lire'>Lire la fiche</button><div class='khi-end' hidden></div>";
    document.body.appendChild(el); document.body.classList.add("kf-lock");
    var v = el.querySelector("video"); v.muted = m;
    st = { el: el, v: v, h: h, trigger: trigger, onfail: onfail, list: rangee ? ranges().filter(function (x) { return !filtre || x.th === filtre; }) : [h] };
    el.querySelector(".kst-x").onclick = function () { close(); };
    el.querySelector(".kst-pp").onclick = function () { if (v.paused) play(); else v.pause(); };
    el.querySelector(".kst-snd").onclick = function () { v.muted = !v.muted; jset("kf-st-mute", v.muted); this.classList.toggle("off", v.muted); this.setAttribute("aria-label", v.muted ? "Activer le son" : "Couper le son"); };
    // lecture refusée par le téléphone : le premier toucher lance l'histoire au lieu de la faire avancer
    el.querySelector(".khi-next").onclick = function () { if (v.paused && !st.lu) play(); else avance(1); };
    el.querySelector(".khi-prev").onclick = function () { if (v.paused && !st.lu) play(); else avance(-1); };
    var lire = el.querySelector(".khi-lire"); lire.hidden = dansFiche(trigger);
    lire.onclick = function () { var f = ficheDe(st.h); close(true); f(); };
    if (window.KineGestes && KineGestes.story) KineGestes.story(el, { hold: function (p) { if (!st) return; if (p) { st.garde = v.paused; v.pause(); } else if (!st.garde) play(); }, close: function () { close(); }, side: function (d) { histoire(d); } });
    v.addEventListener("play", state); v.addEventListener("pause", state); v.addEventListener("playing", function () { if (st) st.lu = true; });
    v.addEventListener("loadedmetadata", function () { if (st && st.but != null) { v.currentTime = st.but; st.but = null; } });
    v.addEventListener("ended", function () { markSeen(st.h.id); histoire(1); });
    v.addEventListener("error", function () { if (v.getAttribute("src")) fail(el); });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); avance(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); avance(-1); }
      else if (e.key === "Tab") {
        var f = Array.prototype.filter.call(el.querySelectorAll("button"), function (b) { return b.getClientRects().length && !b.disabled; });
        if (f.length && e.target === f[e.shiftKey ? 0 : f.length - 1]) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
      }
    });
    (function loop() { if (!st || st.el !== el) return; barres(); st.raf = requestAnimationFrame(loop); })();
    charge(h); el.querySelector(".kst-x").focus({ preventScroll: true });
    return true;
  }
  // le même élément vidéo sert à toutes les histoires : l'iPhone garde alors l'autorisation de jouer le son
  function charge(h) {
    var el = st.el, v = st.v; st.h = h; st.but = null;
    el.setAttribute("aria-label", "Histoire de Yass : " + h.t); el.querySelector(".khi-ctl b").textContent = h.t; el.querySelector(".khi-end").hidden = true; el.classList.remove("fini");
    el.querySelector(".khi-bars").innerHTML = bornes(h).slice(1).map(function () { return "<span><i></i></span>"; }).join("");
    v.poster = DIR + h.id + ".webp"; v.src = DIR + h.id + ".mp4"; play();
  }
  function bornes(h) { return [0].concat(h.s || [], [h.d]); }
  function seq() { var b = st.h.s || [], t = pos() + .05, n = 0; while (n < b.length && t >= b[n]) n++; return n; }
  function barres() {
    var b = bornes(st.h), t = pos(), B = st.el.querySelectorAll(".khi-bars i"), fin = st.v.duration || st.h.d; b[b.length - 1] = fin;
    for (var n = 0; n < B.length; n++) B[n].style.transform = "scaleX(" + Math.max(0, Math.min(1, (t - b[n]) / (b[n + 1] - b[n]))).toFixed(4) + ")";
    if (t > fin * .85 && !seen(st.h.id)) markSeen(st.h.id);
  }
  // vidéo pas encore chargée : on retient l'endroit voulu
  function pos() { return st.but != null ? st.but : st.v.currentTime; }
  function saute(t) { if (st.v.readyState < 1) st.but = t; else { st.but = null; try { st.v.currentTime = t; } catch (e) {} } play(); }
  function avance(d) {
    if (!st) return; var s = st.h.s || [], n = seq(), deb = n ? s[n - 1] : 0;
    if (d > 0) { if (n < s.length) saute(s[n]); else { markSeen(st.h.id); histoire(1); } }
    else if (pos() - deb > 1.5) saute(deb);
    else if (n > 0) saute(n > 1 ? s[n - 2] : 0);
    else if (st.list.indexOf(st.h) > 0) histoire(-1); else saute(0);
  }
  function histoire(d) {
    if (!st) return; var i = st.list.indexOf(st.h) + d;
    if (i < 0) { saute(0); return; }
    if (i >= st.list.length) { close(); return; }
    var c = document.querySelector((enHop() ? ".khi-hop" : "#khi-row") + " .khi-c[data-h='" + st.list[i].id + "']"); if (c) st.trigger = c;   // à la fermeture, on retrouve la bonne vignette
    st.onfail = null;
    charge(st.list[i]);
  }
  // sa fiche : celle de l'espace où l'on se trouve quand l'histoire en a deux
  function ficheDe(h) {
    var hop = h.hop != null && (h.tip == null || enHop());
    return function () {
      if (!hop) { if (window.KineSavoir) KineSavoir.open(h.tip); return; }
      if (window.KineHopital) KineHopital.tipOpen(h.hop, 1); var sb = document.querySelector("#kh-sheet .kh-sf button:last-child"); if (sb) sb.focus({ preventScroll: true });
    };
  }
  function play() {
    if (!st) return; var el = st.el;
    var p = st.v.play(); if (p && p.catch) p.catch(function (e) { if (st && st.el === el && e && e.name === "NotAllowedError") { st.lu = false; state(); } });
  }
  function state() {
    if (!st) return; var p = st.v.paused && !st.v.ended;
    st.el.classList.toggle("paused", p); var b = st.el.querySelector(".kst-pp"); b.classList.toggle("on", p); b.setAttribute("aria-label", p ? "Lecture" : "Pause");
  }
  // sans réseau (ou vidéo illisible) : la fiche du jour prend le relais, sinon un message clair
  function fail(el) {
    if (!st || st.el !== el) return;
    if (st.onfail) { var f = st.onfail; close(true); f(); return; }
    var box = el.querySelector(".khi-end"); el.classList.add("fini"); el.classList.remove("paused");
    box.innerHTML = "<p class='khi-msg' role='status'>La vidéo ne se charge pas. Vérifie ta connexion.</p><button type='button' class='khi-b main'>Réessayer</button>";
    box.hidden = false; var b = box.querySelector("button"); b.onclick = function () { charge(st.h); }; b.focus({ preventScroll: true });
  }
  function close(quiet) {
    var s = st; st = null; var el = $("khi"); if (!el) return;
    if (s) { cancelAnimationFrame(s.raf); try { s.v.pause(); s.v.removeAttribute("src"); s.v.load(); } catch (e) {} }
    el.remove(); if (!$("kvf")) document.body.classList.remove("kf-lock");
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
  window.KineHistoires = { list: LIST, open: open, close: close, forTip: byTip, themes: THEMES, theme: theme, forHop: hopTip, hopHtml: hopHtml, hopRow: hopRow, place: place, daily: true, _state: function () { return st && { id: st.h.id, paused: st.v.paused, t: pos(), seq: seq(), n: (st.h.s || []).length + 1 }; } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(watch, 80); }); else setTimeout(watch, 80);
})();
