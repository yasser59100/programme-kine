/* KinéForce · état de l'accueil patient et reprise d'une séance interrompue.
   KineEtat.accueil() calcule ce que la carte « prochaine action » doit montrer :
   reprendre > séance du jour > bilan à faire > repos. KineEtat.reprendre() relance la séance là où elle s'est arrêtée. */
(function () {
  var KEY = "kf-seq-pause", MAX = 12 * 3600 * 1000;
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function iso(d) { var z = new Date(d); return z.getFullYear() + "-" + ("0" + (z.getMonth() + 1)).slice(-2) + "-" + ("0" + z.getDate()).slice(-2); }
  function days() { return typeof SEQ_DAYS !== "undefined" ? SEQ_DAYS : {}; }

  /* ── Mémoriser où on en est pendant la séance ── */
  var resuming = false;
  function save() {
    if (resuming || typeof seqCurrentDay === "undefined" || !seqCurrentDay || !days()[seqCurrentDay]) return;
    var day = days()[seqCurrentDay], ex = day.exercises[seqExIdx];
    if (!ex) return;
    if (seqExIdx === 0 && seqSerieIdx === 0) { jset(KEY, null); return; }   // rien de fait encore : rien à reprendre
    jset(KEY, { d: seqCurrentDay, ex: seqExIdx, s: seqSerieIdx, n: day.exercises.length, nom: ex.name, ts: Date.now(), date: iso(Date.now()) });
  }
  function hook() {
    var r = window.renderSeqExercise, f = window.seqFinish;
    if (typeof r === "function" && !r.__etat) { window.renderSeqExercise = function () { var o = r.apply(this, arguments); save(); return o; }; window.renderSeqExercise.__etat = true; }
    if (typeof f === "function" && !f.__etat) { window.seqFinish = function () { jset(KEY, null); return f.apply(this, arguments); }; window.seqFinish.__etat = true; }
  }
  function pending() {
    var p = jget(KEY, null);
    if (!p || !days()[p.d] || Date.now() - p.ts > MAX || p.date !== iso(Date.now())) return null;
    return p;
  }
  function reprendre() {
    var p = pending(); if (!p || !window.launchSeq) return false;
    launchSeq(p.d);
    setTimeout(function () {
      if (typeof seqCurrentDay === "undefined" || seqCurrentDay !== p.d) return;
      resuming = true;
      try { seqExIdx = p.ex; seqSerieIdx = p.s; if (typeof seqTimerInterval !== "undefined" && seqTimerInterval) { clearInterval(seqTimerInterval); seqTimerInterval = null; } renderSeqExercise(); } finally { resuming = false; }
      save();
    }, 260);
    return true;
  }

  /* ── Ce que l'accueil doit montrer ── */
  function douleur() { var c = jget("kf-checkin", {})[iso(Date.now())]; return c && c.pain != null && c.pain !== "" ? +c.pain : null; }
  function faites() { return typeof sessions !== "undefined" && sessions ? sessions : jget("kf-sessions", []); }
  function codeOf(id) { var d = days()[id]; return d ? String(d.label).split(" — ")[0] : ""; }
  function titreOf(id) { var d = days()[id]; return d ? String(d.label).split(" — ").slice(1).join(" — ") || d.label : ""; }
  function semaine() {
    var map = window.kfDowMap ? kfDowMap() : {}, now = new Date(), dow = now.getDay(), list = faites(), out = [];
    var lundi = new Date(now); lundi.setHours(12, 0, 0, 0); lundi.setDate(now.getDate() - ((dow + 6) % 7));
    ["L", "M", "M", "J", "V", "S", "D"].forEach(function (j, i) {
      var d = new Date(lundi); d.setDate(lundi.getDate() + i);
      var k = iso(d), id = map[d.getDay()], fait = list.some(function (s) { return s.date === k; });
      var st = fait ? "fait" : !id ? "repos" : k === iso(now) ? "auj" : k < iso(now) ? "passe" : "prevu";   // passé non fait : neutre, sans reproche ; aujourd'hui de repos reste « repos »
      out.push({ j: j, date: d.getDate(), statut: st, auj: k === iso(now), prevu: !!id });
    });
    return out;
  }
  function accueil() {
    var map = window.kfDowMap ? kfDowMap() : {}, dow = new Date().getDay(), todayId = map[dow], today = iso(Date.now());
    var sem = semaine(), prevues = sem.filter(function (x) { return x.prevu; }).length, faitesSem = sem.filter(function (x) { return x.statut === "fait"; }).length;
    var base = { douleur: douleur(), semaine: sem, faites: faitesSem, prevues: prevues };
    var p = pending();
    if (p) return Object.assign(base, { type: "reprendre", jour: p.d, titre: titreOf(p.d), reprise: { ex: p.ex + 1, total: p.n, nom: p.nom } });
    var doneToday = todayId && faites().some(function (s) { return s.date === today && String(s.seance || "").indexOf(codeOf(todayId)) === 0; });
    if (todayId && !doneToday) {
      var day = days()[todayId], kit = window.kfKitFor ? kfKitFor(day) : [];
      // mêmes chiffres que l'aperçu : exercices de renforcement seulement, durée estimée à la minute
      var nb = day.exercises.filter(function (x) { return x.phase === "work"; }).length || day.exercises.length, du = "";
      try { du = "≈ " + Math.round(KineProgram.estimate(todayId) / 60) + " min"; } catch (e) { du = window.kfDur ? kfDur(todayId) : ""; }
      return Object.assign(base, { type: "seance", jour: todayId, titre: titreOf(todayId), duree: du, nbEx: nb, materiel: kit });
    }
    var bilan = window.KineEtatBilan && KineEtatBilan();   // questionnaire ou bilan en attente, branché par le suivi cabinet
    if (bilan) return Object.assign(base, { type: "bilan" }, bilan);
    var next = null; for (var i = 1; i <= 7; i++) { var n = map[(dow + i) % 7]; if (n) { next = { jour: n, titre: titreOf(n), dans: i }; break; } }
    // une séance faite aujourd'hui (même un jour de repos, ou une séance composée) se fête dans la carte
    var anyToday = faites().some(function (x) { return String(x.date).slice(0, 10) === today; });
    return Object.assign(base, { type: "repos", fait: !!doneToday || anyToday, prochaine: next });
  }

  window.KineEtat = { accueil: accueil, reprendre: reprendre, pending: pending, _save: save };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hook); else hook();
  window.addEventListener("load", function () { hook(); try { if (window.KineAccueil && window.KineLayout) KineLayout.render(); } catch (e) {} });
})();
