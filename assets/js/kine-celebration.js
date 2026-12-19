/* ═══════════ KinéForce — célébration de fin de séance ═══════════
   Avant le bilan, un vrai moment de réussite : Yass applaudit, des confettis tombent,
   la semaine se remplit d'une séance de plus. Puis « Faire mon bilan » ouvre le bilan habituel. */
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function list() { try { return typeof sessions !== "undefined" && sessions ? sessions : JSON.parse(localStorage.getItem("kf-sessions") || "[]"); } catch (e) { return []; } }
  function iso(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function monday() { var d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); }
  function perWeek() { return window.KineTheme && KineTheme.perWeek ? KineTheme.perWeek() : 5; }   // 5 en général, 2 ou 3 dans les programmes ciblés

  function stats() {
    var ss = list(), mon = monday(), PER_WEEK = perWeek();
    var week = ss.filter(function (s) { return String(s.date).slice(0, 10) >= mon; }).length + 1;   // + la séance qui vient de finir
    var total = ss.length + 1;
    var w = window.KineProgress ? KineProgress.week() : 1;
    var title = total === 1 ? "Première séance, bravo !"
      : week === PER_WEEK ? "Semaine complète !"
      : week > PER_WEEK ? "Encore une, quelle régularité !"
      : "Séance terminée, bravo !";
    var sub = total === 1 ? "Le plus dur, c'est de commencer. C'est fait."
      : week === PER_WEEK ? "Les " + PER_WEEK + " séances de la semaine sont faites. Ton corps va adorer."
      : week > PER_WEEK ? "Tu dépasses l'objectif de la semaine. Pense aussi à récupérer."
      : "Plus que " + (PER_WEEK - week) + " séance" + (PER_WEEK - week > 1 ? "s" : "") + " pour boucler la semaine.";
    return { week: Math.min(week, PER_WEEK), weekRaw: week, total: total, w: w, title: title, sub: sub };
  }

  // Le décor reste dans la scène, même si le bilan défile.
  var stopCheer = function () {};
  function cheer(stage) {
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !window.KineAvatar || !window.KineMascotte) return false;
    try { KineMascotte.portrait(); } catch (e) {}
    if (!KineAvatar.show(stage, "__mascotte")) return false;
    if (KineAvatar.zoom) KineAvatar.zoom(0.76);
    if (KineAvatar.face) KineAvatar.face("joie", 2750);
    var seq = [["open", 410], ["cheer1", 970], ["open", 2600]];
    var i = 0, timer, start = performance.now();
    stopCheer = function () { clearTimeout(timer); };
    (function next() {
      var elapsed = performance.now() - start;
      if (!stage.isConnected || elapsed >= 2600 || i >= seq.length) return;
      while (i < seq.length - 1 && seq[i][1] <= elapsed + 70) i++;
      var s = seq[i++], ms = s[1] - elapsed;
      KineAvatar.step({ pose: s[0], dur: ms / 1000 });
      if (i < seq.length) timer = setTimeout(next, ms);
    })();
    var spark = document.createElement("div");
    spark.className = "cele-rays";
    spark.setAttribute("aria-hidden", "true");
    for (var j = 0; j < 24; j++) {
      var ray = document.createElement("i");
      ray.style.transform = "rotate(" + (j * 15) + "deg)";
      spark.appendChild(ray);
    }
    stage.insertBefore(spark, stage.firstChild);
    return true;
  }

  function show(duration, done) {
    var PER_WEEK = perWeek(), st = stats(), day = (window.SEQ_DAYS && SEQ_DAYS[seqCurrentDay]) ? SEQ_DAYS[seqCurrentDay].label.replace(" — ", " · ") : "";
    var el = $("kf-cele");
    if (!el) { el = document.createElement("div"); el.id = "kf-cele"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Séance terminée"); document.body.appendChild(el); }
    var dots = "";
    for (var i = 1; i <= PER_WEEK; i++) dots += "<i class='" + (i < st.week ? "on" : i === st.week ? "on new" : "") + "'></i>";
    stopCheer();
    el.innerHTML =
      "<div class='cele-in'>" +
        "<div class='cele-stage' id='cele-stage'></div>" +
        "<h1 class='cele-h'>" + esc(st.title) + "</h1>" +
        "<p class='cele-sub'>" + esc(st.sub) + "</p>" +
        "<div class='cele-week' aria-label='" + st.weekRaw + " séance" + (st.weekRaw > 1 ? "s" : "") + " cette semaine sur " + PER_WEEK + "'>" + dots + "</div>" +
        "<div class='cele-stats'>" +
          "<div><b>" + Math.min(st.weekRaw, 99) + "/" + PER_WEEK + "</b><span>cette semaine</span></div>" +
          "<div><b>" + (duration || 1) + " min</b><span>durée</span></div>" +
          "<div><b>" + st.total + "</b><span>séance" + (st.total > 1 ? "s" : "") + " en tout</span></div>" +
        "</div>" +
        (window.KineHopital && KineHopital.isHop() ? KineHopital.feelHtml() : "") +
        "<button class='seq-btn-main cele-go' id='cele-go'>Faire mon bilan</button>" +
      "</div>";
    el.classList.add("open");
    el.scrollTop = 0;
    if (!cheer($("cele-stage"))) $("cele-stage").innerHTML = "<svg width='104' height='104' viewBox='0 0 100 100' aria-hidden='true'><circle cx='50' cy='50' r='46' fill='#4756ed'/><path d='M27 51l16 16 31-35' fill='none' stroke='white' stroke-width='8' stroke-linecap='round' stroke-linejoin='round'/></svg>";

    $("cele-go").onclick = function () {
      this.onclick = null;
      stopCheer();
      el.classList.remove("open");
      if (window.KineAvatar) { try { KineAvatar.hide(); } catch (e) {} }
      setTimeout(function () { if (!el.classList.contains("open")) el.innerHTML = ""; }, 300);
      done();
    };
  }

  // On s'insère juste avant le bilan de fin de séance
  function hook() {
    if (typeof window.renderSeqBilan !== "function" || window.renderSeqBilan.__cele) return !!(window.renderSeqBilan && window.renderSeqBilan.__cele);
    var base = window.renderSeqBilan;
    window.renderSeqBilan = function (duration) {
      var args = arguments, self = this;
      try { show(duration, function () { base.apply(self, args); }); }
      catch (e) { base.apply(self, args); }
    };
    window.renderSeqBilan.__cele = true;
    return true;
  }
  if (!hook()) document.addEventListener("DOMContentLoaded", hook);
  window.KineCelebration = { show: show };
})();
