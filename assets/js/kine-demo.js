/* ═══════════ KinéForce — mode démonstration ═══════════
   Ouvert avec l'adresse de l'appli terminée par « ?demo ». Pour présenter l'appli sans montrer de vrais patients :
   - les données de ce téléphone sont mises de côté au démarrage (dans la page, voir le début de index.html) et remises
     en place à la sortie ;
   - le serveur n'est jamais touché : les fonctions qui parlent à Firebase sont remplacées par une petite base en mémoire,
     remplie de patients fictifs (pseudonymes inventés, données générées) ;
   - trois points de vue : le kiné, un patient de l'hôpital, un patient du cabinet. */
(function () {
  "use strict";
  if (!window.__kfDemo) return;
  var LS = localStorage, DBK = "kf-demo-db", ROLEK = "kf-demo-role";
  function iso(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function ago(n) { var d = new Date(); d.setHours(10, 0, 0, 0); d.setDate(d.getDate() - n); return d; }
  function ym(d) { return iso(d).slice(0, 7); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  // hasard reproductible : la démo est la même à chaque fois
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ── Patients fictifs ── */
  var HOP_S = { 1: "Global fonctionnel", 2: "Gainage rachidien", 3: "Récupération et étirements", 4: "Membres inférieurs", 6: "Gainage rachidien" };
  var HOP = [
    { id: "demo-h1", alias: "Mehdi B.", reg: 0.85, mood: 1.6, lift: 0.7, zone: "dos", msg: "J'ai un peu mal au dos ce matin, je fais quand même la séance ?" },
    { id: "demo-h2", alias: "Sarah L.", reg: 0.75, mood: 2.2, lift: 0.6 },
    { id: "demo-h3", alias: "Kevin D.", reg: 0.55, mood: 1.8, lift: 0.55, zone: "fatigue" },
    { id: "demo-h4", alias: "Nadia R.", reg: 0.9, mood: 2.4, lift: 0.5 },
    { id: "demo-h5", alias: "Thomas G.", reg: 0.45, mood: 2.0, lift: 0.6, zone: "bas" },
    { id: "demo-h6", alias: "Inès K.", reg: 0.7, mood: 1.9, lift: 0.65 }
  ];
  // Journal d'un patient de l'hôpital sur 6 semaines : séances faites dans l'appli, humeur avant et après, gênes, marche
  function hopJournal(h, k) {
    var R = rng(97 + k * 31), S = [], C = {}, P = [];
    for (var n = 42; n >= 0; n--) {
      var d = ago(n), dw = d.getDay(), day = iso(d), today = n === 0;
      if (today && k >= 4) continue;                 // ce matin : 4 patients sur 6 ont déjà répondu
      var c = {};
      if (R() < 0.8 || today) { c.pre = Math.max(1, Math.min(3, Math.round(h.mood + (R() - 0.5) * 1.6))); }
      if (today && h.zone) c.zone = h.zone; else if (R() < 0.08) c.zone = ["dos", "bas", "haut", "fatigue"][Math.floor(R() * 4)];
      if (dw === 5 && R() < 0.75) c.walk = 1;
      var seance = HOP_S[dw];
      if (seance && !today && R() < h.reg) {
        var t = d.getTime() + (9 + Math.floor(R() * 3)) * 36e5;
        S.push({ id: t, ts: t, date: day, seance: seance, semaine: "S" + (Math.floor((42 - n) / 7) + 1), borg: 2 + Math.floor(R() * 3), completion: R() < 0.82 ? "100% — Complète" : "75% — Presque", duree: 1500 + Math.floor(R() * 900), notes: "" });
        if (c.pre) c.feel = Math.max(1, Math.min(3, c.pre + (R() < h.lift ? 1 : (R() < 0.85 ? 0 : -1))));
      }
      if (Object.keys(c).length) C[day] = c;
    }
    S.sort(function (a, b) { return b.ts - a.ts; });
    return { s: S, r: C, p: P };
  }
  function bucket(J) {
    var B = {};
    J.s.forEach(function (x) { var m = x.date.slice(0, 7); B[m] = B[m] || { s: [], p: [], r: {} }; B[m].s.push(x); });
    Object.keys(J.r).forEach(function (d) { var m = d.slice(0, 7); B[m] = B[m] || { s: [], p: [], r: {} }; B[m].r[d] = J.r[d]; });
    return B;
  }
  // Cabinet : 5 patients, avec bilans, séances au cabinet, résumés de la semaine à la maison et programme
  function cabinet() {
    var out = [];
    var j = { id: "demo-c1", doc: { alias: "Julien M.", parcours: "lca_op", cote: "D", date0: iso(ago(122)), debut: iso(ago(115)), opts: { greffe: "didt" }, etape: 2,
        done: { ext: 1, flex: 1, epanch: 1, slr: 1, marche: 1, dou: 1, epanch2: 1, flex2: 1, quad70: 1, squat: 1, j84: 1, flex3: 1 }, next: iso(),
        exos: ["Leg extension amplitude limitée", "Squat bilatéral", "Pont fessier unilatéral", "Step-up sur marche", "Équilibre unipodal", "Élévation des talons"], exosD: iso(ago(9)), exosAt: ago(9).getTime(),
        conseil: "Super régularité cette semaine. On garde la charge en leg extension et on ajoute l'équilibre les yeux fermés." },
      bilans: [
        { d: iso(ago(98)), m: { flex: { a: 96, s: 140 }, ext: { a: -6, s: 0 }, epanch: { a: 2 }, quad: { a: [17, 18, 18], s: [40, 41, 40] }, dou: { a: 4 }, peri: { a: 41.5, s: 38.5 } } },
        { d: iso(ago(70)), m: { flex: { a: 118, s: 140 }, ext: { a: -3, s: 0 }, epanch: { a: 1 }, quad: { a: [23, 24, 24], s: [41, 41, 40] }, dou: { a: 3 }, peri: { a: 40, s: 38.5 } } },
        { d: iso(ago(42)), m: { flex: { a: 129, s: 141 }, ext: { a: -1, s: 0 }, epanch: { a: 0 }, quad: { a: [28, 29, 28], s: [41, 42, 41] }, dou: { a: 2 }, cuisse: { a: 47, s: 49.5 } } },
        { d: iso(ago(14)), m: { flex: { a: 136, s: 141 }, ext: { a: 0, s: 0 }, epanch: { a: 0 }, quad: { a: [33, 34, 33], s: [42, 42, 41] }, ischio: { a: [21, 22, 21], s: [25, 25, 24] }, dou: { a: 1 }, yb: { a: [61, 62, 62], s: [64, 65, 64] } } }
      ],
      seances: [], maison: [], msgs: [] };
    [84, 77, 70, 63, 56, 49, 42, 35, 28, 21, 14, 7].forEach(function (n, i) {
      j.seances.push({ d: iso(ago(n)), ex: "Leg extension amplitude limitée", kg: 5 + i * 1.5, reps: 10, series: 3, dou: Math.max(0, 3 - Math.floor(i / 4)), rpe: 6 + (i % 3),
        list: [{ ex: "Leg extension amplitude limitée", kg: 5 + i * 1.5, reps: 10, series: 3 }, { ex: "Presse à cuisses", kg: 40 + i * 5, reps: 10, series: 3 }, { ex: "Pont fessier unilatéral", kg: 0, reps: 12, series: 3 }] });
    });
    j.maison = [{ w: wk(0), n: 3, dou: 1, eff: 6, der: iso(ago(1)) }, { w: wk(1), n: 4, dou: 1.5, eff: 6, der: iso(ago(8)) }];
    j.msgs = [{ txt: "J'ai fait mes 4 séances cette semaine, le genou ne gonfle plus du tout !", t: ago(1).getTime() + 9 * 36e5, p: null }];
    j.cam = [];
    [[35, "squat", 8, 5, 52, 88, "valgus"], [31, "squat", 10, 7, 61, 94, "valgus"], [27, "fente", 8, 4, 48, 82, "lean"], [24, "squat", 10, 8, 70, 99, "valgus"], [20, "fente", 8, 5, 58, 88, "lean"],
     [17, "squat", 12, 10, 78, 104, null], [13, "fente", 10, 7, 69, 92, "valgus"], [10, "squat", 12, 11, 84, 108, null], [6, "fente", 10, 8, 77, 96, null], [3, "squat", 12, 11, 87, 110, null], [1, "fente", 10, 9, 83, 98, null]
    ].forEach(function (x) { j.cam.push({ d: iso(ago(x[0])), ex: x[1], reps: x[2], good: x[3], t: 0, main: x[6], view: "face", sc: x[4], dp: x[3], amp: x[5], dur: 2600, reg: 80 }); });
    j.cam.reverse();
    out.push(j);
    out.push({ id: "demo-c2", doc: { alias: "Claire D.", parcours: "dos", cote: "2", date0: iso(ago(40)), debut: iso(ago(40)), opts: {}, etape: 1, done: {}, next: iso(ago(-3)),
        exos: ["Dead bug", "Pont de hanche", "Superman quadrupédique en gainage", "Chat-vache", "Ramasser un objet en charnière de hanche"], exosD: iso(ago(12)), exosAt: ago(12).getTime() },
      bilans: [{ d: iso(ago(40)), m: { dou: { a: 6 } } }, { d: iso(ago(19)), m: { dou: { a: 4 } } }, { d: iso(ago(5)), m: { dou: { a: 3 } } }],
      seances: [], maison: [{ w: wk(0), n: 2, dou: 3, eff: 5, der: iso(ago(2)) }, { w: wk(1), n: 3, dou: 3.5, eff: 5, der: iso(ago(9)) }], msgs: [] });
    out.push({ id: "demo-c3", doc: { alias: "Hugo P.", parcours: "entorse", cote: "G", date0: iso(ago(30)), debut: iso(ago(28)), opts: {}, etape: 3, done: {}, next: iso(ago(-6)),
        exos: ["Élévation des talons", "Équilibre unipodal", "Éversion à l'élastique", "Sauts sur une jambe"], exosD: iso(ago(6)), exosAt: ago(6).getTime() },
      bilans: [{ d: iso(ago(28)), m: { dou: { a: 5 }, fig8: { a: 55, s: 52 }, heel: { a: 8, s: 25 } } }, { d: iso(ago(7)), m: { dou: { a: 1 }, fig8: { a: 52.5, s: 52 }, heel: { a: 21, s: 26 }, yb: { a: [58, 59, 60], s: [62, 62, 63] } } }],
      seances: [], maison: [{ w: wk(0), n: 4, dou: 1, eff: 7, der: iso() }, { w: wk(1), n: 3, dou: 1, eff: 6, der: iso(ago(8)) }], msgs: [] });
    out.push({ id: "demo-c4", doc: { alias: "Martine F.", parcours: "coiffe", cote: "D", date0: iso(ago(25)), debut: iso(ago(25)), opts: {}, etape: 0, done: {}, next: iso(ago(-1)),
        exos: ["Rotation externe d'épaule", "Rotation externe à la poulie", "Face pull à la poulie"], exosD: iso(ago(10)), exosAt: ago(10).getTime() },
      bilans: [{ d: iso(ago(25)), m: { dou: { a: 5 }, fle: { a: 140, s: 170 }, fRE: { a: [6, 6, 7], s: [10, 10, 11] } } }],
      seances: [], maison: [{ w: wk(0), n: 2, dou: 5.5, eff: 5, der: iso(ago(1)) }, { w: wk(1), n: 3, dou: 3.5, eff: 5, der: iso(ago(7)) }],
      msgs: [{ txt: "Depuis deux jours l'épaule me réveille la nuit, est-ce que je continue les élastiques ?", t: ago(1).getTime() + 11 * 36e5, p: null }] });
    out.push({ id: "demo-c5", doc: { alias: "Yanis T.", parcours: "tendino_rot", cote: "G", date0: iso(ago(60)), debut: iso(ago(60)), opts: {}, etape: 2, done: {}, next: iso(ago(-8)),
        exos: ["Squat bilatéral", "Chaise contre le mur", "Fentes avant unilatérales", "Petits sauts sur place"], exosD: iso(ago(14)), exosAt: ago(14).getTime() },
      bilans: [{ d: iso(ago(60)), m: { dou: { a: 5 }, visap: { a: 52 }, sldec: { a: 6 } } }, { d: iso(ago(30)), m: { dou: { a: 3 }, visap: { a: 68 }, sldec: { a: 4 } } }, { d: iso(ago(3)), m: { dou: { a: 2 }, visap: { a: 79 }, sldec: { a: 2 } } }],
      seances: [], maison: [{ w: wk(0), n: 3, dou: 2, eff: 7, der: iso(ago(1)) }, { w: wk(1), n: 3, dou: 2.5, eff: 7, der: iso(ago(8)) }], msgs: [] });
    return out;
  }
  function wk(n) { var d = ago(n * 7), day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return iso(d); }

  // séances à la maison de Julien (patient du cabinet), les mêmes sur son téléphone et dans le journal vu par le kiné
  function cabSessions() {
    var Rr = rng(7), out = [];
    for (var i = 42; i >= 0; i--) { var d = ago(i); if ([1, 3, 5, 6].indexOf(d.getDay()) < 0 || Rr() < 0.15) continue; var t = d.getTime() + (i ? 8 : -2) * 36e5;
      out.push({ id: t, ts: t, date: iso(d), seance: "La séance de mon kiné", semaine: "S" + (7 - Math.floor(i / 7)), borg: 3, completion: "100% — Complète", douleur: Math.max(0, 3 - Math.floor((42 - i) / 12)), duree: 1800, notes: "" }); }
    return out;
  }
  function seedDb() {
    var D = { patients: {}, codes: {}, demandes: {}, liens: {}, modeles: {} }, t0 = Date.now();
    HOP.forEach(function (h, k) {
      var J = hopJournal(h, k), B = bucket(J), j = {};
      Object.keys(B).forEach(function (m) { j[m] = B[m]; });
      D.patients[h.id] = { doc: { alias: h.alias, parcours: "hopital", cote: "2", date0: iso(ago(45)), debut: iso(ago(45)), opts: {}, etape: 0, done: {}, maj: { seconds: Math.floor(t0 / 1000) - k * 600 } },
        bilans: {}, seances: {}, maison: {}, notes: {}, journal: j, membres: 1, msgs: h.msg ? [{ txt: h.msg, t: Date.now() - 50 * 6e4, p: null }] : [] };
    });
    cabinet().forEach(function (c, k) {
      var P = { doc: c.doc, bilans: {}, seances: {}, maison: {}, notes: {}, journal: {}, membres: 1, msgs: c.msgs };
      P.doc.maj = { seconds: Math.floor(t0 / 1000) - 7200 - k * 900 };
      c.bilans.forEach(function (b, i) { P.bilans["b" + i] = b; });
      c.seances.forEach(function (b, i) { P.seances["s" + (100 + i)] = b; });
      c.maison.forEach(function (w) { P.maison[w.w] = w; });
      if (c.cam) P.journal.camera = { k: c.cam };
      if (c.id === "demo-c1") { var B = bucket({ s: cabSessions().sort(function (x, y) { return y.ts - x.ts; }), r: {}, p: [] }); Object.keys(B).forEach(function (m) { P.journal[m] = B[m]; }); }
      D.patients[c.id] = P;
    });
    // une demande d'accès en attente, pour montrer comment un patient rejoint le kiné
    D.demandes["demo-u1"] = { prenom: "Lucas", nom: "Démo", msg: "Bonjour, je suis votre patient du mardi.", t: { seconds: Math.floor(t0 / 1000) - 3600 } };
    return D;
  }
  // la démo est recalculée chaque jour, pour que « ce matin » et « cette semaine » restent vrais
  var reseeded = false;
  var D = (function () { try { var x = JSON.parse(LS.getItem(DBK) || "null"); if (x && x.patients && x.day === iso()) return x; } catch (e) {} reseeded = true; var y = seedDb(); y.day = iso(); return y; })();
  function save() { try { LS.setItem(DBK, JSON.stringify(D)); } catch (e) {} }
  save();

  /* ── La base en mémoire, avec la même forme que fbCab / fbPat ── */
  var n = 0;
  function nid() { return "d" + (++n) + Math.random().toString(36).slice(2, 6); }
  function R(v) { return new Promise(function (r) { setTimeout(function () { save(); r(v); }, 60); }); }
  function rows(o) { return Object.keys(o || {}).map(function (k) { var x = clone(o[k]); x.id = k; return x; }); }
  function full(pid) {
    var p = D.patients[pid]; if (!p) return null;
    var o = clone(p.doc); o.id = pid;
    o.bilans = rows(p.bilans).sort(function (a, b) { return a.d < b.d ? 1 : -1; });
    o.seances = rows(p.seances).sort(function (a, b) { return a.d < b.d ? 1 : (a.d > b.d ? -1 : (a.id < b.id ? 1 : -1)); });
    o.msgs = clone(p.msgs || []); o.maison = rows(p.maison).sort(function (a, b) { return a.w < b.w ? 1 : -1; });
    o.membres = p.membres; o.notes = rows(p.notes); o.journal = rows(p.journal); o.quest = rows(p.quest);
    return o;
  }
  function ce(pid) { var j = (D.patients[pid].journal || {})[ym(new Date())]; return j && j.r ? (j.r[iso()] || null) : null; }
  var fbCab = {
    list: function () { return R(Object.keys(D.patients).map(function (k) { var o = full(k); o.maison = o.maison.slice(0, 2); o.msgs = o.msgs.slice(0, 5); if (o.parcours) o.ce = ce(k); o.qdone = (o.quest || []).filter(function (x) { return x.fini; }).map(function (x) { return { q: x.q, fini: x.fini, score: x.score, tf: x.tfm || 0 }; }); delete o.journal; return o; })); },
    demandes: function () { return R(rows(D.demandes)); },
    accept: function (uid, d) { var k = nid(); D.patients[k] = { doc: d, bilans: {}, seances: {}, maison: {}, notes: {}, journal: {}, membres: 1, msgs: [] }; D.liens[uid] = { pid: k }; delete D.demandes[uid]; return R(k); },
    refuse: function (uid) { D.liens[uid] = { non: true }; delete D.demandes[uid]; return R(); },
    get: function (pid) { return R(full(pid)); },
    create: function (d) { var k = nid(); D.patients[k] = { doc: d, bilans: {}, seances: {}, maison: {}, notes: {}, journal: {}, membres: 0, msgs: [] }; return R(k); },
    save: function (pid, d) { Object.assign(D.patients[pid].doc, clone(d)); return R(); },
    bilan: function (pid, bid, d) { bid = bid || nid(); D.patients[pid].bilans[bid] = clone(d); return R(bid); },
    bilanDel: function (pid, bid) { delete D.patients[pid].bilans[bid]; return R(); },
    seance: function (pid, d) { var k = nid(); D.patients[pid].seances[k] = clone(d); return R(k); },
    note: function (pid, sid, d) { D.patients[pid].notes[sid] = d; return R(); },
    code: function (pid) { var c = "DEMO42"; D.codes[c] = pid; D.patients[pid].doc.code = c; D.patients[pid].doc.codeExp = new Date(Date.now() + 14 * 864e5).toISOString(); return R(c); },
    remove: function (pid) { delete D.patients[pid]; return R(); },
    questSend: function (pid, d) { var k = nid(), P = D.patients[pid]; P.quest = P.quest || {}; P.quest[k] = clone(d); P.quest[k].tms = Date.now(); return R(k); },
    questDel: function (pid, k) { delete (D.patients[pid].quest || {})[k]; return R(); },
    photo: function () { return R(nid()); }, photos: function () { return R([]); }, photoDel: function () { return R(); },
    ping: function (pid, k) { D.patients[pid].doc.ping = { k: k, at: Date.now() }; return R(); },
    pushSave: function () { return R(); }, pushDel: function () { return R(); },
    modeles: function () { return R(rows(D.modeles)); },
    modeleSave: function (d) { var k = nid(); D.modeles[k] = clone(d); return R(k); },
    modeleDel: function (k) { delete D.modeles[k]; return R(); },
    teeAll: function (t) { Object.keys(D.patients).forEach(function (k) { D.patients[k].doc.tee = t; }); return R(); },
    journalMonths: function (pid, ids) { var j = D.patients[pid].journal || {}; return R(ids.filter(function (k) { return j[k]; }).map(function (k) { var x = clone(j[k]); x.id = k; return x; })); }
  };
  var fbPat = {
    get: function (pid) { var o = full(pid); if (o) delete o.notes; return R(o); },
    join: function (c) { var pid = D.codes[c]; if (!pid) return Promise.reject(new Error("code")); D.patients[pid].membres = 1; delete D.codes[c]; return R(pid); },
    msgSend: function (pid, txt, extra) { var P = D.patients[pid]; P.msgs = P.msgs || []; P.msgs.unshift({ txt: String(txt).slice(0, 500), t: Date.now(), p: extra || null }); return R(); },
    seen: function (pid) { if (D.patients[pid]) D.patients[pid].vu = Date.now(); return R(); },
    journalPut: function (pid, id, d) { var P = D.patients[pid]; if (!P) return R(); P.journal = P.journal || {}; P.journal[id] = clone(d); return R(); },
    journalGet: function (pid) { return R(rows((D.patients[pid] || {}).journal)); },
    home: function (pid, w, d) { if (D.patients[pid]) { d.w = w; D.patients[pid].maison[w] = clone(d); } return R(); },
    photos: function () { return R([]); }, notifSave: function () { return R(); }, notifDel: function () { return R(); },
    questDone: function (pid, k, d) { var q = (D.patients[pid].quest || {})[k]; if (!q) return R(); Object.assign(q, clone(d)); q.tfm = Date.now(); return R(); },
    request: function () { return R(); }, cancel: function () { return R(); }, requestState: function () { return R({ none: true }); },
    google: function () { return null; }, login: function () { return null; },
    linkLogin: function () { return R(); }, restoreLogin: function () { return Promise.reject({ code: "auth/invalid-credential" }); },
    linkGoogle: function () { return R(null); }, restoreGoogle: function () { return R(null); }
  };
  // Toute fonction absente répond « rien » au lieu de planter : la démo ne doit jamais casser l'écran
  function soft(o) { return typeof Proxy === "function" ? new Proxy(o, { get: function (t, k) { return k in t ? t[k] : (typeof k === "string" ? function () { return R(null); } : undefined); } }) : o; }
  var role = LS.getItem(ROLEK) || "kine";
  var noop = function () { return Promise.resolve(null); };
  window.__kfDemoApi = {
    fbUser: role === "kine" ? { uid: "demo-kine", name: "Démonstration", email: "", photo: null, isAdmin: true } : null,
    fbCab: soft(fbCab), fbPat: soft(fbPat),
    fbStat: noop, fbReport: noop, fbPushSave: noop, fbPushDelete: noop, fbSetProgramme: noop, fbStats: function () { return Promise.resolve([]); },
    fbBugs: function () { return Promise.resolve([]); }, fbBugDel: noop,
    fbSignOut: function () { quit(); return Promise.resolve(); }
  };
  document.documentElement.classList.toggle("kf-kine", role === "kine");

  /* ── Préparer le téléphone pour un point de vue ── */
  function setRole(r) {
    // on garde seulement la démo elle-même, puis on remplit pour le nouveau point de vue
    var keep = {}; ["kf-demo-on", "kf-demo-backup", DBK].forEach(function (k) { var v = LS.getItem(k); if (v != null) keep[k] = v; });
    LS.clear(); Object.keys(keep).forEach(function (k) { LS.setItem(k, keep[k]); });
    LS.setItem(ROLEK, r);
    // premières fois déjà passées (visite guidée, messages de début de cycle) : la démo montre l'appli « en rythme »
    var base = { "kf-install-never": "1", "kf-ori-asked": "1", "kf-cam-seen": "1", "kf-aide-etapes": "1", "kf-mode-seen": "{}", "kf-cab-notif-non": "true",
      "kf-tour-v2": "1", "kf-mes-guide": "1", "kf-g-lib": "1", "kf-g-monkine": "1", "kf-g-prog": "1", "kf-g-suivi": "1", "kf-start": iso(ago(16)), "kf-masc-week": "S3", "kf-hop-read": JSON.stringify({ 0: 1, 1: 1, 2: 1, 4: 1 }) };
    Object.keys(base).forEach(function (k) { LS.setItem(k, base[k]); });
    if (r === "kine") { LS.setItem("kf-role", "kine"); LS.setItem("kf-tee", JSON.stringify(["Yasser", "L."])); }
    else {
      var pid = r === "hop" ? "demo-h1" : "demo-c1", P = D.patients[pid];
      // la fiche telle que le téléphone du patient la garde : le mode (hôpital ou cabinet) s'affiche dès l'ouverture
      var fd = full(pid); delete fd.notes; delete fd.journal; delete fd.msgs; ["maj", "cree", "codeExp"].forEach(function (k) { delete fd[k]; });
      fd.bilans = fd.bilans.map(function (b) { return { d: b.d, m: b.m }; }); fd.seances = fd.seances.map(function (x) { return { d: x.d, ex: x.ex, kg: x.kg, reps: x.reps, series: x.series, dou: x.dou }; });
      LS.setItem("kf-role", "patient"); LS.setItem("kf-cab", JSON.stringify({ pid: pid, d: fd, at: 0 })); LS.setItem("kf-cab-sync", "1");
      LS.setItem("kf-patient-name", r === "hop" ? "Mehdi" : "Julien");
      // ce que le téléphone du patient aurait gardé : ses séances, son ressenti, ses douleurs
      var S = [], C = {};
      Object.keys(P.journal || {}).forEach(function (m) { var j = P.journal[m]; (j.s || []).forEach(function (x) { S.push(x); }); Object.keys(j.r || {}).forEach(function (d) { C[d] = j.r[d]; }); });
      if (r === "cab") {
        C[iso()] = { pain: 1 };
        if (P.journal.camera) LS.setItem("kf-cam-hist", JSON.stringify(P.journal.camera.k)); LS.setItem("kf-cam-seen", "1");
        LS.setItem("kf-custom", JSON.stringify([{ id: "kine", name: "La séance de mon kiné", ex: P.doc.exos.slice(), at: P.doc.exosAt || Date.now(), kine: 1, lock: 0 }]));
      }
      S.sort(function (a, b) { return b.ts - a.ts; });
      LS.setItem("kf-sessions", JSON.stringify(S)); LS.setItem("kf-checkin", JSON.stringify(C));
    }
    save();
  }
  function quit() {
    try { LS.removeItem(DBK); LS.removeItem(ROLEK); } catch (e) {}
    var u = location.pathname + location.search.replace(/[?&]demo\b[^&]*/, "").replace(/^&/, "?") + location.hash;
    location.replace(u);   // le chargement suivant (sans « ?demo ») remet les vraies données de ce téléphone
  }
  function go(r) { setRole(r); location.reload(); }
  if (reseeded && !window.__kfDemoNew && LS.getItem(ROLEK)) setRole(role);   // nouveau jour : le téléphone du patient fictif suit
  if (window.__kfDemoNew || !LS.getItem(ROLEK)) { setRole(role); if (window.__kfDemoNew) { window.__kfDemoNew = false; LS.setItem("kf-demo-hub", "1"); location.reload(); return; } }

  /* ── Bandeau « Démonstration » et choix du point de vue ── */
  var NAMES = { kine: "Le kiné", hop: "Patient de l'hôpital", cab: "Patient du cabinet" };
  function hub() {
    var o = document.getElementById("kfd-hub"); if (o) o.remove();
    o = document.createElement("div"); o.id = "kfd-hub"; o.className = "kfd-hub"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Mode démonstration");
    o.innerHTML = "<div class='kfd-card'><div class='kfd-h'>Mode démonstration</div><p class='kfd-p'>Patients fictifs, rien n'est envoyé au serveur. Tes vraies données sont mises de côté et reviennent quand tu quittes la démo.</p>" +
      ["kine", "hop", "cab"].map(function (r) { return "<button type='button' class='kfd-row" + (r === role ? " on" : "") + "' data-r='" + r + "'><b>" + NAMES[r] + "</b><span>" + { kine: "Mes patients, le matin à l'hôpital, le bilan pour le service", hop: "Mehdi, suivi en psychiatrie : sa séance du jour, son humeur", cab: "Julien, LCA opéré : ses exercices, sa progression" }[r] + "</span></button>"; }).join("") +
      "<button type='button' class='kfd-quit'>Quitter la démonstration</button><button type='button' class='kfd-x' aria-label='Fermer'>×</button></div>";
    document.body.appendChild(o);
    o.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) { if (e.target === o) o.remove(); return; }
      if (b.dataset.r) { if (b.dataset.r === role) o.remove(); else go(b.dataset.r); }
      else if (b.classList.contains("kfd-quit")) quit();
      else if (b.classList.contains("kfd-x")) o.remove();
    });
  }
  function badge() {
    if (document.getElementById("kfd-tag")) return;
    var b = document.createElement("button"); b.id = "kfd-tag"; b.type = "button"; b.className = "kfd-tag"; b.textContent = "Démo"; b.title = "Mode démonstration : " + NAMES[role]; b.setAttribute("aria-label", "Mode démonstration, " + NAMES[role] + ". Changer de point de vue");
    b.onclick = hub; document.body.appendChild(b);
  }
  function boot() {
    badge();
    if (LS.getItem("kf-demo-hub") === "1") { LS.removeItem("kf-demo-hub"); setTimeout(hub, 900); }
    // le kiné arrive directement sur ses patients
    if (role === "kine") setTimeout(function () { try { if (window.KineRole && KineRole.kine) KineRole.kine(); else if (window.KineCabinet) KineCabinet.open(); } catch (e) {} }, 1200);
    window.dispatchEvent(new Event("kf-auth"));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.KineDemo = { hub: hub, go: go, quit: quit, role: function () { return role; } };
})();
