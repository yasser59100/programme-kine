/* KinéForce · branchement du nouveau lecteur de séance (maquette M3 validée par Yasser le 19/12).
   Le moteur de séance existant (#rep-guide, rgState, runSteps, minuteur, douleur) reste maître du temps.
   Ce pont affiche par-dessus le lecteur sombre de GPT (KineLecteur) et lui relaie l'état toutes les 150 ms. */
(function () {
  "use strict";
  var ui = null, host = null, loop = null, cd = null, reviewing = false, cur = "";

  function $(id) { return document.getElementById(id); }
  function txt(id) { var e = $(id); return e ? e.textContent.trim() : ""; }
  function day() { return typeof SEQ_DAYS !== "undefined" && typeof seqCurrentDay !== "undefined" ? SEQ_DAYS[seqCurrentDay] : null; }
  function exNow() { var d = day(); return d && typeof seqExIdx !== "undefined" ? d.exercises[seqExIdx] : null; }
  function g() { return typeof rgState !== "undefined" ? rgState : {}; }

  function canSkip() {
    var overlay = $("seq-overlay");
    return !!(overlay && overlay.classList.contains("open") && exNow() && window.seqSkipExercise);
  }
  function endReview() {
    if (reviewing && window.KineAvatar) KineAvatar.endReview();
    reviewing = false;
  }
  function hookStep() {
    if (!window.KineAvatar || !KineAvatar.show || KineAvatar.show.__pont) return;
    // Le moteur redessine Yass dans son ancien cadre, caché, à chaque étape : sans ce renvoi il disparaissait un quart de seconde
    var montre = KineAvatar.show;
    KineAvatar.show = function (c, name) { return montre.call(this, ui && c && c.id === "rg-image-container" ? ui.stage : c, name); };
    KineAvatar.show.__pont = true;
  }

  function cancelCountdown() { if (cd) { clearInterval(cd); cd = null; } if (ui) ui.update({ decompte: 0 }); }
  function countdown(then) {
    cancelCountdown();
    var n = 3; ui.update({ decompte: n });
    cd = setInterval(function () {
      n--;
      if (n <= 0) { clearInterval(cd); cd = null; ui.update({ decompte: 0 }); then(); }
      else ui.update({ decompte: n });
    }, 1000);
  }

  var actions = {
    stop: function () { endReview(); cancelCountdown(); if (window.closeRepGuide) closeRepGuide(); },
    sound: function () { if (window.toggleSeqSound) toggleSeqSound(); if (window.rgSyncSound) rgSyncSound(); sync(); },
    pause: function () {
      if (cd) { cancelCountdown(); return; }
      if (g().phase === "ready") { actions.resume(); return; }   // pas encore lancé : le bouton sert à démarrer
      if (g().phase === "running" && window.rgTogglePause) rgTogglePause(true);
      sync();
    },
    resume: function () {
      endReview(); sync();
      countdown(function () {
        var s = g();
        if (s.phase === "ready" && window.repGuideStart) repGuideStart();
        else if (s.paused && window.rgTogglePause) { rgTogglePause(); }
        sync();
      });
    },
    pain: function () { endReview(); cancelCountdown(); if (window.rgOpenPain) rgOpenPain(); sync(); },
    skip: function () {
      if (!g().paused || !g().active || cd || !canSkip()) return;
      endReview(); closeRepGuide(); seqSkipExercise();
    },
    review: function () {
      var s = g();
      if (!s.paused || cd || !window.KineAvatar || !KineAvatar.review) return;
      if (reviewing) { endReview(); sync(); return; }
      var steps = s.motion ? s.motion.steps : rgPlan(s.currentRep || 1).steps;
      if (!rgHasSteps(s.exName)) steps = [{pose:"hold", side:s.block && s.block.side, dur:3}];
      reviewing = KineAvatar.review(steps, function () { reviewing = false; sync(); });
      sync();
    }
  };

  // Une seule phrase à la fois, lisible à 2 m : les consignes tournent toutes les deux répétitions (ou 10 s)
  function cue(ex, tick) {
    var c = txt("rg2-cue").replace(/Consigne complète.*$/i, "").trim();
    var list = (c || String(ex && ex.tip || "")).split(/(?<=[.!?])\s+/).filter(function (x) { return x.trim(); });
    if (!list.length) return "";
    var t = list[Math.floor((tick || 0) / 2) % Math.min(3, list.length)];
    return t.length > 90 ? t.slice(0, 87).replace(/\s+\S*$/, "") + "…" : t;
  }
  function sync() {
    if (!ui) return;
    var s = g(), d = day(), ex = exNow(), info = s.info || {};
    var label = txt("rg-phase-label"), cote = "", m = label.match(/,?\s*(jambe|côté|bras|pied|main)\s+(gauche|droite)\s*$/i);
    if (m) { cote = m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase() + " " + m[2].toLowerCase(); label = label.slice(0, m.index).trim(); }
    if (/^en pause$/i.test(label)) label = "";
    var timed = info.mode === "timed", reste = "", anneau = 1, secs = timed ? parseInt(txt("rg-rep-num"), 10) || 0 : 0;
    var motion = s.motion, step = motion && motion.st || {};
    var clock = typeof rgNow === "function" ? rgNow() : 0;
    if (!timed && step.dur && s.phase === "running") {
      var left = Math.max(0, step.dur - (clock - motion.origin) / 1000);
      reste = left > 0.05 ? Math.ceil(left) + " s" : ""; anneau = left / step.dur;
    }
    if (timed && s.block) {
      var remaining = Math.max(0, s.block.seconds - (clock - s.block.origin) / 1000);
      secs = Math.ceil(remaining); anneau = remaining / s.block.seconds;
    }
    var total = d ? d.exercises.length : 0, idx = typeof seqExIdx !== "undefined" ? seqExIdx : 0;
    var done = s.totalReps ? Math.min(1, (s.currentRep || 0) / s.totalReps) : 0;
    if (timed && info.seconds && !s.block) anneau = secs / info.seconds;
    var next = d && d.exercises[idx + 1];
    var fin = timed ? secs <= 10 : (s.totalReps || 0) - (s.currentRep || 0) <= 1;   // la suite ne s'annonce qu'à la fin
    ui.update({
      titre: s.exName || "",
      tour: s.totalSeries ? "Tour " + (s.currentSerie || 1) + " sur " + s.totalSeries : "",
      genre: timed ? "hold" : step.kind,
      anneau: anneau,
      position: total ? (idx + 1) + " / " + total : "",
      cote: cote,
      son: typeof seqSoundOn !== "undefined" ? !!seqSoundOn : true,
      unite: timed ? "Secondes" : "Répétition",
      nombre: timed ? String(secs) : (s.currentRep || 0) + " / " + (s.totalReps || ""),
      phase: s.phase === "ready" ? "Prêt ?" : label,
      temps: reste,
      consigne: cue(ex, timed ? (info.seconds - secs) / 5 : (s.currentRep || 1) - 1),
      suite: next && fin ? "Ensuite · " + next.name : "",
      progression: total ? (idx + done) / total : 0,
      reviewing: reviewing, canSkip: canSkip(),
      canReview: !!(window.KineAvatar && KineAvatar.review && ui.stage.querySelector("canvas")),
      pause: !!s.paused
    });
    // le moteur redessine Yass dans son ancien cadre à chaque étape : on le ramène dans le lecteur
    try { if (s.exName && window.KineAvatar && KineAvatar.show && !ui.stage.querySelector("canvas") && KineAvatar.show(ui.stage, s.exName)) {
      if (motion) KineAvatar.step(step, rgNow, motion.origin);
      else if (s.block) KineAvatar.step({pose:"hold", side:s.block.side, dur:1}, rgNow, s.block.origin);
      KineAvatar.pause(!!s.paused);
    } } catch (e) {}
  }

  function mount() {
    if (ui || !window.KineLecteur) return;
    hookStep();
    host = document.createElement("div"); host.id = "ka2-reader-host";
    if (window.KineDecor) KineDecor.poser(host, KineDecor.enCours());
    document.body.appendChild(host);
    ui = KineLecteur.mount(host, actions);
    cur = g().exName || "";
    try { if (window.KineAvatar && KineAvatar.show && cur) KineAvatar.show(ui.stage, cur); } catch (e) {}
    loop = setInterval(sync, 80); sync();
  }
  function unmount() {
    if (!ui) return;
    endReview(); cancelCountdown(); clearInterval(loop); loop = null;
    var name = cur; ui.destroy(); ui = null; if (host) host.remove(); host = null;
    try { var back = $("rg-image-container"); if (g().active && back && window.KineAvatar && KineAvatar.show && name) KineAvatar.show(back, name); } catch (e) {}
  }
  function watch() {
    var rg = $("rep-guide"); if (!rg) return;
    function check() {
      var open = rg.classList.contains("open"), st = rg.getAttribute("data-state");
      // avant le départ, l'écran actuel reste (réglage du niveau +/−, aperçu de variante, bouton Démarrer)
      if (open && st === "running") {
        // le moteur remplit rgState juste après avoir changé l'état : on attend un instant
        setTimeout(function () {
          if (!rg.classList.contains("open") || rg.getAttribute("data-state") !== "running") return;
          if (ui && g().exName && g().exName !== cur) unmount();   // exercice suivant : on remonte proprement
          mount();
        }, 60);
      } else unmount();
    }
    new MutationObserver(check).observe(rg, { attributes: true, attributeFilter: ["class", "data-state"] });
    check();
  }
  window.KineLecteurPont = { sync: sync, _ui: function () { return ui; } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
})();
