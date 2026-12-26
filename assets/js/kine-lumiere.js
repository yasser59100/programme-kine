/* ═══════════ KinéForce — refonte « claire et sportive » ═══════════
   Cinq onglets simples : Aujourd'hui · Exercices · Yass · Progrès · Mon kiné.
   - Exercices regroupe Programme, Bibliothèque et Mes séances (onglets en haut).
   - La Bibliothèque met en vitrine « Tester en vidéo » et marque d'un 📷 les exercices filmables.
   - Yass, au centre, ouvre l'aide (vidéo, question, bouger, ressenti, réglages).
   - Les réglages quittent la page Progrès : ils passent dans une feuille ⚙. */
var KineLumiere = (function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function q(s) { return esc(JSON.stringify(s)); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var ICAM = "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linejoin='round' aria-hidden='true'><path d='M3 8a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'/><circle cx='12' cy='13' r='3.5'/></svg>";
  var CHEV = "<span class='lu-chev' aria-hidden='true'>›</span>";

  /* ════════ Feuille du bas (aide de Yass, réglages) ════════ */
  function sheet(html, cls) {
    var el = $("lu-sheet");
    if (!el) {
      el = document.createElement("div"); el.id = "lu-sheet"; el.className = "lu-sheet";
      el.innerHTML = "<div class='lu-sh-bg' onclick='KineLumiere.closeSheet()'></div><div class='lu-sh-panel' role='dialog' aria-modal='true'></div>";
      document.body.appendChild(el);
    }
    var p = el.querySelector(".lu-sh-panel");
    p.className = "lu-sh-panel" + (cls ? " " + cls : "");
    p.innerHTML = "<span class='lu-grab' aria-hidden='true'></span>" + html;
    requestAnimationFrame(function () { el.classList.add("open"); });
    return p;
  }
  function closeSheet() { var el = $("lu-sheet"); if (el) el.classList.remove("open"); }
  function then(js) { closeSheet(); setTimeout(js, 180); }

  function row(onclick, title, sub, right) {
    return "<button class='lu-row' onclick=\"" + onclick + "\"><span><b>" + esc(title) + "</b>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</span>" + (right != null ? "<em>" + esc(right) + "</em>" : CHEV) + "</button>";
  }

  // Yass, au centre de la barre : tout ce qu'il sait faire, au même endroit
  function hub() {
    var M = window.KineMascotte, face = M && M.portrait ? M.portrait() : null;
    var noted = window.KineCheckin && KineCheckin.get && KineCheckin.get(iso(new Date()));
    var h = "<div class='lu-hub-head'>" + (face ? "<img src='" + face + "' alt=''>" : "") + "<div><b>Je peux t'aider ?</b><small>Yass, ton coach</small></div></div>" +
      (window.KineCamera ? "<button class='lu-hub-vid' onclick=\"KineLumiere.then('KineCamera.open()')\"><span class='lu-ic'>" + ICAM + "</span><span><b>Tester en vidéo</b><small>Je regarde ton mouvement, je te corrige à voix haute et je compte pour toi</small></span>" + CHEV + "</button>" : "") +
      "<div class='lu-rows'>" +
        (M ? row("KineLumiere.then('KineMascotte.faq()')", "Poser une question", "Douleur, matériel, programme…") : "") +
        (M ? row("KineLumiere.then('KineMascotte.bouge()')", "Bouger 2 minutes avec moi", "Une pause active, debout") : "") +
        (window.KineCheckin && !noted ? row("KineLumiere.then('KineCheckin.open()')", "Noter mon ressenti", "30 secondes : douleur, sommeil, moral") : "") +
        (window.KineLexique ? row("KineLumiere.then('KineLexique.open()')", "Les mots du kiné expliqués", "") : "") +
        row("KineLumiere.settings()", "Réglages", "Coach, son, taille du texte, notifications") +
      "</div>";
    sheet(h, "lu-hub");
    if (M && M.isOff && !M.isOff() && typeof speak === "function" && (typeof seqSoundOn === "undefined" || seqSoundOn)) { try { speak("Je peux t'aider ?", { prio: 1, now: true, ttl: 4000 }); } catch (e) {} }
  }
  // Les mêmes choix, dans la bulle de Yass (sa tête sur le côté de l'écran)
  function go(js) { if (window.KineMascotte) KineMascotte.hide(); setTimeout(function () { (new Function(js))(); }, 200); }
  function menuHtml(canNote) {
    var M = window.KineMascotte, it = function (js, t, sub) { return "<button class='lu-row' onclick=\"KineLumiere.go('" + js + "')\"><span><b>" + esc(t) + "</b>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</span>" + CHEV + "</button>"; };
    return (window.KineCamera ? "<button class='lu-hub-vid' onclick=\"KineLumiere.go('KineCamera.open()')\"><span class='lu-ic'>" + ICAM + "</span><span><b>Tester en vidéo</b><small>Je regarde ton mouvement et je te corrige</small></span>" + CHEV + "</button>" : "") +
      "<div class='lu-rows'>" +
        (M ? it("KineMascotte.faq()", "Poser une question", "Douleur, matériel, programme…") : "") +
        (M ? it("KineMascotte.bouge()", "Bouger 2 minutes avec moi", "Une pause active, debout") : "") +
        (window.KineCheckin && canNote ? it("KineCheckin.open()", "Noter mon ressenti", "30 secondes") : "") +
        (window.KineLexique ? it("KineLexique.open()", "Les mots du kiné expliqués", "") : "") +
        it("KineLumiere.explainMenu()", "Tu n'as pas compris comment ça marche ?", "Je te réexplique l'appli ou un onglet") +
        it("KineLumiere.settings()", "Réglages", "Coach, son, taille du texte") +
        (window.KineFiable ? it("KineFiable.open()", "Signaler un souci", "Un bug, un écran bizarre : dis-le-moi") : "") +
      "</div>";
  }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }

  function bigOn() { try { return localStorage.getItem("kf-big") === "1"; } catch (e) { return false; } }
  function settings() {
    var M = window.KineMascotte, N = window.KineNotifs, G = window.KineGuide;
    var h = "<h2 class='lu-sh-t'>Réglages</h2><div class='lu-rows'>" +
      (M ? row("KineMascotte.off(!KineMascotte.isOff());KineLumiere.settings()", "Yass, ton coach", "Ses conseils et ses encouragements", M.isOff() ? "désactivé" : "activé") : "") +
      (G ? row("KineLumiere.then('KineGuide.menu()')", "Guidage sonore", "Voix, bips ou métronome", G.label().toLowerCase()) : "") +
      (N && N.available() ? row("KineLumiere.then('KineNotifs.open()')", "Notifications du jour", "", N.label()) : "") +
      row("KineLayout.bigText();KineLumiere.settings()", "Taille du texte", "", bigOn() ? "grande" : "normale") +
      (window.KineCamera && KineCamera.modeSheet ? row("KineLumiere.then('KineCamera.modeSheet()')", "Caméra pendant la séance", "Jamais, me demander, ou toujours") : "") +
      (window.KineCompose ? row("KineLumiere.then('KineCompose.kine()')", "Espace kiné", (window.fbUser && fbUser.isAdmin) ? "Connecté avec le compte kiné" : "Réservé au kinésithérapeute, avec son compte") : "") +
      (window.KineFiable ? row("KineLumiere.then('KineFiable.open()')", "Signaler un souci", "Un bug, un écran bizarre") : "") +
      (window.KineStats ? row("KineStats.toggle();KineLumiere.settings()", "Statistiques anonymes", "Aident à améliorer l'appli, sans aucun nom", KineStats.label()) : "") +
      (window.KineLegal ? row("KineLumiere.then('KineLegal.open()')", "Santé et confidentialité", "Précautions, données, mentions légales") : "") +
      row("KineFiable.update()", "Version de l'appli", "Touche pour vérifier les mises à jour", String(window.KF_VERSION || "").replace("kineforce-v", "n° ") || "…") +
      "</div>";
    sheet(h);
  }

  /* ════════ Mes exercices : deux onglets, Mon programme et Ma séance (maquette validée par Yasser le 26/12) ════════
     La bibliothèque et la récupération sont deux petites cases en bas de chaque onglet. */
  var tabNow = "prog", depuis = "prog";
  function onglets(on) {
    return "<div class='lu-tabs' role='group' aria-label='Mes exercices'>" + [["prog", "Mon programme", "showPage('guide')"], ["comp", "Ma séance", "showPage('mes');window.KineCompose&&KineCompose.tab()"]].map(function (t) {
      return "<button type='button' data-t='" + t[0] + "' class='" + (t[0] === on ? "on" : "") + "' aria-pressed='" + (t[0] === on) + "' onclick=\"" + t[2] + "\">" + t[1] + "</button>"; }).join("") + "</div>";
  }
  function aussi() {
    var c = function (clic, sc, geste, t, sub) { return "<button type='button' data-sc='" + sc + "' onclick=\"" + clic + "\"><img data-n='" + esc(geste) + "' alt=''><b>" + t + "</b><small>" + sub + "</small></button>"; };
    return "<h2 class='lx-section'>Aussi pour toi</h2><div class='lu-aussi'>" + (window.KineRecup ? c("KineLumiere.recup()", "haut", "Fente basse, étirement du psoas", "Récupérer", "Étirements et détente") : "") +
      c("KineBiblio.open('')", "dos", "Squat bilatéral", "Tous les exercices", (window.KineBiblio ? KineBiblio.all().length + ", " : "") + "par zone du corps") + "</div>";
  }
  function exHeader() {
    var page = $("page-guide"), c = page && page.querySelector(".content"); if (!c || $("lu-exh")) return c;
    var h = document.createElement("div"); h.id = "lu-exh"; h.className = "lu-exh"; c.insertBefore(h, c.firstChild);
    var rec = document.createElement("div"); rec.id = "lu-rec"; rec.className = "lu-panel"; c.appendChild(rec);
    return c;
  }
  function tab(t) {
    if (t === "lib") { if (window.KineBiblio) KineBiblio.open(""); return; }
    tabNow = t === "rec" && window.KineRecup ? "rec" : "prog";
    var c = exHeader(); if (!c) return;
    var page = $("page-guide"), rec = tabNow === "rec";
    page.classList.toggle("lu-t-prog", !rec); page.classList.toggle("lu-t-rec", rec);
    $("lu-exh").innerHTML = rec ? "<button type='button' class='kf-back' onclick='KineLumiere.finRecup()' aria-label='Retour à mes exercices'>←</button><h1 class='lu-h1'>Récupérer</h1>" : "<h1 class='lu-h1'>Mes exercices</h1>" + onglets("prog");
    // programme dessiné avant l'arrivée de ce script : on ajoute les deux cases
    var ses = page.querySelector(".lu-sess"); if (!rec && ses && !page.querySelector(".lu-aussi")) { ses.insertAdjacentHTML("afterend", aussi()); lazyThumbs(page); }
    if (rec) { var rb = $("lu-rec"); if (rb && !rb.firstChild) KineRecup.render(); if (rb) lazyThumbs(rb); setTimeout(liveCheck, 450); }
  }
  // La récupération s'ouvre depuis les deux onglets : Retour ramène au bon
  function recup() { depuis = $("page-mes") && $("page-mes").classList.contains("active") ? "comp" : "prog"; showPage("guide"); tab("rec"); window.scrollTo(0, 0); }
  function finRecup() { if (depuis === "comp") { showPage("mes"); if (window.KineCompose) KineCompose.tab(); } else tab("prog"); window.scrollTo(0, 0); }

  var thumbs = {};
  // Les vignettes 3D se dessinent au fil du défilement, quelques-unes à la fois
  var io = null, queue = [], busy = false;
  function lazyThumbs(box) {
    var imgs = box.querySelectorAll("img[data-n]");
    if (!("IntersectionObserver" in window)) { [].forEach.call(imgs, function (im) { queue.push(im); }); pump(); return; }
    if (io) io.disconnect();
    io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); queue.push(en.target); } });
      pump();
    }, { rootMargin: "300px" });
    [].forEach.call(imgs, function (im) { io.observe(im); });
  }
  var wait = [], waitT = null;
  function pump() {
    if (busy || !queue.length) return;
    busy = true;
    setTimeout(function () {
      var t0 = Date.now();
      while (queue.length && Date.now() - t0 < 40) {
        var im = queue.shift(), n = im.getAttribute("data-n"); if (!im.isConnected) continue;
        if (!thumbs[n]) { try { thumbs[n] = window.KineAvatar && KineAvatar.supports(n) ? KineAvatar.snapshot(n, 200) : null; } catch (e) { thumbs[n] = null; } }
        if (thumbs[n]) { im.src = thumbs[n]; im.removeAttribute("data-n"); }
        // Moteur 3D pas encore chargé : on retentera la vignette dans un instant au lieu de laisser une case vide
        else if (!window.THREE && (im.__try = (im.__try || 0) + 1) < 40) wait.push(im);
        else im.parentNode.classList.add("lu-none");
      }
      busy = false; if (queue.length) pump();
      if (wait.length && !waitT) waitT = setTimeout(function () { waitT = null; queue = queue.concat(wait); wait = []; pump(); }, 500);
    }, 16);
  }

  /* ════════ Mode économie : moins d'avatars 3D à la fois sur les téléphones lents ════════
     kf-eco = "1" (forcé), "0" (animations complètes) ; sinon automatique : mémoire faible, ou image saccadée mesurée. */
  function ecoPref() { try { return localStorage.getItem("kf-eco"); } catch (e) { return null; } }
  // Mode économie supprimé : il se déclenchait à tort sur beaucoup de téléphones (mesure de fluidité trompeuse)
  // et cassait les animations. On efface aussi ce qu'il avait mémorisé.
  try { localStorage.removeItem("kf-eco"); localStorage.removeItem("kf-eco-auto"); } catch (e) {}
  function eco() { return false; }
  function probe() {}
  function setEco(v) {
    try { if (v == null) localStorage.removeItem("kf-eco"); else localStorage.setItem("kf-eco", v ? "1" : "0"); if (v === false || v == null) localStorage.removeItem("kf-eco-auto"); } catch (e) {}
    liveStop(); liveCheck();
  }

  /* ════════ Les cases au centre de l'écran s'animent : Yass fait l'exercice ════════
     Une rangée entière s'anime (2 cases dans la Bibliothèque, 3 dans Ma séance).
     Chaque case a son propre avatar : le premier est celui de l'appli, les autres sont des copies chargées à la demande. */
  var POOL = [], poolSrc = null, slots = [], chkRaf = 0, gen = 0;
  // Jamais plus de MAXGL Yass en 3D gardés en mémoire : on libère d'abord ceux qui ne sont plus à l'écran, du plus ancien au plus récent
  var MAXGL = 4, USED = {};
  function trimGL(keep) {
    var live = POOL.map(function (A, k) { return A && A.built && A.built() ? k : -1; }).filter(function (k) { return k > 0 && k !== keep; });
    if (live.length + 1 < MAXGL) return;
    live.filter(function (k) { return !POOL[k].host(); }).sort(function (a, b) { return (USED[a] || 0) - (USED[b] || 0); })
      .slice(0, live.length + 2 - MAXGL).forEach(function (k) { POOL[k].release(); });
  }
  // Un Yass qui n'est plus à l'écran depuis 30 s rend sa mémoire
  setInterval(function () { var now = Date.now(); POOL.forEach(function (A, k) { if (k > 0 && A && A.built && A.built() && !A.host() && now - (USED[k] || 0) > 30000) A.release(); }); }, 15000);
  function inst(i, cb) {
    if (i === 0) return cb(window.KineAvatar || null);
    USED[i] = Date.now();
    if (POOL[i]) { trimGL(i); return cb(POOL[i]); }
    if (!poolSrc) poolSrc = fetch("assets/js/kine-avatar.js").then(function (r) { return r.text(); }).catch(function () { return null; });
    poolSrc.then(function (src) {
      if (!src) return cb(null);
      if (!POOL[i]) { try { (new Function(src.replace("window.KineAvatar = {", "window.__kaCopy = {")))(); POOL[i] = window.__kaCopy; window.__kaCopy = null; } catch (e) { return cb(null); } }
      trimGL(i);
      cb(POOL[i] || null);
    });
  }
  function lib() { var p = $("page-guide"); return p && p.classList.contains("active") ? (p.classList.contains("lu-t-rec") ? "#lu-rec .lu-card" : null) : null; }
  function mes() { var p = $("page-mes"); return p && p.classList.contains("active") ? "#mx-lib .mx-grp[data-n]" : null; }
  function blocked() {
    if (document.hidden) return true;
    return !!document.querySelector(".kf-sheet.open, #rep-guide.open, #seq-overlay.open, #kf-masc.open, #kcam-run.open, #lu-sheet.open, #kf-routine.open");
  }
  function stopSlot(s) {
    s.dead = true;
    if (s.A && s.box.querySelector("canvas")) s.A.hide();
    if (s.box.isConnected) { s.box.innerHTML = s.html; s.box.classList.remove("lu-live"); }
  }
  function liveStop() { slots.forEach(stopSlot); slots = []; }
  function liveCheck() {
    chkRaf = 0;
    var sel = lib() || mes();
    if (!sel || !window.KineAvatar || !window.KineBiblio || blocked()) { liveStop(); return; }
    slots = slots.filter(function (s) { if (!s.dead && s.started && !s.box.querySelector("canvas")) { stopSlot(s); return false; } return !s.dead; });
    var cards = document.querySelectorAll(sel), vh = window.innerHeight, cy = vh * 0.46, best = null, bd = 1e9;
    for (var i = 0; i < cards.length; i++) {
      var r = cards[i].getBoundingClientRect(); if (r.bottom < 90 || r.top > vh - 110) continue;
      var d = Math.abs(r.top + r.height / 2 - cy); if (d < bd) { bd = d; best = cards[i]; }
    }
    if (!best) { liveStop(); return; }
    var top = Math.round(best.getBoundingClientRect().top), row = [].filter.call(cards, function (c) { return Math.abs(c.getBoundingClientRect().top - top) < 8; });
    if (eco()) row = [best];
    if (slots.length === row.length && slots.every(function (s, k) { return s.card === row[k]; })) return;
    liveStop(); var g = ++gen;
    row.forEach(function (card, k) { start(card, k, g); });
  }
  function start(card, k, g) {
    var box = card.querySelector(".lu-im, .mx-im"), name = card.getAttribute("data-n"), rid = card.getAttribute("data-r") || (window.KineBiblio && (KineBiblio.find(name) || {}).reactif) || null; if (!box || !name) return;
    var s = { card: card, box: box, html: box.innerHTML, A: null };
    slots.push(s);
    inst(k, function (A) {
      if (!A || s.dead || g !== gen) return;
      s.A = A;
      var alive = function () { return !s.dead && box.isConnected && !!box.querySelector("canvas"); };
      var ok;
      if (rid) ok = window.KineReactif && KineReactif.mini && KineReactif.mini(box, rid, alive, A);
      else {
        if (!A.supports(name) && KineAvatar._def(name)) A.register(name, KineAvatar._def(name));
        ok = A.supports(name) && A.show(box, name);
      }
      if (!ok) { s.dead = true; box.innerHTML = s.html; return; }
      s.started = true; box.classList.add("lu-live"); probe();
      if (A.pause) A.pause(false);
      if (/^move:/.test(name)) loopMove(A, name, alive);
      else if (!rid) loop(A, name, alive);
    });
  }
  // Étirements et rouleau : on rejoue le mouvement en boucle (côté gauche puis droit)
  function loopMove(A, name, alive) {
    var d = KineAvatar._def(name), seq = (d && d.loop) || [], k = 0, n = 0, side = "L";
    if (!seq.length) return;
    (function nx() {
      if (!alive()) return;
      var s0 = seq[k % seq.length]; k++;
      if (d.sides && k % (seq.length * 3) === 0) side = side === "L" ? "R" : "L";
      A.step({ pose: s0.pose, dur: s0.dur, side: side });
      setTimeout(nx, s0.dur * 1000 + 30); n++;
    })();
  }
  function loop(A, name, alive) {
    var e = KineBiblio.find(name) || {}, wk = window.KineProgress ? (KineProgress.state().week || 1) : 1;
    var inf = A.info(name, e.repsLabel || "10 répétitions", wk), rep = 1, alt = (inf && inf.perSide ? inf.perSide : 1) + 1;
    var startPose = A.startOf(name);
    function cycle() {
      if (!alive()) return;
      var st = (A.plan(name, rep, inf, wk).steps || []).filter(function (x) { return x.pose; });
      rep = rep === 1 && inf && inf.sides ? alt : 1;
      var k = 0;
      (function nx() {
        if (!alive()) return;
        if (k >= st.length) {
          if (st.length < 2 && startPose) { A.step({ pose: startPose, dur: 0.8, side: st[0] ? st[0].side : "L" }); setTimeout(cycle, 1100); }
          else setTimeout(cycle, 250);
          return;
        }
        var s0 = st[k++], d = Math.min(Math.max(s0.dur || 1, 0.3), 2.5);
        A.step({ pose: s0.pose, dur: Math.min(d, 1.6), side: s0.side });
        setTimeout(nx, d * 1000 + 60);
      })();
    }
    setTimeout(cycle, 300);
  }
  function queueCheck() { if (!chkRaf) chkRaf = requestAnimationFrame(liveCheck); }
  window.addEventListener("scroll", queueCheck, { passive: true });
  setInterval(function () { if (slots.length || !blocked()) liveCheck(); }, 1500);

  /* ════════ Yass présente chaque onglet la première fois qu'on l'ouvre ════════ */
  var TABS = {
    prog: { key: "kf-g-prog", steps: [
      { sel: ".lu-pslab", text: "Ici, ta semaine en cours et ta progression sur les vingt-huit jours du programme.", gesture: "point" },
      { sel: ".lu-wks", text: "Tes quatre semaines : chacune a sa règle, et je te préviens quand tu passes à la suivante.", gesture: "point" },
      { sel: ".lu-sess", text: "Tes cinq séances : touches-en une pour voir ses exercices ou la lancer.", gesture: "point" },
      { sel: ".lu-tabs", text: "Tu peux aussi composer ta propre séance, ou relire les règles du programme.", gesture: "point" },
      { sel: "#page-guide .lu-aussi", text: "Et tout en bas, tu trouves la récupération et tous les exercices.", gesture: "open" } ] },
    suivi: { key: "kf-g-suivi", steps: [
      { sel: ".lu-kpi", text: "Tes trois chiffres : les séances faites, celles de la semaine, et ta douleur depuis le début.", gesture: "point" },
      { sel: "#suivi-v2 .kr-remind, #suivi-v2 .kr-cta", text: "Note ton ressenti chaque jour en trente secondes : douleur, sommeil, moral.", gesture: "point" },
      { sel: ".lu-bars", text: "Ici, tes séances semaine par semaine.", gesture: "point" },
      { sel: "#suivi-v2 .lx-send", text: "Ce bouton envoie ton bilan à ton kiné, par message ou par e-mail.", gesture: "point" },
      { sel: ".lu-gear", text: "Et dans la petite roue, tes réglages : ma voix, la taille du texte, les animations.", gesture: "open" } ] },
    monkine: { key: "kf-g-monkine", steps: [
      { sel: "#monkine-body .kmk-head", text: "Mon kiné : ton suivi au cabinet, ton étape, tes bilans et ce que ton kiné t'envoie.", gesture: "wave" },
      { sel: "#monkine-body .kmk-join, #monkine-body .kmk-step", text: "Relie-toi avec le code de ton kiné : ensuite, tout arrive ici tout seul.", gesture: "point" } ] }
  };
  // Revoir une explication, à la demande (bulle de Yass › « Tu n'as pas compris comment ça marche ? »)
  function explainMenu() {
    var o = function (js, t, sub) { return "<button class='lu-row' onclick=\"KineLumiere.closeSheet();setTimeout(function(){" + js + "},250)\"><span><b>" + esc(t) + "</b>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</span>" + CHEV + "</button>"; };
    sheet("<h2 class='lu-sh-t'>Je te réexplique quoi ?</h2><div class='lu-rows'>" +
      o("KineLumiere.replay('tour')", "Toute l'appli", "La visite de l'accueil, en 3 étapes") +
      o("KineLumiere.replay('prog')", "Mon programme", "Tes 4 semaines et tes 5 séances") +
      o("KineLumiere.replay('mes')", "Ma séance", "Composer ta propre séance") +
      o("KineLumiere.replay('suivi')", "Progrès", "Tes chiffres, ton bilan, tes réglages") +
      o("KineLumiere.replay('monkine')", "Mon kiné", "Ton suivi au cabinet") + "</div>");
  }
  function replay(k) {
    var M = window.KineMascotte; if (!M || !M.replay) return;
    window.scrollTo(0, 0);
    if (k === "tour") { showPage("home"); setTimeout(function () { window.scrollTo(0, 0); M.replay(null, "kf-tour-v2"); }, 500); return; }
    if (k === "mes") { showPage("mes"); setTimeout(function () { try { localStorage.removeItem("kf-mes-guide"); } catch (e) {} if (window.KineCompose) KineCompose.tab(); }, 400); return; }
    if (k === "prog") showPage("guide"); else showPage(k);
    clearTimeout(explT);
    setTimeout(function () { window.scrollTo(0, 0); M.replay(TABS[k].steps, TABS[k].key); }, 700);
  }
  var explT = null;
  // Allégé : les onglets ne se présentent plus d'eux-mêmes ; l'explication reste disponible à la demande (bulle de Yass › « Je te réexplique »)
  function explainSoon() { clearTimeout(explT); }
  function explain() {
    var M = window.KineMascotte; if (!M || !M.guide || (M.isOff && M.isOff())) return;
    try { if (!localStorage.getItem("kf-tour-v2")) return; } catch (e) { return; }   // la visite générale passe d'abord
    if (document.querySelector(".kf-sheet.open, #kf-masc.open, #rep-guide.open, #seq-overlay.open, #lu-sheet.open")) { explT = setTimeout(explain, 2500); return; }
    var act = document.querySelector(".page.active"), id = act ? act.id.replace("page-", "") : "";
    var k = id === "guide" ? tabNow : id === "suivi" || id === "monkine" ? id : null, g = k && TABS[k];
    if (!g) return;
    try { if (localStorage.getItem(g.key)) return; } catch (e) { return; }
    window.scrollTo(0, 0);
    M.guide(g.steps, g.key);
  }

  /* ════════ Navigation ════════ */
  function hookNav() {
    if (typeof window.showPage !== "function" || window.showPage.__lu) return;
    var base = window.showPage;
    window.showPage = function (id) {
      base.apply(this, arguments);
      if (id === "guide") tab();
      explainSoon();
    };
    window.showPage.__lu = true;
  }
  // La tête de Yass dans la barre (photo prise par l'avatar dès qu'il est prêt)
  function face() {
    var f = window.KineMascotte && KineMascotte.portrait ? KineMascotte.portrait() : null, el = $("bn-mes-face");
    if (f && el && !el.querySelector("img")) el.innerHTML = "<img src='" + f + "' alt=''>";
    return !!f;
  }

  function init() {
    document.documentElement.classList.add("lu");
    hookNav(); exHeader(); tab();
    // le fond de la barre d'état suit le nouveau fond clair
    var m = document.querySelector("meta[name='theme-color']"), sp = document.getElementById("kf-splash"); if (m && (!sp || sp.classList.contains("out"))) m.setAttribute("content", "#F6F8FB");
    // iPhone : la zone de l'heure et de la batterie prend la couleur de la page. Quand un voile sombre couvre l'écran
    // (visite de Yass, bulle, fenêtres), on l'assombrit aussi, sinon une bande blanche reste en haut.
    var tint = "";
    setInterval(function () {
      var hole = document.getElementById("km-hole"), c = "#F6F8FB";
      if (hole && parseFloat(getComputedStyle(hole).opacity) > 0.2) c = "#606368";
      else if (document.querySelector("#kin-sheet.open, .kf-masc.ask.open, .kf-masc.big.open")) c = "#77808A";
      else if (document.querySelector("#lu-sheet.open")) c = "#8E969F";
      if (c === tint) return; tint = c;
      if (m) m.setAttribute("content", c);
      document.documentElement.style.backgroundColor = c;
    }, 200);
    var tries = 0, t = setInterval(function () { if (face() || ++tries > 20) clearInterval(t); }, 1200);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(init, 30); }); else setTimeout(init, 30);

  return { onglets: onglets, aussi: aussi, recup: recup, finRecup: finRecup, vignettes: lazyThumbs, explainMenu: explainMenu, replay: replay, eco: eco, ecoCycle: function () { var p = ecoPref(); setEco(p == null ? true : p === "1" ? false : null); }, avatar: inst, _gl: function () { return POOL.map(function (A, k) { return A && A.built() ? k + (A.host() ? '*' : '') : null; }).filter(function (x) { return x != null; }); }, go: go, menuHtml: menuHtml, loop: loop, _live: function () { return slots.map(function (x) { return x.card.getAttribute("data-n") + (x.started ? "" : "?"); }); }, check: function () { liveCheck(); }, hub: hub, settings: settings, closeSheet: closeSheet, then: function (js) { then(function () { (new Function(js))(); }); }, tab: tab };
})();
window.KineLumiere = KineLumiere;

/* iPhone : après le clavier (recherche, nom de séance…), la barre du bas restait parfois au milieu de l'écran.
   On la cache tant que le clavier est ouvert, et on recale l'écran quand il se ferme. */
(function () {
  "use strict";
  function field(t) { return t && (t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && !/^(checkbox|radio|button|range|submit)$/i.test(t.type || ""))); }
  var tm = 0;
  document.addEventListener("focusin", function (e) { if (field(e.target)) { clearTimeout(tm); document.documentElement.classList.add("kf-typing"); } }, true);
  document.addEventListener("focusout", function (e) {
    if (!field(e.target)) return;
    // WebKit peut différer les temporisations après la fermeture du clavier.
    Promise.resolve().then(function () {
      if (!field(document.activeElement)) document.documentElement.classList.remove("kf-typing");
    });
    clearTimeout(tm);
    tm = setTimeout(function () {
      if (field(document.activeElement)) return;
      document.documentElement.classList.remove("kf-typing");
      var x = window.scrollX, y = window.scrollY;
      try { window.scrollTo(x, y + 1); window.scrollTo(x, y); } catch (er) {}
      var nav = document.querySelector(".bottom-nav"); if (nav) { nav.style.transform = "translateZ(0)"; requestAnimationFrame(function () { nav.style.transform = ""; }); }
    }, 120);
  }, true);
  if (window.visualViewport) visualViewport.addEventListener("resize", function () {
    // clavier fermé sans perte de focus (bouton « OK » d'iOS) : on recale aussi
    if (window.innerHeight - visualViewport.height < 80 && document.documentElement.classList.contains("kf-typing") && !field(document.activeElement)) document.documentElement.classList.remove("kf-typing");
  });
})();
