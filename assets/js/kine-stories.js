/* KinéForce — « Stories » de l'accueil : le « Le savais-tu ? » et le vrai ou faux du jour
   présentés en deux bulles rondes en haut de l'accueil (anneau coloré tant que pas vu),
   puis en plein écran, en déroulement automatique avec de gros sous-titres.
   Pause au toucher prolongé ou au bouton, gauche/droite pour reculer/avancer, Échap pour fermer.
   Le lecteur ne contient pas d'animation propre : la scène vient de KineLudique.hero (ou de la
   future animation de story, à brancher dans media()). Rien n'est envoyé : l'état « vu » reste
   sur le téléphone. */
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function iso() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var reduce = function () { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; };

  function seen(k) { return jget("kf-st-seen", {})[k] === iso(); }
  function markSeen(k) { var s = jget("kf-st-seen", {}); s[k] = iso(); jset("kf-st-seen", s); paintRow(); }

  // Gros sous-titres : le premier chiffre (ou pourcentage) est mis en couleur
  function cap(txt) {
    var t = String(txt || ""), m = /[−\-+]?\d[\d\s ]*(?:[.,]\d+)?\s?(?:%|pas|minutes?|min|ans|fois)?/.exec(t);
    if (!m) return esc(t);
    return esc(t.slice(0, m.index)) + "<mark>" + esc(m[0].trim()) + "</mark> " + esc(t.slice(m.index + m[0].length).replace(/^\s+/, ""));
  }
  // ce que Yass dit (les chiffres et symboles sont écrits pour être bien lus)
  function spoken(txt) {
    return String(txt || "").replace(/[«»]/g, "").replace(/(\d)[\s  ](?=\d{3}\b)/g, "$1")
      .replace(/[−–-]\s?(?=\d)/g, "moins ").replace(/\s?%/g, " pour cent").replace(/(\d+)\s?j\b/g, "$1 jours").replace(/\s+/g, " ").trim();
  }
  function sentences(s) { return String(s || "").match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || []; }
  function dur(txt) { var w = String(txt).split(/\s+/).length; return Math.max(3200, Math.min(9000, w * 340)); }

  /* ── Contenu des stories ── */
  function savoir() {
    var S = window.KineSavoir; if (!S || !S.tips) return null;
    var i = S.today(), t = S.tips[i], segs = [];
    segs.push({ txt: t.title, hook: true });
    if (t.stat) segs.push({ txt: t.stat + " " + (t.statLabel || "") });
    sentences(t.body).slice(0, 3).forEach(function (s) { segs.push({ txt: s.trim() }); });
    if (t.action) segs.push({ txt: t.action, tip: "Pour toi" });
    segs.push({ txt: "Source : " + t.source, end: true, mute: true, more: { label: "Lire la fiche", fn: function () { close(); S.open(i); } } });
    return { key: "ks", label: "Le savais-tu ?", theme: t.theme, media: function () { return window.KineLudique && KineLudique.hero ? KineLudique.hero(t, true, null, i) : ""; }, segs: segs };
  }
  function vraiFaux() {
    var I = window.KineIdees; if (!I || !I.vf) return null;
    var i = I.vfIdx(), v = I.vf[i];
    var mine = null; (I.answered ? I.answered() : []).forEach(function (a) { if (a.i === i && a.d === iso()) mine = a.a; });
    var segs = [{ txt: "« " + v.q + " »", hook: true, ask: mine == null }];
    function after(a) {
      return [{ txt: (a === v.a ? "Bien vu ! " : "Pas tout à fait. ") + (v.a ? "C'est vrai." : "C'est faux."), good: a === v.a },
        { txt: v.e }].concat(v.s ? [{ txt: v.s, end: true }] : []);
    }
    if (mine != null) segs = segs.concat(after(mine));
    return { key: "vf", label: "Vrai ou faux", theme: "Vrai ou faux du jour", media: function () { var f = window.KineMascotte && KineMascotte.portrait ? KineMascotte.portrait() : null; return f ? "<img class='kst-face' src='" + f + "' alt=''>" : ""; }, segs: segs, after: after, idx: i };
  }

  /* ── Bulles en haut de l'accueil ── */
  var ICON = {
    ks: "<svg width='26' height='26' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z'/></svg>",
    vf: "<svg width='26' height='26' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='9'/><path d='M9.2 9.2a3 3 0 0 1 5.6 1.3c0 2-2.8 2.4-2.8 4M12 17.5h.01'/></svg>"
  };
  function rowHtml() {
    return ["ks", "vf"].map(function (k) {
      var s = seen(k), lab = k === "ks" ? "Le savais-tu ?" : "Vrai ou faux";
      return "<button type='button' class='kst-b" + (s ? " seen" : "") + "' data-k='" + k + "' aria-label=\"" + esc(lab + (s ? ", déjà vu aujourd'hui" : ", nouveau")) + "\">" +
        "<span class='kst-ring'><span class='kst-in'>" + ICON[k] + "</span></span><span class='kst-l'>" + lab + "</span></button>";
    }).join("");
  }
  // mise à jour sur place : le bouton garde le focus
  function paintRow() {
    var r = $("kst-row"); if (!r) return;
    Array.prototype.forEach.call(r.querySelectorAll(".kst-b"), function (b) {
      var k = b.getAttribute("data-k"), s = seen(k), lab = k === "ks" ? "Le savais-tu ?" : "Vrai ou faux";
      b.classList.toggle("seen", s); b.setAttribute("aria-label", lab + (s ? ", déjà vu aujourd'hui" : ", nouveau"));
    });
  }
  function place() {
    var pg = $("page-home"), head = pg && pg.querySelector(".ka2-welcome");
    if (!head || !window.KineSavoir || !window.KineIdees) return;
    if (!$("kst-row") || $("kst-row").parentNode !== head) {
      var old = $("kst-row"); if (old) old.remove();
      var r = document.createElement("div"); r.id = "kst-row"; r.className = "kst-row"; r.setAttribute("role", "group"); r.setAttribute("aria-label", "À découvrir aujourd'hui");
      r.innerHTML = rowHtml();
      r.addEventListener("click", function (e) { var b = e.target.closest(".kst-b"); if (b) open(b.getAttribute("data-k"), b); });
      head.appendChild(r);   // dans l'en-tête, à droite du bonjour : le bouton principal reste visible sur petit écran
    }
    pg.classList.add("kst-on");
  }

  /* ── Voix de Yass : uniquement les phrases enregistrées pour les stories (sinon sous-titres seuls) ── */
  function muted() { return jget("kf-st-mute", false); }
  function clipFor(seg) {
    if (seg.mute || muted() || !window.KFV || !KFV.map || !window.kfNorm) return null;
    var e = KFV.map[kfNorm(spoken(seg.txt))]; return e ? [e] : null;
  }
  function voice(seg, n) {
    var ents = clipFor(seg); if (!ents) return false;
    var tries = 0;
    (function wait() {
      if (!st || st.n !== n || st.paused) return;
      if (window.kfvReady && kfvReady(ents)) {
        if (window.kfvStop) kfvStop();
        var ok = kfvPlay(ents, function () { if (st && st.n === n && !st.paused) { st.left = 650; st.total = st.total0; } });
        if (!ok && st) st.left = st.total0;
      } else if (++tries < 30) setTimeout(wait, 100);
      else if (st && st.n === n) st.left = st.total0;   // pas de son : on garde le rythme des sous-titres
    })();
    return true;
  }

  /* ── Lecteur plein écran ── */
  var st = null;   // { story, n, t0, left, paused, raf, trigger }
  function open(k, trigger, sansVideo) {
    // la fiche du jour a son histoire en vidéo : on la joue ; sans réseau, retour à la version animée
    if (k === "ks" && !sansVideo && window.KineHistoires && KineHistoires.daily && window.KineSavoir) {
      var hv = KineHistoires.forTip(KineSavoir.today());
      if (hv && KineHistoires.open(hv.id, trigger, function () { open(k, trigger, true); })) { markSeen(k); return; }
    }
    var story = k === "ks" ? savoir() : vraiFaux(); if (!story) return;
    close(true);
    var el = document.createElement("div"); el.id = "kst"; el.className = "kst kst-" + k;
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", story.label);
    el.innerHTML = "<div class='kst-bars' aria-hidden='true'></div>" +
      "<div class='kst-top'><span class='kst-t'>" + ICON[k] + "<b>" + esc(story.label) + "</b><small>" + esc(story.theme || "") + "</small></span>" +
      "<button type='button' class='kst-snd" + (muted() ? " off" : "") + "' aria-label='" + (muted() ? "Activer la voix" : "Couper la voix") + "'></button><button type='button' class='kst-pp' aria-label='Pause'></button><button type='button' class='kst-x' aria-label='Fermer'>×</button></div>" +
      "<div class='kst-media'>" + story.media() + "</div>" +
      "<button type='button' class='kst-zone kst-prev' aria-label='Précédent'></button><button type='button' class='kst-zone kst-next' aria-label='Suivant'></button>" +
      "<div class='kst-foot'><p class='kst-cap' aria-live='polite'></p><div class='kst-act'></div></div>";
    document.body.appendChild(el); document.body.classList.add("kf-lock");
    st = { story: story, n: 0, paused: false, trigger: trigger || document.activeElement, el: el };
    el.querySelector(".kst-x").onclick = function () { close(); };
    el.querySelector(".kst-pp").onclick = function () { pause(!st.paused); };
    el.querySelector(".kst-snd").onclick = function () {
      var m = !muted(); jset("kf-st-mute", m); this.classList.toggle("off", m); this.setAttribute("aria-label", m ? "Activer la voix" : "Couper la voix");
      if (m) { if (window.kfvStop) kfvStop(); if (isFinite(st.left) === false && !st.story.segs[st.n].ask) st.left = st.total0; } else go(st.n);
    };
    el.querySelector(".kst-prev").onclick = function () { go(st.n - 1); };
    el.querySelector(".kst-next").onclick = function () { go(st.n + 1); };
    // toucher prolongé : pause tant que le doigt reste posé
    var hold = null;
    el.addEventListener("pointerdown", function (e) { if (e.target.closest("button:not(.kst-zone),a")) return; hold = setTimeout(function () { hold = "on"; pause(true, true); }, 260); });
    el.addEventListener("pointerup", function (e) { if (hold === "on") { e.preventDefault(); pause(false, true); var z = e.target.closest(".kst-zone"); if (z) z.dataset.skip = "1"; } else clearTimeout(hold); hold = null; });
    el.addEventListener("click", function (e) { var z = e.target.closest(".kst-zone"); if (z && z.dataset.skip) { e.stopImmediatePropagation(); delete z.dataset.skip; } }, true);
    el.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); go(st.n + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(st.n - 1); }
      else if (e.key === "Tab") {
        var f = Array.prototype.filter.call(el.querySelectorAll("button,a[href]"), function (b) { return b.getClientRects().length && !b.disabled; });
        if (f.length && e.target === f[e.shiftKey ? 0 : f.length - 1]) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
      }
    });
    bars(); go(0);
    el.querySelector(".kst-x").focus({ preventScroll: true });
    markSeen(k);
  }
  function bars() { st.el.querySelector(".kst-bars").innerHTML = st.story.segs.map(function () { return "<span><i></i></span>"; }).join(""); }
  function go(n) {
    if (!st) return;
    var segs = st.story.segs;
    if (n < 0) n = 0;
    if (n >= segs.length) { close(); return; }
    st.n = n; var s = segs[n];
    var c = st.el.querySelector(".kst-cap");
    c.className = "kst-cap" + (s.hook ? " hook" : "") + (s.good === true ? " ok" : s.good === false ? " ko" : "") + (reduce() ? "" : " in");
    c.innerHTML = (s.tip ? "<em>" + esc(s.tip) + "</em>" : "") + (s.hook ? esc(s.txt) : cap(s.txt));
    var act = st.el.querySelector(".kst-act"); act.innerHTML = "";
    if (s.ask) {
      ["Vrai", "Faux"].forEach(function (lab, j) {
        var b = document.createElement("button"); b.type = "button"; b.className = "kst-ans" + (j ? " no" : " yes"); b.textContent = lab;
        b.onclick = function () { answer(j === 0); }; act.appendChild(b);
      });
    }
    if (s.more) { var m = document.createElement("button"); m.type = "button"; m.className = "kst-more"; m.textContent = s.more.label; m.onclick = s.more.fn; act.appendChild(m); }
    Array.prototype.forEach.call(st.el.querySelectorAll(".kst-bars i"), function (i, j) { i.style.width = j < n ? "100%" : "0%"; });
    if (window.kfvStop) kfvStop();
    st.total0 = dur(s.txt); st.left = s.ask ? Infinity : st.total0; st.total = st.total0; st.t0 = performance.now();
    if (!s.ask && voice(s, n)) st.left = Infinity;   // avec la voix, on passe à la suite quand Yass a fini de parler
    st.spent = 0; st.el.querySelector(".kst-prev").disabled = n === 0;
    tick();
  }
  function tick() {
    cancelAnimationFrame(st && st.raf);
    if (!st) return;
    var loop = function (now) {
      if (!st) return;
      if (!st.paused && !isFinite(st.left) && !st.story.segs[st.n].ask) {
        st.el2 = (st.el2 || 0); var bar0 = st.el.querySelectorAll(".kst-bars i")[st.n]; st.spent = (st.spent || 0) + (now - st.t0); st.t0 = now;
        if (bar0) bar0.style.width = Math.min(95, st.spent / st.total0 * 100) + "%";
      } else if (!st.paused && isFinite(st.left)) {
        var el = now - st.t0; st.t0 = now; st.left -= el;
        var bar = st.el.querySelectorAll(".kst-bars i")[st.n]; if (bar) bar.style.width = Math.min(100, (1 - st.left / st.total) * 100) + "%";
        if (st.left <= 0) { go(st.n + 1); return; }
      } else st.t0 = now;
      st.raf = requestAnimationFrame(loop);
    };
    st.raf = requestAnimationFrame(loop);
  }
  function pause(p, silent) {
    if (!st) return; st.paused = p;
    var b = st.el.querySelector(".kst-pp"); b.setAttribute("aria-label", p ? "Lecture" : "Pause"); b.classList.toggle("on", p);
    st.el.classList.toggle("paused", p);
    if (p && window.kfvStop && !isFinite(st.left)) { kfvStop(); st.revoice = true; }
    else if (!p && st.revoice) { st.revoice = false; if (!voice(st.story.segs[st.n], st.n)) st.left = st.total0; }
  }
  function answer(a) {
    var s = st.story, I = window.KineIdees;
    if (I && I._vf) { try { I._vf(a); } catch (e) {} }
    s.segs = s.segs.slice(0, 1).concat(s.after(a)); s.segs[0].ask = false;
    bars(); go(1);
  }
  function close(quiet) {
    var el = $("kst"); if (!el) { st = null; return; }
    cancelAnimationFrame(st && st.raf);
    if (window.kfvStop) try { kfvStop(); } catch (e) {}
    var tr = st && st.trigger; st = null;
    el.remove(); document.body.classList.remove("kf-lock");
    if (window.stopSpeech) try { stopSpeech(); } catch (e) {}
    if (!quiet && tr && !tr.isConnected && tr.getAttribute) { var k = tr.getAttribute("data-k"), r = $("kst-row"); tr = r && k && r.querySelector(".kst-b[data-k='" + k + "']"); }
    if (!quiet && tr && tr.isConnected && tr.getClientRects().length) tr.focus({ preventScroll: true });
  }

  // toutes les phrases dites par Yass dans les stories (pour générer la voix enregistrée)
  function texts() {
    var out = [], S = window.KineSavoir, I = window.KineIdees;
    if (S && S.tips) S.tips.forEach(function (t, i) {
      var orig = S.today; S.today = function () { return i; };
      try { (savoir().segs || []).forEach(function (g) { if (!g.mute) out.push(spoken(g.txt)); }); } finally { S.today = orig; }
    });
    if (I && I.vf) I.vf.forEach(function (v, i) {
      out.push(spoken(v.q)); out.push(spoken(v.e)); if (v.s) out.push(spoken(v.s));
    });
    ["Bien vu ! C'est vrai.", "Bien vu ! C'est faux.", "Pas tout à fait. C'est vrai.", "Pas tout à fait. C'est faux."].forEach(function (x) { out.push(x); });
    return out;
  }
  window.KineStories = { texts: texts, open: open, close: close, place: place, _state: function () { return st && { n: st.n, paused: st.paused, total: st.story.segs.length }; } };

  function init() {
    place();
    var pg = $("page-home"); if (pg) new MutationObserver(function () { if (window.KineStories.off) return; if (!$("kst-row") || !pg.classList.contains("kst-on")) place(); }).observe(pg, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(init, 60); }); else setTimeout(init, 60);
})();
