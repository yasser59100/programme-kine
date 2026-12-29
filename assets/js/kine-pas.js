/* ═══════════ KinéForce — apprendre un geste combiné, étape par étape ═══════════
   Pour les mouvements où plusieurs parties du corps bougent à la fois : Yass montre une seule partie, de près et en boucle,
   jusqu'à ce que le patient dise « Je suis prêt ». Puis on passe à la suivante, et on finit par le mouvement complet.
   KinePas.add(nom, [{ t: titre, s: consigne, a: pose de départ, b: pose d'arrivée, cam: caméra, x: réglages en plus (chaise, serviette, zone rouge, flèches) }]) */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib) return;
  var PAS = {}, jeton = 0, cur = null, i = 0, fiche = false;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
  function has(n) { return !!PAS[n]; }
  function add(n, steps) {
    PAS[n] = steps;
    steps.forEach(function (s, k) {
      s.def = "__pas:" + n + ":" + k;
      KineAvatar.register(s.def, Object.assign({ noIso: true, noWatch: true, nerf: s.nerf, camera: Object.assign({ keep: true }, s.cam), inset: s.inset === undefined ? { yaw: 0.6, pitch: 0.06, dist: 4.3, ty: 0.92 } : s.inset, start: "a", thumb: "b",
        poses: { a: s.a, b: s.b }, steps: [KineAvatar.lib.step("b", 1.6, s.t, null, null)] }, s.x));
    });
  }
  function btn(n) { return has(n) ? "<button type='button' class='seq-btn-secondary kf-pas-btn' onclick='KinePas.open(" + JSON.stringify(n).replace(/'/g, "&#39;") + ")'>Apprendre étape par étape</button>" : ""; }
  function dire(t) { try { if (typeof speak === "function") speak(t); } catch (e) {} }
  function open(n) {
    if (!has(n)) return;
    if (KineAvatar.anatomy) KineAvatar.anatomy(null);
    var sh = $("kf-pas");
    if (!sh) { sh = document.createElement("div"); sh.id = "kf-pas"; sh.className = "kf-sheet"; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true"); sh.setAttribute("aria-label", "Apprendre étape par étape"); document.body.appendChild(sh); }
    var dm = $("kf-demo"); fiche = !!(dm && dm.classList.contains("open")); if (fiche) dm.classList.remove("open");   // la démonstration de la fiche s'arrête, une seule Yass à la fois
    cur = n; i = 0;
    sh.innerHTML = "<div class='kf-sheet-body'><button class='kf-back' onclick='KinePas.close()' aria-label='Fermer'>←</button>" +
      "<div><div class='kf-h1'>" + esc(n) + "</div><div class='kf-sub' id='kf-pas-n'></div><div class='kf-pas-bar' id='kf-pas-bar' aria-hidden='true'></div></div>" +
      "<div class='v2-stage'><div class='rg-phase-label up' id='kf-pas-t'></div><div id='kf-pas-stage' style='display:flex;justify-content:center'></div></div>" +
      "<div class='pg-cue' id='kf-pas-s' aria-live='polite'></div></div>" +
      "<div class='kf-sheet-foot kf-pas-foot'><button class='seq-btn-secondary' id='kf-pas-prev' onclick='KinePas.go(-1)'>Retour</button><button class='seq-btn-main' id='kf-pas-next' onclick='KinePas.go(1)'></button></div>";
    sh.classList.add("open"); montrer();
  }
  function montrer() {
    var S = PAS[cur], fin = i >= S.length, st = fin ? null : S[i], my = ++jeton, stage = $("kf-pas-stage");
    $("kf-pas-n").textContent = fin ? "Mouvement complet" : "Étape " + (i + 1) + " sur " + S.length;
    $("kf-pas-bar").innerHTML = S.concat([0]).map(function (x, k) { return "<i class='" + (k <= i ? "on" : "") + "'></i>"; }).join("");
    $("kf-pas-t").textContent = fin ? "Tout ensemble" : st.t;
    var e = fin && window.KineBiblio && KineBiblio.find(cur);
    $("kf-pas-s").textContent = fin ? (e && e.cue) || "" : st.s;
    $("kf-pas-prev").disabled = i === 0;
    $("kf-pas-next").textContent = fin ? "J'ai compris" : i === S.length - 1 ? "Prêt, tout ensemble" : "Je suis prêt";
    KineAvatar.hide(); if (!KineAvatar.show(stage, fin ? cur : st.def)) return;
    if (!fin) dire(st.t + ". " + st.s);
    var suite = fin ? KineAvatar.plan(cur, 1, KineAvatar.info(cur, (e && e.repsLabel) || "", 1), 1).steps
      : [{ pose: "b", dur: 1.6 }, { pose: "b", dur: 1.1 }, { pose: "a", dur: 1 }, { pose: "a", dur: 0.5 }], k = 0;
    (function next() {
      if (my !== jeton || !stage.isConnected || !$("kf-pas").classList.contains("open")) return;
      var s = suite[k++ % suite.length]; KineAvatar.step(s);
      if (fin && s.label) $("kf-pas-t").textContent = s.label;
      setTimeout(next, s.dur * 1000);
    })();
  }
  function go(d) { if (d > 0 && i >= PAS[cur].length) { close(); return; } i = Math.max(0, i + d); montrer(); }
  function close() {
    var sh = $("kf-pas"), n = cur; jeton++; if (sh) sh.classList.remove("open"); KineAvatar.hide();
    var e = window.KineBiblio && KineBiblio.find(n);
    if (fiche && e && window.openDemoEx) openDemoEx(e);   // la fiche reprend sa démonstration
  }
  window.KinePas = { add: add, has: has, btn: btn, open: open, go: go, close: close, _: PAS };
})();
