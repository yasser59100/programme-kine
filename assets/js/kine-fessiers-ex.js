/* ═══════════ KinéForce — douleur sur le côté de la hanche (tendon des fessiers) : tenir, puis charger d'un côté ═══════════
   Base : programme de l'essai LEAP (Mellor, 2018) : contractions tenues, ponts et squats avec plus de poids d'un côté, glissés contre l'élastique.
   On évite de croiser les jambes : le tendon y est écrasé contre l'os. Mouvements repérés en vidéo, redessinés avec Yass, fessiers en rouge. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib || !window.KineBiblio || !KineBiblio.extend) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, STAND = lib.STAND, F2 = ["moyen_fessier", "fessiers"];
  function copie(o) { return typeof o === "function" ? o : Array.isArray(o) ? o.map(copie) : o && typeof o === "object" ? Object.keys(o).reduce(function (r, k) { r[k] = copie(o[k]); return r; }, {}) : o; }
  function reg(n, d) { if (!KineAvatar.supports(n)) KineAvatar.register(n, d); }
  function Z(q, m) { return { leg: q, m: m || F2 }; }
  function D(n) { return copie(KineAvatar._def(n)); }
  function hanche(s) { return { hand: { at: [s * 0.26, 0.97, -0.02], pole: [s, -0.1, -0.7] }, touche: { peau: { x: s * 0.186, y: 0.085, z: 0.0 }, h: 0.004, f: [-s * 0.25, -0.1, 1], k: 0 }, fing: [6, 8, 6, -6, 6, 4, 0] }; }
  var HANCHES = { LA: hanche(1), RA: hanche(-1) }, GEN = [["LK", "RK"]];

  /* ═════ CALMER : CONTRACTIONS TENUES ═════ */
  /* 1. Couché, les cuisses poussent l'élastique vers l'extérieur, puis freinent le retour */
  var PB = D("Pont de hanche").poses;
  function genoux(p, x, o) { var q = copie(p); q.L.foot.pole = [o, 1, 0]; q.R.foot.pole = [-o, 1, 0]; q.L.foot.at[0] = x; q.R.foot.at[0] = -x; return q; }
  function fl(on, x, y, z, dy) { return [1, -1].map(function (s) { return { type: "world", on: on, p: [s * x, y, z], dir: [s, dy || 0, 0], len: 0.13 }; }); }
  reg("Pousser les cuisses contre un élastique, couché", {
    noIso: true, bands: GEN, camera: { yaw: 0.45, pitch: 0.34, dist: 2.55, ty: 0.24, tz: 0.3, keep: true }, zone: Z("both"), start: "repos", thumb: "pousse",
    cues: fl(["pousse"], 0.36, 0.38, 0.33).concat([1, -1].map(function (s) { return { type: "world", on: ["repos"], p: [s * 0.5, 0.38, 0.33], dir: [-s, 0, 0], len: 0.09, color: "#FF9F43" }; })),
    poses: { repos: genoux(PB.down, 0.14, 0.02), pousse: genoux(PB.down, 0.14, 0.62) },
    steps: [step("pousse", 1, "Pousse vers l'extérieur", null, "up"), step("pousse", 2, "Tiens", null, "hold"), step("repos", 1.5, "Freine le retour", null, "down")]
  });

  /* 2. Debout, on écarte les pieds sans qu'ils glissent */
  function ecarte(d) { return merge(STAND(0.17, 4), HANCHES, { pelvis: { p: [0, "auto", 0], r: [2, 0, 0], dy: d }, spine: [2, 0, 0], head: 0 }); }
  reg("Écarter les pieds sans bouger, debout", {
    noIso: true, camera: { yaw: 0.5, pitch: 0.14, dist: 2.9, ty: 0.55, keep: true }, inset: { yaw: 0.45, pitch: 0.12, dist: 4.4, ty: 0.92 }, zone: Z("both"), start: "repos", thumb: "pousse", cues: fl(["pousse"], 0.27, 0.05, 0.12),
    poses: { repos: ecarte(0), pousse: ecarte(-0.005) },
    steps: [step("pousse", 1, "Écarte le sol", null, "up"), step("pousse", 5, "Tiens, pieds immobiles", null, "hold"), step("repos", 1.5, "Relâche doucement", null, "down")]
  });

  /* 3. Pont : une fois en haut, les genoux s'écartent contre l'élastique */
  reg("Pont, écarte les genoux contre l'élastique", {
    noIso: true, bands: GEN, camera: { yaw: 0.75, pitch: 0.36, dist: 3.4, ty: 0.28, tz: 0.1, keep: true }, zone: Z("both"), start: "bas", thumb: "ouvre",
    poses: { bas: genoux(PB.down, 0.15, 0.12), haut: genoux(PB.up, 0.15, 0.12), ouvre: genoux(PB.up, 0.15, 0.5) },
    steps: [step("haut", 1.5, "Monte le bassin", null, "up"), step("ouvre", 1.2, "Écarte les genoux", null, "up"), step("ouvre", 2, "Tiens, bassin haut", null, "hold"), step("haut", 1.2, "Ramène les genoux", null, "down"), step("bas", 2, "Descends lentement", null, "down")]
  });

  /* 4. Chaise contre le mur, les genoux poussent l'élastique */
  (function () {
    var d = D("Chaise contre le mur"); if (!d) return;
    ["up", "hold"].forEach(function (k) { var o = k === "hold" ? 0.32 : 0.05; d.poses[k].L.foot = Object.assign({}, d.poses[k].L.foot, { at: [0.15, 0, 0.12], yaw: 8, pole: [o, 0.05, 1] }); d.poses[k].R.foot = Object.assign({}, d.poses[k].R.foot, { at: [-0.15, 0, 0.12], yaw: -8, pole: [-o, 0.05, 1] }); });
    d.poses.hold.pelvis.p[1] = 0.58; d.poses.hold.LA.hand.at = [0.2, 0.68, -0.18]; d.poses.hold.RA.hand.at = [-0.2, 0.68, -0.18];
    d.bands = GEN; d.zone = Z("both", ["moyen_fessier", "fessiers", "quadriceps"]); d.camera = { yaw: 0.8, pitch: 0.14, dist: 4, ty: 0.75, tz: -0.2, keep: true }; d.timed = { byWeek: [20, 30, 40, 45] };
    d.holdSay = { L: "Pousse les genoux vers l'extérieur", R: "Pousse les genoux vers l'extérieur" };
    reg("Chaise contre le mur, élastique aux genoux", d);
  })();

  /* ═════ CHARGER D'UN CÔTÉ ═════ */
  /* 5. Pont décalé : le pied éloigné aide à peine */
  function decale(p) { var q = copie(p); q.L.foot.at = [0.12, 0, 0.66]; q.R.foot.at = [-0.13, 0, 0.885]; return q; }
  reg("Pont, un pied plus loin que l'autre", {
    sides: "blocks", sideWord: "jambe", noIso: true, camera: { yaw: 1.05, pitch: 0.34, dist: 3.5, ty: 0.26, tz: 0.12, keep: true }, zone: Z("work"), start: "bas", thumb: "haut",
    poses: { bas: decale(PB.down), haut: decale(PB.up) },
    steps: [step("haut", 3, "Pousse du pied proche", null, "up"), step("haut", 1, "Tiens, bassin droit", null, "hold"), step("bas", 3, "Descends lentement", null, "down")]
  });

  /* 6. Hip thrust, élastique aux genoux */
  (function () {
    var d = D("Hip thrust épaules sur canapé"); if (!d) return;
    [["down", 0.12], ["up", 0.36]].forEach(function (k) { d.poses[k[0]].L.foot = { at: [0.17, 0, 0.5], yaw: 8, pole: [k[1], 1, 0.4] }; d.poses[k[0]].R.foot = { at: [-0.17, 0, 0.5], yaw: -8, pole: [-k[1], 1, 0.4] }; });
    d.bands = GEN; d.noIso = true; d.zone = Z("both"); d.camera = { yaw: 0.95, pitch: 0.24, dist: 3.9, ty: 0.42, tz: -0.05, keep: true };
    d.steps = [step("up", 1.5, "Monte, genoux écartés", null, "up"), step("up", 2, "Tiens, fesses serrées", null, "hold"), step("down", 3, "Descends lentement", null, "down")];
    reg("Hip thrust, élastique aux genoux", d);
  })();

  /* 7 et 8. Squat décalé : un pied en retrait, sur la pointe */
  function squat(b, x) { return merge({ pelvis: { p: [0.045, b ? 0.655 : 0.925, b ? -0.2 : -0.02], r: [b ? 20 : 2, 0, 0] }, spine: [b ? 12 : 2, 0, 0], head: b ? -16 : 0,
    L: { foot: { at: [0.12, 0, 0.12], yaw: 6, pole: [0.1, 0.05, 1] } }, R: { foot: { at: [-0.13, 0, -0.14], yaw: -4, lift: b ? 34 : 22, pole: [-0.08, 0.05, 1] } } }, x || { LA: { ang: [b ? 112 : 78, 6, 0, 0] }, RA: { ang: [b ? 112 : 78, 6, 0, 0] } }); }
  function gob(b) { return { LA: { hand: { at: [0.11, 0.35, 0.29], pole: [1, -0.7, -0.1], sp: true, tourne: true } }, RA: { hand: { at: [-0.11, 0.35, 0.29], pole: [-1, -0.45, 0.3], sp: true }, fing: [30, 24, 14, -16, 22, 1, 0], hold: { p: [0, -0.056, -0.017], n: [0, 0, 1], f: [-1, 0.6, 0], gap: 0 }, holdK: 1 } }; }   // tenue à deux mains, contre la poitrine
  function dec(n, k) { reg(n, Object.assign({ sides: "blocks", sideWord: "jambe", noIso: true, camera: { yaw: 0.95, pitch: 0.12, dist: 4.3, ty: 0.74, keep: true }, zone: Z("work", ["moyen_fessier", "fessiers", "quadriceps"]), start: "haut", thumb: "bas",
    poses: { haut: squat(false, k && gob(false)), bas: squat(true, k && gob(true)) },
    steps: [step("bas", 3, "Descends sur l'avant", null, "down"), step("bas", 0.6, "Bassin droit", null, "hold"), step("haut", 3, "Remonte lentement", null, "up")] }, k)); }
  dec("Squat, un pied en retrait");
  dec("Squat, un pied en retrait, avec une kettlebell", { load: "L", loadKind: "kettlebell" });

  /* 9. Demi-squat, un pied glisse sur le côté contre l'élastique, puis revient */
  function glisse(x) { return merge(HANCHES, { glide: true, pelvis: { p: [0.05, 0.8, -0.09], r: [16, 0, 0] }, spine: [8, 0, 0], head: -12, L: { foot: { at: [0.13, 0, 0.12], yaw: 4, pole: [0.1, 0.05, 1] } }, R: { foot: { at: [-x, 0, 0.12], yaw: -4, pole: [-0.12, 0.05, 1] } } }); }
  reg("Glisser le pied sur le côté contre l'élastique", {
    sides: "blocks", sideWord: "jambe", noIso: true, props: ["floorTowel"], floorTowel: { follow: "R", w: 0.24, l: 0.39 }, bands: [["LA", "RA"]], camera: { yaw: 0.3, pitch: 0.16, dist: 4.3, ty: 0.75, tx: -0.08, keep: true }, zone: Z("both", ["moyen_fessier", "fessiers", "quadriceps"]), start: "pres", thumb: "loin",
    poses: { pres: glisse(0.15), loin: glisse(0.47) },
    steps: [step("loin", 2, "Le pied glisse dehors", null, "up"), step("loin", 1, "Tiens, bassin droit", null, "hold"), step("pres", 3, "Freine le retour", null, "down")]
  });

  /* 10. Fente tenue, l'élastique tire le genou vers l'intérieur */
  (function () {
    var d = D("Fente statique"); if (!d) return;
    Object.keys(d.poses).forEach(function (k) { d.poses[k].L.foot.pole = [0.06, 0.05, 1]; }); d.poses.down.pelvis.p[1] = 0.62;
    d.labelSwap = false; d.noIso = true; d.bands = [["LK", [-1.05, 0.5, 0.45]]]; d.zone = Z("work", ["moyen_fessier", "fessiers", "quadriceps"]); d.camera = { yaw: 0.6, pitch: 0.12, dist: 4.6, ty: 0.85, tx: -0.1, tz: 0.1, keep: true };
    d.steps = [step("down", 3, "Descends droit", null, "down"), step("down", 1, "Genou dans l'axe", null, "hold"), step("up", 2, "Remonte", null, "up")];
    reg("Fente, l'élastique tire le genou", d);
  })();

  /* 11. Planche latérale sur les genoux, le genou du dessus s'ouvre */
  (function () {
    var d = D("Side plank sur genoux"); if (!d) return; var P = d.poses, H = Object.assign(hanche(-1), { hand: { at: [-0.2, 0.06, -0.06], pole: [-1, -0.3, -0.6], pv: true } });
    function pose(p, ab) { var q = copie(p); q.L = { ang: [32, 0, 0, 90, 0] }; q.R = { ang: [32, ab, ab * 0.4, 90, 0] }; q.RA = copie(H); return q; }
    d.poses = { bas: pose(P.rest, 0), haut: pose(P.hold, 0), ouvre: pose(P.hold, 34) }; delete d.timed; d.noIso = true; d.start = "bas"; d.thumb = "ouvre";
    d.camera = { yaw: 0.12, pitch: 0.24, dist: 3.4, ty: 0.32, keep: true }; d.zone = Z("both");
    d.steps = [step("haut", 1.5, "Monte le bassin", null, "up"), step("ouvre", 1.5, "Ouvre le genou", null, "up"), step("ouvre", 1, "Tiens", null, "hold"), step("haut", 1.5, "Referme le genou", null, "down"), step("bas", 2, "Descends lentement", null, "down")];
    reg("Planche latérale sur les genoux, genou ouvert", d);
  })();

  /* ═════ FICHES ═════ */
  var STOP = "Pendant l'exercice, la douleur sur le côté de la hanche reste sous 5 sur 10. Elle ne doit pas augmenter la nuit ni le lendemain matin : sinon, arrête et allège la prochaine séance.";
  function E(name, group, color, kit, reps, desc, cue, err, tip, gear) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: STOP, gear: gear }; }
  var F = [
    E("Pousser les cuisses contre un élastique, couché", "hanche", 1, ["un tapis", "un élastique en boucle"], "12 répétitions",
      "Sur le dos, genoux pliés, un élastique autour des cuisses, juste au-dessus des genoux, pieds écartés comme le bassin. Pousse les genoux vers l'extérieur, tiens 2 secondes, puis freine le retour.",
      "Les pieds restent au sol, les genoux s'ouvrent ensemble.", "Les genoux ne se touchent pas au retour.", "Plus facile : un élastique souple. Si bouger fait mal : une ceinture à la place, pousse sans bouger 10 secondes. Plus dur : le même en pont.", "elastique"),
    E("Écarter les pieds sans bouger, debout", "hanche", 1, [], "8 répétitions, tiens 5 secondes",
      "Debout, pieds un peu plus larges que le bassin. Appuie les deux pieds vers l'extérieur, comme pour déchirer un tapis entre tes pieds. Ils ne glissent pas. Tiens 5 secondes, puis relâche doucement.",
      "Tu sens travailler le côté des deux hanches.", "Les pieds ne se resserrent pas entre deux répétitions.", "Plus facile : pousse moins fort. Plus dur : genoux un peu pliés, 10 secondes."),
    E("Pont, écarte les genoux contre l'élastique", "hanche", 1, ["un tapis", "un élastique en boucle"], "10 répétitions",
      "Sur le dos, un élastique autour des cuisses, au-dessus des genoux. Monte le bassin, écarte les genoux contre l'élastique, tiens 2 secondes, ramène-les, puis redescends.",
      "Le bassin reste haut pendant que les genoux s'écartent.", "Les genoux ne se touchent pas au retour.", "Plus facile : sans élastique. Plus dur : un élastique plus fort, puis un pied plus loin que l'autre.", "elastique"),
    E("Chaise contre le mur, élastique aux genoux", "hanche", 2, ["un mur", "un élastique en boucle"], "30 secondes",
      "Dos contre le mur, un élastique autour des cuisses. Descends jusqu'à la demi-chaise, puis pousse les genoux vers l'extérieur contre l'élastique et tiens.",
      "Les genoux restent au-dessus des pieds.", "Les genoux ne se referment pas avec la fatigue.", "Plus facile : descends moins bas. Plus dur : 45 secondes, élastique plus fort.", "elastique"),
    E("Pont, un pied plus loin que l'autre", "hanche", 2, ["un tapis"], "8 répétitions par jambe",
      "Sur le dos, un pied près des fesses, l'autre plus loin devant. Monte le bassin en 3 secondes en poussant surtout sur le pied proche, tiens, puis redescends en 3 secondes.",
      "Le bassin monte bien droit, sans tourner.", "Le pied éloigné ne fait pas la moitié du travail.", "Plus facile : rapproche le pied éloigné. Plus dur : éloigne-le encore, puis passe au pont sur une jambe."),
    E("Hip thrust, élastique aux genoux", "hanche", 2, ["un canapé ou un banc", "un élastique en boucle"], "10 répétitions",
      "Le haut du dos sur le canapé, un élastique autour des cuisses. Monte le bassin en gardant les genoux écartés contre l'élastique, tiens 2 secondes, puis redescends en 3 secondes.",
      "En haut, le tronc et les cuisses sont alignés.", "Les genoux ne rentrent pas pendant la montée.", "Plus facile : au sol, en pont. Plus dur : une charge sur le bassin.", "elastique"),
    E("Squat, un pied en retrait", "hanche", 2, [], "8 répétitions par jambe",
      "Un pied à plat devant, l'autre un peu en arrière, sur la pointe. Descends en 3 secondes, le poids sur la jambe avant, puis remonte en 3 secondes.",
      "La jambe avant fait presque tout le travail.", "Le bassin ne part pas sur le côté.", "Plus facile : descends moins bas, une main sur une table. Plus dur : une kettlebell contre la poitrine."),
    E("Squat, un pied en retrait, avec une kettlebell", "hanche", 3, ["une kettlebell ou un sac lourd"], "8 répétitions par jambe",
      "Même exercice, la kettlebell tenue à deux mains contre la poitrine. Descends en 3 secondes, le poids sur la jambe avant, puis remonte en 3 secondes.",
      "Lourd et lent, le bassin reste droit.", "Le genou avant ne rentre pas vers l'intérieur.", "Plus facile : sans charge. Plus dur : une charge plus lourde, puis le squat bulgare.", "charge"),
    E("Glisser le pied sur le côté contre l'élastique", "hanche", 2, ["un sol qui glisse", "une serviette", "un élastique en boucle"], "8 répétitions par jambe",
      "En demi-squat, un élastique autour des chevilles, un pied sur une serviette. Fais glisser ce pied sur le côté en 2 secondes, tiens, puis freine le retour en 3 secondes.",
      "La jambe d'appui reste pliée, le bassin droit.", "Les pieds ne se touchent pas au retour.", "Plus facile : sans élastique. Plus dur : un élastique plus fort, plus bas sur les jambes.", "elastique"),
    E("Fente, l'élastique tire le genou", "hanche", 3, ["un élastique", "un point fixe"], "8 répétitions par jambe",
      "En fente, un élastique attaché sur le côté tire le genou avant vers l'intérieur. Descends en 3 secondes en gardant le genou au-dessus du pied, puis remonte.",
      "C'est la hanche qui empêche le genou de rentrer.", "Le pied avant ne tourne pas.", "Plus facile : descends moins bas. Plus dur : un élastique plus fort, ou un haltère dans chaque main.", "elastique"),
    E("Planche latérale sur les genoux, genou ouvert", "hanche", 3, ["un tapis"], "8 répétitions par côté",
      "Sur le côté, en appui sur l'avant-bras, genoux pliés. Monte le bassin, ouvre le genou du dessus, tiens 1 seconde, referme, puis redescends.",
      "Le bassin reste haut pendant que le genou s'ouvre.", "Le corps ne bascule pas vers l'arrière.", "À garder pour la fin du parcours : couché sur la hanche douloureuse, le tendon est comprimé. Plus facile : sans ouvrir le genou. Plus dur : un élastique aux genoux.")
  ];
  KineBiblio.extend(F);

  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Pousser les cuisses contre un élastique, couché": U("Les fessiers du côté se réveillent en douceur, sans le poids du corps.", ["Se retourner dans le lit", "Se lever le matin", "Faire ses premiers pas"]),
    "Écarter les pieds sans bouger, debout": U("Le tendon s'habitue à porter en position debout, sans mouvement.", ["Attendre dans une file", "Cuisiner debout", "Marcher sans se déhancher"]),
    "Pont, écarte les genoux contre l'élastique": U("Le grand fessier lève le bassin, le moyen fessier tient les cuisses écartées.", ["Se relever d'une chaise", "Monter les escaliers", "Se retourner dans le lit"]),
    "Chaise contre le mur, élastique aux genoux": U("Cuisses et fessiers du côté tiennent ensemble, comme quand tu portes ton poids longtemps.", ["Rester debout", "Descendre une pente", "S'asseoir sans se laisser tomber"]),
    "Pont, un pied plus loin que l'autre": U("Une hanche porte presque tout, sans aller jusqu'au pont sur une jambe.", ["Monter une marche", "Marcher vite", "Se relever du sol"]),
    "Hip thrust, élastique aux genoux": U("Les fessiers poussent fort, genoux bien dans l'axe.", ["Monter une côte", "Se relever d'un fauteuil bas", "Courir"]),
    "Squat, un pied en retrait": U("La hanche apprend à porter plus d'un côté en gardant le bassin droit.", ["Monter les escaliers", "Se baisser pour ramasser", "Se lever d'une chaise"]),
    "Squat, un pied en retrait, avec une kettlebell": U("Le tendon et les fessiers s'habituent à une vraie charge.", ["Porter des courses dans l'escalier", "Courir", "Randonner avec un sac"]),
    "Glisser le pied sur le côté contre l'élastique": U("Les fessiers du côté écartent la jambe, puis freinent le retour.", ["Sortir de la voiture", "Éviter quelqu'un en marchant", "Faire du sport avec des pas de côté"]),
    "Fente, l'élastique tire le genou": U("La hanche garde le genou dans l'axe, même quand quelque chose le pousse.", ["Descendre un escalier", "Courir", "Changer de direction"]),
    "Planche latérale sur les genoux, genou ouvert": U("Les deux moyens fessiers travaillent en même temps, l'un pour porter, l'autre pour ouvrir.", ["Courir sans que le bassin tombe", "Marcher longtemps", "Pratiquer un sport de terrain"])
  };

  var S = window.KineSources = window.KineSources || {}, SEUL = " (pas d'étude sur cet exercice seul)", LEAP = "https://pubmed.ncbi.nlm.nih.gov/29720374/";
  function src(l, t, u) { l.forEach(function (n) { S[n] = { t: t, u: u }; }); }
  src(["Pousser les cuisses contre un élastique, couché"], "Version dynamique, à l'élastique, d'un exercice tenu de l'essai LEAP (Mellor, 2018)" + SEUL, LEAP);
  src(["Écarter les pieds sans bouger, debout", "Pont, un pied plus loin que l'autre", "Squat, un pied en retrait", "Glisser le pied sur le côté contre l'élastique"],
    "Mouvement du programme de l'essai LEAP (Mellor, 2018) : programme complet étudié avec des conseils, pas l'exercice seul", LEAP);
  src(["Squat, un pied en retrait, avec une kettlebell"], "Version chargée d'un mouvement de l'essai LEAP (Mellor, 2018)" + SEUL, LEAP);
  src(["Pont, écarte les genoux contre l'élastique"], "Exercice d'une vidéo YouTube de Rehab Science sur la douleur de côté de hanche" + SEUL, "https://www.youtube.com/watch?v=9At4wIEKD78");
  src(["Hip thrust, élastique aux genoux"], "Exercice d'une vidéo TikTok de harry.physio sur les tendons fessiers" + SEUL, "https://www.tiktok.com/@harry.physio/video/7701796875825089815");
  src(["Chaise contre le mur, élastique aux genoux", "Fente, l'élastique tire le genou", "Planche latérale sur les genoux, genou ouvert"], "Exercice d'une vidéo TikTok d'elitehp.physio sur les tendons fessiers" + SEUL, "https://www.tiktok.com/@elitehp.physio/video/7543431883334372629");

  var Q3 = ["moyen_fessier", "fessiers", "quadriceps"], M = { "Pousser les cuisses contre un élastique, couché": ["moyen_fessier"], "Écarter les pieds sans bouger, debout": ["moyen_fessier"], "Chaise contre le mur, élastique aux genoux": Q3, "Squat, un pied en retrait": Q3, "Squat, un pied en retrait, avec une kettlebell": Q3, "Glisser le pied sur le côté contre l'élastique": Q3, "Fente, l'élastique tire le genou": Q3, "Planche latérale sur les genoux, genou ouvert": ["moyen_fessier", "obliques"] };
  function finir() {
    F.forEach(function (f) { if (window.KineMuscles && KineMuscles.pose) KineMuscles.pose(f.name, M[f.name] || F2); });
    if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k];
  }
  finir(); document.addEventListener("DOMContentLoaded", finir);
  window.KineFessiersEx = { names: F.map(function (f) { return f.name; }) };
})();
