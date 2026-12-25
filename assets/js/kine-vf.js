/* KinéForce — « Vrai ou faux » : un seul jeu, au cabinet comme à l'hôpital, présenté comme une story.
   Une partie = 5 questions (celle du jour d'abord, puis des questions pas encore vues). Chaque question a sa petite scène
   animée (kine-dessin.js, chargé à l'ouverture) : elle pose la situation, puis montre la réponse. Ensuite l'explication,
   la source, et l'histoire en vidéo quand il y en a une. Les réponses restent sur le téléphone. */
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function calme() { return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function enHop() { return document.body.classList.contains("kf-hosp") && !!window.KineHopital; }
  var N = 5;

  /* ── Questions ── */
  // l'hôpital a ses questions d'abord, puis celles du cabinet (sauf celles marquées cab : formulation mal adaptée)
  function banque() {
    var I = window.KineIdees, gen = I && I.vf ? I.vf : [];
    if (!enHop()) return gen.map(function (v) { return { v: v }; });
    var vus = {}, out = KineHopital.vfs.map(function (v) { vus[v.q] = 1; return { v: v, hop: true }; });
    gen.forEach(function (v) { if (!vus[v.q] && !v.cab) out.push({ v: v }); });
    return out;
  }
  function duJour() { return enHop() ? KineHopital.vfJour() : KineIdees.vfIdx(); }
  function reponse(x) { return x.hop ? KineHopital.vfRep(x.v) : KineIdees.vfRep(x.v); }   // { a, d } ou null
  function garde(x, a) { if (x.hop) KineHopital.vfGarde(x.v, a); else KineIdees.vfGarde(x.v, a); }
  function melange(L) { for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = L[i]; L[i] = L[j]; L[j] = t; } return L; }
  function partie(suite) {
    var B = banque(), jour = B[duJour()], out = [];
    if (!suite && jour) out.push(jour);
    var neuves = melange(B.filter(function (x) { return x !== jour && !reponse(x); }));
    if (enHop()) neuves = neuves.filter(function (x) { return x.hop; }).concat(neuves.filter(function (x) { return !x.hop; }));
    // tout a été vu : on reprend les réponses fausses, puis les plus anciennes
    var vues = B.filter(function (x) { return x !== jour && reponse(x); }).sort(function (a, b) { var A = reponse(a), C = reponse(b); return (A.a === a.v.a) - (C.a === b.v.a) || (String(A.d) < String(C.d) ? -1 : 1); });
    return out.concat(neuves, vues).slice(0, N);
  }

  /* ── Son : voix de Yass quand la phrase est enregistrée, deux petites notes à la réponse ── */
  function muet() { return !!jget("kf-st-mute", false) || localStorage.getItem("kf-mute") === "1"; }
  function parle(txts) {   // enchaîne les phrases enregistrées ; sans enregistrement, le texte suffit
    if (muet() || !window.KFV || !KFV.map || !window.kfNorm || !window.kfvPlay) return;
    var S = window.KineStories, ents = txts.map(function (t) { return KFV.map[kfNorm(S && S.dit ? S.dit(t) : t)]; }).filter(Boolean); if (!ents.length) return;
    var id = st && st.pas, n = 0;
    (function essai() { if (!st || st.pas !== id) return; if (!window.kfvReady || kfvReady(ents)) { if (window.kfvStop) kfvStop(); kfvPlay(ents, function () {}); } else if (++n < 30) setTimeout(essai, 100); })();
  }
  function ecoute() {
    if (!st) return; var x = st.L[st.i]; if (typeof speak !== "function") return;
    taire(); speak(st.rep == null ? x.v.q : (x.v.a ? "C'est vrai. " : "C'est faux. ") + x.v.e, { prio: 1, now: true, ttl: 60000 });
  }
  function taire() { if (window.kfvStop) try { kfvStop(); } catch (e) {} if (window.stopSpeech) try { stopSpeech(); } catch (e) {} }
  var AC = null;
  function notes(bien) {
    if (muet()) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
      (bien ? [[659, 0], [988, .11]] : [[392, 0], [349, .13]]).forEach(function (n) {
        var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + n[1]; o.type = "sine"; o.frequency.value = n[0];
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + .42); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .45);
      });
    } catch (e) {}
  }

  /* ── Dessin ── */
  var charge = null;
  function dessin(cb) {
    if (window.KineDessin) return cb();
    if (charge) { charge.push(cb); return; }
    charge = [cb]; var s = document.createElement("script"); s.src = "assets/js/kine-dessin.js";
    s.onload = function () { var L = charge; charge = null; L.forEach(function (f) { f(); }); }; s.onerror = function () { charge = null; s.remove(); };
    document.head.appendChild(s);
  }
  function boucle() {
    var c = st && st.el.querySelector("canvas"); if (!c || !window.KineDessin) return;
    cancelAnimationFrame(st.raf); var S = st, fige = calme();
    (function img(now) {
      if (st !== S) return;
      if (!document.hidden) {
        var d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d);
        if (w && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; }
        var t = performance.now(), n = (st.scene || "fin").split(":");
        if (w) try { KineDessin.scene(c, KineDessin.noms.indexOf(n[0]) < 0 ? "marche" : n[0], fige ? 1 : (t - st.t0) / 1000, st.rep == null && st.scene ? -1 : fige ? 2.6 : (t - st.tr) / 1000, n[1]); } catch (e) {}
      }
      if (!fige) st.raf = requestAnimationFrame(img);
    })();
  }

  /* ── Jeu ── */
  var st = null;   // { el, L, i, rep, ok, pas, scene, t0, tr, trigger }
  var HP = "<svg viewBox='0 0 24 24' width='20' height='20' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12'/></svg>";
  // o.rep : réponse déjà donnée à la question du jour (depuis la carte de l'accueil)
  function open(trigger, o) {
    o = o || {}; var L = partie(); if (!L.length) return false;
    close(true); taire(); if (window.KineHistoires) KineHistoires.close(true);
    var el = document.createElement("div"); el.id = "kvf"; el.className = "kvf"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Vrai ou faux");
    el.innerHTML = "<div class='kvf-scene'><canvas aria-hidden='true'></canvas><div class='kvf-tampon' aria-hidden='true' hidden></div></div>" +
      "<div class='kvf-top'><div class='khi-bars' aria-hidden='true'></div><div class='khi-ctl'><b>Vrai ou faux</b>" +
      "<button type='button' class='kst-snd" + (muet() ? " off" : "") + "' aria-label='" + (muet() ? "Activer le son" : "Couper le son") + "'></button><button type='button' class='kst-x' aria-label='Fermer'>×</button></div></div>" +
      "<div class='kvf-bas' data-defile></div>";
    document.body.appendChild(el); document.body.classList.add("kf-lock");
    st = { el: el, L: L, i: 0, ok: 0, pas: 0, trigger: trigger || document.activeElement };
    el.querySelector(".kst-x").onclick = function () { close(); };
    el.querySelector(".kst-snd").onclick = function () { var m = !muet(); jset("kf-st-mute", m); if (!m) localStorage.setItem("kf-mute", "0"); if (m) taire(); this.classList.toggle("off", m); this.setAttribute("aria-label", m ? "Activer le son" : "Couper le son"); };
    if (window.KineGestes && KineGestes.story) KineGestes.story(el, { close: function () { close(); }, side: function (d) { if (!st) return; if (st.fini) return; if (st.rep == null) repond(d < 0); else if (d > 0) suite(); } });
    el.addEventListener("click", function (e) { if (e.target.closest(".kvf-scene") && st && st.rep != null && !st.fini) suite(); });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); if (st.fini) return; if (st.rep == null) repond(e.key === "ArrowRight"); else if (e.key === "ArrowRight") suite(); }
      else if (e.key === "Tab") {
        var f = Array.prototype.filter.call(el.querySelectorAll("button,a[href]"), function (b) { return b.getClientRects().length && !b.disabled; });
        if (f.length && e.target === f[e.shiftKey ? 0 : f.length - 1]) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
      }
    });
    question(o.rep != null); if (o.rep != null) repond(o.rep, true);
    dessin(function () { if (st && st.el === el) boucle(); });
    return true;
  }
  function barres() {
    st.el.querySelector(".khi-bars").innerHTML = st.L.map(function (x, n) { return "<span class='" + (n < st.i || st.fini || (n === st.i && st.rep != null) ? "f" : n === st.i ? "c" : "") + "'><i></i></span>"; }).join("");
  }
  function bas(html, cls) { var b = st.el.querySelector(".kvf-bas"); b.className = "kvf-bas " + (cls || ""); b.innerHTML = html; b.scrollTop = 0; return b; }
  function question(silence) {
    var x = st.L[st.i]; st.rep = null; st.fini = false; st.pas++; st.scene = x.v.n || "marche"; st.t0 = performance.now(); st.tr = 0;
    st.el.querySelector(".kvf-tampon").hidden = true; st.el.classList.remove("rep", "fini"); barres();
    var b = bas("<p class='kvf-n'>Question " + (st.i + 1) + " sur " + st.L.length + "</p><h2 class='kvf-q' tabindex='-1'>" + esc(x.v.q) + "</h2>" +
      "<button type='button' class='kvf-son'>" + HP + "Écouter</button>" +
      "<div class='kvf-choix'><button type='button' class='kvf-r faux'><svg viewBox='0 0 24 24' aria-hidden='true'><path d='M6 6l12 12M18 6L6 18'/></svg>Faux</button><button type='button' class='kvf-r vrai'><svg viewBox='0 0 24 24' aria-hidden='true'><path d='M4.5 12.5l5 5L19.5 7'/></svg>Vrai</button></div>");
    b.querySelector(".kvf-son").onclick = ecoute;
    b.querySelector(".faux").onclick = function () { repond(false); }; b.querySelector(".vrai").onclick = function () { repond(true); };
    b.querySelector(".kvf-q").focus({ preventScroll: true });
    if (calme()) boucle(); if (!silence) parle([x.v.q]);
  }
  function repond(a, deja) {
    if (!st || st.rep != null) return; var x = st.L[st.i], v = x.v, bien = a === v.a, der = st.i === st.L.length - 1;
    st.rep = a; st.tr = performance.now(); st.pas++; if (bien) st.ok++; garde(x, a); taire(); if (!deja) notes(bien);
    if (navigator.vibrate) try { navigator.vibrate(bien ? [14, 40, 14] : 24); } catch (e) {}
    st.el.classList.add("rep"); barres();
    var T = st.el.querySelector(".kvf-tampon"); T.hidden = false; T.className = "kvf-tampon " + (v.a ? "vrai" : "faux"); T.textContent = v.a ? "Vrai" : "Faux";
    var h = v.h && window.KineHistoires && KineHistoires.list.filter(function (q) { return q.id === v.h; })[0];
    var b = bas("<div role='status'><p class='kvf-v " + (bien ? "ok" : "ko") + "'>" + (bien ? "Bien vu !" : "Pas tout à fait.") + " <span>C'est " + (v.a ? "vrai" : "faux") + ".</span></p><p class='kvf-rq'>" + esc(v.q) + "</p><p class='kvf-e'>" + esc(v.e) + "</p></div>" +
      (v.s ? "<p class='kvf-s'>Source : " + esc(v.s) + "</p>" : "") +
      "<div class='kvf-plus'><button type='button' class='kvf-son'>" + HP + "Écouter</button>" + (h ? "<button type='button' class='kvf-h'><img src='assets/histoires/" + h.id + ".webp' alt=''><span>L'histoire en vidéo</span></button>" : "") + "</div>" +
      "<button type='button' class='kvf-suite'>" + (der ? "Voir mon score" : "Question suivante") + "</button>");
    b.querySelector(".kvf-son").onclick = ecoute; var s = b.querySelector(".kvf-suite"); s.onclick = suite;
    if (h) b.querySelector(".kvf-h").onclick = function () { taire(); KineHistoires.open(h.id, this); };   // le jeu reste ouvert dessous
    s.focus({ preventScroll: true });
    if (calme()) boucle(); parle([(bien ? "Bien vu ! " : "Pas tout à fait. ") + (v.a ? "C'est vrai." : "C'est faux."), v.e]);
  }
  function suite() { if (!st || st.rep == null) return; taire(); if (st.i + 1 < st.L.length) { st.i++; question(); } else score(); }
  function score() {
    var n = st.L.length, k = st.ok; st.fini = true; st.scene = ""; st.t0 = performance.now(); st.pas++; barres();
    st.el.querySelector(".kvf-tampon").hidden = true; st.el.classList.add("fini");
    var m = k === n ? "Sans faute !" : k >= n * .6 ? "Beau score !" : "Tu en sais plus qu'avant.";
    var b = bas("<div role='status'><p class='kvf-score'><b>" + k + "</b> sur " + n + "</p><h2 class='kvf-q'>" + m + "</h2><p class='kvf-e'>" + (k === n ? "Les idées reçues n'ont qu'à bien se tenir." : "Les questions manquées reviendront dans une prochaine partie.") + "</p></div>" +
      "<button type='button' class='kvf-suite'>Encore " + N + " questions</button>" + (!enHop() && window.KineIdees && KineIdees.answered().length ? "<button type='button' class='kvf-2'>Revoir mes réponses</button>" : "<button type='button' class='kvf-2 fin'>Terminer</button>"), "centre");
    b.querySelector(".kvf-suite").onclick = function () { st.L = partie(true); st.i = 0; st.ok = 0; question(); };
    b.querySelector(".kvf-2").onclick = function () { var l = !this.classList.contains("fin"); close(l); if (l) KineIdees.vfList(0); };
    b.querySelector(".kvf-suite").focus({ preventScroll: true }); if (calme()) boucle();
  }
  function close(quiet) {
    var s = st; st = null; var el = $("kvf"); if (!el) return; if (s) cancelAnimationFrame(s.raf); taire();
    el.remove(); document.body.classList.remove("kf-lock");
    if (window.KineHopital && enHop() && KineHopital.vfPeint) KineHopital.vfPeint();
    var t = s && s.trigger; if (!quiet && t && t.isConnected && t.getClientRects().length) t.focus({ preventScroll: true });
  }
  window.KineVF = { open: open, close: close, banque: banque, _state: function () { return st && { i: st.i, n: st.L.length, rep: st.rep, ok: st.ok, fini: !!st.fini, q: st.L[st.i].v.q, a: st.L[st.i].v.a }; } };
})();
