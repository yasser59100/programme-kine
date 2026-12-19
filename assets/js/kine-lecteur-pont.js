/* KinéForce · branchement du nouveau lecteur de séance (maquette M3 validée par Yasser le 19/12).
   Le moteur de séance existant (#rep-guide, rgState, runSteps, minuteur, douleur) reste maître du temps.
   Ce pont affiche par-dessus le lecteur sombre de GPT (KineLecteur) et lui relaie l'état toutes les 150 ms. */
(function () {
  "use strict";
  var ui = null, host = null, loop = null, cd = null, step = { dur: 0, t0: 0 }, cur = "";

  function $(id) { return document.getElementById(id); }
  function txt(id) { var e = $(id); return e ? e.textContent.trim() : ""; }
  function day() { return typeof SEQ_DAYS !== "undefined" && typeof seqCurrentDay !== "undefined" ? SEQ_DAYS[seqCurrentDay] : null; }
  function exNow() { var d = day(); return d && typeof seqExIdx !== "undefined" ? d.exercises[seqExIdx] : null; }
  function g() { return typeof rgState !== "undefined" ? rgState : {}; }

  // Durée de l'étape en cours (descente, montée, maintien) pour afficher le temps qui reste
  function hookStep() {
    if (!window.KineAvatar || !KineAvatar.step || KineAvatar.step.__pont) return;
    var base = KineAvatar.step;
    KineAvatar.step = function (st) { step = { dur: st && st.dur || 0, t0: Date.now(), paused: 0 }; return base.apply(this, arguments); };
    KineAvatar.step.__pont = true;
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
    stop: function () { cancelCountdown(); if (window.closeRepGuide) closeRepGuide(); },
    sound: function () { if (window.toggleSeqSound) toggleSeqSound(); if (window.rgSyncSound) rgSyncSound(); sync(); },
    pause: function () {
      if (cd) { cancelCountdown(); return; }
      if (g().phase === "ready") { actions.resume(); return; }   // pas encore lancé : le bouton sert à démarrer
      if (g().phase === "running" && window.rgTogglePause) rgTogglePause(true);
      sync();
    },
    resume: function () {
      countdown(function () {
        var s = g();
        if (s.phase === "ready" && window.repGuideStart) repGuideStart();
        else if (s.paused && window.rgTogglePause) { if (step.t0) step.t0 += Date.now() - (step.pausedAt || Date.now()); rgTogglePause(); }
        sync();
      });
    },
    pain: function () { cancelCountdown(); if (window.rgOpenPain) rgOpenPain(); sync(); },
    review: function () { var n = g().exName; if (n && window.KineBiblio && KineBiblio.demo) KineBiblio.demo(n); }
  };

  // Une consigne courte, lisible à 2 m : la phrase du moment, sinon le conseil de l'exercice
  function cue(ex) {
    var c = txt("rg2-cue").replace(/Consigne complète.*$/i, "").trim();
    if (c && c.length <= 90) return c;
    var t = ex && ex.tip ? String(ex.tip) : c;
    t = t.split(/(?<=[.!?])\s/)[0] || t;
    return t.length > 110 ? t.slice(0, 107).replace(/\s+\S*$/, "") + "…" : t;
  }
  function sync() {
    if (!ui) return;
    var s = g(), d = day(), ex = exNow(), info = s.info || {};
    var label = txt("rg-phase-label"), cote = "", m = label.match(/,?\s*(jambe|côté|bras|pied|main)\s+(gauche|droite)\s*$/i);
    if (m) { cote = m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase() + " " + m[2].toLowerCase(); label = label.slice(0, m.index).trim(); }
    if (/^en pause$/i.test(label)) label = "";
    var timed = info.mode === "timed", reste = "";
    if (!timed && step.dur && s.phase === "running") {
      if (s.paused) { if (!step.pausedAt) step.pausedAt = Date.now(); }
      else if (step.pausedAt) { step.t0 += Date.now() - step.pausedAt; step.pausedAt = 0; }
      var left = Math.max(0, step.dur - ((step.pausedAt || Date.now()) - step.t0) / 1000);
      reste = Math.ceil(left) + " s";
    }
    var total = d ? d.exercises.length : 0, idx = typeof seqExIdx !== "undefined" ? seqExIdx : 0;
    var done = s.totalReps ? Math.min(1, (s.currentRep || 0) / s.totalReps) : 0;
    var next = d && d.exercises[idx + 1];
    ui.update({
      titre: (s.exName || "") + (s.totalSeries ? " · Tour " + (s.currentSerie || 1) + " sur " + s.totalSeries : ""),
      position: total ? (idx + 1) + " / " + total : "",
      cote: cote,
      son: typeof seqSoundOn !== "undefined" ? !!seqSoundOn : true,
      unite: timed ? "Secondes" : "Répétition",
      nombre: timed ? txt("rg-rep-num") : (s.currentRep || 0) + " / " + (s.totalReps || ""),
      phase: s.phase === "ready" ? "Prêt ?" : label,
      temps: reste,
      consigne: cue(ex),
      suite: next ? "Ensuite · " + next.name : "",
      progression: total ? (idx + done) / total : 0,
      pause: !!s.paused
    });
    // le moteur redessine Yass dans son ancien cadre à chaque étape : on le ramène dans le lecteur
    try { if (s.exName && window.KineAvatar && KineAvatar.show && !ui.stage.querySelector("canvas")) KineAvatar.show(ui.stage, s.exName); } catch (e) {}
  }

  function mount() {
    if (ui || !window.KineLecteur) return;
    hookStep();
    host = document.createElement("div"); host.id = "ka2-reader-host";
    document.body.appendChild(host);
    ui = KineLecteur.mount(host, actions);
    cur = g().exName || "";
    try { if (window.KineAvatar && KineAvatar.show && cur) KineAvatar.show(ui.stage, cur); } catch (e) {}
    loop = setInterval(sync, 150); sync();
  }
  function unmount() {
    if (!ui) return;
    cancelCountdown(); clearInterval(loop); loop = null;
    var name = cur; ui.destroy(); ui = null; if (host) host.remove(); host = null;
    try { var back = $("rg-image-container"); if (back && window.KineAvatar && KineAvatar.show && name) KineAvatar.show(back, name); } catch (e) {}
  }
  function watch() {
    var rg = $("rep-guide"); if (!rg) return;
    function check() {
      var open = rg.classList.contains("open"), st = rg.getAttribute("data-state");
      // avant le départ, l'écran actuel reste (réglage du niveau +/−, aperçu de variante, bouton Démarrer)
      if (open && st === "running") {
        // le moteur remplit rgState juste après avoir changé l'état : on attend un instant
        setTimeout(function () {
          if (!rg.classList.contains("open")) return;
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
