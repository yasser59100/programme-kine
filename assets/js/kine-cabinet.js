/* ═══════════ KinéForce — Suivi au cabinet, côté kiné ═══════════
   Sur l'appareil du kiné (connecté avec son compte) : ses patients, identifiés par un pseudonyme,
   le parcours choisi, les bilans (force, amplitude, périmètre, tests), les séances au cabinet,
   les objectifs de chaque étape (cochés ou calculés depuis le bilan), les exercices proposés,
   le guide d'orientation du genou et le code qui relie le téléphone du patient. */
var KineCabinet = (function () {
  "use strict";
  var KP = window.KineParcours;
  function $(id) { return document.getElementById(id); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function q(s) { return esc(JSON.stringify(s)); }
  function iso(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  var MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  function dfr(s) { if (!s) return ""; var p = String(s).slice(0, 10).split("-"); return (+p[2]) + " " + MOIS[+p[1] - 1]; }
  function isKine() { return !!(window.fbUser && window.fbUser.isAdmin); }
  // Message bref en bas de l'écran (au lieu d'une alerte qui bloque)
  function say(t) {
    if (window.showToast) { showToast(t); return; }
    var el = document.createElement("div"); el.className = "ko-toast"; el.setAttribute("role", "status"); el.textContent = t;
    document.body.appendChild(el); setTimeout(function () { el.classList.add("on"); }, 30);
    setTimeout(function () { el.classList.remove("on"); setTimeout(function () { el.remove(); }, 400); }, 3500);
  }
  var ICON = {
    back: "<svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M15 18l-6-6 6-6'/></svg>",
    plus: "<svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.4' stroke-linecap='round' aria-hidden='true'><path d='M12 5v14M5 12h14'/></svg>",
    ok: "<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M5 12l5 5 9-10'/></svg>",
    phone: "<svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' aria-hidden='true'><rect x='7' y='2' width='10' height='20' rx='2.5'/><path d='M11 18h2'/></svg>",
    play: "<svg width='14' height='14' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'><path d='M8 5v14l11-7z'/></svg>",
    next: "<svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' aria-hidden='true'><path d='M9 6l6 6-6 6'/></svg>"
  };

  var formPid = null, L = null, C = null, view = "list", bilanEdit = null, sel = null, draft = null, gAns = null, gFor = null, gZone = "genou";

  function sheet() {
    var el = $("kcb-sheet");
    if (!el) { el = document.createElement("div"); el.id = "kcb-sheet"; el.className = "kf-sheet kcb"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Suivi au cabinet"); document.body.appendChild(el); }
    return el;
  }
  // tab : onglet de l'espace kiné à afficher en bas (écrans principaux seulement)
  var showN = 0;
  function show(html, foot, tab) {
    var el = sheet(); showN++;
    el.innerHTML = "<div class='kf-sheet-body'>" + html + "</div>" + (foot ? "<div class='kf-sheet-foot'>" + foot + "</div>" : "") + (tab ? tabs(tab) : "");
    if (window.KineProg) KineProg.vignettes(el);
    el.classList.toggle("kcb-shell", !!tab);
    el.classList.add("open"); el.scrollTop = 0;
  }
  var TABS = [["list", "Patients", "<circle cx='9' cy='8' r='3.5'/><path d='M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6'/>", "KineCabinet.open()"],
    ["demandes", "Demandes", "<path d='M4 4h16v12H8l-4 4z'/><path d='M8 9h8M8 12h5'/>", "KineCabinet.demandes()"],
    ["bilan", "Bilan", "<path d='M4 19V9M10 19V5M16 19v-7M22 19H2'/>", "KineCabinet.bilanPick()"],
    ["exos", "Exercices", "<path d='M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12'/>", "KineBiblio.open()"],
    ["guide", "Guide", "<circle cx='12' cy='12' r='9'/><path d='M15.5 8.5l-2 5-5 2 2-5z'/>", "KineCabinet.guide(null)"]];
  var nDem = 0;
  function tabs(cur) {
    var pv = proOn();   // nouvel espace : le premier onglet ouvre « Aujourd'hui », il s'appelle Accueil
    return "<nav class='kcb-tabs' aria-label='Espace kiné'>" + TABS.map(function (t) {
      if (pv && t[0] === "list") t = ["list", "Accueil", "<path d='M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z'/>", t[3]];
      return "<button class='" + (t[0] === cur ? "on" : "") + "' onclick='" + t[3] + "'" + (t[0] === cur ? " aria-current='page'" : "") + "><svg width='23' height='23' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>" + t[2] + "</svg><span>" + t[1] + "</span>" +
        (t[0] === "demandes" && nDem ? "<em>" + nDem + "</em>" : "") + "</button>"; }).join("") + "</nav>";
  }
  function top(back, label, right) {
    return "<div class='kcb-top'><button class='kf-back' onclick='" + back + "' aria-label='Retour'>" + ICON.back + "</button><span>" + esc(label || "") + "</span>" + (right || "<i></i>") + "</div>";
  }
  // En-tête des écrans principaux : « Mode patient » à droite ; fermeture à gauche si l'appli n'est pas en mode kiné
  function head(title, sub) {
    var kineRole = window.KineRole && KineRole.role() === "kine";
    var d = new Date(), J = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"], MO = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
    return "<div class='kcb-head'><div><div class='kf-sub'>" + (sub || J[d.getDay()] + " " + d.getDate() + " " + MO[d.getMonth()]) + "</div><div class='kf-h1 kcb-h1'>" + esc(title) + "</div></div>" +
      (window.KineRole ? "<button class='kf-me kcb-me' onclick='KineRole.hub()' aria-label='Mon espace : changer de mode'><svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' aria-hidden='true'><circle cx='12' cy='8' r='4'/><path d='M4 21a8 8 0 0 1 16 0'/></svg></button>" : "<button class='kf-back' onclick='KineCabinet.close()' aria-label='Fermer'>×</button>") + "</div>";
  }
  function loading(t) { show(top("KineCabinet.close()", "") + "<div class='kf-note'>" + esc(t || "Chargement…") + "</div>"); }
  function fail(e) { console.error(e); show(top("KineCabinet.close()", "") + "<div class='kf-note'>Connexion impossible pour l'instant. Vérifie Internet, puis réessaie.</div>", "<button class='seq-btn-main' onclick='KineCabinet.open()'>Réessayer</button>"); }

  /* ════════ Liste des patients ════════ */
  var filt = "tous";
  // Liste des patients : affichée tout de suite avec la dernière version connue (gardée 24 h sur le téléphone du kiné,
  // pseudonymes seulement, sans les messages), puis mise à jour dès que le serveur répond
  var CK = "kf-cab-cache";
  function cacheGet() {
    try { var c = JSON.parse(localStorage.getItem(CK) || "null"); if (c && c.u === (window.fbUser && fbUser.uid) && Date.now() - c.t < 864e5) return c.rows; } catch (e) {}
    return null;
  }
  function cachePut(rows) {
    try { localStorage.setItem(CK, JSON.stringify({ u: fbUser.uid, t: Date.now(), rows: rows.map(function (p) { var o = {}; for (var k in p) if (k !== "msgs") o[k] = p[k]; return o; }) })); } catch (e) {}
  }
  var closedN = 0;
  // Déconnexion du compte kiné : on oublie la liste en mémoire et on referme l'espace kiné s'il reste ouvert hors du rôle kiné
  window.addEventListener("kf-auth", function () {
    if (isKine()) return;
    L = null; closedN++;
    if (sheetOpen() && !(window.KineRole && KineRole.role() === "kine")) { var el = $("kcb-sheet"); if (el) el.classList.remove("open"); }
  });
  function sheetOpen() { var el = $("kcb-sheet"); return !!(el && el.classList.contains("open")); }
  function open() {
    if (!isKine()) { if (window.KineCompose) KineCompose.kine(); return; }
    if (!window.fbCab) { loading("Connexion en cours…"); setTimeout(open, 800); return; }
    view = "list"; var tok = closedN;
    if (!L) L = cacheGet();
    var shown = null;
    if (L) { list(); shown = showN; } else loading();
    Promise.all([fbCab.list(), fbCab.demandes ? fbCab.demandes().catch(function () { return []; }) : Promise.resolve([])]).then(function (r) {
      L = r[0]; D = r[1]; nDem = D.length; cachePut(L);
      // nouveau téléphone du kiné : on reprend le nom du t-shirt déjà envoyé aux patients
      if (window.KineAvatar && KineAvatar.shirt && !KineAvatar.shirt()) { var w = (L || []).filter(function (p) { return p.tee && p.tee.length; })[0]; if (w) KineAvatar.setShirt(w.tee); }
      // on ne redessine que si le kiné est toujours connecté, fiche ouverte, et sur la liste (sinon on ne le dérange pas :
      // un kiné qui se déconnecte pendant le chargement ne doit pas voir la liste revenir par-dessus l'appli patient)
      if (closedN !== tok || !isKine() || !sheetOpen()) return;
      if (shown == null || (showN === shown && view === "list")) list();
    }, function (e) { if (shown == null && closedN === tok && isKine()) fail(e); });
  }
  var D = [];
  function initials(a) { return String(a || "?").replace(/[^A-Za-zÀ-ÿ ]/g, " ").trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join("") || "?"; }
  // Ce que le kiné a déjà vu : date d'ouverture de chaque fiche, sur ce téléphone
  function seenGet() { try { return JSON.parse(localStorage.getItem("kf-seen") || "{}") || {}; } catch (e) { return {}; } }
  function seenSet(pid) { var s = seenGet(); s[pid] = Date.now(); try { localStorage.setItem("kf-seen", JSON.stringify(s)); } catch (e) {} }
  function fresh(p) { var t = seenGet()[p.id] || 0; return (p.qdone || []).filter(function (x) { return (x.tf || 0) > t; }); }
  function flags(p) {
    var w = (p.maison || [])[0], w2 = (p.maison || [])[1], today = iso();
    var pain = !!(w && w.dou != null && (w.dou >= 5 || (w2 && w2.dou != null && w.dou - w2.dou >= 2)));
    var due = !!(p.next && p.next <= today);
    return { pain: pain, due: due, today: p.next === today, w: w };
  }
  // Hôpital : ce que les patients ont déclaré ce matin (gêne, humeur, marche), pour adapter la séance de groupe
  var ZL = { dos: "Dos", bas: "Jambes ou genoux", haut: "Épaules ou bras", fatigue: "Fatigué·e" }, ML = { 1: "humeur pas top", 2: "humeur moyenne", 3: "humeur bonne" };
  // Messages envoyés par les patients : « non lus » tant que la fiche n'a pas été ouverte
  function mseenGet() { try { return JSON.parse(localStorage.getItem("kf-msgseen") || "{}") || {}; } catch (e) { return {}; } }
  function mseenSet(pid) { var s = mseenGet(); s[pid] = Date.now(); try { localStorage.setItem("kf-msgseen", JSON.stringify(s)); } catch (e) {} }
  function unread(p) { var t = mseenGet()[p.id] || 0; return (p.msgs || []).filter(function (m) { return (m.t || 0) > t; }); }
  function hm(t) { var d = new Date(t); return d.getDate() + "/" + (d.getMonth() + 1) + " " + d.getHours() + "h" + ("0" + d.getMinutes()).slice(-2); }
  function msgsHtml() {
    var M = (C && C.msgs) || [];
    if (!M.length) return "";
    return "<div class='su-card kcb-msgs'><div class='su-card-h'><b>Messages du patient</b><span>" + M.length + "</span></div>" +
      M.slice(0, 6).map(function (m) { return "<div class='kcb-msg'><span>" + esc(hm(m.t)) + "</span><b>" + esc(m.txt) + "</b></div>"; }).join("") + "</div>";
  }
  // Cabinet : qui vient aujourd'hui, avec ce qu'ils ont dit ou fait depuis la dernière fois
  function avant(rows) {
    var today = iso(), C0 = rows.filter(function (p) { return p.parcours !== "hopital"; });
    var sel = C0.filter(function (p) { return p.next === today || unread(p).length || (p.ce && (+p.ce.pain >= 5)); });
    if (!sel.length) return "";
    sel.sort(function (a, b) { return (b.next === today) - (a.next === today); });
    var lines = sel.map(function (p) {
      var f = flags(p), c = p.ce || {}, bits = [], u = unread(p), warn = f.pain || (c.pain != null && +c.pain >= 5) || u.length;
      if (p.next === today) bits.push("rendez-vous aujourd'hui");
      if (c.pain != null && c.pain !== "") bits.push("douleur " + c.pain + "/10 ce matin");
      if (f.pain) bits.push("douleur " + KP.fmt(f.w.dou) + "/10 à la maison");
      else if (f.w && !c.pain) bits.push(f.w.n + " séance" + (f.w.n > 1 ? "s" : "") + " cette semaine");
      if (u.length) bits.push(u.length > 1 ? u.length + " messages" : "message");
      var prev = u.length ? "<small>« " + esc(String(u[0].txt).slice(0, 90)) + (String(u[0].txt).length > 90 ? "…" : "") + " »</small>" : "";
      return "<button class='kcb-mrow kcb-mrow2" + (warn ? " warn" : "") + "' onclick='KineCabinet.fiche(" + q(p.id) + ")'><i>" + esc(initials(p.alias)) + "</i><b>" + esc(p.alias || "Patient") + "</b><span>" + esc(bits.join(" · ")) + "</span>" + prev + "</button>";
    }).join("");
    return "<div class='kcb-mat'><div class='kcb-mat-h'><b>Avant ton rendez-vous</b><span>" + sel.length + " patient" + (sel.length > 1 ? "s" : "") + "</span></div>" + lines + "</div>";
  }
  function matin(rows) {
    var H = rows.filter(function (p) { return p.parcours === "hopital"; });
    if (!H.length) return "";
    var tally = {}, ans = 0, low = 0, walk = 0;
    var lines = H.map(function (p) {
      var c = p.ce, z = c && c.zone, bits = [];
      if (c) ans++;
      if (z && ZL[z]) { tally[z] = (tally[z] || 0) + 1; bits.push(ZL[z]); } else if (z === "bien") bits.push("Tout va bien");
      if (c && c.pre) { bits.push(ML[c.pre] || ""); if (c.pre === 1) low++; }
      if (c && c.walk) { bits.push("a marché"); walk++; }
      var u = unread(p); if (u.length) bits.push(u.length > 1 ? u.length + " messages" : "message");
      var warn = z && ZL[z] || (c && c.pre === 1) || u.length;
      return "<button class='kcb-mrow" + (warn ? " warn" : "") + (c ? "" : " none") + "' onclick='KineCabinet.fiche(" + q(p.id) + ")'><i>" + esc(initials(p.alias)) + "</i><b>" + esc(p.alias || "Patient") + "</b><span>" + (bits.length ? esc(bits.filter(Boolean).join(" · ")) : "Pas encore répondu") + "</span></button>";
    }).join("");
    var chips = Object.keys(ZL).filter(function (k) { return tally[k]; }).map(function (k) { return "<em>" + tally[k] + " " + esc(ZL[k].toLowerCase()) + "</em>"; }).join("") + (low ? "<em>" + low + " humeur pas top</em>" : "");
    return "<div class='kcb-mat'><div class='kcb-mat-h'><b>Ce matin à l'hôpital</b><span>" + ans + "/" + H.length + " ont répondu</span></div>" +
      (chips ? "<div class='kcb-mat-c'>" + chips + "</div>" : (ans ? "<div class='kcb-mat-c'><em>Rien à signaler</em></div>" : "")) + lines +
      "<button class='kcb-svc' onclick='KineCabinet.service()'><span><b>Bilan pour le service</b><em>4 semaines, chiffres anonymes, à imprimer</em></span><i>›</i></button></div>";
  }
  /* ── Nouvel espace kiné (maquettes M5-M7 validées) : version d'essai, réglage kf-pro-v2 = "1".
     Statuts calculés seulement avec les données déjà reçues (arbitrage du 19/12) : on ne pose aucun diagnostic. ── */
  function proOn() { try { return localStorage.getItem("kf-pro-v2") === "1" && !!window.KinePro; } catch (e) { return false; } }
  function proSet(v) { try { localStorage.setItem("kf-pro-v2", v ? "1" : "0"); } catch (e) {} list(); }
  function daysSince(d) { if (!d) return Infinity; var p = String(d).slice(0, 10).split("-"); return Math.round((Date.now() - new Date(+p[0], +p[1] - 1, +p[2], 12).getTime()) / 864e5); }
  function proStatus(p) {
    var w = (p.maison || [])[0], w2 = (p.maison || [])[1], c = p.ce || {}, today = iso(), u = unread(p);
    var cp = c.pain != null && c.pain !== "" ? +c.pain : null;
    var maj = p.maj && p.maj.seconds ? new Date(p.maj.seconds * 1000) : null, majD = maj ? iso(maj) : null;
    if (cp != null && cp >= 7) return ["À revoir", "Douleur " + cp + "/10 ce matin", today];
    if (w && w.dou != null && w.dou >= 7) return ["À revoir", "Douleur " + KP.fmt(w.dou) + "/10 en moyenne à la maison", w.der || today];
    if (w && w2 && w.dou != null && w2.dou != null && w.dou - w2.dou >= 2) return ["À revoir", "Douleur en hausse à la maison (" + KP.fmt(w2.dou) + " puis " + KP.fmt(w.dou) + "/10)", w.der || today];
    var last = w && w.der, recent = (cp != null) || (majD && daysSince(majD) < 7);
    if (!w && cp == null) return ["Pas de nouvelles", p.membres ? "Aucune donnée reçue pour l'instant" : "Téléphone pas encore relié", majD || ""];
    if (daysSince(last) >= 7 && recent) return ["Suivi à vérifier", "Aucune séance depuis " + (isFinite(daysSince(last)) ? daysSince(last) + " jours" : "le début"), last || ""];
    if (daysSince(last) >= 7) return ["Pas de nouvelles", "Aucune donnée depuis " + (isFinite(daysSince(last)) ? daysSince(last) + " jours" : "longtemps"), last || ""];
    return ["Suit son programme", (w ? w.n + " séance" + (w.n > 1 ? "s" : "") + " cette semaine" : "") + (w && w.dou != null ? ", douleur " + KP.fmt(w.dou) + "/10" : ""), last || ""];
  }
  function proData(rows) {
    var today = iso(), tasks = [];
    D.forEach(function (d, i) { tasks.push({ id: "dem" + i, patientId: "", name: (d.prenom || "") + " " + String(d.nom || "").charAt(0) + ".", status: "Nouvelle demande", date: dfr(today), reason: "Demande d'accès", action: "Voir la demande" }); });
    var patients = rows.map(function (p) {
      var P = KP.get(p.parcours), st = proStatus(p), f = flags(p), u = unread(p);
      var o = { id: p.id, name: p.alias || "Patient", group: p.parcours === "hopital" ? "Hôpital" : "Cabinet", condition: P ? P.nom : "Parcours à choisir",
        status: st[0], reason: st[1], date: st[2] ? dfr(st[2]) : "", stage: P ? "Étape " + ((p.etape || 0) + 1) + " sur " + P.etapes.length : "", total: P ? P.etapes.length : 0, step: (p.etape || 0) + 1,
        action: f.due ? "Faire le bilan" : u.length ? "Lire le message" : "Voir tout le dossier", follow: [], program: [], reports: [] };
      // Fiche (M7) : ce qui est déjà connu dans la liste ; chaque ligne ouvre la partie correspondante de la fiche complète
      var w = (p.maison || [])[0], c = p.ce || {};
      o.follow.push({ id: "maison", title: "Séances à la maison", detail: w ? w.n + " cette semaine" + (w.dou != null ? ", douleur moyenne " + KP.fmt(w.dou) + "/10" : "") : "Rien reçu cette semaine" });
      if (c.pain != null && c.pain !== "" && !/ce matin/i.test(st[1])) o.follow.push({ id: "fiche", title: "Douleur ce matin", detail: c.pain + "/10" });
      if (u.length) o.follow.push({ id: "fiche", title: "Message non lu", detail: String(u[0].txt).slice(0, 80) });
      o.program.push({ id: "maison", title: "Exercices à la maison", detail: p.exos && p.exos.length ? p.exos.length + " exercice" + (p.exos.length > 1 ? "s" : "") + (p.exosD ? ", envoyés le " + dfr(p.exosD) : "") : "Aucune séance envoyée" });
      if (P) o.program.push({ id: "etapes", title: "Étape " + ((p.etape || 0) + 1) + " sur " + P.etapes.length, detail: (P.etapes[p.etape || 0] || {}).nom || "" });
      o.reports.push({ id: "bilans", title: "Bilans", detail: p.next ? "Prochain le " + dfr(p.next) : "Aucun bilan prévu" });
      if ((p.qdone || []).length) o.reports.push({ id: "quest", title: "Questionnaires", detail: p.qdone.length + " réponse" + (p.qdone.length > 1 ? "s" : "") });
      o._do = f.due ? "bilan" : "fiche";
      if (st[0] === "À revoir") tasks.push({ id: "rev-" + p.id, patientId: p.id, name: o.name, status: st[0], date: o.date, reason: st[1], action: "Ouvrir la fiche" });
      else if (f.due) tasks.push({ id: "bil-" + p.id, patientId: p.id, name: o.name, status: "Bilan prévu", date: dfr(p.next), reason: f.today ? "Bilan aujourd'hui" : "Bilan en retard", action: "Faire le bilan" });
      if (u.length) tasks.push({ id: "msg-" + p.id, patientId: p.id, name: o.name, status: "Message", date: dfr(iso(new Date(u[0].t))), reason: "« " + String(u[0].txt).slice(0, 60) + (String(u[0].txt).length > 60 ? "…" : "") + " »", action: "Lire le message" });
      return o;
    });
    return { date: dfr(today), tasks: tasks, patients: patients };
  }
  const proDrafts = new Map();
  function proEditor(pid, render) {
    if (!isKine()) return;
    const uid=fbUser.uid, token=closedN;
    view="fiche"; loading();
    const version=showN;
    const active=()=>isKine() && fbUser.uid===uid && closedN===token && sheetOpen();
    fbCab.get(pid).then(p=>{
      if (!active() || version!==showN) return;
      if (!p || p.id!==pid) return open();
      C=p; sel=null; sub=null; exEdit=false;
      show("<div id='ka2-editor' style='height:100%;min-height:0'></div>");
      const host=$("ka2-editor");
      render(host,p,()=>active() && C===p && host.isConnected,uid);
    },err=>{if(active() && version===showN) fail(err);});
  }
  function proBilan(host,p,current,uid) {
    const path=KP.get(p.parcours), side=p.cote==="G"?"left":"right";
    if (!path || !["G","D"].includes(p.cote)) return bilan();
    const stage=path.etapes[p.etape||0];
    const measures=path.mes.filter(k=>KP.M[k].s && !KP.M[k].n && !KP.M[k].ch).map(k=>{
      const def=KP.M[k], goal=stage && stage.obj.find(o=>o.a && o.a.m===k);
      return {key:k,name:def.l,unit:def.u||"",goal:goal?goal.t:"",left:null,right:null};
    });
    if (!measures.length) return bilan();
    const draftKey=patient=>JSON.stringify([uid,patient.id,patient.parcours,patient.cote,patient.etape,iso()]);
    const key=draftKey(p);
    const draft=proDrafts.get(key)||{measures,side};
    KinePro.assessment(host,{id:p.id,name:p.alias,tracked:side},draft,{
      draft:(id,x)=>{if(current())proDrafts.set(key,x);},
      back:()=>{if(current())open();},
      complete:()=>{if(current())bilan();},
      save:async(id,x)=>{
        if(!current() || id!==p.id) throw Error("Dossier fermé");
        const values={}, other=side==="left"?"right":"left";
        x.measures.forEach(m=>{
          const v={};
          if(Number.isFinite(m[side]))v.a=m[side];
          if(Number.isFinite(m[other]))v.s=m[other];
          if(Object.keys(v).length)values[m.key]=v;
        });
        if(!Object.keys(values).length){say("Aucune mesure saisie.");throw Error("Bilan vide");}
        // Ne pas attribuer une mesure à un côté ou une étape modifiés depuis l’ouverture.
        const fresh=await fbCab.get(id);
        if(!current()) throw Error("Dossier fermé");
        if(!fresh || draftKey(fresh)!==key){
          proDrafts.delete(key);
          open();
          say("Dossier ou date modifiés. Bilan non enregistré, rouvre la fiche.");
          return;
        }
        bilanEdit=null; PHOTOS=[];
        return saveBilan(values,()=>proDrafts.delete(key));
      }
    });
  }
  function proCompose(host,p,current) {
    const signature=x=>JSON.stringify([x.exos,x.exosR,x.exosNextR,x.exosD,x.exosAt,x.exosNext,x.exosFrom,x.exosAtN]);
    const original=signature(p);
    const pending=p.exosNext && p.exosFrom>iso();
    const items=(p.exosNext && p.exosFrom<=iso()?p.exosNext:p.exos||[]).map(name=>({name}));
    const prior=p.exosNext && !pending?p.exosFrom:p.exosD;
    KinePro.composer(host,{name:p.alias,id:p.id},{
      items,replaceDate:prior?dfr(prior):"",hasCurrent:!!items.length,pending:pending?p.exosFrom:""
    },{
      catalog:KineBiblio.all().map(x=>({name:x.name})),
      back:open,today:iso,
      send:async(id,out)=>{
        if(!current() || id!==p.id) throw Error("Dossier fermé");
        const names=out.items.map(x=>x.name);
        if(!names.length || names.length>10 || new Set(names).size!==names.length ||
          names.some(n=>!KineBiblio.find(n))) {
          say("Vérifie la liste des exercices."); throw Error("Liste invalide");
        }
        const fresh=await fbCab.get(id);
        if(!current() || !fresh || original!==signature(fresh)) {
          if(current()) say("La séance a changé. Rouvre le dossier.");
          throw Error("Séance modifiée");
        }
        if(out.scheduled && !(out.at>iso())) throw Error("Date passée");
        sel=names; WHEN=out.scheduled?out.at:null;
        return sendExos();
      }
    });
  }
  function proAction(type, pid, line) {
    if (type === "task" && /^dem/.test(line || "")) return demandes();
    if (type === "task" && /^bil-/.test(line || "")) return bilanFor(pid);
    if (type === "review") { var R0 = (L || []).filter(function (x) { return x.id === pid; })[0]; if (R0 && flags(R0).due) return bilanFor(pid); return fiche(pid); }
    if (type === "open" && line) return ficheGo(pid, line);
    if (type === "assess") return proEditor(pid,proBilan);
    if (type === "compose") return proEditor(pid,proCompose);
    if (type === "library") return window.KineBiblio && KineBiblio.open ? KineBiblio.open("") : null;
    if (type === "settings") return proSet(false);
    if (type === "defer") return say("Rappel reporté à demain");
    if (pid) return fiche(pid);
  }
  // Ouvre la fiche complète directement sur la bonne partie (étapes, séances à la maison, bilans, questionnaires)
  function ficheGo(pid, part) {
    if (part === "quest") return fiche(pid, "quest");
    if (part === "fiche") return fiche(pid);
    view = "fiche"; loading(); seenSet(pid);
    fbCab.get(pid).then(function (p) { if (!p) { open(); return; } C = p; sel = null; exEdit = false; dueExos();
      if (part === "etapes") etapes(); else if (part === "maison") maison(); else if (part === "bilans") bilans(); else ficheView(); }, fail);
  }
  function proList(rows) {
    show("<div id='kpro-host'></div>" +
      "<button class='kcb-fab' onclick='KineCabinet.nouveau()' aria-label='Nouveau patient'>" + ICON.plus + "</button>", null, "list");
    const host=$("kpro-host");
    // La réponse distante peut arriver après une interaction avec la liste en cache.
    // Garder la recherche, la fiche ou l’onglet choisi jusqu’à la prochaine ouverture.
    function keepView(){ if(view==="list") view="proActive"; }
    host.addEventListener("click",keepView,true);
    host.addEventListener("input",keepView,true);
    KinePro.dashboard(host, proData(rows), proAction);
  }
  function list() {
    var rows = (L || []).slice().sort(function (a, b) { return (b.maj && b.maj.seconds || 0) - (a.maj && a.maj.seconds || 0); });
    var F = rows.map(function (p) { return flags(p); });
    if (proOn()) return proList(rows);
    var nPain = F.filter(function (f) { return f.pain; }).length, nDue = F.filter(function (f) { return f.due; }).length;
    var html = head("Mes patients");
    if (window.KinePro) html += "<button class='v2-row kcb-try' onclick='KineCabinet.proSet(true)'><b>Essayer le nouvel espace kiné</b><span>›</span></button>";
    if (window.KineRole && KineRole.role() !== "kine") html += "<div class='kcb-ok kcb-setk'><span>Ouvrir directement l'espace kiné à chaque lancement sur ce téléphone ?</span><button class='kcb-mode' onclick='KineCabinet.setKine()'>Oui</button></div>";
    if (D.length) html += "<button class='kcb-dem' onclick='KineCabinet.demandes()'><i>" + D.length + "</i><span><b>" + (D.length > 1 ? "Nouvelles demandes d'accès" : "Nouvelle demande d'accès") + "</b><span>" + esc(D.slice(0, 3).map(function (d) { return d.prenom + " " + String(d.nom || "").charAt(0) + "."; }).join(", ")) + "</span></span>" + ICON.next + "</button>";
    html += "<div class='kcb-stats'><div><b>" + rows.length + "</b><span>patient" + (rows.length > 1 ? "s" : "") + " suivi" + (rows.length > 1 ? "s" : "") + "</span></div><div><b>" + nDue + "</b><span>bilan" + (nDue > 1 ? "s" : "") + " à faire</span></div><div class='" + (nPain ? "warn" : "") + "'><b>" + nPain + "</b><span>douleur en hausse</span></div></div>";
    // nouvelles réponses des patients depuis la dernière ouverture de leur fiche
    var NR = rows.filter(function (p) { return fresh(p).length; });
    if (NR.length) html += "<div class='kcb-news'><b>" + (NR.length > 1 ? NR.length + " patients ont répondu" : "Un patient a répondu") + "</b>" + NR.slice(0, 4).map(function (p) {
      var x = fresh(p); return "<button onclick='KineCabinet.fiche(" + q(p.id) + ",\"quest\")'><span>" + esc(p.alias || "Patient") + "</span><em>" + esc(x.map(function (y) { return window.KineQuest && KineQuest.Q[y.q] ? KineQuest.Q[y.q].nom + " : " + KineQuest.fmt(y.q, y.score) : y.q; }).join(" · ")) + "</em><i>›</i></button>"; }).join("") + "</div>";
    html += avant(rows) + matin(rows);
    html += "<div class='kcb-filt'>" + [["tous", "Tous"], ["auj", "Bilan aujourd'hui"], ["surv", "À surveiller"]].map(function (f) { return "<button class='" + (filt === f[0] ? "on" : "") + "' onclick='KineCabinet.filter(\"" + f[0] + "\")'>" + f[1] + "</button>"; }).join("") + "</div>";
    var shown = rows.filter(function (p, i) { return filt === "tous" || (filt === "auj" && F[i].due) || (filt === "surv" && (F[i].pain || F[i].due)); });
    if (rows.length > 5) html += "<input class='kcb-in kcb-psearch' type='search' id='kcb-ps' placeholder='Chercher un patient' oninput='KineCabinet.psearch(this.value)' aria-label='Chercher un patient'>";
    if (!rows.length) html += "<div class='kf-note'>Aucun patient pour l'instant. Crée une fiche avec le bouton +, ou accepte une demande d'accès : le téléphone du patient se relie à sa fiche.</div>";
    else if (!shown.length) html += "<div class='kf-note'>Personne dans ce filtre.</div>";
    var isH = function (p) { return p.parcours === "hopital"; }, nH = rows.filter(isH).length, lastG = "";
    if (nH) shown = shown.filter(isH).concat(shown.filter(function (p) { return !isH(p); }));
    html += shown.map(function (p) {
      var P = KP.get(p.parcours), n = P ? P.etapes.length : 0, e = (p.etape || 0) + 1, f = flags(p);
      var sub = (P ? P.nom : "Parcours à choisir") + (p.cote && p.cote !== "2" ? ", " + (p.cote === "D" ? "droit" : "gauche") : "");
      var info = f.pain ? "douleur " + KP.fmt(f.w.dou) + "/10 à la maison" : f.due ? "bilan prévu" + (f.today ? " aujourd'hui" : "") : f.w ? f.w.n + " séance" + (f.w.n > 1 ? "s" : "") + " cette semaine" : "";
      var nr = fresh(p).length;
      var gn = isH(p) ? "Hôpital" : "Cabinet", hd = nH && gn !== lastG ? "<div class='kcb-grp'><span>" + gn + "</span><em>" + (isH(p) ? nH : rows.length - nH) + "</em></div>" : ""; lastG = gn;
      return hd + "<button data-n='" + esc(nrm((p.alias || "") + " " + (P ? P.nom : ""))) + "' class='kcb-pat" + (f.pain ? " warn" : "") + "' onclick='KineCabinet.fiche(" + q(p.id) + ")'><i>" + esc(initials(p.alias)) + "</i><div><b>" + esc(p.alias || "Patient") + (nr ? " <u class='kcb-new'>" + (nr > 1 ? nr + " réponses" : "réponse") + "</u>" : "") + "</b><span>" + esc(sub + (info ? " · " + info : "")) + (p.membres === 0 ? " <u class='kcb-nr'>pas relié</u>" : "") + "</span></div>" +
        (P ? "<em>Étape " + e + "/" + n + "</em>" : "") + "</button>";
    }).join("");
    var tee = window.KineAvatar && KineAvatar.shirt ? KineAvatar.shirt() : null;
    html += "<button class='v2-row kcb-tee' onclick='KineCabinet.tee()'><b>T-shirt de Yass</b><span>" + esc(tee ? (tee[0] + " " + tee[1]).trim() : "Neutre : « Coach Yass »") + " ›</span></button>";
    show(html + "<button class='kcb-fab' onclick='KineCabinet.nouveau()' aria-label='Nouveau patient'>" + ICON.plus + "</button>", null, "list");
  }
  function filter(f) { filt = f; list(); }
  function psearch(t) { t = nrm(t).trim(); [].forEach.call(sheet().querySelectorAll(".kcb-pat"), function (b) { b.style.display = !t || (b.getAttribute("data-n") || "").indexOf(t) >= 0 ? "" : "none"; }); }
  // Le nom imprimé sur le t-shirt de Yass : sur ce téléphone, et sur celui de chaque patient (recopié sur sa fiche)
  function tee() {
    var t = (window.KineAvatar && KineAvatar.shirt && KineAvatar.shirt()) || ["", ""];
    var html = top("KineCabinet.open()", "T-shirt de Yass") +
      "<div><div class='kf-h1 kcb-h1'>Ton nom sur son t-shirt</div><div class='kf-sub'>Tes patients reliés verront Yass avec ton nom, dès la prochaine mise à jour de leur fiche. Laisse vide pour le t-shirt neutre « Coach Yass ».</div></div>" +
      "<label class='kcb-field'><span class='kcb-lab'>Prénom</span><input class='kcb-in' id='kcb-tee1' maxlength='14' value='" + esc(t[0] || "") + "' placeholder='Par exemple : Yasser'></label>" +
      "<label class='kcb-field'><span class='kcb-lab'>Nom</span><input class='kcb-in' id='kcb-tee2' maxlength='14' value='" + esc(t[1] || "") + "' placeholder='Par exemple : Ladraa'></label>";
    show(html, "<button class='seq-btn-main' onclick='KineCabinet.teeSave()'>Enregistrer</button><button class='seq-btn-secondary' onclick='KineCabinet.teeSave(1)'>T-shirt neutre</button>");
  }
  function teeSave(neutral) {
    var a = neutral ? "" : ($("kcb-tee1").value || "").trim(), b = neutral ? "" : ($("kcb-tee2").value || "").trim();
    var t = a || b ? [a.slice(0, 14), b.slice(0, 14)] : null;
    if (window.KineAvatar && KineAvatar.setShirt) KineAvatar.setShirt(t);
    loading("Envoi à tes patients…");
    (fbCab.teeAll ? fbCab.teeAll(t) : Promise.resolve()).then(function () {
      say(t ? "C'est enregistré : Yass porte ton nom, chez tous tes patients." : "Yass porte le t-shirt neutre, chez tous tes patients."); open();
    }, fail);
  }
  function setKine() { try { localStorage.setItem("kf-role", "kine"); } catch (e) {} list(); }

  /* ════════ Demandes d'accès ════════ */
  function demandes() {
    if (!isKine()) { open(); return; }
    loading();
    fbCab.demandes().then(function (rows) {
      D = rows; nDem = rows.length;
      var html = head("Demandes", "Patients sans code") + pushCard();
      if (!rows.length) html += "<div class='kgd-empty'><b>Aucune demande</b><span>Un patient qui n'a pas de code peut demander un accès depuis l'appli, avec son prénom et son nom. La demande arrive ici.</span></div>";
      html += rows.map(function (d) {
        var t = d.t && d.t.toDate ? d.t.toDate() : null;
        return "<button class='kcb-pat' onclick='KineCabinet.accept(" + q(d.id) + ")'><i>" + esc(initials(d.prenom + " " + d.nom)) + "</i><div><b>" + esc(d.prenom + " " + d.nom) + "</b><span>" + esc([t ? "Le " + t.getDate() + " " + MOIS[t.getMonth()] : "", d.msg ? "« " + d.msg + " »" : ""].filter(Boolean).join(" · ")) + "</span></div><em>Voir</em></button><div class='kcb-two2'><button class='kcb-pick' onclick='KineCabinet.accept(" + q(d.id) + ")'><b>Patient du cabinet</b><span>Je choisis un bilan</span></button><button class='kcb-pick hop kcb-hopq' onclick='KineCabinet.acceptHopital(" + q(d.id) + ")'><b>Patient de l'hôpital</b><span>Sport adapté, en un geste</span></button></div>";
      }).join("");
      html += "<p class='kcb-hint'>Les noms complets ne sont visibles que par toi. Une demande est effacée dès que tu l'acceptes ou la refuses, et au bout de 30 jours sinon.</p>";
      show(html, null, "demandes");
    }, fail);
  }
  /* Notification sur ce téléphone à chaque nouvelle demande (envoyée par le robot GitHub, sans nom) */
  function pst() { try { return JSON.parse(localStorage.getItem("kf-kpush") || "null") || {}; } catch (e) { return {}; } }
  function pushCard() {
    var on = !!pst().on;
    return "<div class='su-card khb-acc'><div><b>" + (on ? "Notifications activées" : "Être prévenu des demandes") + "</b><span>" + (on ? "Ce téléphone reçoit une notification à chaque nouvelle demande, sans le nom du patient." : "Une notification sur ce téléphone à chaque nouvelle demande d'accès.") + "</span><span id='kcb-pmsg' class='kcb-pmsg'></span></div>" +
      "<button class='kcb-mode' onclick='KineCabinet.push(" + (on ? 0 : 1) + ")'>" + (on ? "Désactiver" : "Activer") + "</button></div>";
  }
  function b64u8(b64) { var pad = "=".repeat((4 - b64.length % 4) % 4), raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/")), o = new Uint8Array(raw.length); for (var i = 0; i < raw.length; i++) o[i] = raw.charCodeAt(i); return o; }
  async function push(on) {
    var m = $("kcb-pmsg"), say = function (t) { if (m) m.textContent = t; };
    try {
      if (!on) { var s0 = pst(); if (s0.id) await fbCab.pushDel(s0.id); localStorage.setItem("kf-kpush", JSON.stringify({ on: false })); demandes(); return; }
      if (!("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)) { say("Ce téléphone ne permet pas les notifications depuis l'appli."); return; }
      if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !((window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone)) { say("Sur iPhone, ouvre l'appli depuis son icône sur l'écran d'accueil pour activer les notifications."); return; }
      var perm = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
      if (perm !== "granted") { say("Les notifications sont bloquées dans les réglages du téléphone."); return; }
      say("Activation…");
      var k = localStorage.getItem("kf-push-key") || (window.fbPushKey ? await fbPushKey() : null);
      if (!k) { say("L'envoi des notifications n'est pas encore prêt. Réessaie plus tard."); return; }
      var reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u8(k) });
      var j = sub.toJSON(), buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(j.endpoint));
      var id = Array.from(new Uint8Array(buf)).map(function (b) { return ("0" + b.toString(16)).slice(-2); }).join("").slice(0, 40);
      await fbCab.pushSave(id, { endpoint: j.endpoint, keys: { p256dh: j.keys.p256dh, auth: j.keys.auth } });
      localStorage.setItem("kf-kpush", JSON.stringify({ on: true, id: id }));
      demandes();
    } catch (e) { console.error(e); say("L'activation n'a pas marché. Vérifie ta connexion et réessaie."); }
  }
  function accept(uid) {
    var d = D.filter(function (x) { return x.id === uid; })[0]; if (!d) { demandes(); return; }
    draft = { alias: (d.prenom + " " + String(d.nom || "").charAt(0).toUpperCase() + ".").slice(0, 24), parcours: "", cote: "D", date0: iso(), opts: {}, uid: uid, full: d.prenom + " " + d.nom, msg: d.msg };
    PO = false; PZ = "";
    form(null);
  }
  function refuse(uid) {
    KinePanneau.demander({ t: "Refuser cette demande ?", p: "Le patient verra qu'elle n'a pas été acceptée.", oui: "Refuser", danger: 1 }).then(function (ok) { if (ok) { loading(); fbCab.refuse(uid).then(demandes, fail); } });
  }

  /* ════════ Bilan rapide : choisir le patient ════════ */
  function bilanPick() {
    if (!isKine()) { open(); return; }
    var go = function () {
      var rows = (L || []).slice().sort(function (a, b) { var fa = flags(a).due ? 0 : 1, fb = flags(b).due ? 0 : 1; return fa - fb || String(a.alias).localeCompare(String(b.alias)); });
      var html = head("Bilan", "Choisis le patient");
      html += rows.length ? rows.map(function (p) { var P = KP.get(p.parcours), f = flags(p); return "<button class='kcb-pat' onclick='KineCabinet.bilanFor(" + q(p.id) + ")'><i>" + esc(initials(p.alias)) + "</i><div><b>" + esc(p.alias) + "</b><span>" + esc((P ? P.nom : "") + (f.due ? " · bilan prévu" : "")) + "</span></div><em>Bilan</em></button>"; }).join("")
        : "<div class='kf-note'>Aucun patient pour l'instant.</div>";
      show(html, null, "bilan");
    };
    if (L) go(); else { loading(); fbCab.list().then(function (r) { L = r; go(); }, fail); }
  }
  function bilanFor(pid) { loading(); fbCab.get(pid).then(function (p) { C = p; sel = null; bilan(); }, fail); }

  /* ════════ Nouveau patient / réglages ════════ */
  function nouveau(fromGuide) {
    draft = draft && fromGuide ? draft : { alias: "", parcours: fromGuide || "", cote: "D", date0: iso(), opts: {} };
    if (fromGuide) draft.parcours = fromGuide; PO = false; PZ = "";
    form(null);
  }
  function reglages() { draft = { alias: C.alias, parcours: C.parcours, cote: C.cote || "D", date0: C.date0 || iso(), opts: Object.assign({}, C.opts || {}), ref: C.ref || "" }; PO = false; PZ = ""; form(C.id); }
  var PZ = "", PO = false;   // zone du corps regardée ; liste des parcours rouverte
  function pzone(z) { PZ = z; var i = sheet().querySelector(".kcb-psearch"); if (i) i.value = ""; pfilter(""); }
  function pautre() { PO = true; formVue(); }
  function formVue() { var y = sheet().scrollTop; form(formPid); sheet().scrollTop = y; }
  function form(pid) {
    formPid = pid;
    var d = draft, P = KP.get(d.parcours);
    if (!PZ) PZ = P && P.zone !== "hopital" ? P.zone : "genou";
    var rangP = function (id) { var X = KP.P[id]; return "<button type='button' class='kpg-p' data-zi='" + X.zone + "' data-z='" + esc((KP.ZONES.filter(function (z) { return z[0] === X.zone; })[0] || ["", ""])[1]) + "'" + (X.zone === PZ ? "" : " hidden") + " onclick='KineCabinet.set(\"parcours\"," + q(id) + ")'><span class='kpg-pi'>" + KineProg.image(X.ref) + "</span><span><b>" + esc(X.nom) + "</b><small>" + X.etapes.length + " étapes</small></span><em aria-hidden='true'>›</em></button>"; };
    var choix = "<input class='kcb-in kcb-psearch' type='search' placeholder='Chercher : lombalgie, épaule, LCA…' oninput='KineCabinet.pfilter(this.value)' aria-label='Chercher un parcours'>" +
      "<div class='kst-z' role='tablist' aria-label='Zone du corps'>" + KP.ZONES.filter(function (z) { return z[0] !== "hopital"; }).map(function (z) { return "<button type='button' role='tab' aria-selected='" + (z[0] === PZ) + "' data-zi='" + z[0] + "' onclick='KineCabinet.pzone(" + q(z[0]) + ")'>" + esc(z[1]) + "</button>"; }).join("") + "</div>" +
      "<div class='kst-pl'>" + KP.ORDER.filter(function (id) { return KP.P[id].zone !== "hopital"; }).map(rangP).join("") + "</div><p class='kcb-hint kst-0' hidden>Aucun parcours avec ce mot. Essaie la zone du corps.</p>" +
      "<button type='button' class='kcb-link' onclick='KineCabinet.guide(\"new\")'>Pas de diagnostic ? Ouvrir le guide d'orientation</button>";
    var opts = P && P.opts ? P.opts.map(function (o) {
      return "<div class='kcb-field'><span class='kcb-lab'>" + esc(o.l) + "</span><div class='kf-chips'>" + o.ch.map(function (c) {
        return "<button type='button' class='" + (d.opts[o.id] === c[0] ? "sel" : "") + "' onclick='KineCabinet.opt(" + q(o.id) + "," + q(c[0]) + ")'>" + esc(c[1]) + "</button>"; }).join("") + "</div></div>";
    }).join("") : "";
    var dem = !pid && d.uid;
    var html = top(pid ? "KineCabinet.fiche(" + q(pid) + ")" : dem ? "KineCabinet.demandes()" : "KineCabinet.open()", pid ? "Réglages" : dem ? "Demande d'accès" : "Nouveau patient") +
      (dem ? "<div><div class='kf-h1 kcb-h1'>" + esc(d.full) + "</div>" + (d.msg ? "<div class='kf-sub'>« " + esc(d.msg) + " »</div>" : "") + "</div>" : "<div class='kf-h1 kcb-h1'>" + (pid ? "Modifier la fiche" : "Nouveau patient") + "</div>") +
      "<label class='kcb-field'><span class='kcb-lab'>Pseudonyme ou initiales</span><input class='kcb-in' id='kcb-alias' maxlength='24' value='" + esc(d.alias) + "' placeholder='Par exemple : Samir B.' oninput='KineCabinet.set(\"alias\",this.value,1)'></label>" +
      "<p class='kcb-hint'>" + (dem ? "Le nom complet est effacé dès que tu acceptes : la fiche reste pseudonyme." : "Pas de nom complet : la fiche reste pseudonyme.") + "</p>" +
      "<div class='kcb-field'><span class='kcb-lab'>Patient de l'hôpital ?</span><button type='button' class='kcb-hop" + (d.parcours === "hopital" ? " sel" : "") + "' onclick='KineCabinet.hopital()'><b>Mode hôpital</b><span>Sport adapté, sans bilan articulaire ni côté à choisir</span></button></div>" +
      (P && P.zone === "hopital" ? "" : "<div class='kcb-field'><span class='kcb-lab'>Parcours</span>" + (P && !PO ? "<div class='kpg-p kst-pc'><span class='kpg-pi'>" + KineProg.image(P.ref) + "</span><span><b>" + esc(P.nom) + "</b><small>" + P.etapes.length + " étapes</small></span><button type='button' onclick='KineCabinet.pautre()'>Changer</button></div>" : choix) + "</div>") +
      (P && P.nocote ? "" : "<div class='kcb-field'><span class='kcb-lab'>Côté atteint</span><div class='kf-chips'>" +
        [["D", "Droit"], ["G", "Gauche"], ["2", "Les deux"]].map(function (c) { return "<button type='button' class='" + (d.cote === c[0] ? "sel" : "") + "' onclick='KineCabinet.set(\"cote\"," + q(c[0]) + ")'>" + c[1] + "</button>"; }).join("") + "</div></div>") +
      "<label class='kcb-field' id='kcb-d0f'><span class='kcb-lab'>" + (P && P.d0 ? P.d0 : P && P.op ? "Date de l'opération" : "Date de début") + "</span><input class='kcb-in' type='date' value='" + esc(d.date0) + "' onchange='KineCabinet.set(\"date0\",this.value,1);KineCabinet.set(\"d0ok\",1,1)'></label>" +
      opts +
      (pid ? "<div class='kcb-field'><span class='kcb-lab'>Exercice de référence au cabinet</span><div class='kpg-p kst-pc'><span class='kpg-pi'>" + KineProg.image(d.ref || (P ? P.ref : "")) + "</span><span><b>" + esc(d.ref || (P ? P.ref : "")) + "</b></span><button type='button' onclick='KineCabinet.menuRef()'>Changer</button></div></div>" : "");
    if (dem) html += "<div class='kcb-ok'>" + ICON.ok + "Son téléphone se reliera tout seul : pas de code à donner.</div>";
    var foot = "<button class='seq-btn-main' onclick='KineCabinet.saveForm(" + q(pid) + ")'>" + (pid ? "Enregistrer" : dem ? "Accepter et créer la fiche" : "Créer la fiche et le code") + "</button>" +
      (pid ? "<button class='seq-btn-secondary kcb-danger' onclick='KineCabinet.remove(" + q(pid) + ")'>Supprimer ce patient</button>" : "") +
      (dem ? "<button class='seq-btn-secondary kcb-danger' onclick='KineCabinet.refuse(" + q(d.uid) + ")'>Refuser la demande</button>" : "");
    show(html, foot);
  }
  // Tout le reste de la bibliothèque, en images : zones, pathologies, recherche (kine-progressions.js)
  function autreEx(f) { return "<button type='button' class='kpg-new kcb-autre' onclick='KineCabinet." + f + "()'><i aria-hidden='true'><svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.6' stroke-linecap='round'><circle cx='11' cy='11' r='6.5'/><path d='m20 20-4.2-4.2'/></svg></i><span><b>Un autre exercice</b><small>Toute la bibliothèque en images, par zone ou par pathologie</small></span></button>"; }
  function menuMaison() { KineProg.choisir({ max: 10, sel: function () { return sel || C.exos || []; }, clic: pick, fini: function () { var c = sheet().querySelector(".kcb-choix"); if (c) c.scrollIntoView({ block: "start" }); } }); }
  function menuCab() { KineProg.choisir({ sel: function () { return S.list.map(function (e) { return e.ex; }); }, clic: function (n) { var i = S.list.map(function (e) { return e.ex; }).indexOf(n); if (i >= 0) srm(i); else sadd(n); }, fini: function () { sheet().scrollTop = 0; } }); }
  function menuRef() { KineProg.choisir({ un: 1, titre: "Exercice de référence", sel: function () { return [draft.ref]; }, clic: function (n) { draft.ref = n; reForm(); } }); }
  // On garde la position dans la page : choisir un parcours en bas de liste ne renvoie plus tout en haut
  function reForm() { var y = sheet().scrollTop; form(formPid); sheet().scrollTop = y; }
  // Mode hôpital : un geste règle le parcours « sport adapté » ; pas de côté ni de date d'opération à renseigner
  function hopital() { draft.parcours = "hopital"; draft.opts = {}; draft.cote = "2"; reForm(); }
  function acceptHopital(uid) { accept(uid); if (draft) { draft.parcours = "hopital"; draft.cote = "2"; saveForm(null); } }
  function set(k, v, quiet) { draft[k] = v; if (k === "parcours") { draft.opts = {}; PO = false; } if (!quiet) reForm(); }
  function opt(k, v) { draft.opts[k] = v; reForm(); }
  // Filtre des parcours (35) : on tape « lomb », « épaule », « LCA »…
  function pfilter(t) {   // sans mot : la zone choisie ; avec un mot : toutes les zones
    t = nrm(t).trim(); var n = 0;
    [].forEach.call(sheet().querySelectorAll(".kst-pl .kpg-p"), function (b) { var ok = t ? nrm(b.querySelector("b").textContent + " " + b.getAttribute("data-z")).indexOf(t) >= 0 : b.getAttribute("data-zi") === PZ; b.hidden = !ok; if (ok) n++; });
    [].forEach.call(sheet().querySelectorAll(".kst-z button"), function (b) { b.setAttribute("aria-selected", !t && b.getAttribute("data-zi") === PZ ? "true" : "false"); });
    var v = sheet().querySelector(".kst-0"); if (v) v.hidden = !!n;
  }
  function saveForm(pid) {
    var d = draft;
    if (!String(d.alias || "").trim()) { say("Indique un pseudonyme ou des initiales."); return; }
    if (!d.parcours) { say("Choisis un parcours (ou « Genou, sans diagnostic précis »)."); return; }
    // Patient opéré : la date de l'opération règle J+ et les étapes ; on la fait vérifier une fois si elle est restée à aujourd'hui
    var P0 = KP.get(d.parcours);
    if (!pid && P0 && P0.op && !d.d0ok && d.date0 === iso()) { d.d0ok = 1; var f = $("kcb-d0f"); if (f) { f.classList.add("kcb-check"); f.scrollIntoView({ block: "center", behavior: "smooth" }); } say("Vérifie la date de l'opération : elle est réglée sur aujourd'hui."); return; }
    var data = { alias: String(d.alias).trim().slice(0, 24), parcours: d.parcours, cote: d.cote, date0: d.date0 || iso(), opts: d.opts || {} };
    if (pid) {
      if (d.ref) data.ref = d.ref;
      if (C && C.parcours !== d.parcours) { data.etape = 0; data.done = {}; data.exos = []; }
      fbCab.save(pid, data).then(function () { fiche(pid); }, fail);
    } else {
      data.etape = 0; data.done = {}; data.debut = iso();
      if (d.uid) { loading("Création de la fiche…"); fbCab.accept(d.uid, data).then(function (id) { draft = null; D = D.filter(function (x) { return x.id !== d.uid; }); nDem = D.length; fiche(id); }, fail); return; }
      loading("Création de la fiche…");
      fbCab.create(data).then(function (id) { return fbCab.code(id).then(function () { draft = null; codeView(id, true); }); }, fail);
    }
  }
  function remove(pid) {
    KinePanneau.demander({ t: "Supprimer ce patient ?", p: "Ses bilans et ses séances seront effacés pour toujours.", oui: "Supprimer", danger: 1 }).then(function (ok) { if (ok) { loading("Suppression…"); fbCab.remove(pid).then(open, fail); } });
  }

  /* ════════ Code du patient ════════ */
  function codeView(pid, fresh) {
    var go = function () {
      var c = C.code, exp = C.codeExp && C.codeExp.toDate ? C.codeExp.toDate() : (C.codeExp ? new Date(C.codeExp) : null);
      var valid = c && exp && exp > new Date();
      show(top("KineCabinet.fiche(" + q(pid) + ")", C.alias) +
        "<div class='kf-h1 kcb-h1'>" + (fresh ? "Fiche créée" : "Code du patient") + "</div>" +
        (C.membres ? "<div class='kcb-ok'>" + ICON.ok + "Le téléphone du patient est relié à cette fiche.</div>" : "") +
        (valid ? "<div class='kcb-code' aria-label='Code'>" + c.split("").map(function (x) { return "<b>" + esc(x) + "</b>"; }).join("") + "</div>" +
          "<p class='kf-sub kcb-center'>Valable jusqu'au " + exp.getDate() + " " + MOIS[exp.getMonth()] + ", une seule fois.</p>" +
          "<button class='kcb-share' onclick='KineCabinet.codeShare(" + q(c) + "," + q(exp.getDate() + " " + MOIS[exp.getMonth()]) + ")'>" + ICON_SHARE + "Envoyer le code au patient</button>" : "<div class='kf-note'>Aucun code valable. Crée-en un nouveau pour relier (ou relier à nouveau) le téléphone du patient.</div>") +
        "<div class='su-card'><b>Pour le patient</b><div class='kf-sub'>Dans KinéForce, onglet Mon kiné : « J'ai un code de mon kiné », puis il tape ce code. Il voit alors ses étapes, ses bilans et ses courbes. Il ne peut rien modifier.</div></div>",
        "<button class='seq-btn-main' onclick='KineCabinet.fiche(" + q(pid) + ")'>Ouvrir la fiche</button><button class='seq-btn-secondary' onclick='KineCabinet.newCode(" + q(pid) + ")'>Nouveau code</button>");
    };
    loading(); fbCab.get(pid).then(function (p) { C = p; go(); }, fail);
  }
  // Le code part par message (SMS, WhatsApp, mail) avec le lien de l'appli ; sinon il est copié
  var ICON_SHARE = "<svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7'/><path d='M16 6l-4-4-4 4'/><path d='M12 2v14'/></svg>";
  // L'aide « Comment ça marche » s'ouvre la toute première fois, puis reste repliée pour laisser voir l'étape en cours
  function aideVue() {
    try { if (localStorage.getItem("kf-aide-etapes")) return ""; localStorage.setItem("kf-aide-etapes", "1"); } catch (e) { return ""; }
    return " open";
  }
  function codeShare(c, until) {
    var url = location.origin + location.pathname.replace(/index\.html$/, "");
    var t = "Bonjour, voici ton code pour relier KinéForce à ton suivi au cabinet : " + c + " (valable jusqu'au " + until + ", une seule fois).\nTouche ce lien, le code est déjà rempli, il n'y a plus qu'à valider : " + url + "#code=" + c + "\nSi le lien ne s'ouvre pas : ouvre KinéForce (" + url + "), onglet « Mon kiné », « J'ai un code de mon kiné », et tape le code.";
    if (navigator.share) { navigator.share({ title: "Code KinéForce", text: t }).catch(function () {}); return; }
    var done = function () { say("Message copié : colle-le dans un SMS ou un mail."); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { KinePanneau.demander({ t: "Copie ce message", copie: t, oui: "Fermer" }); });
    else KinePanneau.demander({ t: "Copie ce message", copie: t, oui: "Fermer" });
  }
  function newCode(pid) { loading("Nouveau code…"); fbCab.code(pid).then(function () { codeView(pid); }, fail); }

  /* ════════ Fiche patient ════════ */
  function allB() { return window.KineQuest ? KineQuest.merge(C.bilans, C.quest) : (C.bilans || []); }   // bilans du cabinet + questionnaires remplis par le patient
  function ctx() { return { bilans: allB(), seances: C.seances || [], date0: C.date0 }; }
  function objState(o) {
    var a = o.a ? KP.evalObj(o.a, ctx()) : null, man = !!(C.done && C.done[o.id]);
    return { auto: a, done: man || !!(a && a.ok === true), man: man };
  }
  function keyMetric(P) {
    var k = P.key, B = allB();
    var b = KP.lastWith(B, k.m); if (!b) return null;
    var v = k.lsi ? KP.lsi(b, k.m) : KP.val(b, k.m, "a");
    if (v == null) return null;
    var u = k.lsi ? " %" : (KP.M[k.m].u === "°" ? "°" : " " + KP.M[k.m].u);
    var hist = B.slice().reverse().map(function (x) { var y = k.lsi ? KP.lsi(x, k.m) : KP.val(x, k.m, "a"); return y == null ? null : { d: x.d, v: y }; }).filter(Boolean);
    // prochain seuil : premier objectif de cette mesure, non atteint, à partir de l'étape en cours
    var next = null;
    P.etapes.slice(C.etape || 0).some(function (e) { return e.obj.some(function (o) { if (o.a && o.a.m === k.m && (o.a.lsi || o.a.min || o.a.max != null) && !objState(o).done) { next = { v: o.a.lsi || o.a.min || o.a.max, e: P.etapes.indexOf(e) }; return true; } }); });
    return { v: v, u: u, hist: hist, next: next };
  }
  function fiche(pid, go) {
    view = "fiche"; loading(); seenSet(pid);
    fbCab.get(pid).then(function (p) { if (!p) { open(); return; } C = p; sel = null; DZ = {}; exEdit = false; voirE = null; PL = null; PS = 0; PG = ""; dueExos(); if (go === "quest") questView(); else ficheView(); }, fail);
  }
  function ficheView() {
    var P = KP.get(C.parcours); if (!P) { reglages(); return; }
    var E = Math.min(C.etape || 0, P.etapes.length - 1), et = P.etapes[E];
    var dd = KP.days(C.date0), when = dd == null ? "" : P.op ? "J+" + dd : "Semaine " + (Math.floor(dd / 7) + 1);
    var km = keyMetric(P);
    var bars = P.etapes.map(function (e, i) { return "<i class='" + (i < E ? "done" : i === E ? "now" : "") + "'></i>"; }).join("");
    var states = et.obj.map(objState), nDone = states.filter(function (s) { return s.done; }).length;
    var html = top("KineCabinet.open()", "Mes patients", "<button class='kf-back' onclick='KineCabinet.reglages()' aria-label='Réglages'><svg width='18' height='18' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'><circle cx='5' cy='12' r='1.9'/><circle cx='12' cy='12' r='1.9'/><circle cx='19' cy='12' r='1.9'/></svg></button>") +
      "<div><div class='kf-h1 kcb-h1'>" + esc(C.alias) + "</div><div class='kf-sub'>" + esc(P.long) + (C.cote && C.cote !== "2" ? ", " + (C.cote === "D" ? "droit" : "gauche") : "") + (when ? " · " + when : "") + "</div></div>" +
      // téléphone pas encore relié : le code à envoyer, tout de suite visible
      (!C.membres ? "<button class='kcb-relier' onclick='KineCabinet.code(" + q(C.id) + ")'><span><b>Son téléphone n'est pas encore relié</b><em>Envoie-lui le code pour qu'il reçoive ses exercices</em></span><i aria-hidden='true'>›</i></button>" : "") +
      "<button class='kcb-slab kcb-slab-b' onclick='KineCabinet.etapes()'><div class='kcb-slab-k'><span>" + (C.fin ? "Parcours terminé" : "Étape " + (E + 1) + " sur " + P.etapes.length) + "</span><span>" + nDone + "/" + et.obj.length + " objectifs ›</span></div>" +
        "<div class='kcb-slab-t'>" + esc(et.nom) + "</div><div class='kcb-bars'>" + bars + "</div>" +
        (km ? "<div class='kcb-slab-m'><div><b>" + KP.fmt(km.v) + km.u + "</b><span>" + esc(P.key.l) + "</span></div>" + (km.next ? "<em>Objectif " + km.next.v + (P.key.lsi ? " %" : km.u) + "<br>étape " + (km.next.e + 1) + "</em>" : "") + "</div>"
            : "<div class='kcb-slab-m'><span>Premier bilan à faire</span></div>") + "</button>";
    html += msgsHtml(); mseenSet(C.id);
    // le prochain objectif à atteindre, en une ligne
    var todo = et.obj.filter(function (o, i) { return !states[i].done; });
    if (todo.length && E < P.etapes.length - 1) html += "<button class='kcb-nexto' onclick='KineCabinet.etapes()'><span>Prochain objectif</span><b>" + esc(todo[0].t) + "</b>" + (todo.length > 1 ? "<em>et " + (todo.length - 1) + " autre" + (todo.length > 2 ? "s" : "") + "</em>" : "") + "</button>";
    else if (E < P.etapes.length - 1) html += "<button class='kcb-nexto ok' onclick='KineCabinet.etapes()'><span>Objectifs atteints</span><b>Débloquer l'étape " + (E + 2) + " : " + esc(P.etapes[E + 1].nom) + "</b></button>";
    // les 4 raccourcis
    var B = C.bilans || [], Q = (C.quest || []), qPend = Q.filter(function (x) { return !x.fini; }).length, qCons = window.KineQuest ? KineQuest.conseils(C, P).filter(function (x) { return x.conseil; }).length : 0;
    var lastS = (C.seances || [])[0], sent = C.exos || [];
    var tile = function (fn, ic, t, sub, cls) { return "<button class='kcb-tile" + (cls ? " " + cls : "") + "' onclick='KineCabinet." + fn + "'><i aria-hidden='true'>" + ic + "</i><b>" + t + "</b><span>" + sub + "</span></button>"; };
    html += "<div class='kcb-tiles'>" +
      tile("bilans()", "<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M4 19V9M10 19V5M16 19v-7M22 19H2'/></svg>", "Bilan",
        B.length ? "Dernier le " + dfr(B[0].d) : "Premier bilan à faire", BNEEDF(P, E) ? "hot" : "") +
      tile("seance()", "<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'><path d='M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12'/></svg>", (C.parcours === "hopital" ? "Séance à l'hôpital" : "Séance au cabinet"),
        lastS ? "Dernière le " + dfr(lastS.d) : "Noter la charge et la douleur") +
      tile("maison()", "<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M3 11l9-7 9 7v9H3z'/><path d='M9 20v-6h6v6'/></svg>", "Exercices à la maison",
        sent.length ? sent.length + " exercices envoyés" + (C.exosAt && C.vu >= C.exosAt ? ", reçus" : "") : "Aucune séance envoyée", sent.length ? "" : "hot") +
      tile("questView()", "<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M9 4h6l1 2h3v14H5V6h3z'/><path d='M9 12l2 2 4-4'/></svg>", "Questionnaires et tests",
        qPend ? qPend + " en attente de réponse" : qCons ? qCons + " conseillé" + (qCons > 1 ? "s" : "") : "Envoyer au patient", qCons && !qPend ? "hot" : "") +
      (C.parcours !== "hopital" && window.KineReprise ? tile("course()", "<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><circle cx='14' cy='4.5' r='2'/><path d='M7 21l3-6 3 2 2-5-3-2-3 2-2 3M12 11l4 1 3-2'/></svg>", "Reprise de la course", C.course ? "En cours pour ce patient" : "Donner la version course : 10 paliers", "wide") : "") + "</div>";
    // pour le patient
    html += "<div class='su-card'><div class='su-card-h'><b>Pour le patient</b><span>" + (C.membres ? "téléphone relié" : "pas encore relié") + "</span></div><label class='kcb-field'><span class='kcb-lab'>Un mot (il le voit dans l'appli)</span><input class='kcb-in' id='kcb-msg' maxlength='160' value='" + esc(C.msg && C.msg.t || "") + "' placeholder='Belle séance, on vise 80 % dans 2 semaines.'></label>" +
      "<label class='kcb-field'><span class='kcb-lab'>Prochain bilan</span><input class='kcb-in' id='kcb-next' type='date' value='" + esc(C.next || "") + "'></label>" +
      "<label class='kcb-field'><span class='kcb-lab'>Conseils personnalisés (en tête de sa fiche « Comprendre ma rééducation »)</span><textarea class='kcb-in kcb-ta' id='kcb-conseil' maxlength='800' rows='3' placeholder='Par exemple : glace 15 min après les séances, pas de course avant le prochain bilan.'>" + esc(C.conseil || "") + "</textarea></label>" +
      "<button class='seq-btn-secondary' onclick='KineCabinet.saveMsg()'>Enregistrer</button>" +
      "<div class='kcb-links'><button class='kcb-link' onclick='KineCabinet.code(" + q(C.id) + ")'>" + (C.membres ? "Code du patient" : "Afficher le code à donner au patient") + "</button>" +
      (window.KineMonSuivi ? "<button class='kcb-link' onclick='KineCabinet.asPatient()'>Voir comme mon patient</button>" : "") +
      (window.KineFiches ? "<button class='kcb-link' onclick='KineCabinet.ficheP()'>Voir sa fiche « Comprendre »</button>" : "") + "</div></div>";
    // repères cliniques
    html += "<details class='kf-acc kcb-acc'><summary>Repères cliniques du parcours</summary><ul>" + (P.notes || []).map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>" +
      "<b>Signes d'alerte</b><ul>" + KP.alertes(C.parcours).map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>" +
      "<b>Sources</b><ul class='kcb-src'>" + P.src.map(function (s) { return "<li>" + esc(KP.SRC[s]) + "</li>"; }).join("") + "</ul><p class='kcb-hint'>Les seuils sont des repères issus de ces travaux : à adapter à chaque patient.</p></details>";
    sub = null; show(html);
  }
  // Une mesure d'objectif de l'étape reste à faire (pour signaler la tuile Bilan)
  function BNEEDF(P, E) { return P.etapes[E].obj.some(function (o) { return o.a && o.a.m && !objState(o).done && !KP.lastWith(allB(), o.a.m); }); }
  var sub = null;   // sous-écran de la fiche ouvert
  function reView() { var y = sheet().scrollTop; if (sub === "etapes") etapes(); else if (sub === "maison") maison(); else if (sub === "quest") questView(); else if (sub === "bilans") bilans(); else if (sub === "seance") seanceView(); else ficheView(); sheet().scrollTop = y; }
  function back2() { return top("KineCabinet.fiche(" + q(C.id) + ")", C.alias); }

  /* ── Les étapes, expliquées pour un kiné qui découvre le parcours ── */
  function why(o) {
    var a = o.a, M = a && a.m && KP.M[a.m];
    if (!a) return "Critère clinique : c'est toi qui le valides au cabinet, en touchant la case.";
    if (a.j) return "Délai minimal de cicatrisation depuis le début (J" + a.j + ", environ " + Math.round(a.j / 7) + " semaines) : même avec de bons chiffres, on attend ce délai.";
    if (a.hops) return "Tests de saut sur une jambe (simple, triple, 6 m chronométré) comparés au côté sain. Repère de Noyes : un écart de plus de 10 à 15 % signale un déficit fonctionnel.";
    if (a.dou != null) return "Douleur notée pendant les 3 dernières séances au cabinet (tuile « Séance au cabinet »). Tant qu'elle reste faible, la charge peut augmenter.";
    if (!M) return "";
    if (a.lsi) return "Symétrie = côté atteint ÷ côté sain × 100, mesurée au bilan (" + M.l + "). Un écart persistant est associé à plus de récidives : on attend " + a.lsi + " % avant de passer à la suite.";
    if (a.def != null) return "Écart d'extension avec le côté sain (" + M.l + "), au goniomètre, au téléphone ou sur photo. Un flessum gêne la marche et surcharge l'articulation.";
    if (a.diff != null) return "Écart entre les deux côtés (" + M.l + ") : " + a.diff + " " + (M.u || "") + " au plus.";
    if (a.min != null) return "Valeur à atteindre au bilan, côté atteint (" + M.l + ") : " + a.min + (M.u ? " " + M.u : "") + " au moins.";
    if (a.max != null) return "Valeur à ne pas dépasser au bilan (" + M.l + ").";
    return "Mesuré au bilan : " + M.l + ".";
  }
  function etapes() {
    var P = KP.get(C.parcours), E = Math.min(C.etape || 0, P.etapes.length - 1);
    var html = back2() + "<div class='kf-h1 kcb-h1'>Les étapes</div><div class='kf-sub'>" + esc(P.long) + "</div>" +
      "<details class='kcb-explain'" + aideVue() + "><summary>Comment ça marche</summary><span>Les étapes avancent sur critères, pas sur le calendrier : on passe à la suivante quand les objectifs sont atteints. Ils se cochent tout seuls à partir des bilans, ou c'est toi qui les coches. Les délais indiqués sont des minimums. Touche un objectif pour le valider à la main.</span></details>";
    P.etapes.forEach(function (et, i) {
      var st = et.obj.map(objState), nd = st.filter(function (s) { return s.done; }).length, j = et.obj.filter(function (o) { return o.a && o.a.j; }).map(function (o) { return o.a.j; })[0];
      var ex = KP.exos(C.parcours, i, C.opts);
      var body = "<p class='kcb-et-but'>" + esc(et.but) + "</p>" + (j ? "<p class='kcb-et-j'>Pas avant J" + j + " (environ " + Math.round(j / 7) + " semaines)</p>" : "") +
        "<div class='kcb-et-h'>" + (i < P.etapes.length - 1 ? "Pour passer à l'étape " + (i + 2) : "Objectifs de fin de parcours") + "</div>" +
        et.obj.map(function (o, k) {
          var s = st[k], a = s.auto, now = i === E;
          return "<div class='kcb-objw'><button class='kcb-obj" + (s.done ? " done" : "") + "'" + (now ? " onclick='KineCabinet.tick(" + q(o.id) + ")' aria-pressed='" + s.done + "'" : " disabled") + "><i>" + (s.done ? ICON.ok : "") + "</i><span>" + esc(o.t) + "</span>" +
            (a ? "<em class='" + (a.ok ? "ok" : a.ok === false ? "no" : "") + "'>" + esc(a.v) + "</em>" : s.man ? "<em class='ok'>validé</em>" : "") + "</button><p class='kcb-why'>" + esc(why(o)) + "</p></div>";
        }).join("") +
        "<div class='kcb-et-h'>Les " + ex.length + " exercices de l'étape</div>" + (window.KineProg ? KineProg.bande(ex) : "<p class='kcb-et-ex'>" + esc(ex.join(" · ")) + "</p>") + (i === E ? "<button class='seq-btn-secondary' onclick='KineCabinet.maison()'>Choisir pour le patient</button>" : "");
      if (i === E) body += (i < P.etapes.length - 1 ? "<button class='" + (nd === et.obj.length ? "seq-btn-main" : "seq-btn-secondary") + "' onclick='KineCabinet.etape(1)'>" + (nd === et.obj.length ? "Débloquer l'étape " + (i + 2) : "Débloquer l'étape " + (i + 2) + " quand même") + "</button>" : (C.fin ? "<div class='kcb-ok'>" + ICON.ok + "Parcours validé le " + dfr(C.fin) + " Bravo au patient.</div><button class='kcb-link' onclick='KineCabinet.fin(0)'>Rouvrir le parcours</button>" : "<button class='" + (nd === et.obj.length ? "seq-btn-main" : "seq-btn-secondary") + "' onclick='KineCabinet.fin(1)'>" + (nd === et.obj.length ? "Valider la fin du parcours" : "Valider la fin du parcours quand même") + "</button>")) +
        (i > 0 ? "<button class='kcb-link' onclick='KineCabinet.etape(-1)'>Revenir à l'étape " + i + "</button>" : "");
      html += "<details class='kcb-et" + (i < E ? " done" : i === E ? " now" : "") + "'" + (i === E ? " open" : "") + "><summary><i>" + (i < E ? ICON.ok : i + 1) + "</i><span><b>" + esc(et.nom) + "</b><em>" + (i < E || (i === E && C.fin) ? "validée" : i === E ? "en cours · " + nd + "/" + et.obj.length + " objectifs" : "à venir") + "</em></span></summary>" + body + "</details>";
    });
    html += "<details class='kf-acc kcb-acc'><summary>Sources du parcours</summary><ul class='kcb-src'>" + P.src.map(function (s) { return "<li>" + esc(KP.SRC[s]) + "</li>"; }).join("") + "</ul></details>";
    sub = "etapes"; var y = sheet().scrollTop, again = sheet().querySelector(".kcb-et"); show(html); if (again) sheet().scrollTop = y;
  }

  /* ── Exercices à la maison : la séance envoyée, puis ce que le patient fait chez lui ── */
  function gymOf(n) { var e = window.KineBiblio && KineBiblio.find(n); return !!(e && e.gym); }
  function maison() {
    var P = KP.get(C.parcours), E = Math.min(C.etape || 0, P.etapes.length - 1);
    var html = back2() + "<div class='kf-h1 kcb-h1'>Exercices à la maison</div><div class='kf-sub'>Étape " + (E + 1) + " sur " + P.etapes.length + " · " + esc(P.etapes[E].nom) + "</div>";
    var ex = KP.exos(C.parcours, E, C.opts), sent = C.exos || [];
    if (C.exosNext && C.exosFrom && !exEdit) html += "<div class='su-card kcb-plan'><div class='su-card-h'><b>Séance programmée</b><span>le " + dfr(C.exosFrom) + "</span></div><div class='kcb-sentl'>" + C.exosNext.map(function (n) { return "<span><i class='kb-dot c" + (window.KineBiblio ? KineBiblio.color(n) : 0) + "' aria-hidden='true'></i>" + esc(n) + "</span>"; }).join("") + "</div>" +
      "<div class='kf-sub'>Le patient la recevra à cette date ; d'ici là, il garde la séance actuelle.</div><button class='kcb-link' onclick='KineCabinet.exUnplan()'>Annuler la séance programmée</button></div>";
    if (sent.length && !exEdit) {
      // séance déjà envoyée : un résumé, et l'accusé de réception du téléphone du patient
      html += "<div class='su-card kcb-sent'><div class='su-card-h'><b>Séance envoyée</b><span>" + (C.exosD ? "le " + dfr(C.exosD) : "") + "</span></div>" +
        KineProg.bande(sent, C.exosR) + recu(C.exosAt) +
        "<div class='kcb-two'><button class='seq-btn-secondary' onclick='KineCabinet.exEdit(1)'>Modifier</button><button class='seq-btn-main' onclick='KineCabinet.exEdit(0)'>Nouvelle séance</button></div>" +
        "<button class='kcb-link' onclick='KineCabinet.papier()'>Imprimer la fiche d'exercices (papier ou PDF)</button></div>";
    } else {
      if (!sel) { sel = sent.length ? sent.slice() : []; DZ = Object.assign({}, C.exosR || {}); }
      if (!sel.length) html += prefabHtml();
      else html += "<div class='su-card kcb-choix'><div class='su-card-h'><b>Ta sélection</b><span>" + sel.length + " sur 10</span></div><div class='kcb-chl'>" + sel.map(rang).join("") + "</div>" + modPied("maison") + "</div>";
      var mr = modRow("maison"); if (mr) html += "<div class='su-card'>" + mr + "</div>";
      if (voirE == null || voirE >= P.etapes.length) voirE = E;
      html += "<div class='su-card kcb-grille'><div class='su-card-h'><b>" + (sel.length ? "Ajouter des exercices" : "Ou choisis toi-même") + "</b></div>" +
        "<div class='kpg-e' role='tablist'>" + P.etapes.map(function (e, i) { return "<button type='button' role='tab' aria-selected='" + (i === voirE) + "' class='" + (i === voirE ? "on" : "") + "' onclick='KineCabinet.voirEtape(" + i + ")'><i>" + (i + 1) + "</i><b>" + (i === E ? "Son étape" : esc(e.nom)) + "</b></button>"; }).join("") + "</div>" +
        "<p class='kpg-aide'>Touche l'image pour voir le mouvement, le + pour l'ajouter.</p>" +
        KineProg.grille(KP.exos(C.parcours, voirE, C.opts), sel, function (n) { return "KineCabinet.pick(" + q(n) + ")"; }) +
        autreEx("menuMaison") +
        "</div>";
      if (!sel.length) html += mobHtml();
      html += whenPick("maison") + lockHtml();
      if (sent.length) html += "<button class='kcb-link' onclick='KineCabinet.exCancel()'>Annuler, garder la séance envoyée</button>";
    }
    // à la maison
    var w = (C.maison || [])[0];
    if (!exEdit) html += "<div class='su-card'><div class='su-card-h'><b>Ce qu'il fait chez lui</b><span>" + (C.membres ? "téléphone relié" : "pas encore relié") + "</span></div>" +
      (w ? "<div class='kcb-3'><div><b>" + w.n + "</b><span>séance" + (w.n > 1 ? "s" : "") + " sem. " + esc(String(w.w).split("-W")[1] || "") + "</span></div><div><b>" + (w.dou != null ? KP.fmt(w.dou) + "/10" : "–") + "</b><span>douleur moyenne</span></div><div><b>" + (w.der ? dfr(w.der) : "–") + "</b><span>dernière séance</span></div></div>"
         : "<div class='kf-sub'>" + (C.membres ? "Aucune séance faite à la maison cette semaine." : "Donne le code au patient pour voir ses séances à la maison.") + "</div>") +
      journalHtml(4) + "</div>" + camHtml() + niveauxHtml() + (window.KineReprise ? KineReprise.kineCard(C) : "") + courseHtml();
    sub = "maison";
    var y = sheet().scrollTop, stay = sheet().querySelector(".kcb-grille, .kcb-sent"), xe = (sheet().querySelector(".kpg-e") || {}).scrollLeft || 0;
    if (!(sent.length && !exEdit) && sel.length) html += "<button class='kcb-link' onclick='KineCabinet.papier(0,1)'>Imprimer cette sélection (papier ou PDF)</button>";
    show(html, !(sent.length && !exEdit) && sel.length ? "<button class='seq-btn-main' onclick='KineCabinet.sendExos()'" + (sel.length ? "" : " disabled") + ">" + (WHEN ? "Programmer pour le " + dfr(WHEN) : "Envoyer au patient") + " (" + sel.length + ")</button>" : "");
    if (stay) sheet().scrollTop = y;
    var te = sheet().querySelector(".kpg-e"); if (te) te.scrollLeft = xe;
  }
  /* ── Dosage d'un exercice pour ce patient : le dosage de base reste, l'engrenage permet de le changer ── */
  var DZ = {};   // réglages en cours, par exercice (panneau : kine-dosage.js)
  var REGL = "<svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.4' stroke-linecap='round' aria-hidden='true'><path d='M4 8h8M18 8h2M4 16h2M12 16h8'/><circle cx='15' cy='8' r='2.6'/><circle cx='9' cy='16' r='2.6'/></svg>";
  function att(t) { return esc(t).replace(/'/g, "&#39;"); }
  function rang(n) {
    var b = KineProg.doseBase(n), t = esc(KineProg.dose(n, DZ[n], 1));
    return "<div class='kcb-chx' data-n='" + att(n) + "'><button type='button' class='kcb-chi' onclick='KineBiblio.demo(" + q(n) + ")' aria-label='" + att("Voir : " + n) + "'>" + KineProg.image(n) + "</button>" +
      (b ? "<button type='button' class='kcb-dos" + (DZ[n] ? " mod" : "") + "' aria-label='" + att("Changer le dosage : " + n + ", " + KineProg.dose(n, DZ[n])) + "' onclick='KineCabinet.roue(" + q(n) + ")'><b>" + esc(n) + "</b><em>" + t + REGL + "</em></button>" : "<p class='kcb-dos'><b>" + esc(n) + "</b><em>" + t + "</em></p>") +
      "<button type='button' class='kcb-chs' onclick='KineCabinet.pick(" + q(n) + ")' aria-label='" + att("Retirer " + n) + "'>×</button></div>";
  }
  function ligne(n) { return [].filter.call(sheet().querySelectorAll(".kcb-chx"), function (e) { return e.getAttribute("data-n") === n; })[0]; }
  function roue(n) {
    var l = ligne(n);
    KineDosage.open(n, DZ[n], function (o) {
      var av = JSON.stringify(DZ[n] || {}); if (Object.keys(o).length) DZ[n] = o; else delete DZ[n];
      if (JSON.stringify(o) === av) return;
      var y = sheet().scrollTop; reView(); sheet().scrollTop = y; l = ligne(n); if (l) l.classList.add("neuf");
    }, l && l.querySelector(".kcb-chi"));
  }
  function doses(L) { var o = {}; L.forEach(function (n) { if (DZ[n]) o[n] = DZ[n]; }); return o; }
  var voirE = null, PL = null, PS = 0;   // étape regardée dans la grille ; niveau et numéro de la séance conseillée
  function voirEtape(i) { voirE = i; var y = sheet().scrollTop; reView(); sheet().scrollTop = y; }
  /* ── Donner une sélection d'exercices à un patient, depuis la page Progressions ── */
  function donner(liste, pid, regl) {
    var el = ov("kcb-qui"); el.setAttribute("aria-label", "Choisir le patient"); el.onclick = function (e) { if (e.target === el) el.classList.remove("open"); };
    el.innerHTML = "<div class='kcb-incl-card'><div class='kf-sub'>Chargement…</div></div>"; el.classList.add("open");
    fbCab.list().then(function (r) {
      L = r; var X = r.filter(function (p) { return !p.fin; }).sort(function (a, b) { return (b.parcours === pid ? 1 : 0) - (a.parcours === pid ? 1 : 0) || String(a.alias).localeCompare(String(b.alias)); });
      QUI = liste; QUIR = regl || {};
      el.innerHTML = "<div class='kcb-incl-card kcb-qui'><i class='kdz-g' aria-hidden='true'></i><div class='kf-h1'>Pour quel patient ?</div><div class='kf-sub'>" + liste.length + " exercices. Tu vérifies avant l'envoi.</div>" +
        (X.length ? "<div class='kcb-quil'>" + X.map(function (p) { var P = KP.get(p.parcours); return "<button type='button' onclick='KineCabinet.donnerA(" + q(p.id) + ")'><i class='kst-av' aria-hidden='true'>" + esc(String(p.alias || "").split(/\s+/).map(function (x) { return x.charAt(0); }).join("").slice(0, 2).toUpperCase()) + "</i><span><b>" + esc(p.alias) + "</b><small>" + (P ? esc(P.nom) + " · étape " + ((p.etape || 0) + 1) : "Sans parcours") + "</small></span>" + (p.parcours === pid ? "<em>même parcours</em>" : "") + "</button>"; }).join("") + "</div>" : "<p class='kf-sub'>Aucun patient pour l'instant.</p>") +
        "<button type='button' class='seq-btn-secondary' onclick='document.getElementById(\"kcb-qui\").classList.remove(\"open\")'>Fermer</button></div>";
    }, function (e) { el.classList.remove("open"); fail(e); });
  }
  var QUI = [], QUIR = {};
  function donnerA(id) {
    $("kcb-qui").classList.remove("open"); if (window.KineProg) KineProg.ferme(); if (window.KineBiblio) KineBiblio.close();
    view = "fiche"; loading(); seenSet(id);
    fbCab.get(id).then(function (p) { if (!p) { open(); return; } C = p; dueExos(); exEdit = true; sel = QUI.slice(0, 10); DZ = Object.assign({}, QUIR); voirE = null; PL = null; WHEN = null; if (!KP.get(C.parcours)) { reglages(); return; } maison(); sheet().scrollTop = 0; }, fail);
  }
  /* ── Questionnaires et tests ── */
  function questView() {
    var P = KP.get(C.parcours);
    sub = "quest"; show(back2() + "<div class='kf-h1 kcb-h1'>Questionnaires et tests</div>" + whenPick("quest") + (window.KineQuest ? KineQuest.card(C, P, "fiche") : ""));
  }
  /* ── Les bilans : courbe, historique, photos, nouveau bilan ── */
  function bilans() {
    var P = KP.get(C.parcours), km = keyMetric(P), B = C.bilans || [];
    var html = back2() + "<div class='kf-h1 kcb-h1'>Bilans</div>" +
      (km && km.hist.length > 1 ? "<div class='su-card'><div class='su-card-h'><b>" + esc(P.key.l) + "</b><span>" + KP.fmt(km.v) + km.u + "</span></div>" + curve(km.hist, P.key.lsi ? [km.next ? km.next.v : null, 90] : []) + "</div>" : "") +
      "<div class='su-card'><div class='su-card-h'><b>Historique</b><span>" + B.length + "</span></div>" +
      (B.length ? B.slice(0, 20).map(function (b) { return "<button class='kcb-brow' onclick='KineCabinet.bilan(" + q(b.id) + ")'><b>" + dfr(b.d) + "</b><span>" + esc(summary(b, P)) + (b.ph ? " · " + b.ph + " photo" + (b.ph > 1 ? "s" : "") : "") + "</span><em>›</em></button>"; }).join("") : "<div class='kf-sub'>Aucun bilan pour l'instant.</div>") + "</div>" +
      "<div id='kcb-phg'></div>";
    sub = "bilans"; show(html, "<button class='seq-btn-main' onclick='KineCabinet.bilan()'>" + ICON.plus + " Nouveau bilan</button>" + (B.length ? "<button class='seq-btn-secondary' onclick='KineCabinet.cr()'>Compte rendu pour le médecin</button>" : ""));
    photosGallery($("kcb-phg"), null);
  }
  /* Journal des séances faites à la maison (si le patient a accepté de le sauvegarder) */
  function jdata() {
    var S = [], P = [], R = {};
    (C.journal || []).forEach(function (d) { (d.s || []).forEach(function (x) { S.push(x); }); (d.p || []).forEach(function (x) { P.push(x); }); Object.keys(d.r || {}).forEach(function (k) { R[k] = d.r[k]; }); });
    S.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (b.ts || 0) - (a.ts || 0); });
    P.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    return { S: S, P: P, R: R };
  }
  function sesRow(x) {
    var bits = [x.duree ? x.duree + " min" : "", x.borg ? "effort " + x.borg + "/5" : "", x.douleur != null && x.douleur !== "" ? "douleur " + x.douleur + "/10" : ""].filter(Boolean).join(" · ");
    return "<div class='kcb-srow'><b>" + dfr(x.date) + "</b><span>" + esc(x.seance || "Séance") + (bits ? "<br><i>" + esc(bits) + "</i>" : "") + "</span></div>";
  }
  function journalHtml(n) {
    if (!(C.journal || []).length) return C.membres ? "<p class='kcb-hint'>Le détail des séances apparaît ici si le patient accepte de les sauvegarder (dans « Mon espace » sur son téléphone).</p>" : "";
    var J = jdata();
    return "<div class='kcb-jh'>Dernières séances à la maison</div>" + (J.S.slice(0, n).map(sesRow).join("") || "<div class='kf-sub'>Aucune séance enregistrée.</div>") +
      "<button class='kcb-link' onclick='KineCabinet.journal()'>Tout le journal (" + J.S.length + " séance" + (J.S.length > 1 ? "s" : "") + ", " + J.P.length + " douleur" + (J.P.length > 1 ? "s" : "") + " signalée" + (J.P.length > 1 ? "s" : "") + ")</button>";
  }
  /* Séries faites devant la caméra à la maison : note de qualité par exercice, tendance, défaut le plus fréquent */
  function camHtml() {
    var K = []; (C.journal || []).forEach(function (d) { (d.k || []).forEach(function (h) { K.push(h); }); });
    if (!K.length) return "";
    var M = window.KineCamera && KineCamera.meta ? KineCamera.meta() : { titles: {}, fix: {} }, by = {};
    K.forEach(function (h) { (by[h.ex] = by[h.ex] || []).push(h); });
    var rows = Object.keys(by).map(function (ex) {
      var L = by[ex].sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; }), last = L[L.length - 1], S = L.filter(function (h) { return h.sc != null; });
      var first = S[0], dl = S.length > 1 ? last.sc - first.sc : null, F = {};
      L.slice(-6).forEach(function (h) { if (h.main) F[h.main] = (F[h.main] || 0) + 1; });
      var fm = Object.keys(F).sort(function (a, b) { return F[b] - F[a]; })[0];
      var pts = S.slice(-8).map(function (h) { return h.sc; }), sp = "";
      if (pts.length > 1) sp = "<svg viewBox='0 0 80 26' width='80' height='26' aria-hidden='true'><polyline fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' points='" + pts.map(function (v, i) { return Math.round(3 + i / (pts.length - 1) * 74) + "," + Math.round(23 - v / 100 * 20); }).join(" ") + "'/></svg>";
      return { d: last.d, h: "<div class='kcb-cam'><div><b>" + esc(M.titles[ex] || ex) + "</b><span>" + L.length + " série" + (L.length > 1 ? "s" : "") + ", la dernière le " + dfr(last.d) +
        (last.t ? " · tenue " + last.t + " s" : last.reps ? " · " + (last.good || 0) + "/" + last.reps + " correctes" : "") + (last.amp != null ? " · flexion ≈ " + last.amp + "°" : "") + "</span>" +
        (fm && M.fix[fm] ? "<em>À travailler : " + esc(M.fix[fm]) + "</em>" : "") + "</div><div class='kcb-cam-r'>" + sp + "<strong>" + (last.sc != null ? last.sc : "–") + "<small>/100</small></strong>" +
        (dl != null ? "<i class='" + (dl > 0 ? "up" : dl < 0 ? "dn" : "") + "'>" + (dl > 0 ? "+" + dl : dl < 0 ? "−" + Math.abs(dl) : "=") + " depuis le début</i>" : "") + "</div></div>" };
    }).sort(function (a, b) { return a.d < b.d ? 1 : -1; });
    return "<div class='su-card kcb-camc'><div class='su-card-h'><b>À la caméra, à la maison</b><span>qualité sur 100</span></div>" + rows.map(function (r) { return r.h; }).join("") +
      "<p class='kcb-hint'>Note calculée par le téléphone : répétitions sans défaut, amplitude, régularité du rythme. Repère indicatif, aucune image n'est envoyée.</p></div>";
  }
  /* Réglages faits par le patient à la maison : variantes prises, temps ou répétitions ajustés */
  function niveauxHtml() {
    var V = null; (C.journal || []).forEach(function (d) { if (d.v) V = d.v; }); if (!V) return "";
    var sw = (V.sw || []).filter(function (x) { return x && x.a && x.b && x.a !== x.b; }), lv = V.lv || [], log = V.log || [], re = lv.filter(function (t) { return /^Réactif · /.test(t); });
    lv = lv.filter(function (t) { return !/^Réactif · /.test(t); });
    if (!sw.length && !re.length && !lv.length && !log.length) return "";
    return "<div class='su-card kcb-niv'><div class='su-card-h'><b>Ses réglages à la maison</b><span>plus facile, plus difficile</span></div>" +
      (sw.length ? "<div class='kcb-jh'>Variantes qu'il fait à la place</div>" + sw.slice(0, 8).map(function (x) { return "<div class='kcb-nv'><span>" + esc(x.a) + "</span><i aria-hidden='true'>→</i><b>" + esc(x.b) + "</b></div>"; }).join("") : "") +
      (re.length ? "<div class='kcb-jh'>Exercices réactifs, son ressenti</div>" + re.map(function (t) { return "<div class='kcb-srow kcb-re" + (/ : j'ai eu mal/.test(t) ? " mal" : "") + "'><span>" + esc(t.replace(/^Réactif · /, "")) + "</span></div>"; }).join("") : "") +
      (lv.length ? "<div class='kcb-jh'>Temps ou répétitions ajustés</div>" + lv.slice(0, 8).map(function (t) { return "<div class='kcb-srow'><span>" + esc(t) + "</span></div>"; }).join("") : "") +
      (log.length ? "<details class='kcb-how'><summary>Derniers changements (" + log.length + ")</summary>" + log.slice(0, 12).map(function (x) { return "<div class='kcb-srow'><b>" + esc(x.d || "") + "</b><span>" + esc(x.t || "") + "</span></div>"; }).join("") + "</details>" : "") +
      (sw.some(function (x) { return (C.exos || []).indexOf(x.a) >= 0 && KineBiblio.find(x.b); }) ? "<button class='seq-btn-secondary' onclick='KineCabinet.varTake()'>Mettre ces variantes dans sa séance</button>" : "") + "</div>";
  }
  // Reprend dans la séance à la maison les variantes que le patient fait déjà (à vérifier puis envoyer)
  function varTake() {
    var V = null; (C.journal || []).forEach(function (d) { if (d.v) V = d.v; }); if (!V) return;
    exEdit = true; sel = (C.exos || []).slice(); var n = 0;
    (V.sw || []).forEach(function (x) { var i = sel.indexOf(x.a); if (i >= 0 && KineBiblio.find(x.b) && sel.indexOf(x.b) < 0) { sel[i] = x.b; n++; } });
    reView(); sheet().scrollTop = 0;
    say(n ? n + " variante" + (n > 1 ? "s mises" : " mise") + " dans la séance : vérifie puis envoie." : "Rien à changer.");
  }
  /* Journal de course du patient (sorties libres) : minutes par semaine et dernières sorties */
  function courseHtml() {
    var R = []; (C.journal || []).forEach(function (d) { (d.c || []).forEach(function (r) { if (!r.rp) R.push(r); }); });
    if (!R.length) return "";
    R.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
    var mon = function (s) { var p = String(s).split("-"), d = new Date(+p[0], +p[1] - 1, +p[2], 12); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
    var now = mon(new Date().toISOString().slice(0, 10)), W = [];
    for (var i = 5; i >= 0; i--) { var a = new Date(now); a.setDate(a.getDate() - 7 * i); W.push({ t: a.getTime(), min: 0, n: 0 }); }
    R.forEach(function (r) { var t = mon(r.d).getTime(); W.forEach(function (w) { if (w.t === t) { w.min += +r.min || 0; w.n++; } }); });
    var mx = Math.max.apply(null, W.map(function (w) { return w.min; }).concat([30])), cur = W[5], prev = W.slice(1, 5), avg = prev.reduce(function (s, w) { return s + w.min; }, 0) / 4;
    var pct = avg > 0 ? Math.round((cur.min - avg) / avg * 100) : null, lvl = pct == null ? "" : pct > 30 ? "r" : pct > 10 ? "o" : "g";
    return "<div class='su-card kcb-run'><div class='su-card-h'><b>Son journal de course</b><span>" + R.length + " sortie" + (R.length > 1 ? "s" : "") + "</span></div>" +
      "<div class='kcb-runbars'>" + W.map(function (w, i) { return "<div><i style='height:" + Math.max(4, Math.round(w.min / mx * 64)) + "px'" + (i === 5 ? " class='cur'" : "") + "></i><span>" + (i === 5 ? "cette sem." : dfr(new Date(w.t).toISOString().slice(0, 10))) + "</span></div>"; }).join("") + "</div>" +
      "<div class='kcb-runmsg " + lvl + "'>" + cur.min + " min cette semaine" + (pct != null ? ", " + (pct >= 0 ? "+" : "") + pct + " % par rapport aux 4 semaines d'avant" : "") + "</div>" +
      R.slice(0, 4).map(function (r) { var p = Math.max(+r.pain || 0, r.next == null ? 0 : +r.next); return "<div class='kcb-srow'><b>" + dfr(r.d) + "</b><span>" + (+r.min || 0) + " min" + (r.km ? ", " + String(r.km).replace(".", ",") + " km" : "") + (r.pain != null ? " · douleur " + r.pain + (r.next != null ? " puis " + r.next + " au réveil" : "") : "") + (r.zone ? " (" + esc(String(r.zone).toLowerCase()) + ")" : "") + (p >= 4 ? " <em class='kcb-warn'>à surveiller</em>" : "") + "</span></div>"; }).join("") + "</div>";
  }
  function journal() {
    var J = jdata(), days = Object.keys(J.R).sort().reverse().slice(0, 30);
    var html = top("KineCabinet.fiche(" + q(C.id) + ")", C.alias) + "<div class='kf-h1 kcb-h1'>Journal à la maison</div>" +
      "<div class='su-card'><b>Séances</b>" + (J.S.map(sesRow).join("") || "<div class='kf-sub'>Aucune séance.</div>") + "</div>" +
      "<div class='su-card'><b>Douleurs signalées pendant les exercices</b>" + (J.P.slice(0, 60).map(function (p) { return "<div class='kcb-srow'><b>" + dfr(String(p.date).slice(0, 10)) + "</b><span>" + esc((p.zone || "") + ", " + p.intensite + "/10" + (p.vive ? ", vive" : "")) + "<br><i>" + esc((p.exercice || "") + (p.action ? " · " + p.action : "")) + "</i></span></div>"; }).join("") || "<div class='kf-sub'>Aucune.</div>") + "</div>" +
      "<div class='su-card'><b>Ressenti du jour</b>" + (days.map(function (d) { var c = J.R[d] || {}, b = [c.pain != null ? "douleur " + c.pain + "/10" : "", c.mood != null ? "moral " + c.mood + "/5" : "", c.sleep != null ? "nuit " + ["bonne", "moyenne", "mauvaise"][c.sleep] : ""].filter(Boolean).join(" · "); return "<div class='kcb-srow'><b>" + dfr(d) + "</b><span>" + esc(b || "noté") + "</span></div>"; }).join("") || "<div class='kf-sub'>Aucun.</div>") + "</div>";
    show(html);
  }
  function same(a, b) { return a.length === b.length && a.every(function (x) { return b.indexOf(x) >= 0; }); }
  function summary(b, P) {
    var out = [];
    [P.key.m].concat(P.mes).filter(function (m, i, a) { return a.indexOf(m) === i && KP.M[m] && KP.M[m].c; }).forEach(function (m) {
      if (out.length >= 3) return;
      var v = KP.val(b, m, "a"); if (v == null) return;
      var l = KP.M[m].s && KP.M[m].u !== "°" && !/^(fig8|dfl)$/.test(m) ? KP.lsi(b, m) : null;
      out.push(KP.M[m].c + " " + (l != null ? l + " %" : KP.fmt(v) + (KP.M[m].u === "°" ? "°" : " " + KP.M[m].u)));
    });
    return out.join(" · ") || "Bilan";
  }
  function curve(h, lines) {
    var W = 320, H = 150, xs = function (i) { return 24 + (W - 44) * (h.length === 1 ? 0 : i / (h.length - 1)); };
    var vals = h.map(function (p) { return p.v; }).concat(lines.filter(function (x) { return x != null; }));
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals); lo = Math.floor((lo - 5) / 10) * 10; hi = Math.ceil((hi + 3) / 10) * 10; if (hi === lo) hi = lo + 10;
    var y = function (v) { return 12 + (H - 40) * (1 - (v - lo) / (hi - lo)); };
    var g = lines.filter(function (x) { return x != null; }).map(function (v, i) { return "<line x1='16' x2='" + (W - 8) + "' y1='" + y(v) + "' y2='" + y(v) + "' stroke='" + (i ? "#F5A524" : "#19C3A0") + "' stroke-width='1.5' stroke-dasharray='5 5'/><text x='18' y='" + (y(v) - 5) + "' text-anchor='start' font-size='11' font-weight='700' fill='" + (i ? "#9A5B00" : "#0B6E59") + "'>" + v + " %</text>"; }).join("");
    var pts = h.map(function (p, i) { return xs(i).toFixed(1) + "," + y(p.v).toFixed(1); }).join(" ");
    var dots = h.map(function (p, i) { return "<circle cx='" + xs(i) + "' cy='" + y(p.v) + "' r='" + (i === h.length - 1 ? 6 : 4) + "' fill='" + (i === h.length - 1 ? "#4B5BFF" : "#fff") + "' stroke='#4B5BFF' stroke-width='2.5'/><text x='" + xs(i) + "' y='" + (y(p.v) - 10) + "' text-anchor='middle' font-size='11' font-weight='700' fill='#46566C'>" + KP.fmt(p.v) + "</text><text x='" + xs(i) + "' y='" + (H - 6) + "' text-anchor='middle' font-size='10' fill='#66768C'>" + dfr(p.d) + "</text>"; }).join("");
    return "<svg viewBox='0 0 " + W + " " + H + "' width='100%' role='img' aria-label='Évolution sur les bilans'>" + g + "<polyline points='" + pts + "' fill='none' stroke='#4B5BFF' stroke-width='3' stroke-linejoin='round' stroke-linecap='round'/>" + dots + "</svg>";
  }
  function bars2(S) {
    S = S.slice(-8); var mx = Math.max.apply(null, S.map(function (s) { return +s.kg || 0; })) || 1;
    return "<div class='kcb-bars2'>" + S.map(function (s, i) { return "<div><em>" + KP.fmt(s.kg) + "</em><i style='height:" + Math.max(8, Math.round((+s.kg || 0) / mx * 100)) + "%'" + (i === S.length - 1 ? " class='last'" : "") + "></i><span>" + dfr(s.d) + "</span></div>"; }).join("") + "</div>";
  }
  function tick(id) {
    var P = KP.get(C.parcours), o = null; P.etapes.forEach(function (e) { e.obj.forEach(function (x) { if (x.id === id) o = x; }); });
    var s = o ? objState(o) : null; if (!s) return;
    if (s.auto && s.auto.ok === true && !s.man) { say("Atteint d'après le dernier bilan."); return; }
    var done = Object.assign({}, C.done || {}); if (done[id]) delete done[id]; else done[id] = iso();
    C.done = done; reView(); fbCab.save(C.id, { done: done }).catch(fail);
  }
  // Dernière étape : valider (ou rouvrir) la fin du parcours
  function fin(on) {
    var P = KP.get(C.parcours), n = P.etapes.length - 1;
    var va = function () {
      var hist = (C.hist || []).concat([{ e: n, d: iso(), fin: on ? 1 : 0 }]), f = on ? iso() : null;
      C.fin = f; C.hist = hist;
      fbCab.save(C.id, { fin: f, hist: hist }).then(function () { if (on) ping("etape"); reView(); }, fail);
    };
    if (!on) { va(); return; }
    KinePanneau.demander({ t: "Parcours terminé ?", p: P.nom + ". Le patient le verra sur son téléphone.", oui: "Valider la fin" }).then(function (ok) { if (ok) va(); });
  }
  function etape(dir) {
    var P = KP.get(C.parcours), n = Math.max(0, Math.min(P.etapes.length - 1, (C.etape || 0) + dir));
    var va = function () {
      var hist = (C.hist || []).concat([{ e: n, d: iso() }]);
      C.etape = n; C.hist = hist; sel = null;
      fbCab.save(C.id, { etape: n, hist: hist }).then(function () { if (dir > 0) ping("etape"); reView(); }, fail);
    };
    if (dir <= 0) { va(); return; }
    KinePanneau.demander({ t: "Débloquer l'étape " + (n + 1) + " ?", p: P.etapes[n].nom + ". Le patient le verra sur son téléphone.", oui: "Débloquer", icone: "porte" }).then(function (ok) { if (ok) va(); });
  }
  function pick(n) { if (!sel) { sel = (C.exos || []).slice(); DZ = Object.assign({}, C.exosR || {}); } var i = sel.indexOf(n); if (i >= 0) sel.splice(i, 1); else if (sel.length < 10) sel.push(n); else { say("10 exercices au maximum."); return; } var y = sheet().scrollTop; reView(); sheet().scrollTop = y; }
  var exEdit = false;
  /* ── Envoi programmé : « à partir du » ── */
  var WHEN = null;   // date d'envoi choisie (null : aujourd'hui)
  function plusJ(n) { var d = new Date(); d.setDate(d.getDate() + n); return iso(d); }
  function whenPick(fn) {
    var t = WHEN || iso(), o = [[iso(), "Aujourd'hui"], [plusJ(7), "Dans 1 semaine"], [plusJ(14), "Dans 2 semaines"]];
    return "<div class='kcb-when'><span class='kcb-lab'>Le patient la reçoit</span><div class='kf-chips'>" + o.map(function (x) { return "<button type='button' class='" + (t === x[0] ? "sel" : "") + "' onclick='KineCabinet.when(" + q(x[0]) + "," + q(fn) + ")'>" + x[1] + "</button>"; }).join("") +
      "<label class='kcb-whend'><input type='date' min='" + iso() + "' value='" + esc(o.some(function (x) { return x[0] === t; }) ? "" : t) + "' onchange='KineCabinet.when(this.value," + q(fn) + ")' aria-label='Autre date'></label></div></div>";
  }
  function whenSet(d, fn) { WHEN = d && d > iso() ? d : null; var y = sheet().scrollTop; if (fn === "quest") { if (qOpen()) qOv(); else reView(); } else reView(); sheet().scrollTop = y; }
  // Séance programmée dont la date est arrivée : elle devient la séance en cours
  function dueExos() {
    if (!C || !C.exosNext || !C.exosFrom || C.exosFrom > iso()) return;
    var d = { exos: C.exosNext, exosR: C.exosNextR || {}, exosD: C.exosFrom, exosAt: C.exosAtN || Date.now(), exosNext: null, exosNextR: null, exosFrom: null };
    Object.keys(d).forEach(function (k) { C[k] = d[k]; }); fbCab.save(C.id, d).catch(function () {});
  }
  /* ── Séances toutes faites : par parcours et par niveau (étape précédente, étape en cours, étape suivante) ── */
  function prefabs() {
    var P = KP.get(C.parcours), E = Math.min(C.etape || 0, P.etapes.length - 1), out = [];
    [[E - 1, "Plus doux", "étape précédente"], [E, "Conseillée", "son étape"], [E + 1, "Plus dur", "étape suivante"]].forEach(function (L) {
      var i = L[0]; if (i < 0 || i >= P.etapes.length) return;
      out.push({ lvl: L[1], hint: L[2], etape: i, nom: P.etapes[i].nom, now: i === E, ses: KineProg.seances(C.parcours, i, C.opts, PG) });
    });
    return out;
  }
  // Une seule séance à l'écran, en images : on l'envoie, on l'adapte, ou on en demande une autre
  function prefabHtml() {
    var T = prefabs(), now = 0; T.forEach(function (x, i) { if (x.now) now = i; }); if (PL == null || !T[PL]) { PL = now; PS = 0; }
    var X = T[PL], s = X.ses[PS % (X.ses.length || 1)] || []; if (!s.length && !PG) return "";
    return "<div class='su-card kcb-pre'><div class='su-card-h'><b>Séance prête à envoyer</b>" + (X.ses.length > 1 ? "<button type='button' class='kpg-autre' onclick='KineCabinet.preAutre()'>En voir une autre</button>" : "") + "</div>" +
      "<div class='kcb-seg' role='group' aria-label='Niveau de la séance'>" + T.map(function (t, i) { return "<button type='button' class='" + (i === PL ? "on" : "") + "' aria-pressed='" + (i === PL) + "' onclick='KineCabinet.preNiv(" + i + ")'>" + t.lvl + "</button>"; }).join("") + "</div>" +
      KineProg.genres(PG, "KineCabinet.preGenre") + (!s.length ? "<p class='kpg-aide'>Pas d'exercice de ce type à cette étape.</p></div>" : "<div class='kcb-pre-l" + (X.now ? " now" : "") + "'><div class='kcb-pre-s'>" + KineProg.bande(s) +
      "<div class='kcb-two'><button class='seq-btn-secondary' onclick='KineCabinet.prefab(" + PL + "," + (PS % X.ses.length) + ",0)'>Modifier</button><button class='seq-btn-main' onclick='KineCabinet.prefab(" + PL + "," + (PS % X.ses.length) + ",1)'>" + (WHEN && WHEN > iso() ? "Programmer" : "Envoyer") + "</button></div></div></div></div>");
  }
  var PG = "";   // type de séance : mixte, mobilité ou renforcement
  function preGenre(g) { PG = g; PS = 0; voirEtape(voirE); }
  function modOublie() { MOD = null; }
  function preAutre() { PS++; voirEtape(voirE); }
  function preNiv(i) { PL = i; PS = 0; voirEtape(voirE); }
  function lockHtml() {
    return "<button class='kcb-lock" + (C.exosLock ? " on" : "") + "' role='switch' aria-checked='" + (C.exosLock ? "true" : "false") + "' onclick='KineCabinet.lock()'><span><b>" + (C.exosLock ? "Séance fixée" : "Séance libre") + "</b><em>" + (C.exosLock ? "Le patient ne peut pas la modifier." : "Le patient peut l'adapter ou la supprimer.") + "</em></span><i aria-hidden='true'></i></button>";
  }
  /* ── Séances de mobilité et d'étirement, par pathologie (catalogue KineMob) ── */
  var MOBZ = "";
  function mobBlock(x) {
    return "<div class='kcb-pre-s'><div class='kcb-pre-n'><b>" + esc(x.nom) + "</b><span>" + x.ex.length + " exercices · " + KineMob.minutes(x) + " min</span></div>" +
      "<div class='kcb-pre-x'>" + x.ex.map(function (n) { return "<span><i class='kb-dot c" + (window.KineBiblio ? KineBiblio.color(n) : 0) + "' aria-hidden='true'></i>" + esc(n) + "</span>"; }).join("") + "</div>" +
      "<p class='kcb-mob-note'>" + esc(x.note) + "</p>" +
      "<div class='kcb-two'><button class='seq-btn-secondary' onclick='KineCabinet.mob(" + q(x.id) + ",0)'>Modifier</button><button class='seq-btn-main' onclick='KineCabinet.mob(" + q(x.id) + ",1)'>" + (WHEN && WHEN > iso() ? "Programmer" : "Envoyer") + "</button></div></div>";
  }
  function mobHtml() {
    if (!window.KineMob) return "";
    var mine = KineMob.forParcours(C.parcours), shown = {}, h = "<details class='su-card kcb-mob'" + (MOBZ ? " open" : "") + "><summary><b>Séances de mobilité et d'étirement</b></summary>" +
      "<div class='kf-sub'>Des séances de mobilité et d'étirement prêtes à envoyer, avec la note de précaution de chaque pathologie. Ouvre-les pour les modifier avant l'envoi.</div>";
    if (mine.length) { h += "<div class='kcb-pre-l now'><div class='kcb-pre-h'><b>Pour ce patient</b><span>" + esc(KP.get(C.parcours).nom) + "</span><em>conseillé</em></div>"; mine.forEach(function (x) { shown[x.id] = 1; h += mobBlock(x); }); h += "</div>"; }
    h += "<div class='kcb-pre-l'><div class='kcb-pre-h'><b>" + (mine.length ? "Autres pathologies" : "Choisir une pathologie") + "</b></div><div class='kf-chips'>" +
      KineMob.ZONES.map(function (z) { return "<button type='button'" + (MOBZ === z[0] ? " class='sel'" : "") + " onclick='KineCabinet.mobZone(" + q(z[0]) + ")'>" + esc(z[1]) + "</button>"; }).join("") + "</div>";
    if (MOBZ) KineMob.S.filter(function (x) { return x.zone === MOBZ && !shown[x.id]; }).forEach(function (x) { h += mobBlock(x); });
    return h + "</div></details>";
  }
  function mobZone(z) { MOBZ = MOBZ === z ? "" : z; var y = sheet().scrollTop; reView(); sheet().scrollTop = y; }
  function mob(id, send) {
    var x = window.KineMob && KineMob.get(id); if (!x) return;
    sel = x.ex.slice(); if (send) { sendExos(); return; }
    var y = sheet().scrollTop; reView(); sheet().scrollTop = y;
  }
  // Séance fixée : le patient ne peut ni la modifier ni la supprimer
  function lock() {
    var on = C.exosLock ? 0 : 1, y = sheet().scrollTop;
    fbCab.save(C.id, { exosLock: on }).then(function () { C.exosLock = on; reView(); sheet().scrollTop = y; say(on ? "Séance fixée : le patient ne peut plus la modifier." : "Le patient peut de nouveau adapter sa séance."); ping("seance"); }, fail);
  }
  function prefab(li, si, send) {
    var L = prefabs()[li]; if (!L || !L.ses[si]) return;
    sel = L.ses[si].slice(); DZ = {}; if (send) { sendExos(); return; }
    var y = sheet().scrollTop; reView(); sheet().scrollTop = y;
  }
  function sendExos() {
    var y = sheet().scrollTop, later = WHEN && WHEN > iso();
    var data = later ? { exosNext: sel.slice(), exosNextR: doses(sel), exosFrom: WHEN, exosAtN: Date.parse(WHEN + "T00:00:00") } : { exos: sel.slice(), exosR: doses(sel), exosD: iso(), exosAt: Date.now(), exosNext: null, exosNextR: null, exosFrom: null };
    const patient=C, uid=fbUser.uid, token=closedN;
    return fbCab.save(patient.id, data).then(function () {
      if (C!==patient || !isKine() || fbUser.uid!==uid || closedN!==token) return;
      Object.keys(data).forEach(function (k) { C[k] = data[k]; }); exEdit = false; sel = null; WHEN = null; reView(); sheet().scrollTop = y;
      say(later ? "Séance programmée : le patient la recevra le " + dfr(data.exosFrom) : "Séance envoyée au patient."); if (!later) ping("seance"); }, err=>{ if (C===patient && isKine() && fbUser.uid===uid && closedN===token) fail(err); });
  }
  // Prévient le téléphone du patient (s'il a activé les notifications de son kiné)
  function ping(k) { if (C && fbCab.ping) fbCab.ping(C.id, k).catch(function () {}); }
  /* ── Modèles de séance : des listes d'exercices réutilisables d'un patient à l'autre ── */
  var MOD = null;
  function modLoad() { if (MOD || !fbCab.modeles) return; MOD = []; fbCab.modeles().then(function (l) { MOD = l; reView(); }, function () { MOD = null; }); }
  function modPied(where) { modLoad(); return KineMesSeances.pied(where === "cab" ? S.list.map(function (e) { return e.ex; }) : sel || [], where === "cab" ? {} : doses(sel || []), MOD, "KineCabinet.modSave(" + q(where) + ")"); }
  function modRow(where) { modLoad(); return KineMesSeances.bande(MOD, function (id) { return "KineCabinet.modUse(" + q(id) + "," + q(where) + ")"; }); }
  function modVue() { var y = sheet().scrollTop; if (sub === "seance") seanceView(); else reView(); sheet().scrollTop = y; }
  function modUse(id, where) {
    var m = (MOD || []).filter(function (x) { return x.id === id; })[0]; if (!m) return;
    if (where === "cab") { (m.exos || []).forEach(function (n) { if (!S.list.some(function (e) { return e.ex === n; })) sadd(n); }); return; }
    sel = sel || []; (m.exos || []).forEach(function (n) { if (sel.indexOf(n) < 0 && sel.length < 10) { sel.push(n); if ((m.exosR || {})[n]) DZ[n] = m.exosR[n]; } }); reView();
  }
  function modSave(where) {
    var ex = where === "cab" ? S.list.map(function (e) { return e.ex; }) : (sel || []).slice(); if (!ex.length) return;
    var P = KP.get(C.parcours), n = Math.min(C.etape || 0, P ? P.etapes.length - 1 : 0) + 1;
    KineMesSeances.garder({ exos: ex, exosR: where === "cab" ? {} : doses(ex), nom: P ? P.nom.slice(0, 30) + ", étape " + n : "Ma séance", rate: fail, fait: function (m) { MOD = (MOD || []).concat([m]); if (KineProg.oublie) KineProg.oublie(); if (where === "cab") seanceView(); else { var y = sheet().scrollTop; reView(); sheet().scrollTop = y; } } });
  }
  function modGerer() {
    KineMesSeances.gerer(MOD || [], function (id, ok, non) {
      fbCab.modeleDel(id).then(function () { MOD = (MOD || []).filter(function (m) { return m.id !== id; }); if (KineProg.oublie) KineProg.oublie(); ok(MOD.length); modVue(); }, function (e) { non(); fail(e); });
    });
  }
  function pickAdd(n) { n = String(n || "").trim(); if (!n || !(window.KineBiblio && KineBiblio.find(n))) return; if (!sel) { sel = (C.exos || []).slice(); DZ = Object.assign({}, C.exosR || {}); } if (sel.indexOf(n) >= 0) return; if (sel.length >= 10) { say("10 exercices au maximum."); return; } sel.push(n); reView(); }
  function exUnplan() { fbCab.save(C.id, { exosNext: null, exosNextR: null, exosFrom: null }).then(function () { C.exosNext = null; C.exosNextR = null; C.exosFrom = null; reView(); }, fail); }
  // Modifier la séance envoyée (cases déjà cochées) ou en préparer une nouvelle (cases vides)
  function exEditGo(keep) { exEdit = true; sel = keep ? (C.exos || []).slice() : []; DZ = keep ? Object.assign({}, C.exosR || {}) : {}; var y = sheet().scrollTop; reView(); sheet().scrollTop = y; }
  function exCancel() { exEdit = false; sel = null; var y = sheet().scrollTop; reView(); sheet().scrollTop = y; }
  // Accusé de réception : le téléphone du patient a-t-il reçu sa fiche depuis l'envoi ?
  function recu(at) {
    if (!C.membres) return "<div class='kcb-recu no'>Téléphone pas encore relié : il la verra dès qu'il sera relié.</div>";
    if (at && C.vu && C.vu >= at) { var d = new Date(C.vu); return "<div class='kcb-recu ok'>" + ICON.ok + "Reçue sur son téléphone le " + dfr(iso(d)) + " à " + d.getHours() + "h" + ("0" + d.getMinutes()).slice(-2) + "</div>"; }
    return "<div class='kcb-recu'>Pas encore reçue : elle arrivera à sa prochaine ouverture de l'appli.</div>";
  }
  /* ════════ Compte rendu de bilan pour le médecin : une page à imprimer ou enregistrer en PDF ════════ */
  function signGet() { try { return JSON.parse(localStorage.getItem("kf-sign") || "null") || {}; } catch (e) { return {}; } }
  function cr(bid) {
    var P = KP.get(C.parcours), B = C.bilans || [], b = bid ? B.filter(function (x) { return x.id === bid; })[0] : B[0];
    if (!b) { say("Fais d'abord un bilan."); return; }
    var sg = signGet(), tee = window.KineAvatar && KineAvatar.shirt && KineAvatar.shirt();
    var el = ov("kcb-cr"); el.setAttribute("aria-label", "Compte rendu de bilan");
    el.innerHTML = "<div class='kcb-incl-card kcb-qcard'><div class='kcb-mh'><span>Compte rendu pour le médecin</span><button class='kf-back' onclick='document.getElementById(\"kcb-cr\").classList.remove(\"open\")' aria-label='Fermer'>×</button></div>" +
      "<div class='kf-sub'>Bilan du " + esc(dfr(b.d)) + ". Le compte rendu reprend les mesures, leur évolution, l'étape du parcours et tes conclusions. Le nom du patient n'y figure pas : ajoute-le à la main ou dans le champ ci-dessous.</div>" +
      "<label class='kcb-field'><span class='kcb-lab'>Patient (nom complet, facultatif)</span><input class='kcb-in' id='kcr-pat' maxlength='60' value='" + esc(C.alias || "") + "'></label>" +
      "<label class='kcb-field'><span class='kcb-lab'>Destinataire</span><input class='kcb-in' id='kcr-dest' maxlength='80' placeholder='Dr …' value='" + esc(C.medecin || "") + "'></label>" +
      "<label class='kcb-field'><span class='kcb-lab'>Conclusion et proposition</span><textarea class='kcb-in kcb-ta' id='kcr-concl' maxlength='1200' rows='4' placeholder='Évolution favorable. Je propose de poursuivre la rééducation (…) et de réévaluer dans 4 semaines.'></textarea></label>" +
      "<label class='kcb-field'><span class='kcb-lab'>Ta signature (gardée sur ce téléphone)</span><input class='kcb-in' id='kcr-sn' maxlength='60' placeholder='Prénom Nom' value='" + esc(sg.n || (tee ? tee.join(" ").trim() : "")) + "'></label>" +
      "<input class='kcb-in' id='kcr-sp' maxlength='80' placeholder='Masseur-kinésithérapeute, adresse du cabinet' value='" + esc(sg.p || "Masseur-kinésithérapeute") + "'>" +
      "<input class='kcb-in' id='kcr-sr' maxlength='40' placeholder='N° RPPS (facultatif)' value='" + esc(sg.r || "") + "'>" +
      "<button class='seq-btn-main' onclick='KineCabinet.crGo(" + q(b.id) + ")'>Voir et imprimer (ou enregistrer en PDF)</button></div>";
    el.classList.add("open");
  }
  function crGo(bid) {
    var v = function (id) { return ($(id).value || "").trim(); };
    var sg = { n: v("kcr-sn"), p: v("kcr-sp"), r: v("kcr-sr") }; try { localStorage.setItem("kf-sign", JSON.stringify(sg)); } catch (e) {}
    var dest = v("kcr-dest"); if (dest !== (C.medecin || "")) { C.medecin = dest; fbCab.save(C.id, { medecin: dest || null }).catch(function () {}); }
    var P = KP.get(C.parcours), B = C.bilans || [], b = B.filter(function (x) { return x.id === bid; })[0], i0 = B.indexOf(b), prev = B[i0 + 1] || null, first = B[B.length - 1];
    var E = Math.min(C.etape || 0, P.etapes.length - 1), side = C.cote === "G" ? "gauche" : C.cote === "D" ? "droit" : C.cote === "2" ? "bilatéral" : "";
    var dd = KP.days(C.date0), when = dd == null ? "" : (P.op ? "J+" + dd + " après l'intervention" : "semaine " + (Math.floor(dd / 7) + 1) + " de rééducation");
    var fv = function (m, x, sd) { var d = KP.M[m]; if (d.ch) return x && x.m[m] && x.m[m].a != null ? d.ch[x.m[m].a] : "–"; var y = x ? KP.val(x, m, sd) : null; return y == null ? "–" : KP.fmt(y) + (d.u ? (d.u === "°" ? "°" : " " + d.u) : ""); };
    var rows = Object.keys(b.m).filter(function (m) { return KP.M[m]; }).map(function (m) {
      var d = KP.M[m], l = d.s && m !== "ext" ? KP.lsi(b, m) : null, lp = prev && d.s && m !== "ext" ? KP.lsi(prev, m) : null;
      return "<tr><td>" + esc(d.l) + "</td><td>" + esc(fv(m, b, "a")) + "</td><td>" + (d.s ? esc(fv(m, b, "s")) : "") + "</td><td>" + (l != null ? l + " %" : "") + "</td><td>" + (prev && prev.m[m] ? esc(lp != null ? lp + " %" : fv(m, prev, "a")) : "") + "</td></tr>";
    }).join("");
    var ctx0 = ctx(), objs = P.etapes[E].obj.map(function (o) { var s = objState(o); return "<li class='" + (s.done ? "ok" : "") + "'>" + (s.done ? "Atteint : " : "À atteindre : ") + esc(o.t) + "</li>"; }).join("");
    var Q = (C.quest || []).filter(function (x) { return x.fini; }).sort(function (a, c) { return a.fini < c.fini ? 1 : -1; }), qs = {};
    Q.forEach(function (x) { if (!qs[x.q] && window.KineQuest && KineQuest.Q[x.q]) qs[x.q] = KineQuest.Q[x.q].nom + " : " + KineQuest.fmt(x.q, x.score) + " (" + dfr(x.fini) + ")"; });
    var S = (C.seances || []).slice(0, 3), dou = S.filter(function (x) { return x.dou != null; }).map(function (x) { return +x.dou; });
    var w = (C.maison || []).slice(0, 4), nm = w.reduce(function (t, x) { return t + (x.n || 0); }, 0);
    var concl = v("kcr-concl"), pat = v("kcr-pat").replace(/\.$/, "");
    var MF = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
    var dl = function (x) { if (!x) return "–"; var p0 = String(x).split("-"); return +p0[2] + " " + MF[+p0[1] - 1] + " " + p0[0]; };
    var html = "<div class='kcr'><header><div><b>Compte rendu de bilan kinésithérapique</b><span>" + esc(dl(b.d)) + "</span></div>" + (dest ? "<div class='kcr-to'>À l'attention de " + esc(dest) + "</div>" : "") + "</header>" +
      "<section><h3>Patient</h3><p>" + (pat ? "<b>" + esc(pat) + "</b>. " : "") + esc(P.long) + (side ? ", côté " + side : "") + (when ? ", " + esc(when) : "") + ". " +
        "Début de la prise en charge : " + esc(dl(C.date0)) + ". Bilans réalisés : " + B.length + (first && first !== b ? " (premier le " + esc(dl(first.d)) + ")" : "") + ".</p></section>" +
      "<section><h3>Mesures du bilan</h3><table><thead><tr><th>Mesure</th><th>Côté atteint</th><th>Côté sain</th><th>Symétrie</th><th>Bilan précédent" + (prev ? " (" + esc(dl(prev.d)) + ")" : "") + "</th></tr></thead><tbody>" + rows + "</tbody></table></section>" +
      (Object.keys(qs).length ? "<section><h3>Questionnaires remplis par le patient</h3><ul>" + Object.keys(qs).map(function (k) { return "<li>" + esc(qs[k]) + "</li>"; }).join("") + "</ul></section>" : "") +
      "<section><h3>Progression</h3><p>Étape " + (E + 1) + " sur " + P.etapes.length + " : <b>" + esc(P.etapes[E].nom) + "</b>. " + esc(P.etapes[E].but) + "</p><ul class='kcr-obj'>" + objs + "</ul>" +
        "<p>" + (S.length ? "Séances au cabinet : " + (C.seances || []).length + (dou.length ? ", douleur moyenne aux " + dou.length + " dernières : " + KP.fmt(dou.reduce(function (a, c) { return a + c; }, 0) / dou.length) + "/10" : "") + ". " : "") +
        (w.length ? "Exercices à domicile : " + nm + " séance" + (nm > 1 ? "s" : "") + " sur les " + w.length + " dernières semaines." : "") + "</p></section>" +
      (concl ? "<section><h3>Conclusion</h3><p>" + esc(concl).replace(/\n/g, "<br>") + "</p></section>" : "") +
      "<footer><div><b>" + esc(sg.n || "") + "</b><span>" + esc(sg.p || "") + "</span>" + (sg.r ? "<span>RPPS " + esc(sg.r) + "</span>" : "") + "</div><div class='kcr-sig'>Signature</div></footer>" +
      "<p class='kcr-src'>Seuils de progression issus des recommandations du parcours (" + esc(P.src.slice(0, 2).map(function (s) { return String(KP.SRC[s] || "").split(".")[0]; }).join(" ; ")) + "). Document établi avec KinéForce.</p></div>";
    var pr = $("kcb-print"); if (!pr) { pr = document.createElement("div"); pr.id = "kcb-print"; document.body.appendChild(pr); }
    pr.innerHTML = "<div class='kcr-bar'><button class='seq-btn-secondary' onclick='KineCabinet.crClose()'>Fermer</button><button class='seq-btn-main' onclick='window.print()'>Imprimer ou enregistrer en PDF</button></div>" + html;
    document.documentElement.classList.add("kf-printing"); pr.scrollTop = 0;
    $("kcb-cr").classList.remove("open");
  }
  /* ── Fiche d'exercices sur papier : les exercices envoyés, avec Yass, pour les patients sans téléphone ── */
  function papier(tries, useSel) {
    if (!C) return;
    var list = (useSel ? (sel || []) : (C.exos || [])).filter(function (n) { return window.KineBiblio && KineBiblio.find(n); }); if (!list.length) { say(useSel ? "Choisis d'abord des exercices." : "Envoie d'abord une séance."); return; }
    var need = window.KineAvatar && list.some(function (n) { return KineAvatar.supports(n); }) && !window.THREE;
    if (need && (tries || 0) < 16) { if (!tries) { loading("Préparation de la fiche…"); try { KineAvatar.snapshot(list[0], 10); } catch (e) {} } setTimeout(function () { papier((tries || 0) + 1, useSel); }, 400); return; }
    if (tries) maison();
    var P = KP.get(C.parcours), E = Math.min(C.etape || 0, P.etapes.length - 1), sg = signGet();
    var MF = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"], d0 = new Date();
    var html = "<div class='kcr kpa'><header><div><b>Mes exercices à la maison</b><span>" + d0.getDate() + " " + MF[d0.getMonth()] + " " + d0.getFullYear() + "</span></div>" +
      "<div class='kcr-to'>" + esc(C.alias || "") + " · " + esc(P.nom) + " · étape " + (E + 1) + " : " + esc(P.etapes[E].nom) + "</div></header>" +
      (C.conseil || (C.msg && C.msg.t) ? "<div class='kpa-mot'><b>Le mot de ton kiné</b><p>" + esc(C.conseil || C.msg.t).replace(/\n/g, "<br>") + "</p></div>" : "") +
      list.map(function (n, i) {
        var e = KineBiblio.find(n), im = window.KineAvatar && KineAvatar.supports(n) && window.THREE ? KineAvatar.snapshot(n, 240) : (e.thumb || null);
        return "<div class='kpa-ex'>" + (im ? "<img src='" + im + "' alt=''>" : "<div class='kpa-noim'></div>") + "<div><b>" + (i + 1) + ". " + esc(n) + "</b>" + (e.repsLabel ? "<em>" + esc(KineProg.dose(n, (useSel ? DZ : C.exosR || {})[n])) + "</em>" : "") +
          (e.desc ? "<p>" + esc(e.desc) + "</p>" : "") + (e.cue ? "<p class='kpa-cue'>" + esc(e.cue) + "</p>" : "") + (e.stop ? "<p class='kpa-stop'>" + esc(e.stop) + "</p>" : "") + "</div></div>";
      }).join("") +
      "<section><h3>Coche chaque jour où tu as fait ta séance</h3><table class='kpa-grid'><tr>" + ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map(function (j) { return "<th>" + j + "</th>"; }).join("") + "</tr>" +
        [0, 1].map(function () { return "<tr>" + [0, 1, 2, 3, 4, 5, 6].map(function () { return "<td></td>"; }).join("") + "</tr>"; }).join("") + "</table>" +
        "<p>Douleur pendant les exercices : jusqu'à 3 ou 4 sur 10, c'est acceptable si elle redescend dans les heures qui suivent. Au-delà, ou si elle augmente le lendemain, parles-en à ton kiné.</p></section>" +
      "<footer><div><b>" + esc(sg.n || "") + "</b><span>" + esc(sg.p || "") + "</span></div></footer><p class='kcr-src'>Exercices montrés par Yass dans l'appli KinéForce.</p></div>";
    var pr = $("kcb-print"); if (!pr) { pr = document.createElement("div"); pr.id = "kcb-print"; document.body.appendChild(pr); }
    pr.innerHTML = "<div class='kcr-bar'><button class='seq-btn-secondary' onclick='KineCabinet.crClose()'>Fermer</button><button class='seq-btn-main' onclick='window.print()'>Imprimer ou enregistrer en PDF</button></div>" + html;
    document.documentElement.classList.add("kf-printing"); pr.scrollTop = 0;
  }
  /* ── Bilan pour le service hospitalier : chiffres anonymes sur 4 semaines, jamais de nom ni de pseudonyme ──
     Ce que les patients ont fait et déclaré dans l'appli. La présence aux séances de groupe n'est pas comptée. */
  function ymOf(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2); }
  function service() {
    if (!isKine()) return;
    var H = (L || []).filter(function (p) { return p.parcours === "hopital"; });
    if (!H.length) { say("Aucun patient de l'hôpital pour l'instant."); return; }
    var now = new Date(), d1 = new Date(now.getFullYear(), now.getMonth() - 1, 1), months = [ymOf(d1), ymOf(now)];
    loading("Préparation du bilan…");
    Promise.all(H.map(function (p) {
      return (fbCab.journalMonths ? fbCab.journalMonths(p.id, months) : Promise.resolve([])).then(function (x) { return x || []; }, function () { return []; });
    })).then(function (J) { serviceView(H.length, J); }, fail);
  }
  function serviceView(nH, J) {
    var now = new Date(), start = new Date(now); start.setDate(start.getDate() - 27); var s0 = iso(start), today = iso();
    var weeks = [0, 0, 0, 0], actifs = 0, nS = 0, pairs = 0, up = 0, same = 0, down = 0, pre3 = 0, post3 = 0, nPre = 0, nPost = 0, walk = 0, Z = {}, moodDays = 0;
    J.forEach(function (docs) {
      var any = false, seenS = {};
      docs.forEach(function (d) {
        (d.s || []).forEach(function (x) {
          var k = String(x.date || "").slice(0, 10), id = x.id || x.ts || (k + x.seance); if (k < s0 || k > today || seenS[id]) return; seenS[id] = 1;
          nS++; any = true; var w = Math.min(3, Math.floor((new Date(k) - start) / (7 * 864e5))); if (w >= 0) weeks[w]++;
        });
        Object.keys(d.r || {}).forEach(function (k) {
          if (k < s0 || k > today) return; var r = d.r[k] || {}; any = true;
          if (r.pre) { nPre++; if (r.pre === 3) pre3++; }
          if (r.feel) { nPost++; if (r.feel === 3) post3++; }
          if (r.pre || r.feel) moodDays++;
          if (r.pre && r.feel) { pairs++; if (r.feel > r.pre) up++; else if (r.feel === r.pre) same++; else down++; }
          if (r.walk) walk++;
          if (r.zone && ZL[r.zone]) Z[r.zone] = (Z[r.zone] || 0) + 1;
        });
      });
      if (any) actifs++;
    });
    var pc = function (a, b) { return b ? Math.round(a / b * 100) : 0; }, mx = Math.max.apply(null, weeks.concat([1]));
    var MF = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."], dd = function (d) { return d.getDate() + " " + MF[d.getMonth()]; };
    var bars = weeks.map(function (n, i) { var a = new Date(start); a.setDate(a.getDate() + i * 7); return "<div class='ksv-bar'><b>" + n + "</b><i style='height:" + Math.max(4, Math.round(n / mx * 100)) + "%'></i><span>" + dd(a) + "</span></div>"; }).join("");
    var zones = Object.keys(ZL).filter(function (k) { return Z[k]; }).sort(function (a, b) { return Z[b] - Z[a]; }).map(function (k) { return "<li><span>" + esc(ZL[k]) + "</span><b>" + Z[k] + "</b></li>"; }).join("");
    var html = "<div class='kcr ksv'><header><div><b>Activité physique en autonomie</b><span>du " + dd(start) + " au " + dd(now) + " " + now.getFullYear() + "</span></div>" +
      "<div class='kcr-to'>Patients de l'hôpital suivis avec KinéForce · données anonymes, déclarées par les patients dans l'appli</div></header>" +
      "<div class='ksv-kpi'><div><b>" + nH + "</b><span>patients avec l'appli</span></div><div><b>" + actifs + "</b><span>actifs sur 4 semaines</span></div>" +
      "<div><b>" + nS + "</b><span>séances faites dans l'appli</span></div><div><b>" + (actifs ? KP.fmt(Math.round(nS / actifs / 4 * 10) / 10) : "0") + "</b><span>séances par patient actif et par semaine</span></div></div>" +
      "<section><h3>Séances faites dans l'appli, par semaine</h3><div class='ksv-bars'>" + bars + "</div></section>" +
      "<section><h3>Humeur avant et après la séance</h3>" + (pairs ? "<div class='ksv-mood'><div class='up'><b>" + pc(up, pairs) + " %</b><span>meilleure après</span></div><div><b>" + pc(same, pairs) + " %</b><span>identique</span></div><div class='dn'><b>" + pc(down, pairs) + " %</b><span>moins bonne</span></div></div>" +
        "<p>Sur " + pairs + " séance" + (pairs > 1 ? "s" : "") + " où l'humeur a été notée avant et après. Humeur « bien » : " + pc(pre3, nPre) + " % des réponses avant la séance, " + pc(post3, nPost) + " % après.</p>" : "<p>Pas encore assez de réponses avant et après la séance.</p>") + "</section>" +
      "<section><h3>Gênes signalées le matin</h3>" + (zones ? "<ul class='ksv-z'>" + zones + "</ul><p>Elles servent à adapter la séance de groupe du jour.</p>" : "<p>Aucune gêne signalée.</p>") + "</section>" +
      "<section><h3>Marche</h3><p>" + walk + " marche" + (walk > 1 ? "s" : "") + " déclarée" + (walk > 1 ? "s" : "") + " sur la période.</p></section>" +
      "<p class='kcr-src'>Chiffres calculés à partir de ce que chaque patient a noté dans l'appli (séances terminées, humeur sur 3 niveaux, gênes, marche). Ils ne mesurent pas la présence aux séances de groupe et ne remplacent pas l'évaluation clinique. Aucun nom ni pseudonyme n'apparaît dans ce document.</p></div>";
    var pr = $("kcb-print"); if (!pr) { pr = document.createElement("div"); pr.id = "kcb-print"; document.body.appendChild(pr); }
    pr.innerHTML = "<div class='kcr-bar'><button class='seq-btn-secondary' onclick='KineCabinet.crClose()'>Fermer</button><button class='seq-btn-main' onclick='window.print()'>Imprimer ou enregistrer en PDF</button></div>" + html;
    document.documentElement.classList.add("kf-printing"); pr.scrollTop = 0;
    list();
  }
  function crClose() { document.documentElement.classList.remove("kf-printing"); var pr = $("kcb-print"); if (pr) pr.innerHTML = ""; }
  // La fiche « Comprendre ma rééducation » telle que la voit le patient
  function ficheP() {
    var el = ov("kcb-fip"); el.setAttribute("aria-label", "Fiche du patient"); el.onclick = function (e) { if (e.target === el) el.classList.remove("open"); };
    var cs = $("kcb-conseil") ? $("kcb-conseil").value.trim() : C.conseil;
    el.innerHTML = "<div class='kcb-incl-card kcb-qcard'><div class='kcb-mh'><span>" + esc((KineFiches.get(C.parcours) || {}).t || "Comprendre ma rééducation") + "</span><button class='kf-back' onclick='document.getElementById(\"kcb-fip\").classList.remove(\"open\")' aria-label='Fermer'>×</button></div>" + KineFiches.html(C.parcours, cs) + "</div>";
    el.classList.add("open");
  }
  function saveMsg() {
    var t = ($("kcb-msg").value || "").trim().slice(0, 160), nx = $("kcb-next").value || "";
    var cs = $("kcb-conseil") ? ($("kcb-conseil").value || "").trim().slice(0, 800) : (C.conseil || "");
    var data = { next: nx, msg: t ? { t: t, d: iso() } : null, conseil: cs || null };
    C.next = nx; C.msg = data.msg; C.conseil = data.conseil; fbCab.save(C.id, data).then(function () { say("Enregistré : le patient le verra."); }, fail);
  }

  /* ════════ Bilan ════════ */
  function nrm(t) { return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  var FAM = ["Douleur", "Amplitude", "Périmètre", "Force", "Fonction", "Questionnaire"];
  function bilan(id) {
    var P = KP.get(C.parcours);
    bilanEdit = id ? (C.bilans || []).filter(function (b) { return b.id === id; })[0] : null;
    PHOTOS = [];
    var prev = (C.bilans || []).filter(function (b) { return !bilanEdit || b.id !== bilanEdit.id; })[0] || null;
    var cur = bilanEdit || { d: iso(), m: {} }, fromQ = [];
    if (!bilanEdit && window.KineQuest) KineQuest.asBilans(C.quest).sort(function (a, b) { return a.d < b.d ? -1 : 1; }).forEach(function (x) {
      if (prev && x.d < prev.d) return;
      Object.keys(x.m).forEach(function (k) { if (KP.M[k]) { cur.m[k] = x.m[k]; if (fromQ.indexOf(k) < 0) fromQ.push(k); } });
    });
    // Mesures utiles maintenant : celles des objectifs de l'étape en cours et de la suivante, et la mesure clé du parcours
    var E = C.etape || 0, need = [P.key.m];
    P.etapes.slice(E, E + 2).forEach(function (e) { e.obj.forEach(function (o) { if (o.a && o.a.m) need.push(o.a.m); if (o.a && o.a.hops) need.push("hop1", "hop3", "hop6"); }); });
    need = need.filter(function (m, i, a) { return KP.M[m] && a.indexOf(m) === i && P.mes.indexOf(m) >= 0; });
    var needNow = need.filter(function (m) { return P.etapes[Math.min(E, P.etapes.length - 1)].obj.some(function (o) { return o.a && o.a.m === m && !objState(o).done; }); });
    var others = Object.keys(KP.M).filter(function (m) { return P.mes.indexOf(m) < 0; });
    var side = C.cote === "G" ? "gauche" : C.cote === "D" ? "droit" : "";
    BNEED = needNow; BFROMQ = fromQ;
    var fams = FAM.filter(function (f) { return P.mes.some(function (m) { return KP.M[m].g === f; }); }).concat(Object.keys(P.mes.reduce(function (o, m) { if (FAM.indexOf(KP.M[m].g) < 0) o[KP.M[m].g] = 1; return o; }, {})));
    var first = bilanEdit ? "tout" : need.length ? "need" : "tout";
    var chip = function (k, t, n) { return "<button type='button' data-k='" + esc(k) + "' class='" + (k === first ? "on" : "") + "' onclick='KineCabinet.bF(this)'>" + esc(t) + (n ? " <i>" + n + "</i>" : "") + "</button>"; };
    var qL = window.KineQuest && !bilanEdit ? KineQuest.conseils(C, P) : [], qc = qL.filter(function (x) { return x.conseil; }).length, qp = qL.filter(function (x) { return x.pend; }).length;
    var html = top("KineCabinet.fiche(" + q(C.id) + ")", C.alias) +
      "<div><div class='kf-h1 kcb-h1'>" + (bilanEdit ? "Bilan du " + dfr(cur.d) : "Nouveau bilan") + "</div><div class='kf-sub'>" + (side ? "Côté atteint : <b>" + side + "</b>. " : "") + (prev ? "En gris : le bilan du " + dfr(prev.d) + "." : "Premier bilan.") + "</div></div>" +
      "<label class='kcb-field kcb-bdate'><span class='kcb-lab'>Date</span><input class='kcb-in' type='date' id='kcb-bd' value='" + esc(cur.d) + "'></label>" +
      (fromQ.length ? "<div class='kcb-ok'>" + ICON.ok + "Déjà rempli par le patient : " + esc(fromQ.map(function (k) { return KP.M[k].c || KP.M[k].l; }).join(", ")) + ".</div>" : "") +
      (qL.length ? "<button class='kcb-qline' onclick='KineCabinet.qOv()'><span><b>Questionnaires et tests à envoyer</b><em>" + (qp ? qp + " en attente" + (qc ? ", " : "") : "") + (qc ? qc + " conseillé" + (qc > 1 ? "s" : "") : qp ? "" : "le patient répond sur son téléphone") + "</em></span>" + (qc ? "<u class='kf-hop'>Conseillé</u>" : "<i>›</i>") + "</button>" : "") +
      "<div class='kcb-fam' role='tablist' aria-label='Familles de mesures'>" + (need.length ? chip("need", "À mesurer", need.length) : "") + chip("tout", "Tout") + fams.map(function (f) { return chip(f, f); }).join("") + chip("autres", "Autres") + "</div>" +
      "<input class='kcb-in kcb-msearch' id='kcb-ms' type='search' placeholder='Chercher une mesure (ex. : force, Lachman, saut)' oninput='KineCabinet.bS(this.value)' aria-label='Chercher une mesure'>" +
      "<div id='kcb-mlist'>";
    P.mes.concat(others).forEach(function (m) {
      var d = KP.M[m], inP = P.mes.indexOf(m) >= 0;
      html += "<div class='kcb-mw' data-f='" + esc(inP ? d.g : "autres") + "' data-need='" + (need.indexOf(m) >= 0 ? 1 : 0) + "' data-p='" + (inP ? 1 : 0) + "' data-has='" + (cur.m[m] ? 1 : 0) + "' data-t='" + esc(nrm(d.l + " " + (d.c || "") + " " + d.g + " " + (d.how || ""))) + "'>" +
        "<span class='kcb-mfam'>" + esc(d.g) + "</span>" + mrow(m, cur, prev) + "</div>";
    });
    html += "</div><div class='su-card kcb-phcard'><div class='su-card-h'><b>Photos du bilan</b><span>gardées dans la fiche</span></div><div id='kcb-phb'></div><div id='kcb-php'></div>" +
      "<button class='seq-btn-secondary' onclick='KineCabinet.phAdd()'>Ajouter une photo (cicatrice, œdème, posture…)</button><p class='kcb-hint'>Les angles mesurés sur photo y sont ajoutés tout seuls, avec les repères dessinés. Le patient ne les voit pas.</p></div>";
    show(html, "<button class='seq-btn-main' onclick='KineCabinet.bCheck()'>Vérifier et enregistrer</button>" + (bilanEdit ? "<button class='seq-btn-secondary' onclick='KineCabinet.cr(" + q(bilanEdit.id) + ")'>Compte rendu pour le médecin</button><button class='seq-btn-secondary kcb-danger' onclick='KineCabinet.delBilan()'>Supprimer ce bilan</button>" : ""));
    bFilter(first, "");
    live();
    if (bilanEdit) photosGallery($("kcb-phb"), bilanEdit.id);
  }
  // Raccourcis par famille et recherche : on cache les mesures sans les retirer (les valeurs saisies restent)
  var BF = "tout";
  function bFilter(k, t) {
    BF = k; t = nrm(t || "").trim();
    var n = 0;
    [].forEach.call(sheet().querySelectorAll(".kcb-mw"), function (el) {
      var ok = t ? el.getAttribute("data-t").indexOf(t) >= 0
        : k === "need" ? el.getAttribute("data-need") === "1" : k === "tout" ? el.getAttribute("data-p") === "1" || el.getAttribute("data-has") === "1" : k === "autres" ? el.getAttribute("data-f") === "autres" : el.getAttribute("data-f") === k && el.getAttribute("data-p") === "1";
      el.style.display = ok ? "" : "none"; if (ok) n++;
      var fam = el.querySelector(".kcb-mfam"); if (fam) fam.style.display = k === "need" || k === "tout" || t ? "" : "none";
    });
    [].forEach.call(sheet().querySelectorAll(".kcb-fam button"), function (b) { b.classList.toggle("on", !t && b.getAttribute("data-k") === k); });
    var L0 = $("kcb-mlist"); if (L0) L0.setAttribute("data-empty", n ? "" : "Aucune mesure ici.");
  }
  function bF(b) { var s = $("kcb-ms"); if (s) s.value = ""; bFilter(b.getAttribute("data-k"), ""); var l = $("kcb-mlist"); if (l) sheet().scrollTo({ top: Math.max(0, l.offsetTop - 120), behavior: "smooth" }); }
  function bS(t) { bFilter(BF, t); }
  // Avant d'enregistrer : ce qui a été saisi, les symétries, et les objectifs atteints grâce à ce bilan
  function bCheck() {
    var m = collect(), P = KP.get(C.parcours), keys = Object.keys(m);
    if (!keys.length && !PHOTOS.length) { say("Aucune mesure saisie."); return; }
    var nb = { d: $("kcb-bd").value || iso(), m: m }, before = ctx(), after = { bilans: [nb].concat(allB()), seances: C.seances || [], date0: C.date0 };
    var E = Math.min(C.etape || 0, P.etapes.length - 1), gained = P.etapes[E].obj.filter(function (o) {
      if (!o.a || (C.done && C.done[o.id])) return false; var a0 = KP.evalObj(o.a, before), a1 = KP.evalObj(o.a, after); return a1 && a1.ok === true && !(a0 && a0.ok === true); });
    var rows = keys.map(function (k) {
      var d = KP.M[k], b = { m: {} }; b.m[k] = m[k];
      var a = d.ch ? d.ch[m[k].a] : KP.fmt(KP.val(b, k, "a")) + (d.u ? " " + d.u : ""), s = d.s && m[k].s != null ? KP.fmt(KP.val(b, k, "s")) + (d.u ? " " + d.u : "") : null, l = d.s ? KP.lsi(b, k) : null;
      return "<div class='kcb-sumr'><span>" + esc(d.c || d.l) + "</span><b>" + esc(a) + (s ? " <i>/ " + esc(s) + "</i>" : "") + "</b>" + (l != null && k !== "ext" ? "<em>" + l + " %</em>" : "") + "</div>";
    }).join("");
    var el = ov("kcb-bsum"); el.setAttribute("aria-label", "Vérifier le bilan");
    el.innerHTML = "<div class='kcb-incl-card'><div class='kcb-mh'><span>Bilan du " + esc(dfr(nb.d)) + "</span><button class='kf-back' onclick='document.getElementById(\"kcb-bsum\").classList.remove(\"open\")' aria-label='Fermer'>×</button></div>" +
      "<div class='kcb-sum'>" + (rows || "<p class='kf-sub'>Photos seulement.</p>") + "</div>" + (PHOTOS.length ? "<p class='kf-sub'>" + PHOTOS.length + " photo" + (PHOTOS.length > 1 ? "s" : "") + " avec ce bilan.</p>" : "") +
      (gained.length ? "<div class='kcb-ok'>" + ICON.ok + "<span>Objectif" + (gained.length > 1 ? "s" : "") + " atteint" + (gained.length > 1 ? "s" : "") + " avec ce bilan : " + esc(gained.map(function (o) { return o.t; }).join(" ; ")) + "</span></div>" : "") +
      "<button class='seq-btn-main' onclick='document.getElementById(\"kcb-bsum\").classList.remove(\"open\");KineCabinet.saveBilan()'>Enregistrer le bilan</button><button class='seq-btn-secondary' onclick='document.getElementById(\"kcb-bsum\").classList.remove(\"open\")'>Corriger</button></div>";
    el.classList.add("open");
  }
  // Questionnaires depuis le bilan : dans une fenêtre, pour ne pas perdre les mesures en cours de saisie
  function qOv() {
    var P = KP.get(C.parcours), el = ov("kcb-qov"); el.setAttribute("aria-label", "Questionnaires et tests");
    el.onclick = function (e) { if (e.target === el) el.classList.remove("open"); };
    el.innerHTML = "<div class='kcb-incl-card kcb-qcard'><div class='kcb-mh'><span>Questionnaires et tests</span><button class='kf-back' onclick='document.getElementById(\"kcb-qov\").classList.remove(\"open\")' aria-label='Fermer'>×</button></div>" + whenPick("quest") + KineQuest.card(C, P, "bilan") + "</div>";
    el.classList.add("open");
  }
  function mrow(m, cur, prev) {
    var d = KP.M[m], r = cur.m[m] || {}, pr = prev && prev.m[m] || {};
    var inp = function (sd, i) {
      var v = Array.isArray(r[sd]) ? r[sd][i] : (i === 0 ? r[sd] : null), pv = Array.isArray(pr[sd]) ? KP.best(m, pr[sd]) : pr[sd];
      return "<input class='kcb-num' inputmode='decimal' data-m='" + m + "' data-s='" + sd + "' data-i='" + i + "' value='" + esc(v == null ? "" : String(v).replace(".", ",")) + "' placeholder='" + esc(i === 0 && pv != null ? KP.fmt(pv) : "") + "' oninput='KineCabinet.live()' aria-label='" + esc(d.l + (sd === "a" ? ", côté atteint" : ", côté sain") + (d.n ? ", essai " + (i + 1) : "")) + "'>";
    };
    var tag = BFROMQ.indexOf(m) >= 0 ? "<u class='kcb-tagq'>rempli par le patient</u>" : BNEED.indexOf(m) >= 0 && !(cur.m && cur.m[m]) ? "<u class='kcb-tag kf-hop'>objectif de l'étape</u>" : "";
    var head = "<div class='kcb-mh'><span>" + esc(d.l) + (d.u ? " <i>" + esc(d.u) + "</i>" : "") + tag + "</span><em id='kcb-l-" + m + "'></em></div>";
    var how = "<details class='kcb-how'><summary>Protocole</summary>" + esc(d.how) + "</details>";
    if (d.ch) {
      return "<div class='kcb-m'>" + head + "<div class='kf-chips kcb-ch'>" + d.ch.map(function (c, i) { return "<button type='button' data-m='" + m + "' data-s='a' data-ch='" + i + "' class='" + (r.a === i ? "sel" : "") + "' onclick='KineCabinet.ch(this)'>" + esc(c) + "</button>"; }).join("") + "</div>" + how + "</div>";
    }
    var n = d.n || 1, cols = function (sd) { var o = ""; for (var i = 0; i < n; i++) o += inp(sd, i); return o; };
    var ph = d.incl || (d.saut && window.KineSaut);
    var incl = function (sd) { return ph ? "<button type='button' class='kcb-incl' onclick='KineCabinet." + (d.saut ? "saut" : "incl") + "(" + q(m) + "," + q(sd) + ")' aria-label='" + (d.saut ? "Mesurer le saut avec le téléphone" : "Mesurer avec le téléphone") + "'>" + ICON.phone + "</button>" : ""; };
    if (d.calc === "anklego" && window.KineAnkleGo) how = "<button type='button' class='seq-btn-secondary' onclick='KineCabinet.calcul(" + q(m) + ")'>Calculer le score</button>" + how;
    if (!d.s) return "<div class='kcb-m'>" + head + "<div class='kcb-grid' style='grid-template-columns:repeat(" + n + ",minmax(0,1fr))" + (ph ? " 44px" : "") + "'>" + cols("a") + incl("a") + "</div>" + how + "</div>";
    return "<div class='kcb-m'>" + head +
      "<div class='kcb-sides'><span>Atteint</span><div class='kcb-grid' style='grid-template-columns:repeat(" + n + ",minmax(0,1fr))" + (ph ? " 44px" : "") + "'>" + cols("a") + incl("a") + "</div>" +
      "<span>Sain</span><div class='kcb-grid' style='grid-template-columns:repeat(" + n + ",minmax(0,1fr))" + (ph ? " 44px" : "") + "'>" + cols("s") + incl("s") + "</div></div>" + how + "</div>";
  }
  function ch(b) { var on = b.classList.contains("sel"); [].forEach.call(b.parentNode.children, function (x) { x.classList.remove("sel"); }); if (!on) b.classList.add("sel"); }
  function collect() {
    var m = {};
    [].forEach.call(sheet().querySelectorAll("input[data-m]"), function (el) {
      var v = el.value.trim().replace(",", "."); if (v === "" || !isFinite(+v)) return;
      var k = el.getAttribute("data-m"), sd = el.getAttribute("data-s"), i = +el.getAttribute("data-i");
      m[k] = m[k] || {};
      if (KP.M[k].n) { m[k][sd] = m[k][sd] || []; m[k][sd][i] = +v; } else m[k][sd] = +v;
    });
    [].forEach.call(sheet().querySelectorAll("button[data-ch].sel"), function (el) { var k = el.getAttribute("data-m"); m[k] = { a: +el.getAttribute("data-ch") }; });
    Object.keys(m).forEach(function (k) { ["a", "s"].forEach(function (sd) { if (Array.isArray(m[k][sd])) { m[k][sd] = m[k][sd].filter(function (x) { return x != null; }); if (!m[k][sd].length) delete m[k][sd]; } }); if (m[k].a == null) delete m[k]; });
    return m;
  }
  function live() {
    var m = collect(), b = { m: m };
    Object.keys(KP.M).forEach(function (k) {
      var el = $("kcb-l-" + k); if (!el) return;
      var l = KP.M[k].s ? KP.lsi(b, k) : null, t = "";
      if (l != null && k !== "ext") t = l + " %";
      if (k === "ext" && m.ext && m.ext.a != null) { var df = Math.max(0, (m.ext.s != null ? m.ext.s : 0) - m.ext.a); t = df ? "déficit " + KP.fmt(df) + "°" : "complète"; }
      if (KP.M[k].n && m[k] && Array.isArray(m[k].a) && m[k].a.length > 1 && l == null) t = "meilleur " + KP.fmt(KP.best(k, m[k].a));
      el.textContent = t;
    });
  }
  function saveBilan(values, onSaved) {
    var m = values || collect(), pid=C.id, token=closedN, uid=fbUser.uid;
    if (!Object.keys(m).length && !PHOTOS.length) { say("Aucune mesure saisie."); return; }
    var d = values ? iso() : $("kcb-bd").value || iso();
    loading("Enregistrement du bilan…");
    var ph = PHOTOS.slice(), data = { d: d, m: m };
    if (ph.length || (bilanEdit && bilanEdit.ph)) data.ph = (bilanEdit && bilanEdit.ph || 0) + ph.length;
    return fbCab.bilan(pid, bilanEdit ? bilanEdit.id : null, data).then(function (bid) {
      if (onSaved) onSaved();
      return Promise.all(ph.map(function (x) { return fbCab.photo(pid, { b: bid, d: d, m: x.m || null, sd: x.sd || null, v: x.v != null ? x.v : null, cap: x.cap || null, img: x.img }); }));
    }).then(function () {
      if (closedN!==token || !isKine() || uid!==fbUser.uid || !C || C.id!==pid) return;
      PHOTOS = []; PHC = { pid: null, list: null }; return fbCab.get(pid);
    }).then(function (p) {
      if (!p || closedN!==token || !isKine() || uid!==fbUser.uid || !C || C.id!==pid) return;
      C = p; sel = null; bilans();
    }, err=>{if (closedN===token && isKine() && uid===fbUser.uid) fail(err);});
  }
  var BNEED = [], BFROMQ = [];
  /* ════════ Questionnaires ════════ */
  function qSend(id) {
    var P = KP.get(C.parcours), inBilan = !!sheet().querySelector("#kcb-bd");
    var des = WHEN && WHEN > iso() ? WHEN : null; WHEN = null;
    fbCab.questSend(C.id, { q: id, env: iso(), des: des, cote: C.cote || "D", zone: P.zone === "rachis" && /cervic|nevralgie/.test(C.parcours) ? "cou" : P.zone }).then(function () {
      say(des ? "Programmé : le patient le recevra le " + dfr(des) : C.membres ? "Envoyé : il le verra dans son suivi." : "Envoyé : il le verra dès que son téléphone sera relié."); if (!des) ping(id === "saut" ? "test" : "quest");
      return fbCab.get(C.id).then(function (p) { C = p; if (qOpen()) qOv(); else if (inBilan) bilan(); else reView(); });
    }, fail);
  }
  function qCancel(docId) {
    KinePanneau.demander({ t: "Annuler ce questionnaire ?", p: "Le patient ne le verra plus.", oui: "Annuler l'envoi", non: "Garder", danger: 1 }).then(function (ok) {
      if (!ok) return;
      var inBilan = !!sheet().querySelector("#kcb-bd");
      fbCab.questDel(C.id, docId).then(function () { return fbCab.get(C.id).then(function (p) { C = p; if (qOpen()) qOv(); else if (inBilan) bilan(); else reView(); }); }, fail);
    });
  }
  function qOpen() { var e = $("kcb-qov"); return !!(e && e.classList.contains("open"));
  }
  function qView(docId) {
    var x = (C.quest || []).filter(function (y) { return y.id === docId; })[0]; if (!x) return;
    var P = KP.get(C.parcours);
    show(top("KineCabinet.fiche(" + q(C.id) + ")", C.alias) + "<div><div class='kf-h1 kcb-h1'>" + esc(KineQuest.Q[x.q] ? KineQuest.Q[x.q].nom : x.q) + "</div><div class='kf-sub'>Réponses du patient, telles qu'il les a données.</div></div>" + KineQuest.detail(x, P.zone),
      "<button class='seq-btn-main' onclick='KineCabinet.qSend(" + q(x.q) + ")'>Le renvoyer</button>");
  }
  function delBilan() { KinePanneau.demander({ t: "Supprimer ce bilan ?", p: "Ses mesures disparaîtront des courbes.", oui: "Supprimer", danger: 1 }).then(function (ok) { if (ok) fbCab.bilanDel(C.id, bilanEdit.id).then(function () { fiche(C.id); }, fail); }); }

  /* ════════ Séance au cabinet ════════ */
  var S = null;
  /* ════════ Séance au cabinet : plusieurs exercices, chacun noté en un appui, et la séance évaluée dans son ensemble ════════
     La séance suivante reprend la précédente, avec la progression proposée (trop facile : on charge ; trop dur : on allège). */
  var RATE = [["facile", "Trop facile"], ["ok", "Bien"], ["dur", "Trop dur"], ["dou", "Douloureux"]];
  function sList(x) { return x && x.list && x.list.length ? x.list : x && x.ex ? [{ ex: x.ex, kg: x.kg, reps: x.reps, series: x.series }] : []; }
  function kgStep(kg) { return kg >= 20 ? 2.5 : kg >= 10 ? 1 : 0.5; }
  function seance() {
    var last = (C.seances || [])[0];
    S = { list: sList(last).map(function (e) {
      var o = { ex: e.ex, kg: e.kg || 0, reps: e.reps || 10, series: e.series || 3, r: null, prev: e };
      if (e.r === "facile") { if (o.kg > 0) { o.kg = Math.round((o.kg + kgStep(o.kg)) * 10) / 10; o.sug = "+" + KP.fmt(kgStep(e.kg)) + " kg : trop facile la dernière fois"; } else { o.reps += 2; o.sug = "+2 répétitions : trop facile la dernière fois"; } }
      else if (e.r === "dur" || e.r === "dou") o.sug = (e.r === "dou" ? "Douloureux" : "Trop dur") + " la dernière fois : garder ou alléger";
      // variante plus difficile ou plus facile de la même famille d'exercices
      if (e.r === "facile") o.alt = varOf(e.ex, 1); else if (e.r === "dur" || e.r === "dou") o.alt = varOf(e.ex, -1);
      return o; }), dou: null, rpe: null, home: false, all: false };
    seanceView();
  }
  // Vignette de Yass : calculée une fois ; si la 3D n'est pas encore prête, elle est ajoutée dès qu'elle l'est
  var SNAP = {};
  function varOf(n, dir) {
    var C0 = window.KineVariantes && KineVariantes.chains; if (!C0) return null;
    for (var i = 0; i < C0.length; i++) { var k = C0[i].indexOf(n); if (k >= 0) { var t = C0[i][k + dir]; return t && window.KineBiblio && KineBiblio.find(t) ? { n: t, up: dir > 0 } : null; } }
    return null;
  }
  function sswap(i) { var e = S.list[i]; if (!e || !e.alt) return; var n = e.alt.n; S.list[i] = { ex: n, kg: 0, reps: e.reps, series: e.series, r: null, prev: null, sug: (e.alt.up ? "Variante plus difficile de : " : "Variante plus facile de : ") + e.ex }; seanceView(); }
  function snap(n) { if (SNAP[n]) return SNAP[n]; try { var e = window.KineBiblio && KineBiblio.find(n), u = e && e.thumb || (window.KineAvatar && KineAvatar.supports(n) ? KineAvatar.snapshot(n, 160) : null); if (u) SNAP[n] = u; return u; } catch (er) { return null; } }
  function imgOf(n) { var u = snap(n); return "<img data-n='" + esc(n) + "' alt=''" + (u ? " src='" + u + "'" : "") + ">"; }
  function snapLater(tries) {
    var miss = [].filter.call(sheet().querySelectorAll(".kss-im img[data-n]"), function (im) { return !im.getAttribute("src"); }); if (!miss.length || tries > 60) return;
    setTimeout(function () { miss.forEach(function (im) { var u = snap(im.getAttribute("data-n")); if (u) im.src = u; }); snapLater(tries + 1); }, 500);
  }
  function seanceView() {
    sub = "seance";
    var P = KP.get(C.parcours), E = Math.min(C.etape || 0, P.etapes.length - 1), inL = S.list.map(function (e) { return e.ex; });
    var reco = [C.ref || P.ref].concat(KP.exos(C.parcours, E, C.opts)).filter(function (n, i, a) { return a.indexOf(n) === i && inL.indexOf(n) < 0; });
    var html = top("KineCabinet.fiche(" + q(C.id) + ")", C.alias) + "<div><div class='kf-h1 kcb-h1'>Séance du jour</div><div class='kf-sub'>Étape " + (E + 1) + " : " + esc(P.etapes[E].nom) + "</div></div>";
    // les exercices de la séance
    html += "<div class='kcb-v2h'>Exercices de la séance" + (S.list.length ? " · " + S.list.length : "") + "</div>";
    if (!S.list.length) html += "<div class='kf-note'>Ajoute les exercices de la séance ci-dessous : touche l'image pour voir Yass le faire, « + » pour l'ajouter.</div>";
    html += S.list.map(function (e, i) {
      var pv = e.prev;
      return "<div class='kss-ex'><div class='kss-h'><button class='kss-im' onclick='KineBiblio.demo(" + q(e.ex) + ")' aria-label='Voir Yass faire l&#39;exercice'>" + imgOf(e.ex) + "<i>" + ICON.play + "</i></button>" +
        "<div class='kss-t'><b>" + esc(e.ex) + "</b>" + (pv ? "<span>Dernière fois : " + (pv.series || "") + " × " + (pv.reps || "") + (pv.kg ? " à " + KP.fmt(pv.kg) + " kg" : "") + (pv.r ? ", " + esc((RATE.filter(function (r) { return r[0] === pv.r; })[0] || ["", ""])[1].toLowerCase()) : "") + "</span>" : "") +
        (e.sug ? "<em>" + esc(e.sug) + "</em>" : "") + (e.alt ? "<button class='kss-alt' onclick='KineCabinet.sswap(" + i + ")'>" + (e.alt.up ? "Plus dur : " : "Plus facile : ") + esc(e.alt.n) + " ›</button>" : "") + "</div><button class='kss-x' onclick='KineCabinet.srm(" + i + ")' aria-label='Retirer'>×</button></div>" +
        "<button type='button' class='kst-d' onclick='KineCabinet.sdose(" + i + ")' aria-label='" + att("Régler " + e.ex + " : " + e.series + " séries, " + e.reps + " répétitions, " + KP.fmt(e.kg || 0) + " kg") + "'><span><b>" + e.series + "</b>série" + (e.series > 1 ? "s" : "") + "</span><span><b>" + e.reps + "</b>répét.</span><span><b>" + KP.fmt(e.kg || 0) + "</b>kg</span>" + REGL + "</button>" +
        "<div class='kss-r' role='group' aria-label='Comment ça s&#39;est passé'>" + RATE.map(function (r) { return "<button class='" + r[0] + (e.r === r[0] ? " on" : "") + "' aria-pressed='" + (e.r === r[0]) + "' onclick='KineCabinet.sr(" + i + "," + q(r[0]) + ")'>" + r[1] + "</button>"; }).join("") + "</div></div>";
    }).join("");
    // ajouter : les exercices recommandés pour l'étape, avec Yass
    var shown = S.all ? reco : reco.slice(0, 6);
    html += "<div class='su-card'><div class='su-card-h'><b>Recommandés pour l'étape " + (E + 1) + "</b></div><div class='kss-reco'>" +
      shown.map(function (n) { return "<div class='kss-rc'><button class='kss-im' onclick='KineBiblio.demo(" + q(n) + ")' aria-label='Voir Yass faire " + esc(n) + "'>" + imgOf(n) + "<i>" + ICON.play + "</i></button><span>" + esc(n) + "</span><button class='kss-add' onclick='KineCabinet.sadd(" + q(n) + ")' aria-label='Ajouter " + esc(n) + "'>+</button></div>"; }).join("") + "</div>" +
      (reco.length > 6 ? "<button class='kcb-link' onclick='KineCabinet.sall()'>" + (S.all ? "Moins d'exercices" : "Voir les " + reco.length + " exercices de l'étape") + "</button>" : "") +
      autreEx("menuCab") + modRow("cab") + modPied("cab") + "</div>";
    // la séance dans son ensemble
    var pain = function (k, v0) { return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (v) { return "<button class='" + (S[k] === v ? "sel" : "") + "' onclick='KineCabinet.sd(" + q(k) + "," + v + ")'>" + v + "</button>"; }).join(""); };
    html += "<div class='su-card'><b>La séance dans son ensemble</b><span class='kcb-lab'>Douleur pendant la séance (0 à 10)</span><div class='kcb-pain'>" + pain("dou") + "</div>" +
      "<span class='kcb-lab'>Effort ressenti (0 : repos, 10 : maximal)</span><div class='kcb-pain kss-rpe'>" + pain("rpe") + "</div>" +
      "<label class='kcb-field'><span class='kcb-lab'>Note pour toi (le patient ne la voit pas)</span><input class='kcb-in' id='kcb-snote' maxlength='200' value='" + esc(S.note || "") + "' oninput='KineCabinet.snote(this.value)'></label>" +
      (S.list.length ? "<label class='krl-ok'><input type='checkbox'" + (S.home ? " checked" : "") + " onchange='KineCabinet.shome(this.checked)'><span>Donner aussi ces exercices au patient, pour la maison</span></label>" : "") + "</div>";
    // séances précédentes
    var ref = C.ref || P.ref, SS = (C.seances || []).map(function (x) { var e = sList(x).filter(function (y) { return y.ex === ref && y.kg != null; })[0]; return e ? { d: x.d, kg: e.kg } : null; }).filter(Boolean).reverse();
    if ((C.seances || []).length) html += "<div class='su-card'><div class='su-card-h'><b>Séances précédentes</b><span>" + C.seances.length + "</span></div>" + (SS.length > 1 ? "<div class='kf-sub'>Charge sur " + esc(ref) + "</div>" + bars2(SS) : "") +
      C.seances.slice(0, 8).map(function (x) { var n = (C.notes || []).filter(function (k) { return k.id === x.id; })[0];
        return "<div class='kcb-srow'><b>" + dfr(x.d) + "</b><span>" + sList(x).map(function (e) { return esc(e.ex) + " " + (e.series || "") + "×" + (e.reps || "") + (e.kg ? " " + KP.fmt(e.kg) + " kg" : "") + (e.r && e.r !== "ok" ? " (" + esc((RATE.filter(function (r) { return r[0] === e.r; })[0] || ["", ""])[1].toLowerCase()) + ")" : ""); }).join("<br>") +
          "<br><i>Douleur " + (x.dou != null ? x.dou + "/10" : "–") + (x.rpe != null ? ", effort " + x.rpe + "/10" : "") + (n ? " · " + esc(n.t) : "") + "</i></span></div>"; }).join("") + "</div>";
    var y = sheet().classList.contains("open") && sheet().querySelector(".kss-reco") ? sheet().scrollTop : 0;
    show(html, "<button class='seq-btn-main' onclick='KineCabinet.saveSeance()'" + (S.list.length ? "" : " disabled") + ">Valider la séance" + (S.list.length ? " (" + S.list.length + " exercice" + (S.list.length > 1 ? "s" : "") + ")" : "") + "</button>");
    sheet().scrollTop = y; snapLater(0);
  }
  function sl(i, k, d) { var e = S.list[i], st0 = k === "kg" ? kgStep(e.kg + (d < 0 ? -0.01 : 0)) : 1; e[k] = Math.max(k === "kg" ? 0 : 1, Math.round((e[k] + d * st0) * 10) / 10); e.sug = null; seanceView(); }
  function sdose(i) {
    var e = S.list[i], pv = e.prev, im = sheet().querySelectorAll(".kss-ex .kss-im")[i];
    KineDosage.open(e.ex, { s: e.series, n: e.reps, kg: e.kg || 0 }, function (o) {
      if (o.s === e.series && o.n === e.reps && o.kg === (e.kg || 0)) return;
      e.series = o.s; e.reps = o.n; e.kg = o.kg; e.sug = null; var y = sheet().scrollTop; seanceView(); sheet().scrollTop = y;
    }, im, { note: pv ? "Dernière fois : " + (pv.series || "") + " × " + (pv.reps || "") + (pv.kg ? " à " + KP.fmt(pv.kg) + " kg" : "") : "" });
  }
  // Valeur tapée directement (20 kg sans toucher quarante fois « + »)
  function sv(i, k, t) { var e = S.list[i], v = parseFloat(String(t).replace(",", ".")); if (!e || isNaN(v)) { seanceView(); return; } e[k] = Math.max(k === "kg" ? 0 : 1, Math.min(k === "kg" ? 400 : 100, Math.round(v * (k === "kg" ? 10 : 1)) / (k === "kg" ? 10 : 1))); e.sug = null; seanceView(); }
  function sr(i, r) { S.list[i].r = S.list[i].r === r ? null : r; seanceView(); }
  function srm(i) { S.list.splice(i, 1); seanceView(); }
  function sadd(n) {
    n = String(n || "").trim(); if (!n || S.list.some(function (e) { return e.ex === n; })) return;
    var last = null; (C.seances || []).some(function (x) { last = sList(x).filter(function (e) { return e.ex === n; })[0] || null; return !!last; });
    S.list.push({ ex: n, kg: last && last.kg || 0, reps: last && last.reps || 10, series: last && last.series || 3, r: null, prev: last });
    seanceView();
  }
  function sd(k, v) { S[k] = S[k] === v ? null : v; seanceView(); }
  function saveSeance() {
    if (!S.list.length) { say("Ajoute au moins un exercice."); return; }
    if (S.dou == null) { say("Indique la douleur pendant la séance."); return; }
    var P = KP.get(C.parcours), ref = C.ref || P.ref, list = S.list.map(function (e) { var o = { ex: e.ex, kg: e.kg, reps: e.reps, series: e.series }; if (e.r) o.r = e.r; return o; });
    var main = list.filter(function (e) { return e.ex === ref; })[0] || list[0];
    // ex, kg, reps, series : l'exercice de référence (ou le premier), pour la courbe de charge et les anciennes versions
    var data = { d: iso(), ex: main.ex, kg: main.kg, reps: main.reps, series: main.series, dou: S.dou, list: list }, note = (S.note || "").trim().slice(0, 200);
    if (S.rpe != null) data.rpe = S.rpe;
    loading("Enregistrement…");
    fbCab.seance(C.id, data).then(function (id) { return note ? fbCab.note(C.id, id, { d: data.d, t: note }) : null; })
      .then(function () { if (!S.home) return; var ex = list.map(function (e) { return e.ex; }).slice(0, 10), d2 = { exos: ex, exosD: iso(), exosAt: Date.now() }; return fbCab.save(C.id, d2).then(function () { C.exos = ex; C.exosD = d2.exosD; C.exosAt = d2.exosAt; }); })
      .then(function () { say(S.home ? "Séance enregistrée, et envoyée au patient pour la maison." : "Séance enregistrée."); fiche(C.id); }, fail);
  }

  /* ════════ Inclinomètre : le téléphone mesure l'angle du genou ════════
     Téléphone à plat sur la cuisse puis sur le tibia, le haut du téléphone toujours vers le pied :
     flexion = inclinaison de la cuisse − inclinaison du tibia. */
  var I = null;
  function ov(id) { var el = $(id); if (!el) { el = document.createElement("div"); el.id = id; el.className = "kcb-incl-ov"; el.setAttribute("role", "dialog"); document.body.appendChild(el); } return el; }
  // Deux façons de mesurer : téléphone posé sur la jambe, ou photo de profil avec 3 points
  function incl(m, sd) {
    if (KP.M[m].incl >= 2) { inclPhone(m, sd); return; }
    var el = ov("kcb-incl"); el.setAttribute("aria-label", "Mesurer l'angle");
    el.innerHTML = "<div class='kcb-incl-card'><div class='kcb-mh'><span>" + esc(KP.M[m].l) + ", côté " + (sd === "a" ? "atteint" : "sain") + "</span><button class='kf-back' onclick='KineCabinet.inclClose()' aria-label='Fermer'>×</button></div>" +
      "<button class='krl-row' onclick='KineCabinet.photo(" + q(m) + "," + q(sd) + ")'><span class='krl-ic soft'><svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M4 8h3l2-3h6l2 3h3v11H4z'/><circle cx='12' cy='13' r='3.5'/></svg></span><span class='krl-t'><b>Sur une photo</b><span>De profil, 3 points à ajuster du doigt</span></span></button>" +
      "<button class='krl-row' onclick='KineCabinet.inclPhone(" + q(m) + "," + q(sd) + ")'><span class='krl-ic soft'><svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' aria-hidden='true'><rect x='7' y='2' width='10' height='20' rx='2.5'/><path d='M11 18h2'/></svg></span><span class='krl-t'><b>Téléphone posé sur la jambe</b><span>Sur la cuisse, puis sur le tibia</span></span></button></div>";
    el.classList.add("open");
  }
  function inclPhone(m, sd) {
    I = { m: m, sd: sd, step: 0, buf: [], thigh: null, res: null, got: false };
    var el = $("kcb-incl"); if (!el) { el = document.createElement("div"); el.id = "kcb-incl"; el.className = "kcb-incl-ov"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Mesure avec le téléphone"); document.body.appendChild(el); }
    var mot = KP.M[m].incl === 3, EV = mot ? window.DeviceMotionEvent : window.DeviceOrientationEvent;
    var start = function () { window.addEventListener(mot ? "devicemotion" : "deviceorientation", mot ? onMot : onOri); setTimeout(function () { if (I && !I.got) { I.err = 1; inclView(); } }, 1800); inclView(); };
    if (EV && typeof EV.requestPermission === "function") {
      EV.requestPermission().then(function (r) { if (r === "granted") start(); else { I.err = 2; inclView(); } }, function () { I.err = 2; inclView(); });
    } else start();
    el.classList.add("open");
  }
  function onOri(e) { if (!I || e.beta == null) return; I.got = true; I.buf.push(e.beta); if (I.buf.length > 15) I.buf.shift(); var c = $("kcb-ang"); if (c) c.textContent = Math.round(med()) + "°"; var s = $("kcb-stab"); if (s) s.className = spread() < 1.5 ? "ok" : ""; }
  // Téléphone dans la longueur du bras : angle entre son grand axe et la verticale (pesanteur), quel que soit le côté de l'écran
  function onMot(e) {
    var a = e && e.accelerationIncludingGravity; if (!I || !a || a.y == null) return;
    var g = Math.sqrt((a.x || 0) * (a.x || 0) + a.y * a.y + (a.z || 0) * (a.z || 0)); if (g < 5) return;
    var c = Math.max(-1, Math.min(1, (KP.M[I.m].iref === "up" ? a.y : -a.y) / g));
    I.got = true; I.buf.push(Math.acos(c) * 180 / Math.PI - (KP.M[I.m].iref === "h" ? 90 : 0));   // « h » : angle avec l'horizontale (hanche, jambe tendue) if (I.buf.length > 15) I.buf.shift();
    var el = $("kcb-ang"); if (el) el.textContent = Math.round(med()) + "°"; var st = $("kcb-stab"); if (st) st.className = spread() < 2 ? "ok" : "";
  }
  function med() { var a = I.buf.slice().sort(function (x, y) { return x - y; }); return a.length ? a[Math.floor(a.length / 2)] : 0; }
  function spread() { if (I.buf.length < 8) return 99; return Math.max.apply(null, I.buf) - Math.min.apply(null, I.buf); }
  function inclView() {
    var el = $("kcb-incl"); if (!el || !I) return;
    var isExt = I.m === "ext";
    var body;
    if (I.err) body = "<p>" + (I.err === 2 ? "L'accès aux capteurs a été refusé. Tu peux l'autoriser dans les réglages du navigateur, ou saisir la valeur mesurée au goniomètre." : "Le capteur d'inclinaison ne répond pas sur cet appareil. Saisis la valeur mesurée au goniomètre.") + "</p><button class='seq-btn-main' onclick='KineCabinet.inclClose()'>Fermer</button>";
    else if (I.res != null) body = "<div class='kcb-ang big'>" + KP.fmt(I.res) + "°</div><p>" + (isExt ? (I.res < 0 ? "Déficit d'extension de " + KP.fmt(-I.res) + "°." : I.res > 0 ? "Hyperextension de " + KP.fmt(I.res) + "°." : "Extension complète.") : KP.M[I.m].incl === 2 ? "Inclinaison du tibia : flexion dorsale en charge." : KP.M[I.m].incl === 3 ? esc(KP.M[I.m].l) + "." : "Flexion du genou.") + "</p>" +
      "<button class='seq-btn-main' onclick='KineCabinet.inclUse()'>Utiliser cette valeur</button><button class='seq-btn-secondary' onclick='KineCabinet.inclPhone(" + q(I.m) + "," + q(I.sd) + ")'>Recommencer</button>";
    else if (KP.M[I.m].incl === 3) body = "<div class='kcb-ang' id='kcb-ang'>–</div><div id='kcb-stab'>Garde le téléphone immobile en fin de mouvement</div>" +
      "<ol class='kcb-isteps'><li class='now'>" + KP.M[I.m].ph + "</li></ol>" +
      "<button class='seq-btn-main' onclick='KineCabinet.inclTake()'>Enregistrer l'angle</button>";
    else if (KP.M[I.m].incl === 2) body = "<div class='kcb-ang' id='kcb-ang'>–</div><div id='kcb-stab'>Garde le téléphone immobile</div>" +
      "<ol class='kcb-isteps'><li class='now'>Le patient en fente contre le mur, à sa distance maximale. Pose le téléphone à plat sur l'avant du <b>tibia</b>, <b>le haut du téléphone vers le genou</b>.</li></ol>" +
      "<button class='seq-btn-main' onclick='KineCabinet.inclTake()'>Enregistrer l'angle du tibia</button>";
    else body = "<div class='kcb-ang' id='kcb-ang'>–</div><div id='kcb-stab'>Garde le téléphone immobile</div>" +
      "<ol class='kcb-isteps'><li class='" + (I.step === 0 ? "now" : "done") + "'>Pose le téléphone à plat sur la face avant de la <b>cuisse</b>, écran vers le haut, <b>le haut du téléphone vers le pied</b>.</li>" +
      "<li class='" + (I.step === 1 ? "now" : "") + "'>Pose-le de la même façon sur le <b>tibia</b>, juste sous le genou.</li></ol>" +
      "<button class='seq-btn-main' onclick='KineCabinet.inclTake()'>" + (I.step === 0 ? "Enregistrer la cuisse" : "Enregistrer le tibia") + "</button>";
    el.innerHTML = "<div class='kcb-incl-card'><div class='kcb-mh'><span>" + esc(KP.M[I.m].l) + ", côté " + (I.sd === "a" ? "atteint" : "sain") + "</span><button class='kf-back' onclick='KineCabinet.inclClose()' aria-label='Fermer'>×</button></div>" + body + "</div>";
  }
  function inclTake() {
    if (!I.buf.length) return;
    var v = med();
    if (KP.M[I.m].incl === 2) { I.res = Math.round(90 - Math.abs(v)); inclView(); return; }
    if (KP.M[I.m].incl === 3) { I.res = Math.round(v); inclView(); return; }   // inclinaison du tibia par rapport à la verticale
    if (I.step === 0) { I.thigh = v; I.step = 1; I.buf = []; inclView(); return; }
    var flex = Math.round(I.thigh - v);
    I.res = I.m === "ext" ? -flex : flex; inclView();
  }
  function inclUse() {
    var el = sheet().querySelector("input[data-m='" + I.m + "'][data-s='" + I.sd + "'][data-i='0']");
    if (el) { el.value = String(I.res); live(); }
    inclClose();
  }
  // Test de saut au téléphone : les essais remplissent les cases (hauteur), ou le RSI et le temps de contact
  function saut(m, sd) {
    var d = KP.M[m]; if (!window.KineSaut) return;
    var put = function (k, i, v) { var el = sheet().querySelector("input[data-m='" + k + "'][data-s='" + sd + "'][data-i='" + i + "']"); if (el) el.value = String(v).replace(".", ","); };
    KineSaut.test({ mode: d.saut, title: d.saut === "rsi" ? "Sauts répétés" : d.l, side: d.s ? "côté " + (sd === "a" ? "atteint" : "sain") : "", n: d.n || 1,
      onUse: function (v) { if (d.saut === "rsi") { put("rsi", 0, v.rsi); put("tcs", 0, v.tc); } else v.slice(0, d.n || 1).forEach(function (x, i) { put(m, i, x); }); live(); } });
  }
  // Score Ankle-GO : reprend le side hop et la FAAM déjà saisis, puis remplit la case
  function calcul(m) {
    var at = function (k) { var e = sheet().querySelector("input[data-m='" + k + "'][data-s='a'][data-i='0']"), v = e && e.value.trim().replace(",", "."); return v && isFinite(+v) ? +v : null; };
    KineAnkleGo.open({ pre: { sht: at("hopside"), avq: at("faam") }, use: function (v) { var e = sheet().querySelector("input[data-m='" + m + "'][data-s='a'][data-i='0']"); if (e) e.value = String(v); live(); } });
  }
  function inclClose() { window.removeEventListener("deviceorientation", onOri); window.removeEventListener("devicemotion", onMot); var el = $("kcb-incl"); if (el) el.classList.remove("open"); I = null; }

  /* ════════ Angle sur photo : hanche, genou, cheville ════════
     Points proposés par la détection de posture (si elle répond), ajustables du doigt.
     Flexion = 180° − angle formé en dessous du genou par la cuisse et la jambe. La photo n'est pas enregistrée. */
  var PH = null;
  function photo(m, sd) {
    inclClose();
    PH = { m: m, sd: sd, pts: null, hyper: false };
    var inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.setAttribute("capture", "environment");
    inp.onchange = function () { var f = inp.files && inp.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { PH.src = r.result; photoLoad(); }; r.readAsDataURL(f); };
    inp.click();
  }
  function photoLoad() {
    var img = new Image();
    img.onload = function () {
      PH.w = img.naturalWidth; PH.h = img.naturalHeight; PH.img = img;
      PH.pts = [{ x: .22, y: .62 }, { x: .5, y: .38 }, { x: .78, y: .66 }];
      photoView("Recherche des repères…");
      autoPoints(img).then(function (p) { if (p && PH) PH.pts = p; if (PH) photoView(p ? "" : "Repères non trouvés : place les 3 points à la main."); });
    };
    img.src = PH.src;
  }
  function autoPoints(img) {
    if (!window.KineCamera || !KineCamera.pose) return Promise.resolve(null);
    var done = false;
    return Promise.race([
      KineCamera.pose("full").then(function (det) {
        var c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext("2d").drawImage(img, 0, 0);
        var r = det.detectForVideo(c, performance.now() + 1000), lm = r && r.landmarks && r.landmarks[0]; if (!lm) return null;
        var v = function (i) { return lm[i].visibility == null ? 1 : lm[i].visibility; };
        var L = v(23) + v(25) + v(27), R = v(24) + v(26) + v(28), ids = L >= R ? [23, 25, 27] : [24, 26, 28];
        return ids.map(function (i) { return { x: Math.max(0, Math.min(1, lm[i].x)), y: Math.max(0, Math.min(1, lm[i].y)) }; });
      }).catch(function () { return null; }),
      new Promise(function (r) { setTimeout(function () { if (!done) r(null); }, 8000); })
    ]).then(function (x) { done = true; return x; });
  }
  function angleOf(p, W, H) {
    var a = { x: p[0].x * W - p[1].x * W, y: p[0].y * H - p[1].y * H }, b = { x: p[2].x * W - p[1].x * W, y: p[2].y * H - p[1].y * H };
    var cos = (a.x * b.x + a.y * b.y) / (Math.hypot(a.x, a.y) * Math.hypot(b.x, b.y) || 1);
    return Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI;
  }
  function photoValue() { var flex = Math.round(180 - angleOf(PH.pts, PH.w, PH.h)); return PH.m === "ext" ? (PH.hyper ? flex : -flex) : flex; }
  function photoView(note) {
    var el = ov("kcb-photo"); el.classList.add("kcb-photo-ov"); el.setAttribute("aria-label", "Angle sur photo");
    var W = PH.w, H = PH.h, p = PH.pts, X = function (i) { return (p[i].x * W).toFixed(1); }, Y = function (i) { return (p[i].y * H).toFixed(1); };
    var r = Math.max(W, H) / 40, sw = Math.max(W, H) / 220, v = photoValue(), isExt = PH.m === "ext";
    var names = ["Grand trochanter", "Interligne externe", "Malléole externe"];
    el.innerHTML = "<div class='kph'><div class='kcb-mh'><span>" + esc(KP.M[PH.m].l) + ", côté " + (PH.sd === "a" ? "atteint" : "sain") + "</span><button class='kf-back' onclick='KineCabinet.photoClose()' aria-label='Fermer'>×</button></div>" +
      "<div class='kph-stage'><img src='" + PH.src + "' alt='Photo de la jambe'><svg id='kph-svg' viewBox='0 0 " + W + " " + H + "' preserveAspectRatio='xMidYMid meet' role='img' aria-label='Points de mesure, angle " + v + " degrés'>" +
        "<line x1='" + X(0) + "' y1='" + Y(0) + "' x2='" + X(1) + "' y2='" + Y(1) + "' stroke='#7CF0D6' stroke-width='" + sw + "'/><line x1='" + X(1) + "' y1='" + Y(1) + "' x2='" + X(2) + "' y2='" + Y(2) + "' stroke='#7CF0D6' stroke-width='" + sw + "'/>" +
        p.map(function (_, i) { return "<circle data-i='" + i + "' cx='" + X(i) + "' cy='" + Y(i) + "' r='" + r + "' fill='rgba(124,240,214,.28)' stroke='" + (i === 1 ? "#fff" : "#7CF0D6") + "' stroke-width='" + sw + "'><title>" + names[i] + "</title></circle>"; }).join("") +
      "</svg><div class='kph-val'><b>" + v + "°</b><span>" + (isExt ? (v < 0 ? "déficit d'extension" : v > 0 ? "hyperextension" : "extension complète") : "flexion") + "</span></div></div>" +
      "<p class='kph-help'>" + esc(note || "Fais glisser les points sur le grand trochanter, l'interligne externe du genou et la malléole externe.") + "</p>" +
      (isExt ? "<label class='krl-ok kph-hyp'><input type='checkbox' onchange='KineCabinet.photoHyper(this.checked)'" + (PH.hyper ? " checked" : "") + "><span>Le genou part en hyperextension</span></label>" : "") +
      "<div class='kcb-two'><button class='seq-btn-secondary' onclick='KineCabinet.photo(" + q(PH.m) + "," + q(PH.sd) + ")'>Reprendre</button><button class='seq-btn-main' onclick='KineCabinet.photoUse()'>Utiliser " + v + "°</button></div></div>";
    el.classList.add("open");
    dragWire();
  }
  function dragWire() {
    var svg = $("kph-svg"); if (!svg) return;
    var cur = -1;
    var pos = function (e) { var b = svg.getBoundingClientRect(), sc = Math.min(b.width / PH.w, b.height / PH.h), ox = (b.width - PH.w * sc) / 2, oy = (b.height - PH.h * sc) / 2;
      return { x: Math.max(0, Math.min(1, (e.clientX - b.left - ox) / sc / PH.w)), y: Math.max(0, Math.min(1, (e.clientY - b.top - oy) / sc / PH.h)) }; };
    svg.addEventListener("pointerdown", function (e) {
      var p = pos(e), best = -1, bd = 1e9;
      PH.pts.forEach(function (q0, i) { var d = Math.hypot((q0.x - p.x) * PH.w, (q0.y - p.y) * PH.h); if (d < bd) { bd = d; best = i; } });
      if (bd < Math.max(PH.w, PH.h) / 6) { cur = best; svg.setPointerCapture(e.pointerId); e.preventDefault(); }
    });
    svg.addEventListener("pointermove", function (e) { if (cur < 0) return; PH.pts[cur] = pos(e); move(); });
    svg.addEventListener("pointerup", function () { if (cur >= 0) { cur = -1; photoView(); } });
    function move() {
      var c = svg.querySelectorAll("circle"), l = svg.querySelectorAll("line"), P = PH.pts, W = PH.w, H = PH.h;
      c[cur].setAttribute("cx", P[cur].x * W); c[cur].setAttribute("cy", P[cur].y * H);
      l[0].setAttribute("x1", P[0].x * W); l[0].setAttribute("y1", P[0].y * H); l[0].setAttribute("x2", P[1].x * W); l[0].setAttribute("y2", P[1].y * H);
      l[1].setAttribute("x1", P[1].x * W); l[1].setAttribute("y1", P[1].y * H); l[1].setAttribute("x2", P[2].x * W); l[1].setAttribute("y2", P[2].y * H);
      var b = document.querySelector(".kph-val b"); if (b) b.textContent = photoValue() + "°";
    }
  }
  function photoHyper(v) { PH.hyper = !!v; photoView(); }
  function photoUse() {
    var el = sheet().querySelector("input[data-m='" + PH.m + "'][data-s='" + PH.sd + "'][data-i='0']");
    if (el) { el.value = String(photoValue()); live(); }
    // la photo est gardée avec le bilan, annotée (points, traits et angle), réduite et compressée
    var v = photoValue(), img = annotated(PH, v);
    PHOTOS = PHOTOS.filter(function (x) { return !(x.m === PH.m && x.sd === PH.sd); });
    if (img) PHOTOS.push({ m: PH.m, sd: PH.sd, v: v, img: img });
    photoClose(); phPending();
  }
  // Image réduite (900 px au plus) avec les repères et l'angle dessinés, en JPEG
  function annotated(ph, v) {
    try {
      var k = Math.min(1, 900 / Math.max(ph.w, ph.h)), W = Math.round(ph.w * k), H = Math.round(ph.h * k), c = document.createElement("canvas"); c.width = W; c.height = H;
      var g = c.getContext("2d"); g.drawImage(ph.img, 0, 0, W, H);
      if (ph.pts) {
        var P = ph.pts.map(function (p) { return [p.x * W, p.y * H]; }), lw = Math.max(3, W / 160);
        g.strokeStyle = "#7CF0D6"; g.lineWidth = lw; g.beginPath(); g.moveTo(P[0][0], P[0][1]); g.lineTo(P[1][0], P[1][1]); g.lineTo(P[2][0], P[2][1]); g.stroke();
        P.forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], lw * 2.2, 0, 7); g.stroke(); });
      }
      if (v != null) { var fs = Math.round(W / 9); g.font = "800 " + fs + "px sans-serif"; g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(0, H - fs * 1.5, W, fs * 1.5); g.fillStyle = "#fff"; g.fillText(v + "°", fs * 0.4, H - fs * 0.4); }
      return c.toDataURL("image/jpeg", 0.62);
    } catch (e) { return null; }
  }
  /* ════════ Photos du bilan : angles mesurés, ou photo libre (cicatrice, œdème, posture) ════════ */
  var PHOTOS = [];   // photos du bilan en cours, enregistrées avec lui
  function phPending() {
    var el = $("kcb-php"); if (!el) return;
    el.innerHTML = PHOTOS.length ? "<div class='kcb-phgrid'>" + PHOTOS.map(function (x, i) { return "<figure><img src='" + x.img + "' alt=''><figcaption>" + esc(phCap(x)) + "</figcaption><button class='kcb-phx' onclick='KineCabinet.phDrop(" + i + ")' aria-label='Retirer la photo'>×</button></figure>"; }).join("") + "</div>" : "";
  }
  function phCap(x) { return x.m && KP.M[x.m] ? (KP.M[x.m].c || KP.M[x.m].l) + (x.sd ? ", " + (x.sd === "a" ? "atteint" : "sain") : "") + (x.v != null ? ", " + x.v + "°" : "") : (x.cap || "Photo"); }
  function phAdd() {
    var inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.setAttribute("capture", "environment");
    inp.onchange = function () { var f = inp.files && inp.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () {
      var img = annotated({ img: im, w: im.naturalWidth, h: im.naturalHeight, pts: null }, null);
      if (img) KinePanneau.demander({ t: "Ajouter cette photo", saisie: "Légende (facultatif)", oui: "Ajouter", non: "Sans légende" }).then(function (cap) { PHOTOS.push({ m: null, img: img, cap: (cap || "").slice(0, 60) || "Photo" }); phPending(); }); }; im.src = r.result; }; r.readAsDataURL(f); };
    inp.click();
  }
  function phDrop(i) { PHOTOS.splice(i, 1); phPending(); }
  var PHC = { pid: null, list: null };
  function photosLoad() {
    if (PHC.pid === C.id && PHC.list) return Promise.resolve(PHC.list);
    if (!fbCab.photos) return Promise.resolve([]);
    return fbCab.photos(C.id).then(function (l) { PHC = { pid: C.id, list: l }; return l; }, function () { return []; });
  }
  // Galerie : toutes les photos du patient (ou celles d'un bilan), de la plus récente à la plus ancienne
  function photosGallery(el, bid) {
    if (!el) return;
    photosLoad().then(function (l) {
      var L0 = l.filter(function (x) { return !bid || x.b === bid; }); if (!el.isConnected) return;
      el.innerHTML = L0.length ? "<div class='su-card'><div class='su-card-h'><b>Photos</b><span>" + L0.length + "</span></div><div class='kcb-phgrid'>" + L0.map(function (x) {
        return "<figure onclick='KineCabinet.phView(" + q(x.id) + ")'><img src='" + x.img + "' alt='' loading='lazy'><figcaption>" + esc(dfr(x.d) + " · " + phCap(x)) + "</figcaption></figure>"; }).join("") + "</div></div>" : "";
    });
  }
  function phView(id) {
    var x = (PHC.list || []).filter(function (p) { return p.id === id; })[0]; if (!x) return;
    var el = ov("kcb-phv"); el.setAttribute("aria-label", "Photo du bilan"); el.onclick = function (e) { if (e.target === el) el.classList.remove("open"); };
    el.innerHTML = "<div class='kcb-incl-card'><div class='kcb-mh'><span>" + esc(dfr(x.d) + " · " + phCap(x)) + "</span><button class='kf-back' onclick='document.getElementById(\"kcb-phv\").classList.remove(\"open\")' aria-label='Fermer'>×</button></div><img class='kcb-phbig' src='" + x.img + "' alt=''>" +
      "<button class='seq-btn-secondary kcb-danger' onclick='KineCabinet.phDel(" + q(x.id) + ")'>Supprimer cette photo</button></div>";
    el.classList.add("open");
  }
  function phDel(id) {
    KinePanneau.demander({ t: "Supprimer cette photo ?", oui: "Supprimer", danger: 1 }).then(function (ok) { if (!ok) return;
      fbCab.photoDel(C.id, id).then(function () { PHC.list = (PHC.list || []).filter(function (p) { return p.id !== id; }); var el = $("kcb-phv"); if (el) el.classList.remove("open"); reView(); }, fail);
    });
  }
  function photoClose() { var el = $("kcb-photo"); if (el) { el.classList.remove("open"); el.innerHTML = ""; } PH = null; }

  /* ════════ Guide d'orientation du genou ════════ */
  function guide(forWho) {
    if (forWho !== gFor) gStep = 0;
    if (forWho !== gFor || !gAns) {   // zone de départ : celle du parcours en cours
      var cur = forWho === "new" ? draft && KP.P[draft.parcours] : forWho && C ? KP.P[C.parcours] : null;
      if (cur && cur.zone && cur.zone !== gZone) { gZone = cur.zone; gAns = null; }
    }
    gFor = forWho; gAns = gAns || { alertes: [] };
    if (gMode === "rapide") { guideQuick(); return; }
    var GZ = KP.GUIDES[gZone], G = GZ.g, r = KP.guide(gAns, gZone), Q = {}; G.q.forEach(function (x) { Q[x.id] = x; });
    var nAl = gAns.alertes.length, sugT = (r.suggest || []).map(function (x) { return x.t; });
    var html = top(forWho === "new" ? "KineCabinet.nouveau()" : forWho ? "KineCabinet.fiche(" + q(forWho) + ")" : "KineCabinet.open()", "Guide d'orientation") +
      "<div class='kc-seg kgd-zone' role='group' aria-label='Zone'>" + KP.ZONES.filter(function (z) { return KP.GUIDES[z[0]]; }).map(function (z) { return "<button type='button' class='" + (gZone === z[0] ? "on" : "") + "' aria-pressed='" + (gZone === z[0]) + "' onclick='KineCabinet.gZ(" + q(z[0]) + ")'>" + esc(z[1]) + "</button>"; }).join("") + "</div>" +
      "<div><div class='kf-h1 kcb-h1'>" + esc(GZ.titre) + "</div><div class='kf-sub'>Coche ce que tu observes : le guide classe les pistes et explique pourquoi. Une aide au raisonnement, pas un diagnostic.</div></div>" +
      "<button class='kgq-modeb' onclick='KineCabinet.gMode(\"rapide\")'>Mode rapide : une question par écran ›</button>";
    // 1. alertes
    html += "<section class='kgd-sec" + (nAl ? " alert" : "") + "'><div class='kgd-h'><i>1</i><b>Signes d'alerte</b><span>" + (nAl ? nAl + " coché" + (nAl > 1 ? "s" : "") : "à écarter d'abord") + "</span></div>" +
      G.alertes.map(function (a) { var on = gAns.alertes.indexOf(a.id) >= 0; return "<button class='kgd-al" + (on ? " on" : "") + "' onclick='KineCabinet.gA(" + q(a.id) + ")' aria-pressed='" + on + "'><i>" + (on ? "!" : "") + "</i><span>" + esc(a.t) + "</span></button>"; }).join("") + "</section>";
    // 2 et 3. interrogatoire et examen
    var G_SEC = [["Interrogatoire", G.q.filter(function (x) { return x.id !== "tests"; }).map(function (x) { return x.id; })], ["Examen clinique", ["tests"]]];   // les questions de la zone, dans leur ordre
    G_SEC.forEach(function (sec, si) {
      html += "<section class='kgd-sec'><div class='kgd-h'><i>" + (si + 2) + "</i><b>" + esc(sec[0]) + "</b>" + (sec[1][0] === "tests" ? "<span>appui long : description</span>" : "") + "</div>" +
        sec[1].map(function (id) {
          var x = Q[id];
          return "<div class='kgd-q'><span class='kcb-lab'>" + esc(x.t) + (x.multi ? " <em>plusieurs choix</em>" : "") + "</span><div class='kf-chips kgd-chips'>" + x.ch.map(function (c) {
            var v = gAns[x.id], on = x.multi ? (v || []).indexOf(c[0]) >= 0 : v === c[0], info = id === "tests" && KP.TESTS[c[0]];
            var neg = id === "tests" && (gAns.neg || []).indexOf(c[0]) >= 0, sg = id === "tests" && sugT.indexOf(c[0]) >= 0;
            return "<button type='button' class='" + (on ? "sel" : "") + (neg ? " neg" : "") + (sg ? " sug kf-hop" : "") + (info ? " kgd-t" : "") + "'" + (info ? " data-t='" + c[0] + "'" : "") + " onclick='KineCabinet.gQ(" + q(x.id) + "," + q(c[0]) + "," + (x.multi ? 1 : 0) + ",this)'>" + esc(c[1]) + (neg ? " · négatif" : "") + (info ? "<i aria-hidden='true'>?</i>" : "") + "</button>"; }).join("") + "</div></div>";
        }).join("") + "</section>";
    });
    // à tester ensuite : les tests qui départagent le mieux les pistes en cours
    if (r.suggest && r.suggest.length) html += "<section class='kgd-sec kgd-sug'><div class='kgd-h'><i>4</i><b>À tester ensuite</b><span>pour départager les pistes</span></div>" +
      r.suggest.map(function (x, i) { return "<div class='kgd-st" + (i === 0 ? " kf-hop" : "") + "'><button class='kgd-stn kgd-t' data-t='" + x.t + "' onclick='KineCabinet.testInfo(" + q(x.t) + ")'><b>" + esc(x.nom) + "</b><span>pour : " + esc(x.pour) + " · appui pour la description</span></button>" +
        "<div class='kgd-pn'><button onclick='KineCabinet.gQ(\"tests\"," + q(x.t) + ",1)'>Positif</button><button class='n' onclick='KineCabinet.gN(" + q(x.t) + ")'>Négatif</button></div></div>"; }).join("") + "</section>";
    // pistes
    html += "<div class='kcb-v2h' id='kgd-res'>Pistes</div>";
    if (r.alertes.length) html += r.alertes.map(function (a) { return "<div class='kcb-alert'><b>" + esc(a.d) + "</b><span>" + esc(a.t) + "</span></div>"; }).join("");
    if (!r.pistes.length) html += "<div class='kgd-empty'><b>Pas encore de piste</b><span>Renseigne l'interrogatoire et les tests. Sans piste claire, le parcours « " + esc(KP.P[GZ.def].nom) + " » permet de commencer.</span></div>";
    var mx = r.pistes.length ? r.pistes[0].score : 1;
    html += r.pistes.map(function (p, i) {
      return "<div class='kgd-p" + (i === 0 ? " first" : "") + "'><div class='kgd-ph'><i>" + (i + 1) + "</i><div><b>" + esc(p.nom) + "</b><span>" + (i === 0 ? "Piste principale" : "Autre piste") + "</span></div></div>" +
        "<div class='kgd-bar'><u style='width:" + Math.round(p.score / mx * 100) + "%'></u></div>" +
        "<div class='kgd-why'>" + p.why.map(function (w) { return "<span>" + esc(w) + "</span>"; }).join("") + "</div>" +
        "<div class='kgd-note'>" + esc(p.note) + "</div>" +
        (KP.P[p.parcours] ? "<div class='kgd-mes'><b>Au premier bilan :</b> " + esc([KP.P[p.parcours].key.m].concat(KP.P[p.parcours].mes).filter(function (m, i, a) { return a.indexOf(m) === i && KP.M[m] && KP.M[m].g !== "Questionnaire"; }).slice(0, 4).map(function (m) { return KP.M[m].c || KP.M[m].l; }).join(", ")) + "</div>" : "") +
        (gFor ? "<button class='" + (i === 0 ? "seq-btn-main" : "seq-btn-secondary") + "' onclick='KineCabinet.gUse(" + q(p.parcours) + ")'>Parcours « " + esc(KP.P[p.parcours].nom) + " »</button>" : "") + "</div>";
    }).join("");
    if (gFor) html += "<button class='v2-row' onclick='KineCabinet.gUse(" + q(GZ.def) + ")'><b>" + esc(GZ.defNom) + "</b><span>›</span></button>";
    html += "<details class='kf-acc kcb-acc'><summary>Sources</summary><ul class='kcb-src'>" + GZ.src.map(function (s) { return "<li>" + esc(KP.SRC[s]) + "</li>"; }).join("") + "</ul></details>";
    var p0 = r.pistes[0], foot = "<div class='kgd-foot'><div><span>" + (r.alertes.length ? "Signe d'alerte" : p0 ? "Piste principale" : "Pistes") + "</span><b>" + esc(r.alertes.length ? "Avis médical d'abord" : p0 ? p0.nom : "à compléter") + "</b></div>" +
      "<button class='kcb-cta' onclick='KineCabinet.gGo()'>Voir</button><button class='kcb-link' onclick='KineCabinet.gReset()'>Effacer</button></div>";
    var y = sheet().classList.contains("open") ? sheet().scrollTop : 0;
    show(html, foot, gFor ? null : "guide");
    sheet().scrollTop = y;
    holdWire();
  }
  /* ════════ Guide, mode rapide : une question par écran, de grosses tuiles, « Passer » partout ════════
     Le guide propose le test suivant au fur et à mesure ; les pistes se mettent à jour en bas. */
  var gMode = (function () { try { return localStorage.getItem("kf-guide-mode") || "rapide"; } catch (e) { return "rapide"; } })(), gStep = 0;
  function gModeSet(m) { gMode = m; try { localStorage.setItem("kf-guide-mode", m); } catch (e) {} gStep = 0; guide(gFor); sheet().scrollTop = 0; }
  function gSteps() {
    var G = KP.GUIDES[gZone].g;
    return [{ k: "zone" }, { k: "alertes" }].concat(G.q.filter(function (x) { return x.id !== "tests"; }).map(function (x) { return { k: "q", id: x.id }; })).concat([{ k: "tests" }, { k: "res" }]);
  }
  function nextTest(r) {
    var done = (gAns.tests || []).concat(gAns.neg || [], gAns.skipT || []);
    return (r.suggest || []).filter(function (x) { return done.indexOf(x.t) < 0; })[0] || null;
  }
  function guideQuick() {
    var GZ = KP.GUIDES[gZone], G = GZ.g, r = KP.guide(gAns, gZone), S = gSteps();
    if (gStep >= S.length) gStep = S.length - 1;
    var st = S[gStep], body = "", foot = "", nQ = S.length - 1;
    var hd = "<div class='kgq-top'><button class='kf-back' onclick='KineCabinet.gqBack()' aria-label='Retour'>" + ICON.back + "</button><div class='kgq-prog' aria-hidden='true'><u style='width:" + Math.round(gStep / nQ * 100) + "%'></u></div>" +
      "<button class='kgq-mode' onclick='KineCabinet.gMode(\"complet\")'>Vue complète</button></div>";
    var tiles = function (ch, isOn, fn) { return "<div class='kgq-tiles'>" + ch.map(function (c) { var on = isOn(c[0]); return "<button class='kgq-tile" + (on ? " on" : "") + "' aria-pressed='" + on + "' onclick='" + fn(c[0]) + "'>" + esc(c[1]) + "</button>"; }).join("") + "</div>"; };
    var skip = "<button class='kgq-skip' onclick='KineCabinet.gqNext()'>Passer</button>";
    if (st.k === "zone") {
      body = "<div class='kgq-k'>Zone</div><div class='kgq-q'>Où est le problème ?</div>" + tiles(KP.ZONES.filter(function (z) { return KP.GUIDES[z[0]]; }), function (z) { return z === gZone; }, function (z) { return "KineCabinet.gqZone(" + q(z) + ")"; });
      foot = "<button class='seq-btn-main' onclick='KineCabinet.gqNext()'>Continuer avec « " + esc((KP.ZONES.filter(function (z) { return z[0] === gZone; })[0] || ["", ""])[1]) + " »</button>";
    } else if (st.k === "alertes") {
      var nA = gAns.alertes.length;
      body = "<div class='kgq-k'>Signes d'alerte</div><div class='kgq-q'>Un de ces signes ?</div><div class='kf-sub'>À écarter d'abord. Touche ceux qui sont présents.</div>" +
        "<div class='kgq-list'>" + G.alertes.map(function (a) { var on = gAns.alertes.indexOf(a.id) >= 0; return "<button class='kgq-al" + (on ? " on" : "") + "' aria-pressed='" + on + "' onclick='KineCabinet.gqA(" + q(a.id) + ")'><i>" + (on ? "!" : "") + "</i><span>" + esc(a.t) + "</span></button>"; }).join("") + "</div>";
      foot = "<button class='seq-btn-main' onclick='KineCabinet.gqNext()'>" + (nA ? "Continuer (" + nA + " signe" + (nA > 1 ? "s" : "") + " d'alerte)" : "Aucun, on continue") + "</button>";
    } else if (st.k === "q") {
      var x = G.q.filter(function (y) { return y.id === st.id; })[0], v = gAns[x.id];
      body = "<div class='kgq-k'>Interrogatoire</div><div class='kgq-q'>" + esc(x.t) + "</div>" + (x.multi ? "<div class='kf-sub'>Plusieurs réponses possibles.</div>" : "") +
        tiles(x.ch, function (c) { return x.multi ? (v || []).indexOf(c) >= 0 : v === c; }, function (c) { return "KineCabinet.gqC(" + q(x.id) + "," + q(c) + "," + (x.multi ? 1 : 0) + ")"; });
      foot = (x.multi && v && v.length ? "<button class='seq-btn-main' onclick='KineCabinet.gqNext()'>Suivant</button>" : "") + skip;
    } else if (st.k === "tests") {
      var t = nextTest(r), T = t && KP.TESTS[t.t], asked = (gAns.tests || []).length + (gAns.neg || []).length;
      if (t) {
        body = "<div class='kgq-k'>Examen clinique · test " + (asked + 1) + "</div><div class='kgq-q'>" + esc(t.nom) + "</div><div class='kf-sub'>Pour départager : " + esc(t.pour) + "</div>" +
          (T ? "<div class='kgq-how'><b>Comment</b><p>" + esc(T.how) + "</p><button class='kcb-link' onclick='KineCabinet.testInfo(" + q(t.t) + ")'>Positif, négatif, ce qu'il vaut</button></div>" : "") +
          "<div class='kgq-pn'><button class='pos' onclick='KineCabinet.gqT(" + q(t.t) + ",1)'>Positif</button><button class='neg' onclick='KineCabinet.gqT(" + q(t.t) + ",0)'>Négatif</button></div>";
        foot = "<button class='kgq-skip' onclick='KineCabinet.gqT(" + q(t.t) + ",-1)'>Pas fait, test suivant</button><button class='kgq-skip' onclick='KineCabinet.gqNext()'>Voir les pistes</button>";
      } else {
        var TQ = G.q.filter(function (y) { return y.id === "tests"; })[0];
        body = "<div class='kgq-k'>Examen clinique</div><div class='kgq-q'>" + (asked ? "Plus de test à proposer" : "Des tests positifs ?") + "</div><div class='kf-sub'>Ajoute d'autres tests positifs si besoin.</div>" +
          tiles(TQ.ch, function (c) { return (gAns.tests || []).indexOf(c) >= 0; }, function (c) { return "KineCabinet.gqC(\"tests\"," + q(c) + ",1)"; });
        foot = "<button class='seq-btn-main' onclick='KineCabinet.gqNext()'>Voir les pistes</button>";
      }
    } else {
      body = "<div class='kgq-k'>Résultat</div><div class='kgq-q'>Les pistes</div>" + pistesHtml(r, GZ) +
        "<button class='kcb-link' onclick='KineCabinet.gqGo(0)'>Revoir les réponses</button>";
      foot = "<button class='seq-btn-secondary' onclick='KineCabinet.gReset()'>Nouveau patient, tout effacer</button>";
    }
    // les pistes en direct, en bas de chaque écran
    var p0 = r.pistes[0], live = st.k === "res" ? "" : "<button class='kgq-live' onclick='KineCabinet.gqGo(" + (S.length - 1) + ")'><span>" + (r.alertes.length ? "Signe d'alerte" : p0 ? "Piste principale" : "Pistes") + "</span><b>" + esc(r.alertes.length ? "Avis médical d'abord" : p0 ? p0.nom : "à compléter") + "</b><i>›</i></button>";
    show(hd + "<div class='kgq-body'>" + body + "</div>", foot + live, gFor ? null : "guide");
    sheet().scrollTop = 0;
  }
  // Pistes classées (vue complète et résultat du mode rapide)
  function pistesHtml(r, GZ) {
    var html = "";
    if (r.alertes.length) html += r.alertes.map(function (a) { return "<div class='kcb-alert'><b>" + esc(a.d) + "</b><span>" + esc(a.t) + "</span></div>"; }).join("");
    if (!r.pistes.length) html += "<div class='kgd-empty'><b>Pas encore de piste</b><span>Renseigne l'interrogatoire et les tests. Sans piste claire, le parcours « " + esc(KP.P[GZ.def].nom) + " » permet de commencer.</span></div>";
    var mx = r.pistes.length ? r.pistes[0].score : 1;
    html += r.pistes.map(function (p, i) {
      return "<div class='kgd-p" + (i === 0 ? " first" : "") + "'><div class='kgd-ph'><i>" + (i + 1) + "</i><div><b>" + esc(p.nom) + "</b><span>" + (i === 0 ? "Piste principale" : "Autre piste") + "</span></div></div>" +
        "<div class='kgd-bar'><u style='width:" + Math.round(p.score / mx * 100) + "%'></u></div>" +
        "<div class='kgd-why'>" + p.why.map(function (w) { return "<span>" + esc(w) + "</span>"; }).join("") + "</div>" +
        "<div class='kgd-note'>" + esc(p.note) + "</div>" +
        (KP.P[p.parcours] ? "<div class='kgd-mes'><b>Au premier bilan :</b> " + esc([KP.P[p.parcours].key.m].concat(KP.P[p.parcours].mes).filter(function (m, i, a) { return a.indexOf(m) === i && KP.M[m] && KP.M[m].g !== "Questionnaire"; }).slice(0, 4).map(function (m) { return KP.M[m].c || KP.M[m].l; }).join(", ")) + "</div>" : "") +
        (gFor ? "<button class='" + (i === 0 ? "seq-btn-main" : "seq-btn-secondary") + "' onclick='KineCabinet.gUse(" + q(p.parcours) + ")'>Parcours « " + esc(KP.P[p.parcours].nom) + " »</button>" : "") + "</div>";
    }).join("");
    if (gFor) html += "<button class='v2-row' onclick='KineCabinet.gUse(" + q(GZ.def) + ")'><b>" + esc(GZ.defNom) + "</b><span>›</span></button>";
    html += "<details class='kf-acc kcb-acc'><summary>Sources</summary><ul class='kcb-src'>" + GZ.src.map(function (s) { return "<li>" + esc(KP.SRC[s]) + "</li>"; }).join("") + "</ul></details>";
    return html;
  }
  function gqNext() { gStep++; guideQuick(); }
  function gqBack() { if (gStep > 0) { gStep--; guideQuick(); return; } if (gFor === "new") nouveau(); else if (gFor) fiche(gFor); else open(); }
  function gqGo(i) { gStep = i; guideQuick(); }
  function gqZone(z) { if (z !== gZone) { gZone = z; gAns = { alertes: [] }; } gStep = 1; guideQuick(); }
  function gqA(id) { var a = gAns.alertes, i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.push(id); guideQuick(); }
  function gqC(k, v, multi) {
    if (multi) { var a = gAns[k] = gAns[k] || [], i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else a.push(v); guideQuick(); return; }
    gAns[k] = gAns[k] === v ? null : v; guideQuick();
    if (gAns[k]) setTimeout(function () { if (gMode === "rapide") gqNext(); }, 220);   // un seul choix : on passe tout seul à la suite
  }
  function gqT(t, res) {
    if (res === 1) { gAns.tests = gAns.tests || []; if (gAns.tests.indexOf(t) < 0) gAns.tests.push(t); }
    else if (res === 0) { gAns.neg = gAns.neg || []; if (gAns.neg.indexOf(t) < 0) gAns.neg.push(t); }
    else { gAns.skipT = gAns.skipT || []; gAns.skipT.push(t); }
    guideQuick();
  }
  function gGo() { var el = $("kgd-res"); if (el) sheet().scrollTo({ top: el.offsetTop - 12, behavior: "smooth" }); }
  // Appui long sur un test : sa description, ce qui le rend positif ou négatif, sa valeur diagnostique
  var holdT = null, held = false;
  function holdWire() {
    [].forEach.call(sheet().querySelectorAll(".kgd-t"), function (b) {
      var start = function () { held = false; clearTimeout(holdT); holdT = setTimeout(function () { held = true; if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {} testInfo(b.getAttribute("data-t")); }, 480); };
      var stop = function () { clearTimeout(holdT); };
      b.addEventListener("pointerdown", start); b.addEventListener("pointerup", stop); b.addEventListener("pointerleave", stop); b.addEventListener("pointercancel", stop);
      b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    });
  }
  function testInfo(id) {
    var t0 = KP.TESTS[id]; if (!t0) return;
    var t = {}; Object.keys(t0).forEach(function (k) { t[k] = String(t0[k]).replace(/ ([%:;?!])/g, "\u00a0$1"); });
    var el = $("kcb-tinfo"); if (!el) { el = document.createElement("div"); el.id = "kcb-tinfo"; el.className = "kcb-incl-ov"; el.setAttribute("role", "dialog"); el.onclick = function (e) { if (e.target === el) el.classList.remove("open"); }; document.body.appendChild(el); }
    el.setAttribute("aria-label", t.n);
    el.innerHTML = "<div class='kcb-incl-card kgd-info'><div class='kcb-mh'><span class='kgd-in'>" + esc(t.n) + "</span><button class='kf-back' onclick='document.getElementById(\"kcb-tinfo\").classList.remove(\"open\")' aria-label='Fermer'>×</button></div>" +
      "<div class='kgd-ib'><b>Comment</b><p>" + esc(t.how) + "</p></div>" +
      "<div class='kgd-ib pos'><b>Positif si</b><p>" + esc(t.pos) + "</p></div>" +
      "<div class='kgd-ib neg'><b>Négatif si</b><p>" + esc(t.neg) + "</p></div>" +
      "<div class='kgd-ib'><b>Ce qu'il vaut</b><p>" + esc(t.val) + "</p></div>" +
      (t.src && KP.SRC[t.src] ? "<p class='kcb-hint'>" + esc(KP.SRC[t.src]) + "</p>" : "") + "</div>";
    el.classList.add("open");
  }
  function gA(id) { var a = gAns.alertes, i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.push(id); guide(gFor); }
  function gQ(k, v, multi, btn) {
    if (held && btn && btn.classList.contains("kgd-t")) { held = false; return; }
    if (k === "tests" && gAns.neg && gAns.neg.indexOf(v) >= 0) { gAns.neg.splice(gAns.neg.indexOf(v), 1); guide(gFor); return; }   // un test noté négatif : un appui l'efface
    if (multi) { var a = gAns[k] = gAns[k] || [], i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else a.push(v); } else gAns[k] = gAns[k] === v ? null : v; guide(gFor);
  }
  function gN(t) { var a = gAns.neg = gAns.neg || [], i = a.indexOf(t); if (i >= 0) a.splice(i, 1); else { a.push(t); var p = (gAns.tests || []).indexOf(t); if (p >= 0) gAns.tests.splice(p, 1); } guide(gFor); }
  function gReset() { gAns = { alertes: [] }; gStep = 0; guide(gFor); }
  function gZ(z) { if (z === gZone) return; gZone = z; gAns = { alertes: [] }; gStep = 0; guide(gFor); sheet().scrollTop = 0; }
  function gUse(pid) {
    if (gFor === "new") { nouveau(pid); return; }
    if (gFor) { loading(); fbCab.save(gFor, { parcours: pid, etape: 0, done: {}, exos: [] }).then(function () { fiche(gFor); }, fail); }
  }

  // En mode kiné, l'espace kiné ne se ferme pas (seulement à la déconnexion : close(true))
  function close(force) { if(force || !isKine()) proDrafts.clear(); if (!force && window.KineRole && KineRole.role() === "kine" && isKine()) { open(); return; } closedN++; if (!isKine()) L = null; var el = $("kcb-sheet"); if (el) el.classList.remove("open"); ["kcb-qov", "kcb-bsum", "kcb-phv", "kcb-tinfo", "kcb-fip", "kcb-cr", "kcb-mod"].forEach(function (k) { var e = $(k); if (e) e.classList.remove("open"); }); }
  // Aperçu de ce que voit le patient (sans les notes du kiné)
  function asPatient() {
    var d = JSON.parse(JSON.stringify({ alias: C.alias, parcours: C.parcours, etape: C.etape, fin: C.fin, done: C.done, date0: C.date0, opts: C.opts, exos: C.exos, exosLock: C.exosLock, msg: C.msg, conseil: C.conseil, next: C.next, ref: C.ref, hist: C.hist,
      bilans: (C.bilans || []).map(function (b) { return { d: b.d, m: b.m }; }), seances: (C.seances || []).map(function (x) { return { d: x.d, ex: x.ex, kg: x.kg, reps: x.reps, series: x.series, dou: x.dou }; }) }));
    KineMonSuivi.preview(d);
  }

  return {
    service: service, hopital: hopital, acceptHopital: acceptHopital, open: open, close: close, filter: filter, psearch: psearch, setKine: setKine, push: push, journal: journal, varTake: varTake, sv: sv, pfilter: pfilter, pzone: pzone, pautre: pautre, sdose: sdose, codeShare: codeShare, demandes: demandes, accept: accept, refuse: refuse, bilanPick: bilanPick, bilanFor: bilanFor, asPatient: asPatient, nouveau: nouveau, reglages: reglages, set: set, opt: opt, saveForm: saveForm, remove: remove,
    course: function () { if (window.KineReprise) KineReprise.edit(); }, prefab: prefab, preAutre: preAutre, preNiv: preNiv, preGenre: preGenre, roue: roue, modOublie: modOublie, voirEtape: voirEtape, menuMaison: menuMaison, menuCab: menuCab, menuRef: menuRef, donner: donner, donnerA: donnerA, mob: mob, mobZone: mobZone, lock: lock, fin: fin, when: whenSet, exUnplan: exUnplan, modUse: modUse, modSave: modSave, modGerer: modGerer, pickAdd: pickAdd, ficheP: ficheP, cr: cr, crGo: crGo, crClose: crClose, papier: function (t, s) { papier(t || 0, s); }, fiche: fiche, code: codeView, newCode: newCode, tick: tick, etape: etape, pick: pick, sendExos: sendExos, exEdit: exEditGo, exCancel: exCancel, recu: function (at) { return recu(at); }, saveMsg: saveMsg,
    bilan: bilan, ch: ch, live: live, saveBilan: saveBilan, delBilan: delBilan, bF: bF, bS: bS, bCheck: bCheck, qOv: qOv,
    proSet: proSet, _proData: function () { return proData((L || []).slice()); },
    etapes: etapes, maison: maison, questView: questView, bilans: bilans, phAdd: phAdd, phDrop: phDrop, phView: phView, phDel: phDel,
    seance: seance, sswap: sswap, sl: sl, sr: sr, srm: srm, sadd: sadd, sd: sd, saveSeance: saveSeance, sall: function () { S.all = !S.all; seanceView(); }, shome: function (v) { S.home = !!v; }, snote: function (v) { S.note = v; },
    incl: incl, saut: saut, calcul: calcul, inclPhone: inclPhone, photo: photo, photoHyper: photoHyper, photoUse: photoUse, photoClose: photoClose, _photoTest: function (src, m, sd) { PH = { m: m || "flex", sd: sd || "a", hyper: false, src: src }; photoLoad(); }, inclTake: inclTake, inclUse: inclUse, inclClose: inclClose,
    guide: guide, gMode: gModeSet, gqNext: gqNext, gqBack: gqBack, gqGo: gqGo, gqZone: gqZone, gqA: gqA, gqC: gqC, gqT: gqT, gA: gA, gQ: gQ, gReset: gReset, gZ: gZ, gN: gN, tee: tee, teeSave: teeSave, qSend: qSend, qCancel: qCancel, qView: qView, gUse: gUse, gGo: gGo, testInfo: testInfo,
    _ping: ping, _curve: curve, _bars: bars2, _C: function () { return C; }, _ov: ov, _re: function () { reView(); }, _say: say
  };
})();
