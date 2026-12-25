/* ═══════════ KinéForce — « Ma séance » : le patient compose sa séance ═══════════
   Règles (validées par le kiné) :
   · 5 à 8 exercices, échauffement et retour au calme ajoutés automatiquement ;
   · 2 exercices difficiles (rouges) au plus, 3 exercices d'un même groupe au plus ;
   · un rouge se débloque quand un orange du même groupe a progressé (2 « trop facile »),
     ou après 2 semaines d'utilisation, ou par le kiné ;
   · ordre automatique : on alterne les groupes musculaires ;
   · zones protégées réglées par le kiné (code) : « pas de rouge » ou « exclu ».
   Tout reste sur le téléphone. */
var KineCompose = (function () {
  "use strict";
  var MIN = 5, MAX = 8, MAX_RED = 2, MAX_GROUP = 3, UNLOCK_DAYS = 14, MAX_MIN = 45;
  var GKEY = "kf-gear", KEY = "kf-custom", ZKEY = "kf-zones", PKEY = "kf-kine-pin", UKEY = "kf-reds-open";
  var REGION = { genou: "bas", hanche: "bas", ischio: "bas", mollet: "bas", epaule: "haut", poussee: "haut", tirage: "haut", bras: "haut",
                 dos: "tronc", gainage: "tronc", equilibre: "autre", mobilite: "autre", cardio: "autre", reactif: "autre" };
  function $(id) { return document.getElementById(id); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function q(s) { return JSON.stringify(s).replace(/'/g, "&#39;"); }

  /* ════════ Règles ════════ */
  function zones() { return jget(ZKEY, {}); }
  function daysUsed() {
    var start = null; try { start = localStorage.getItem("kf-start"); } catch (e) {}
    var s = typeof sessions !== "undefined" && sessions && sessions.length ? sessions.map(function (x) { return x.date; }).filter(Boolean).sort()[0] : null;
    var first = [start, s].filter(Boolean).sort()[0];
    if (!first) return 0;
    var p = first.split("-"); return Math.floor((Date.now() - new Date(+p[0], +p[1] - 1, +p[2]).getTime()) / 86400000);
  }
  // Pourquoi un exercice n'est pas disponible (ou null s'il l'est)
  function lockReason(e) {
    var z = zones()[e.group];
    if (z === "off") return "Groupe retiré par ton kiné";
    var c = KineBiblio.color(e.name);
    if (c < 3) return null;
    if (z === "nored") return "Difficile : désactivé par ton kiné";
    if (jget(UKEY, false) || daysUsed() >= UNLOCK_DAYS) return null;
    var mastered = KineBiblio.all().some(function (o) {
      if (o.group !== e.group || KineBiblio.color(o.name) !== 2) return false;
      var r = window.KineLevel && KineLevel.get(o.name); return !!(r && (r.d > 0 || r.tempo));
    });
    return mastered ? null : "Se débloque quand un exercice orange du même groupe est devenu facile, après 2 semaines, ou avec l'accès anticipé";
  }

  /* ════════ Accès anticipé au niveau rouge : pour ceux qui ont fini leur rééducation ════════
     6 questions, toutes à « oui » pour ouvrir les exercices difficiles. Les zones réglées par le kiné restent prioritaires.
     Le résultat figure dans le résumé envoyé au kiné. */
  var EKEY = "kf-reds-early";
  var EQ = [
    ["fini", "Ma rééducation est terminée, ou mon kiné m'a dit que je pouvais continuer seul."],
    ["repos", "Je n'ai pas de douleur au repos, et pas plus de 2 sur 10 pendant l'effort."],
    ["orange", "Je fais les exercices orange sans douleur et sans compenser (par exemple 3 séries de 12 squats)."],
    ["unipodal", "Je tiens 30 secondes sur une jambe, de chaque côté, sans me tenir."],
    ["escalier", "Je monte et descends un escalier normalement, sans me tenir à la rampe."],
    ["recent", "Je n'ai eu ni opération ni nouvelle blessure ces 3 derniers mois."]
  ];
  var eAns = {};
  function needEarly() {
    if (jget(UKEY, false) || daysUsed() >= UNLOCK_DAYS) return false;
    return KineBiblio.all().some(function (e) { return KineBiblio.color(e.name) === 3 && lockReason(e) && zones()[e.group] !== "nored" && zones()[e.group] !== "off"; });
  }
  function earlyOpen() {
    eAns = {};
    var el = $("kc-early");
    if (!el) { el = document.createElement("div"); el.id = "kc-early"; el.className = "kf-sheet"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Accès anticipé au niveau difficile"); document.body.appendChild(el); }
    var last = jget(EKEY, null);
    el.innerHTML = "<div class='kf-sheet-body'><button class='kf-back' onclick='KineCompose.earlyClose()' aria-label='Retour'>←</button>" +
      "<div class='kf-h1'>Accès anticipé au niveau difficile</div>" +
      "<div class='kf-sub'>Pour ceux qui ont terminé leur rééducation. Réponds honnêtement : les exercices rouges demandent un corps prêt. Si une seule réponse est « non », on continue encore un peu en orange.</div>" +
      (last && !last.ok ? "<p class='lx-muted'>Dernier essai le " + esc(last.d) + ".</p>" : "") +
      "<div class='kc-eq'>" + EQ.map(function (q, i) {
        return "<div class='kc-eqi' data-k='" + q[0] + "'><p><b>" + (i + 1) + ".</b> " + esc(q[1]) + "</p><div class='kf-chips'>" +
          "<button type='button' onclick='KineCompose.earlyAns(\"" + q[0] + "\",1,this)'>Oui</button><button type='button' onclick='KineCompose.earlyAns(\"" + q[0] + "\",0,this)'>Non</button></div></div>";
      }).join("") + "</div><p class='kc-eres' id='kc-eres' role='status'></p></div>" +
      "<div class='kf-sheet-foot'><button class='seq-btn-main' id='kc-ego' disabled onclick='KineCompose.earlyCheck()'>Valider mes réponses</button></div>";
    el.classList.add("open");
  }
  function earlyAns(k, v, btn) {
    eAns[k] = v;
    btn.parentNode.querySelectorAll("button").forEach(function (b) { b.classList.toggle("sel", b === btn); });
    var b = $("kc-ego"); if (b) b.disabled = Object.keys(eAns).length < EQ.length;
  }
  function earlyCheck() {
    var no = EQ.filter(function (q) { return !eAns[q[0]]; }), d = new Date(), ds = d.getDate() + "/" + (d.getMonth() + 1);
    var r = $("kc-eres"), foot = $("kc-ego");
    jset(EKEY, { ok: !no.length, d: ds, no: no.map(function (q) { return q[0]; }) });
    if (!no.length) {
      jset(UKEY, true);
      r.innerHTML = "<strong>C'est ouvert !</strong> Les exercices rouges sont disponibles dans « Ma séance » et la bibliothèque. Garde au plus 2 exercices rouges par séance, et arrête si une douleur dépasse 5 sur 10.";
      r.className = "kc-eres ok";
      foot.textContent = "Composer ma séance"; foot.disabled = false; foot.onclick = function () { earlyClose(); };
    } else {
      r.innerHTML = "<strong>Pas encore.</strong> " + no.map(function (q) { return esc(q[1].replace(/\.$/, "")); }).join(" ; ") + " : c'est à travailler d'abord. " +
        "Continue les exercices orange : le niveau rouge s'ouvre aussi tout seul quand un orange du même groupe devient facile, ou après 2 semaines. Parles-en à ton kiné au besoin.";
      r.className = "kc-eres no";
      foot.textContent = "Compris"; foot.onclick = function () { earlyClose(); };
    }
    r.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  function earlyClose() { var el = $("kc-early"); if (el) el.classList.remove("open"); if ($("kc-sheet") && $("kc-sheet").classList.contains("open")) render(); }
  function earlyLines() {
    var e = jget(EKEY, null); if (!e) return [];
    return ["", "Accès anticipé au niveau rouge (questionnaire du patient) : " + (e.ok ? "accordé" : "refusé (" + e.no.join(", ") + ")") + " le " + e.d + "."];
  }
  // Ce qui empêche d'ajouter cet exercice à la sélection
  function addBlock(sel, e) {
    var lock = lockReason(e); if (lock) return lock;
    if (sel.length >= MAX) return "Tu as déjà " + MAX + " exercices, c'est le maximum pour une séance.";
    if (KineBiblio.color(e.name) === 3 && sel.filter(function (n) { return KineBiblio.color(n) === 3; }).length >= MAX_RED)
      return "Tu as déjà " + MAX_RED + " exercices rouges : choisis plutôt un orange ou un vert.";
    if (sel.filter(function (n) { var o = KineBiblio.find(n); return o && o.group === e.group; }).length >= MAX_GROUP)
      return "Déjà " + MAX_GROUP + " exercices pour ce groupe : varie un peu, ton corps te dira merci.";
    return null;
  }
  // Ordre : on alterne les régions (bas, haut, tronc, autre) et jamais deux fois le même groupe à la suite si possible
  function order(names) {
    var rest = names.slice(), out = [], regions = ["bas", "haut", "tronc", "autre"], ri = 0;
    while (rest.length) {
      var lastG = out.length ? (KineBiblio.find(out[out.length - 1]) || {}).group : null, pick = -1;
      for (var t = 0; t < 4 && pick < 0; t++) {
        var reg = regions[(ri + t) % 4];
        pick = rest.findIndex(function (n) { var e = KineBiblio.find(n); return e && REGION[e.group] === reg && e.group !== lastG; });
        if (pick >= 0) ri = (ri + t + 1) % 4;
      }
      if (pick < 0) pick = 0;
      out.push(rest.splice(pick, 1)[0]);
    }
    return out;
  }
  function estimate(names) {
    define("perso", "Estimation", names);
    var s = window.KineProgram ? KineProgram.estimate("perso") : names.length * 240 + 600;
    return Math.round(s / 60);
  }

  /* ════════ La séance perso devient une séance comme les autres (sans apparaître dans les 5 séances) ════════ */
  function define(id, name, names) {
    var warm = SEQ_DAYS.day4.exercises[0], cool = SEQ_DAYS.day4.exercises[SEQ_DAYS.day4.exercises.length - 1];
    var ex = [warm].concat(names.map(function (n) {
      var e = KineBiblio.find(n) || { name: n, repsLabel: "10 répétitions" };
      return { name: e.name, phase: "work", series: 2, repsLabel: e.repsLabel, restAfter: 60, desc: e.desc, tip: e.tip, stop: e.stop };
    })).concat([cool]);
    var day = { label: "Ma séance — " + name, color: "var(--blue)", exercises: ex, custom: true };
    Object.defineProperty(SEQ_DAYS, id, { value: day, enumerable: false, configurable: true, writable: true });
    return day;
  }

  /* ════════ Écran : composer ════════
     1. « choix »  : le patient touche ce qu'il veut travailler ; il n'a aucun nom à connaître
     2. « seance » : la séance proposée, en images ; chaque exercice se regarde, se change ou se retire
     3. « ajout »  : ajouter un exercice à la main, par zone et en images */
  var sel = [], editing = null, title = "", etape = "choix", zoneA = "", cq = "", toutA = false;
  var CH = { th: ["tout"], niv: 1, n: 6 };
  // Exercices proposés d'office, par thème : du plus simple au moins simple. v = faciles (verts), o = intermédiaires (oranges). Jamais de rouge.
  var THEMES = [
    { id: "tout", t: "Tout le corps", sc: "global", g: "Squat + élévation bras" },
    { id: "jambes", t: "Jambes et fessiers", sc: "jambes", g: "Squat bilatéral",
      v: ["Assis-debout de chaise", "Pont de hanche", "Élévation des talons", "Step-up sur marche", "Abduction hanche debout", "Talons-fesses debout", "Squat sumo", "Mini-squat", "Good morning debout"],
      o: ["Squat bilatéral", "Pont ischio-jambiers talons sur chaise", "Chaise contre le mur", "Pont fessier unilatéral", "Fentes avant unilatérales", "Élévation des talons genoux fléchis"] },
    { id: "dos", t: "Dos et ventre", sc: "dos", g: "Superman quadrupédique en gainage",
      v: ["Superman quadrupédique en gainage", "Crunch abdominal contrôlé", "Bascule du bassin couché", "Side plank sur genoux", "Chat-vache", "Charnière de hanche, fesses au mur", "Gainage frontal sur genoux", "Rotation thoracique à quatre pattes"],
      o: ["Dead bug", "Superman bras-jambe opposés", "Plank — gainage avant-bras", "Pont en marche", "Bear plank"] },
    { id: "bras", t: "Bras et épaules", sc: "haut", g: "Pompes contre le mur",
      v: ["Pompes contre le mur", "Rowing un bras appui chaise", "Curl biceps", "Rotation externe d'épaule", "Serrage des omoplates", "Extension triceps au-dessus de la tête", "Élévation latérale", "Wall slides"],
      o: ["Pompes sur genoux", "Rowing deux bras penché", "Élévation en Y", "Curl marteau tempo lent", "Superman en Y et en W"] },
    { id: "equilibre", t: "Équilibre", sc: "fessiers", g: "Équilibre unipodal",
      v: ["Tandem talon-pointe", "Élévation des talons", "Équilibre unipodal", "Abduction hanche debout", "Bascule d'un pied à l'autre", "Marche sur les talons", "Marche arrière", "Talons-fesses debout"],
      o: ["Équilibre sur un pied, bras qui bougent", "Marche sur la pointe des pieds", "Marche en tournant la tête", "Le flamant rose"] },
    { id: "souple", t: "Souplesse", sc: "global", g: "Fente basse, étirement du psoas",
      v: ["Chat-vache", "Rotation du cou", "Étirement du mollet contre le mur", "Genoux vers la poitrine couché", "Étirement des pectoraux contre le mur", "Haussement et enroulement des épaules", "Inclinaison du cou", "Bascule du bassin couché"], o: [] },
    { id: "souffle", t: "Souffle", sc: "", g: "Montées de genoux",
      v: ["Montées de genoux", "Assis-debout de chaise", "Le boxeur", "Step-up sur marche", "Jumping jack sans saut", "Pompes contre le mur", "Squat sumo", "Talons-fesses debout"],
      o: ["Skater latéral sans saut", "Fente latérale avec toucher sol"] }
  ];
  function theme(id) { return THEMES.filter(function (t) { return t.id === id; })[0]; }
  // Une séance prête : on prend tour à tour dans chaque thème, avec les mêmes règles qu'à la main (zones du kiné comprises)
  function proposer() {
    var ids = CH.th[0] === "tout" ? ["jambes", "dos", "bras", "equilibre"] : CH.th, out = [];
    var files = ids.map(function (id) {
      var T = theme(id), v = T.v.slice(), o = T.o.slice(), f = [];
      if (CH.niv < 2) return v;
      while (v.length || o.length) { if (o.length) f.push(o.shift()); if (v.length) f.push(v.shift()); }   // une fois sur deux un peu plus dur
      return f;
    });
    function essaie(n) { var e = KineBiblio.find(n); if (e && out.indexOf(e.name) < 0 && !addBlock(out, e)) { out.push(e.name); return true; } return false; }
    var avance = true;
    while (out.length < CH.n && avance) {
      avance = false;
      files.forEach(function (f) { while (out.length < CH.n && f.length) { avance = true; if (essaie(f.shift())) break; } });
    }
    // zone retirée par le kiné ou thème court : on complète avec des exercices faciles d'ailleurs
    if (out.length < CH.n) ["jambes", "dos", "bras", "equilibre", "souple"].forEach(function (id) { theme(id).v.forEach(function (n) { if (out.length < CH.n) essaie(n); }); });
    while (out.length > MIN && estimate(order(out)) > MAX_MIN) out.pop();
    return order(out);
  }
  function remplacant(name) {
    var e = KineBiblio.find(name), reste = sel.filter(function (n) { return n !== name; }), gear = jget(GKEY, {}); if (!e) return null;
    var L = KineBiblio.all().filter(function (o) { return o.group === e.group && KineBiblio.color(o.name) <= Math.max(1, KineBiblio.color(name)) && (!o.gear || gear[o.gear]); });
    // d'abord les exercices courants (ceux des thèmes), ensuite les plus particuliers
    var cour = {}; THEMES.forEach(function (T) { (T.v || []).concat(T.o || []).forEach(function (n) { cour[n] = 1; }); });
    L = L.filter(function (o) { return cour[o.name]; }).concat(L.filter(function (o) { return !cour[o.name]; }));
    var i = L.findIndex(function (o) { return o.name === name; });
    L = L.slice(i + 1).concat(L.slice(0, Math.max(0, i)));
    for (var k = 0; k < L.length; k++) if (reste.indexOf(L[k].name) < 0 && !addBlock(reste, L[k])) return L[k].name;
    return null;
  }
  function sheet() {
    var el = $("kc-sheet");
    if (!el) { el = document.createElement("div"); el.id = "kc-sheet"; el.className = "kf-sheet"; el.setAttribute("role", "dialog"); document.body.appendChild(el); }
    return el;
  }
  function open(id) {
    if (id && jget(KEY, []).some(function (x) { return x.id === id && x.lock; })) return;
    var list = jget(KEY, []), s = id ? list.filter(function (x) { return x.id === id; })[0] : null;
    editing = s ? s.id : null; sel = s ? s.ex.slice() : []; title = s ? s.name : "";
    va(s ? "seance" : "choix");
    sheet().classList.add("open");
  }
  function haut() { var el = sheet(), b = el.querySelector(".kf-sheet-body"); el.scrollTop = 0; if (b) b.scrollTop = 0; }
  function va(e) { etape = e; zoneA = ""; cq = ""; toutA = false; render(); haut(); }
  // Retour : on remonte d'une étape au lieu de tout fermer
  function retour() {
    if (etape === "ajout" && (zoneA || cq)) { zoneA = ""; cq = ""; render(); haut(); return; }
    if (etape === "ajout") return va(sel.length ? "seance" : "choix");
    if (etape === "seance" && !editing) return va("choix");
    close();
  }
  function img(name) { return "<span class='ky-im' data-geste='" + esc(name) + "'></span>"; }
  // Les images de Yass sont dessinées après l'affichage, celles qu'on voit d'abord : l'écran s'ouvre tout de suite
  var imT = null;
  function images() {
    clearTimeout(imT);
    var file = [].slice.call(document.querySelectorAll("#kc-sheet .ky-im[data-geste]:empty, #mes-root .ky-im[data-geste]:empty")).filter(function (e) { return !e.__vu; });
    if (!file.length) return;
    file.sort(function (a, b) { var h = innerHeight, x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); return (x.bottom < 0 || x.top > h) - (y.bottom < 0 || y.top > h); });
    var e = file[0], n = e.getAttribute("data-geste"), u = null, pret = !!window.THREE || !window.KineAvatar;
    try { u = window.KineAvatar && KineAvatar.supports(n) ? KineAvatar.snapshot(n, 220) : null; } catch (x) {}
    if (u) { var i = new Image(); i.alt = ""; i.src = u; e.appendChild(i); } else if (pret || (e.__essai = (e.__essai || 0) + 1) > 20) e.__vu = true;
    imT = setTimeout(images, u || e.__vu ? 12 : 400);
  }
  function mat(e) { return e.kit && e.kit.length ? e.kit.join(", ") : "Sans matériel"; }

  function render() {
    if (window.KineBiblio) KineBiblio.wire();
    sheet().innerHTML = etape === "choix" ? htmlChoix() : etape === "seance" ? htmlSeance() : htmlAjout();
    if (etape === "ajout") peindreAjout();
    images();
  }
  var CADENAS = "<svg viewBox='0 0 24 24' width='16' height='16' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' aria-hidden='true'><rect x='5' y='11' width='14' height='9' rx='2'/><path d='M8 11V8a4 4 0 0 1 8 0v3'/></svg>";
  var JOUER = "<svg aria-hidden='true' width='14' height='14' viewBox='0 0 20 20'><path fill='currentColor' d='M5 3L17 10L5 17Z'/></svg>";
  function dos() { return "<button class='kf-back' onclick='KineCompose.retour()' aria-label='Retour'>←</button>"; }

  function htmlChoix() {
    var B = function (champ, v, t, s, pt) { var on = CH[champ] === v; return "<button type='button' class='" + (on ? "on" : "") + "' aria-pressed='" + on + "' onclick='KineCompose.choix(\"" + champ + "\"," + v + ")'><b>" + (pt ? "<i class='kb-dot c" + pt + "'></i>" : "") + t + "</b><small>" + s + "</small></button>"; };
    return "<div class='kf-sheet-body ky'>" + dos() + "<div class='kf-h1'>Qu'est-ce que tu veux travailler ?</div><div class='kf-sub'>Touche une ou plusieurs images. Yass te propose une séance toute prête.</div>" +
      "<div class='ky-th'>" + THEMES.map(function (T) { var on = CH.th.indexOf(T.id) >= 0; return "<button type='button' data-sc='" + T.sc + "' class='" + (on ? "on" : "") + (T.id === "tout" ? " ky-tout" : "") + "' aria-pressed='" + on + "' onclick='KineCompose.theme(\"" + T.id + "\")'>" + img(T.g) + "<b>" + T.t + "</b><i class='ky-ok' aria-hidden='true'>✓</i></button>"; }).join("") + "</div>" +
      "<h2 class='ky-h'>Quel niveau ?</h2><div class='ky-seg ky-2'>" + B("niv", 1, "Tranquille", "Des gestes faciles", 1) + B("niv", 2, "Un peu plus dur", "Facile et intermédiaire", 2) + "</div>" +
      "<h2 class='ky-h'>Quelle longueur ?</h2><div class='ky-seg'>" + B("n", 5, "Courte", "5 exercices") + B("n", 6, "Moyenne", "6 exercices") + B("n", 8, "Longue", "8 exercices") + "</div></div>" +
      "<div class='kf-sheet-foot ky-foot'><button class='seq-btn-main' onclick='KineCompose.propose()'>Voir ma séance</button><button type='button' class='ky-lien' onclick='KineCompose.ajout()'>Je préfère choisir moi-même</button></div>";
  }
  function htmlSeance() {
    var L = order(sel), mins = L.length ? estimate(L) : 0, manque = MIN - sel.length, long = mins > MAX_MIN, ok = manque <= 0 && !long;
    return "<div class='kf-sheet-body ky'>" + dos() + "<div class='kf-h1'>" + (editing ? "Modifier ma séance" : "Ta séance") + "</div>" +
      "<div class='kf-sub' role='status'>" + (manque > 0 ? "Encore " + manque + " exercice" + (manque > 1 ? "s" : "") + " à ajouter." : sel.length + " exercices, environ " + mins + " minutes. L'échauffement et les étirements sont compris." + (long ? " C'est un peu long : retire un exercice." : "")) + "</div>" +
      "<ol class='ky-l'>" + L.map(function (n, i) {
        var e = KineBiblio.find(n) || { name: n, repsLabel: "" }, c = KineBiblio.color(n), G = KineBiblio.affiche(e.group);
        return "<li><button type='button' class='ky-voir' data-sc='" + G[0] + "' aria-label='Voir le mouvement : " + esc(n) + "' onclick='KineBiblio.demo(" + q(n) + ")'>" + img(n) + "<span>" + JOUER + "Voir</span></button>" +
          "<div class='ky-t'><b>" + (i + 1) + ". " + esc(n) + "</b><small><i class='kb-dot c" + c + "'></i>" + esc(e.repsLabel) + " · " + esc(mat(e).replace("Sans", "sans")) + "</small>" +
          "<div class='ky-a'><button type='button' onclick='KineCompose.change(" + q(n) + ")'>Changer</button><button type='button' onclick='KineCompose.toggle(" + q(n) + ")'>Retirer</button></div></div></li>";
      }).join("") + "</ol>" +
      (sel.length < MAX ? "<button type='button' class='ky-plus' onclick='KineCompose.ajout()'><i aria-hidden='true'>+</i>Ajouter un exercice</button>" : "") +
      (editing ? "" : "<button type='button' class='ky-lien' onclick='KineCompose.retour()'>Changer mes choix de départ</button>") +
      "<label class='ky-nom'>Nom de la séance, si tu veux<input id='kc-name' class='kc-name' maxlength='30' placeholder='" + esc(nomAuto()) + "' value='" + esc(title) + "' oninput='KineCompose.name(this.value)'></label></div>" +
      "<div class='kf-sheet-foot ky-foot'><button class='seq-btn-main' " + (ok ? "" : "disabled ") + "onclick='KineCompose.save(true)'>Commencer</button><button type='button' class='ky-lien' " + (ok ? "" : "disabled ") + "onclick='KineCompose.save(false)'>" + (editing ? "Enregistrer sans commencer" : "Garder pour plus tard") + "</button></div>";
  }
  function garde() {   // choix touché : on met à jour les boutons sans redessiner les images
    var el = sheet();
    THEMES.forEach(function (T, i) { var b = el.querySelectorAll(".ky-th button")[i], on = CH.th.indexOf(T.id) >= 0; if (b) { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); } });
    [].forEach.call(el.querySelectorAll(".ky-seg button"), function (b) { var m = /choix\("(\w+)",(\d)\)/.exec(b.getAttribute("onclick")), on = CH[m[1]] === +m[2]; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  }
  function nomAuto() { return CH.th[0] === "tout" || CH.th.length > 1 ? "Ma séance" : theme(CH.th[0]).t; }
  function htmlAjout() {
    return "<div class='kf-sheet-body ky'>" + dos() + "<div class='kf-h1'>" + (zoneA ? esc(KineBiblio.groupName(zoneA)) : "Ajouter un exercice") + "</div>" +
      "<div class='kf-sub'>" + (zoneA ? "Touche une image pour ajouter l'exercice." : "Quelle partie du corps ?") + "</div>" +
      KineBiblio.searchUI("KineCompose", cq, "", zoneA ? "Chercher dans cette zone" : "Ou cherche : genou, assis, élastique", true) + "<div id='ky-res'></div></div>" +
      "<div class='kf-sheet-foot ky-foot' id='ky-panier'></div>";
  }
  function carte(e) {
    var on = sel.indexOf(e.name) >= 0, lock = !on && lockReason(e), c = KineBiblio.color(e.name), n = esc(e.name).replace(/'/g, "&#39;");
    return "<div class='ky-c" + (on ? " on" : "") + (lock ? " non" : "") + "' data-n='" + n + "'><button type='button' class='ky-choisir' aria-pressed='" + on + "' onclick='KineCompose.toggle(" + q(e.name) + ")'>" + img(e.name) + "<b>" + esc(e.name) + "</b>" +
      "<small><i class='kb-dot c" + c + "'></i>" + esc(KineBiblio.colors[c][1]) + "</small><small>" + (lock ? CADENAS + "Pas encore disponible" : esc(mat(e))) + "</small><i class='ky-ok' aria-hidden='true'>" + (on ? "✓" : lock ? "" : "+") + "</i></button>" +
      "<button type='button' class='ky-demo' aria-label='Voir le mouvement : " + n + "' onclick='KineBiblio.demo(" + q(e.name) + ")'>" + JOUER + "Voir</button></div>";
  }
  function peindreAjout() {
    var box = $("ky-res"); if (!box) return;
    var gear = jget(GKEY, {}), z = zones(), dispo = KineBiblio.all().filter(function (e) { return z[e.group] !== "off" && (!e.gear || gear[e.gear]); }), h = "";
    var cl = sheet().querySelector(".kf-clear"); if (cl) cl.hidden = !cq;
    if (!zoneA && !cq.trim()) {
      h = "<div class='kb-aff'>" + KineBiblio.groups.map(function (g) {
        var n = dispo.filter(function (e) { return e.group === g[0]; }); if (!n.length) return "";
        var A = KineBiblio.affiche(g[0]), geste = KineBiblio.find(A[1]) ? A[1] : n[0].name;
        return "<button type='button' data-sc='" + A[0] + "' onclick='KineCompose.zoneAjout(\"" + g[0] + "\")'>" + img(geste) + "<b>" + esc(g[1]) + "</b><small>" + n.length + " exercices</small></button>";
      }).join("") + "</div>";
    } else {
      var L = dispo.filter(function (e) { return (!zoneA || e.group === zoneA) && KineBiblio.matches(e, cq, ""); })
        .map(function (e, i) { return [e, (lockReason(e) ? 10 : 0) + KineBiblio.color(e.name), i]; }).sort(function (a, b) { return a[1] - b[1] || a[2] - b[2]; }).map(function (x) { return x[0]; });
      if (!L.length) h = "<p class='kf-none'>Rien pour ce mot. Essaie « genou », « assis » ou « équilibre ».</p>";
      h += "<div class='ky-g'>" + (toutA ? L : L.slice(0, 24)).map(carte).join("") + "</div>";
      if (!toutA && L.length > 24) h += "<button type='button' class='kb-plus' onclick='KineCompose.plusAjout()'>Voir les " + (L.length - 24) + " autres</button>";
      if (L.some(function (e) { return KineBiblio.color(e.name) === 3 && lockReason(e); }) && needEarly()) h += "<button type='button' class='kc-early-card' onclick='KineCompose.early()'><b>Rééducation terminée ?</b><small>Accès anticipé aux exercices difficiles : 6 questions</small></button>";
    }
    h += "<div class='kc-gear'><b>J'ai aussi chez moi</b>" + [["elastique", "Un élastique"], ["charge", "Haltères ou charges"]].map(function (g) {
      var on = !!gear[g[0]]; return "<button type='button' class='kb-chip" + (on ? " on" : "") + "' aria-pressed='" + on + "' onclick='KineCompose.gear(\"" + g[0] + "\")'>" + (on ? "✓ " : "") + g[1] + "</button>"; }).join("") + "</div>";
    box.innerHTML = h; panier(); images();
  }
  function panier() {
    var p = $("ky-panier"); if (!p) return; var m = MIN - sel.length;
    p.innerHTML = "<span role='status'><b>" + sel.length + "</b> exercice" + (sel.length > 1 ? "s" : "") + (m > 0 ? ", encore " + m : sel.length >= MAX ? ", c'est complet" : ", c'est bon") + "</span><button class='seq-btn-main' " + (sel.length ? "" : "disabled ") + "onclick='KineCompose.vaSeance()'>Voir ma séance</button>";
  }
  // La mascotte explique la règle, en bas de l'écran de composition
  var msgT = null;
  function say(text) {
    var el = sheet(), m = $("kc-msg");
    if (!m) { m = document.createElement("div"); m.id = "kc-msg"; m.className = "kc-msg"; m.setAttribute("role", "status"); el.appendChild(m); }
    m.innerHTML = window.KineMascotte && KineMascotte.coachHtml ? KineMascotte.coachHtml(text) : "<p>" + esc(text) + "</p>";
    m.classList.add("on"); clearTimeout(msgT); msgT = setTimeout(function () { m.classList.remove("on"); }, 5000);
    if (typeof speak === "function" && (typeof seqSoundOn === "undefined" || seqSoundOn)) { try { speak(text, { prio: 1, now: true }); } catch (e) {} }
  }
  function toggle(name) {
    var i = sel.indexOf(name), el = sheet(), b = el.querySelector(".kf-sheet-body"), y = el.scrollTop, yb = b ? b.scrollTop : 0;
    if (i >= 0) sel.splice(i, 1);
    else { var e = KineBiblio.find(name), why = e && addBlock(sel, e); if (why) { say(why); return; } sel.push(name); }
    if (etape === "ajout") {   // on ne redessine que la carte touchée
      var c = [].filter.call(el.querySelectorAll(".ky-c"), function (x) { return x.getAttribute("data-n") === name; })[0], on = i < 0;
      if (c) { c.classList.toggle("on", on); c.querySelector(".ky-choisir").setAttribute("aria-pressed", on); c.querySelector(".ky-ok").textContent = on ? "✓" : "+"; }
      panier(); return;
    }
    render(); el.scrollTop = y; b = el.querySelector(".kf-sheet-body"); if (b) b.scrollTop = yb;
  }
  function change(name) {
    var n = remplacant(name), el = sheet(), b = el.querySelector(".kf-sheet-body"), y = b ? b.scrollTop : 0, y0 = el.scrollTop;
    if (!n) { say("Je n'ai pas d'autre exercice du même genre pour toi. Tu peux le retirer et en ajouter un autre."); return; }
    sel[sel.indexOf(name)] = n; render(); el.scrollTop = y0; b = el.querySelector(".kf-sheet-body"); if (b) b.scrollTop = y;
  }
  function nomLibre(list) { var b = nomAuto(), n = b, k = 2; while (list.some(function (x) { return x.name === n; })) n = b + " " + k++; return n; }
  function save(launch) {
    if (sel.length < MIN) { say("Encore " + (MIN - sel.length) + " exercice" + (MIN - sel.length > 1 ? "s" : "") + " et ta séance est prête !"); return; }
    var list = jget(KEY, []), id = editing || "c" + Date.now().toString(36);
    var rec = { id: id, name: (title || "").trim() || nomLibre(list), ex: order(sel), at: Date.now() };
    list = list.filter(function (x) { return x.id !== id; }); list.unshift(rec); jset(KEY, list.slice(0, 12));
    close();
    if (window.KineProgram) KineProgram.render(); if (window.KineLayout) KineLayout.render(); page();
    if (launch) start(id);
  }
  function start(id) {
    var s = jget(KEY, []).filter(function (x) { return x.id === id; })[0]; if (!s) return;
    define("perso", s.name, s.ex);
    if (typeof openPreview === "function") openPreview("perso"); else if (typeof launchSeq === "function") launchSeq("perso");
  }
  function remove(id) {
    if (jget(KEY, []).some(function (x) { return x.id === id && x.lock; })) return;
    if (!confirm("Supprimer cette séance ?")) return;
    jset(KEY, jget(KEY, []).filter(function (x) { return x.id !== id; }));
    if (window.KineProgram) KineProgram.render(); if (window.KineLayout) KineLayout.render(); page();
  }
  function close() { var el = $("kc-sheet"); if (el) el.classList.remove("open"); }

  // Bloc « Mes séances » pour l'onglet Programme
  function listHtml() {
    var list = jget(KEY, []);
    var rows = list.map(function (s) {
      var reds = s.ex.filter(function (n) { return KineBiblio.color(n) === 3; }).length;
      return "<div class='kc-mine'><button class='pg-day' onclick='KineCompose.start(" + q(s.id) + ")'><span class='pg-j'>★</span>" +
        "<span class='pg-day-t'><b>" + esc(s.name) + "</b><span>" + s.ex.length + " exercice" + (s.ex.length > 1 ? "s" : "") + (reds ? ", " + reds + " difficile" + (reds > 1 ? "s" : "") : "") + "</span></span></button>" +
        (s.lock ? "<span class='kc-lock' title='Séance fixée par ton kiné'>Fixée par ton kiné</span>" : "<button class='kc-mini' aria-label='Modifier' onclick='KineCompose.open(" + q(s.id) + ")'>✎</button>" +
        "<button class='kc-mini' aria-label='Supprimer' onclick='KineCompose.remove(" + q(s.id) + ")'>🗑</button>") + "</div>";
    }).join("");
    return "<div class='kf-phase' style='color:var(--text2)'>Mes séances</div>" + rows +
      "<button class='v2-row kc-new' onclick='KineCompose.open()'><b>＋ Créer ma séance</b><span>›</span></button>";
  }

  /* ════════ Espace kiné : code, zones protégées, déblocage des rouges ════════ */
  // Espace kiné : réservé au compte Google du kiné (plus de code à 4 chiffres)
  function isKine() { return !!(window.fbUser && window.fbUser.isAdmin); }
  try { localStorage.removeItem(PKEY); } catch (e) {}
  var gate = false;
  window.addEventListener("kf-auth", function () { var el = $("kc-sheet"); if (gate && el && el.classList.contains("open")) kine(); });
  function kine() {
    var el = sheet();
    if (isKine()) { gate = false; return kinePanel(); }
    gate = true;
    var other = window.fbUser && !window.fbUser.isAdmin;
    el.innerHTML = "<div class='kf-sheet-body'><button class='kf-back' onclick='KineCompose.close()' aria-label='Retour'>←</button>" +
      "<div><div class='kf-h1'>Espace kiné</div><div class='kf-sub'>" + (other ? "Ce compte n'est pas celui du kinésithérapeute. Déconnecte-toi, puis connecte-toi avec le compte kiné." : "Réservé à ton kinésithérapeute. Connecte-toi avec le compte kiné pour continuer.") + "</div></div></div>" +
      "<div class='kf-sheet-foot'>" + (other ? "<button class='seq-btn-secondary' onclick='fbSignOut()'>Me déconnecter</button>" : "<button class='seq-btn-main' onclick='signInWithGoogle()'>Se connecter avec Google</button>") + "</div>";
    el.classList.add("open");
  }
  function kinePanel() {
    var z = zones(), open = jget(UKEY, false);
    var rows = KineBiblio.groups.map(function (g) {
      var v = z[g[0]] || "ok";
      return "<div class='kc-zone'><b>" + esc(g[1]) + "</b><div class='kc-seg'>" +
        [["ok", "Normal"], ["nored", "Pas de rouge"], ["off", "Exclu"]].map(function (o) {
          return "<button type='button' class='" + (v === o[0] ? "on" : "") + "' onclick='KineCompose.zone(\"" + g[0] + "\",\"" + o[0] + "\")'>" + o[1] + "</button>"; }).join("") + "</div></div>";
    }).join("");
    var el = sheet();
    el.innerHTML = "<div class='kf-sheet-body'><button class='kf-back' onclick='KineCompose.close()' aria-label='Retour'>←</button>" +
      "<div><div class='kf-h1'>Espace kiné</div><div class='kf-sub'>Connecté avec le compte kiné. Les zones protégées s'appliquent à ce téléphone, pour « Ma séance ».</div></div>" +
      "<div class='su-card'><b>Zones protégées</b><div class='kf-sub'>« Pas de rouge » retire les exercices difficiles du groupe, « Exclu » retire tout le groupe.</div>" + rows + "</div>" +
      "<label class='kc-check'><input type='checkbox' " + (open ? "checked " : "") + "onchange='KineCompose.reds(this.checked)'> Débloquer dès maintenant les exercices difficiles (hors zones protégées)</label>" +
      (window.KineCabinet ? "<button class='v2-row kcb-entry' onclick='KineCompose.close();KineCabinet.open()'><b>Mes patients : suivi au cabinet</b><span>›</span></button>" : "") +
      "<button class='v2-row' onclick='KineCompose.close();KineOfficiel.open()'><b>Programme officiel (tous les patients)</b><span>›</span></button>" +
      "<button class='v2-row' onclick='KineCompose.close();KineFiable.admin()'><b>Rapports de bugs</b><span>›</span></button>" +
      "<button class='v2-row' onclick='KineCompose.close();KineStats.admin()'><b>Statistiques d'utilisation</b><span>›</span></button>" +
      "</div>" +
      "<div class='kf-sheet-foot'><button class='seq-btn-secondary' onclick='KineCompose.lock()'>Terminer et me déconnecter</button></div>";
    el.classList.add("open");
  }
  function zone(g, v) { if (!isKine()) return kine(); var z = zones(); if (v === "ok") delete z[g]; else z[g] = v; jset(ZKEY, z); kinePanel(); }

  /* ════════ Onglet « Ma séance » ════════ */
  var thumbs = {};
  function thumb(name) {
    if (thumbs[name]) return thumbs[name];
    try { var u = window.KineAvatar && KineAvatar.supports(name) ? KineAvatar.snapshot(name, 120) : null; if (u) thumbs[name] = u; return u; } catch (e) { return null; }
  }
  // Vignettes des familles : dessinées après l'affichage, une par une, pour ne pas retarder l'ouverture de l'appli
  var thumbQ = [], thumbT = null;
  function thumbLater(name) {
    if (thumbs[name]) return thumbs[name];
    if (thumbQ.indexOf(name) < 0) thumbQ.push(name);
    if (!thumbT) thumbT = setTimeout(thumbNext, 600);
    return null;
  }
  function thumbNext() {
    thumbT = null; var name = thumbQ.shift(); if (!name) return;
    var u = thumb(name);
    if (u) document.querySelectorAll(".mx-grp").forEach(function (b) {
      if (b.getAttribute("data-n") !== name) return; var im = b.querySelector(".mx-im"); if (im && !im.querySelector("img")) im.innerHTML = "<img src='" + u + "' alt=''>";
    });
    if (thumbQ.length) thumbT = setTimeout(thumbNext, 60);
  }
  function page() {
    var root = $("mes-root"); if (!root || !window.KineBiblio) return;
    KineBiblio.wire();
    var all = KineBiblio.all(), list = jget(KEY, []), cabP = false;
    try { cabP = !!(window.KineCabPatient && KineCabPatient.isCab()); } catch (e) {}
    if (cabP) list = list.filter(function (s) { return s.id !== "kine"; });
    // Une seule façon de créer : la grande carte tant qu'il n'y a rien, puis un simple bouton sous les séances
    var creer = "<section class='ky-hero' id='mx-create'>" + img("Squat + élévation bras") + "<h2>Crée ta séance</h2><p>Dis à Yass ce que tu veux travailler, il choisit les exercices avec toi.</p><button type='button' onclick='KineCompose.open()'>Commencer</button></section>";
    var mine = list.map(function (s) {
      return "<article class='ky-s'><button type='button' class='ky-s-go' onclick='KineCompose.start(" + q(s.id) + ")'><span class='ky-s-im'>" + s.ex.slice(0, 3).map(function (n) { var e = KineBiblio.find(n); return "<span data-sc='" + (e ? KineBiblio.affiche(e.group)[0] : "") + "'>" + img(n) + "</span>"; }).join("") + "</span>" +
        "<span class='ky-s-t'><b>" + esc(s.name) + "</b><small>" + s.ex.length + " exercice" + (s.ex.length > 1 ? "s" : "") + "</small></span><em>Lancer</em></button>" +
        (s.lock ? "<div class='ky-a'><span class='kc-lock'>Fixée par ton kiné</span></div>" : "<div class='ky-a'><button type='button' onclick='KineCompose.open(" + q(s.id) + ")'>Modifier</button><button type='button' onclick='KineCompose.remove(" + q(s.id) + ")'>Supprimer</button></div>") + "</article>";
    }).join("");
    var six = ["genou", "hanche", "dos", "gainage", "epaule", "mobilite"], z = zones();
    var groups = KineBiblio.groups.filter(function (g) { return six.indexOf(g[0]) >= 0 && z[g[0]] !== "off"; }).map(function (g) {
      var it = all.filter(function (e) { return e.group === g[0]; }); if (!it.length) return "";
      var t = it[0].thumb || thumbLater(it[0].name);
      return "<button class='mx-grp' data-n='" + esc(it[0].name) + "' onclick='KineBiblio.open(\"" + g[0] + "\")'><span class='mx-im'>" + (t ? "<img src='" + t + "' alt=''>" : "<span class='pg-fig'></span>") + "</span>" +
        "<b>" + esc(g[1]) + "</b><small>" + it.length + " exercices</small></button>";
    }).join("");
    root.innerHTML =
      "<div class='community-header mx-head'><h1 class='lx-title'>" + (cabP || isHopP() ? "Séances" : "Ma séance") + "</h1></div>" + (cabP ? KineCabPatient.seanceHero() : "") +
      (mine ? "<h2 class='lx-section' id='mx-mine'>Mes séances</h2>" + mine + "<button type='button' class='ky-plus' id='mx-create' onclick='KineCompose.open()'><i aria-hidden='true'>+</i>Créer une autre séance</button>" : creer) +
      "<h2 class='lx-section'>Découvrir les exercices</h2>" +
      "<button type='button' class='ky-cherche' onclick='KineBiblio.chercher()'><svg viewBox='0 0 24 24' width='20' height='20' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' aria-hidden='true'><circle cx='11' cy='11' r='7'/><path d='m20 20-3.5-3.5'/></svg>Chercher un exercice</button>" +
      "<div class='mx-grid' id='mx-lib'>" + groups + "</div>" +
      "<button class='mx-all' onclick='KineBiblio.open(\"\")'>Voir les " + all.length + " exercices ›</button>" +
      "<button class='kc-kine' onclick='KineCompose.kine()'>Espace kiné</button>";
    images();
  }
  function isHopP() { try { return !!(window.KineHopital && KineHopital.isHop()); } catch (e) { return false; } }
  var GUIDE = [
    { sel: "#mx-create", text: "Ici, tu crées ta propre séance : tu choisis 5 à 8 exercices, je m'occupe de l'échauffement, des étirements et de l'ordre.", gesture: "wave" },
    { sel: "#mx-lib", text: "Touche un groupe pour voir ses exercices, et un exercice pour me voir le faire.", gesture: "open" }
  ];
  function tab() {
    page();
    var seen = null; try { seen = localStorage.getItem("kf-mes-guide"); } catch (e) {}
    if (!seen && window.KineMascotte && KineMascotte.guide) setTimeout(function () { window.scrollTo(0, 0); KineMascotte.guide(GUIDE, "kf-mes-guide"); }, 450);
  }
  // L'onglet prend la tête du coach dès que son portrait est prêt
  var faceTry = setInterval(function () {
    var f = window.KineMascotte && KineMascotte.portrait ? KineMascotte.portrait() : null, el = $("bn-mes-face");
    if (f && el) { el.innerHTML = "<img src='" + f + "' alt=''>"; clearInterval(faceTry); }
  }, 1500);
  document.addEventListener("DOMContentLoaded", function () { setTimeout(page, 800); });

  return {
    page: page, tab: tab,
    retour: retour, change: change, ajout: function () { va("ajout"); }, vaSeance: function () { va("seance"); }, propose: function () { sel = proposer(); va("seance"); }, _proposer: function (c) { CH = c; return proposer(); }, themes: THEMES,
    choix: function (k, v) { CH[k] = v; garde(); },
    theme: function (id) {   // plusieurs zones possibles ; « Tout le corps » les remplace toutes
      if (id === "tout") CH.th = ["tout"];
      else { var L = CH.th.filter(function (x) { return x !== "tout"; }), i = L.indexOf(id); if (i >= 0) L.splice(i, 1); else L.push(id); CH.th = L.length ? L : ["tout"]; }
      garde();
    },
    zoneAjout: function (g) { zoneA = g; cq = ""; toutA = false; render(); haut(); }, plusAjout: function () { toutA = true; peindreAjout(); },
    open: open, close: close, toggle: toggle, save: save, start: start, remove: remove, listHtml: listHtml, order: order, lockReason: lockReason, addBlock: addBlock,
    name: function (v) { title = v; }, saved: function () { return jget(KEY, []); },
    gear: function (k) { var g = jget(GKEY, {}); g[k] = !g[k]; jset(GKEY, g); peindreAjout(); }, kine: kine, zone: zone,
    reds: function (v) { if (isKine()) jset(UKEY, !!v); },
    early: earlyOpen, earlyAns: earlyAns, earlyCheck: earlyCheck, earlyClose: earlyClose, earlyLines: earlyLines,
    lock: function () { close(); if (window.fbSignOut) fbSignOut(); },   // sur le téléphone d'un patient : on ne laisse pas le compte kiné connecté
    rules: { MIN: MIN, MAX: MAX, MAX_RED: MAX_RED, MAX_GROUP: MAX_GROUP },
    // recherche en place, sans redessiner le champ : le clavier reste ouvert
    q: function (v) { cq = v; toutA = false; peindreAjout(); }
  };
})();
window.KineCompose = KineCompose;
