/* ═══════════ KinéForce — coude et poignet en gros plan  ═══════════
   Poses au degré près : ext = extension du poignet, roll −180 = paume vers le sol, fing = doigts, hold = l'autre main. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, SEAT = lib.SEAT;
  var POING = [84, 98, 60, -12, 46, 0, 1], PRISE = [56, 88, 74, -12, 46, 0, 1], SOUPLE = [14, 20, 12, -35, 20, 3, 0.2], ENVELOPPE = [30, 24, 14, -16, 22, 1, 0];
  // Assis, avant-bras posé sur la table à côté de soi ; le poignet dépasse du bord
  var TABLE = { x: 0.75, z: 0.075, h: 0.725 }, W = [0.165, 0.76, 0.06], PO = [1, -0.55, -0.55];
  var SIT = merge(SEAT, { spine: [20, 0, 0], head: -2, headY: 14 });
  var REST = { hand: { at: [-0.15, 0.66, -0.02], pole: [-1, -0.3, -0.5] }, roll: -180, ext: 8, fing: SOUPLE };
  function fore(ext, fing) { return { hand: { at: W, pole: PO }, roll: -180, ext: ext, fing: fing }; }
  // main libre : posée sur le dos de la main qui travaille
  var SUR = { p: [0, -0.056, -0.0175], n: [0, 0, 1], f: [-1, -0.45, 0] };
  function aide(k, gap) { return { hand: REST.hand, roll: -180, ext: 8, fing: k ? ENVELOPPE : SOUPLE, hold: merge(SUR, { gap: gap || 0, lift: 0.17 }), holdK: k }; }
  var LOUPE = { yaw: 0.55, pitch: 0.4, dist: 1.08, tx: 0.17, ty: 0.75, tz: 0.04 }, ENS = { yaw: 0.75, pitch: 0.16, dist: 3.5, tx: 0.12, ty: 0.7, tz: -0.1 };
  var base = { sides: "blocks", sideWord: "poignet", labelSwap: true, camFlip: true, noIso: true, noWatch: true, zone: {}, props: ["chair", "table"], tablePos: TABLE, camera: LOUPE, inset: ENS };
  function reg(n, d) { KineAvatar.register(n, merge(base, d)); }

  reg("Poignet relevé contre l'autre main", { rythme: "pousse 5 s, puis relâche",
    start: "pret", thumb: "pousse",
    poses: { pret: merge(SIT, { LA: fore(5, POING), RA: aide(0) }), vient: merge(SIT, { LA: fore(12, POING), RA: aide(1, 0.08) }), pose: merge(SIT, { LA: fore(20, POING), RA: aide(1) }), pousse: merge(SIT, { LA: fore(21, POING), RA: aide(1) }) },
    cues: [{ type: "push", on: ["pousse"], p: [0, -0.06, 0.15], dir: [0, 0, -1], len: 0.06, color: "#2FD08A" }, { type: "push", arm: "other", on: ["pousse"], p: [0, -0.045, -0.125], dir: [0, 0, 1], len: 0.06, color: "#FFB020" }],
    steps: [step("vient", 0.8, "L'autre main se pose dessus", null, "up"), step("pose", 0.7, "L'autre main se pose dessus", null, "up"), step("pousse", 5, "Pousse vers le haut, rien ne bouge", null, "hold"), step("vient", 0.6, "Relâche", null, "down"), step("pret", 0.8, "Relâche", null, "down")]
  });
  var BRAS = { at: [0.0, 0.93, 0.27], pole: [0.35, -1, 0] };
  function tendu(ext) { return { hand: BRAS, roll: -180, ext: ext, fing: SOUPLE }; }
  function tire(k, gap) { return { hand: REST.hand, roll: -180, ext: 8, fing: k ? ENVELOPPE : SOUPLE, hold: { p: [0, -0.06, -0.0175], c: [0, -0.075, 0.015], n: [0, 0, 1], f: [-1, -0.3, 0], gap: gap || 0 }, holdK: k }; }
  reg("Étirement des extenseurs du poignet", {
    props: ["chair"], tablePos: null, start: "pret", thumb: "etire", camera: { yaw: 1.15, pitch: 0.25, dist: 1.05, tx: -0.04, ty: 0.86, tz: 0.2 },
    poses: { pret: merge(SIT, { LA: tendu(0), RA: tire(0) }), vient: merge(SIT, { LA: tendu(-10), RA: tire(1, 0.09) }), saisit: merge(SIT, { LA: tendu(-25), RA: tire(1) }), etire: merge(SIT, { LA: tendu(-75), RA: tire(1) }) },
    cues: [{ type: "arc", on: ["etire"], from: -10, to: -75, r: 0.15, color: "#2FD08A" }],
    steps: [step("vient", 1, "L'autre main se pose dessus", null, "up"), step("saisit", 0.8, "L'autre main se pose dessus", null, "up"), step("etire", 2, "Elle tire vers le bas et vers toi", null, "down"), step("etire", 2.5, "Tiens, coude tendu", null, "hold"), step("saisit", 0.9, "Relâche", null, "up"), step("vient", 0.6, "Relâche", null, "up"), step("pret", 0.9, "Relâche", null, "up")]
  });

  /* ── Même style pour les exercices de main déjà dans la bibliothèque (noms et étapes gardés, donc les voix aussi) ── */
  var EXT = { from: 108, to: 0 }, FLE = { from: -80, to: 0, w: 1.45, end: 0.9, color: "#E4502E" };
  var VERT = "#2FD08A", BLEU = "#9FB4FF", BOUT = 30;
  function reglage(ext, o) { return merge({ hand: { at: W, pole: PO }, roll: -180, ext: ext, fing: PRISE }, o || {}); }
  var BOUTEILLE = { out: 0.017, tient: BOUT };
  reg("Excentrique du poignet avec une bouteille", { rythme: "montée aidée, descente en 4 s",
    load: "L", start: "down", thumb: "up",
    poses: { down: merge(SIT, { LA: reglage(-45, BOUTEILLE), RA: aide(0) }), vient: merge(SIT, { LA: reglage(-45, BOUTEILLE), RA: aide(1, 0.08) }), prise: merge(SIT, { LA: reglage(-45, BOUTEILLE), RA: aide(1) }),
      up: merge(SIT, { LA: reglage(42, BOUTEILLE), RA: aide(1) }), quitte: merge(SIT, { LA: reglage(42, BOUTEILLE), RA: aide(1, 0.07) }), top: merge(SIT, { LA: reglage(42, BOUTEILLE), RA: aide(0) }) },
    cues: [{ type: "arc", on: ["up"], from: -40, to: 40, r: 0.165, color: BLEU }, { type: "arc", on: ["down"], from: 40, to: -45, r: 0.165, color: VERT }],
    steps: [step("vient", 0.8, "L'autre main vient aider", null, "up"), step("prise", 0.5, "L'autre main vient aider", null, "up"), step("up", 1.3, "L'autre main aide à remonter", "L'autre main aide à remonter", "up"), step("quitte", 0.5, "On lâche l'aide", null, "hold"), step("top", 0.7, "On lâche l'aide", null, "hold"), step("down", 4, "Descente lente en 4 secondes", "On descend lentement, quatre secondes", "down")]
  });
  // Paume vers le haut : l'autre main soutient par-dessous
  function dessous(k, gap) { return { hand: { at: [-0.12, 0.6, 0.06], pole: [-1, -0.6, -0.4] }, roll: -60, ext: 8, fing: k ? ENVELOPPE : SOUPLE, hold: { p: [0, -0.052, -0.0175], c: [0, -0.078, 0.016], n: [0, 0, 1], f: [1, -0.35, 0], gap: gap || 0, lift: 0.12 }, holdK: k }; }
  var SUP = merge(BOUTEILLE, { roll: 0 });
  var TOURNE = merge(SIT, { spine: [22, -14, 0] });
  reg("Excentrique du poignet paume vers le haut", { rythme: "montée aidée, descente en 4 s",
    load: "L", zone: FLE, start: "down", thumb: "up", camera: merge(LOUPE, { yaw: -0.72, pitch: 0.5, tx: 0.2, ty: 0.78, tz: 0.02, dist: 1.02 }),
    poses: { down: merge(TOURNE, { LA: reglage(40, SUP), RA: dessous(0) }), vient: merge(TOURNE, { LA: reglage(40, SUP), RA: dessous(1, 0.045) }), prise: merge(TOURNE, { LA: reglage(40, SUP), RA: dessous(1) }),
      up: merge(TOURNE, { LA: reglage(-45, SUP), RA: dessous(1) }), quitte: merge(TOURNE, { LA: reglage(-45, SUP), RA: dessous(1, 0.045) }), top: merge(TOURNE, { LA: reglage(-45, SUP), RA: dessous(0) }) },
    cues: [{ type: "arc", roll: 0, on: ["up"], from: 38, to: -42, r: 0.175, color: BLEU }, { type: "arc", roll: 0, on: ["down"], from: -42, to: 40, r: 0.175, color: VERT }],
    steps: [step("vient", 0.8, "L'autre main passe dessous", null, "up"), step("prise", 0.5, "L'autre main passe dessous", null, "up"), step("up", 1.3, "L'autre main aide à remonter", "L'autre main aide à remonter", "up"), step("quitte", 0.5, "On lâche l'aide", null, "hold"), step("top", 0.7, "On lâche l'aide", null, "hold"), step("down", 4, "Descente lente en 4 secondes", "On descend lentement, quatre secondes", "down")]
  });
  function marteau(roll) { return merge(SIT, { LA: { hand: { at: W, pole: PO }, roll: roll, ext: 8, fing: PRISE, tient: 14 }, RA: REST }); }
  reg("Rotation de l'avant-bras avec un marteau", {
    load: "L", loadKind: "hammer", zone: { from: 108, to: 90, end: 0.7 }, start: "mid", thumb: "pro", camera: merge(LOUPE, { yaw: 0.35, pitch: 0.3, dist: 1.2, tx: 0.13, ty: 0.83 }),
    poses: { mid: marteau(-90), pro: marteau(-172), sup: marteau(-8) },
    cues: [{ type: "spin", on: ["pro"], from: -90, to: -172, off: 90, r: 0.2, y: 0.07, color: VERT }, { type: "spin", on: ["sup"], from: -90, to: -8, off: 90, r: 0.2, y: 0.07, color: BLEU }],
    steps: [step("pro", 2, "Paume vers le sol, lentement", "Paume vers le sol", "down"), step("mid", 1.5, "On revient", null, "up"), step("sup", 2, "Paume vers le plafond", "Paume vers le plafond", "up"), step("mid", 1.5, "On revient", null, "down")]
  });
  function balle(k) { return merge(SIT, { LA: { hand: { at: W, pole: PO }, roll: -12, ext: 6, fing: [2, 8, 6, -46, 12, 6, 0], squeeze: k }, RA: REST }); }
  reg("Serrer une balle", {
    sideWord: "main", load: "L", loadKind: "softball", zone: FLE, start: "open", thumb: "grip", camera: merge(LOUPE, { yaw: -0.72, pitch: 0.55, dist: 0.85, tx: 0.19, tz: 0.04, ty: 0.79 }),
    poses: { open: balle(0), grip: balle(1) },
    steps: [step("grip", 1, "On serre", "On serre la balle", "up"), step("grip", 3, "On tient", "On tient", "hold"), step("open", 2, "On relâche", "On relâche", "down")]
  });
  var LEVE = { hand: { at: [0.36, 1.16, 0.02], pole: [0.2, -1, 0.8] }, roll: -150, ext: 0 };
  function levee(f, roll) { return merge(SEAT, { spine: [4, 0, 0], head: 0, headY: 16, LA: merge(LEVE, { fing: f, roll: roll || -150 }), RA: merge(REST, { hand: { at: [-0.17, 0.62, 0.02], pole: [-1, -0.2, -0.4] } }) }); }
  var MAIN = { props: ["chair"], tablePos: null, sideWord: "main", camera: { yaw: -0.08, pitch: 0.08, dist: 0.76, tx: 0.29, ty: 1.19, tz: 0.04 }, inset: { yaw: 0.6, pitch: 0.14, dist: 3.4, tx: 0.05, ty: 0.75, tz: -0.1 } };
  reg("Ouverture des doigts contre un élastique", merge(MAIN, {
    handTool: "loop", zone: { from: 108, to: 30 }, start: "closed", thumb: "open",
    poses: { closed: levee([26, 24, 14, -8, 30, 0, 0.35]), open: levee([4, 8, 5, -48, 12, 11, 0]) },
    steps: [step("open", 1, "Les doigts s'écartent", "Les doigts s'écartent contre l'élastique", "up"), step("open", 1, "On tient", null, "hold"), step("closed", 2, "On referme lentement", "On referme lentement", "down")]
  }));
  reg("Glissements des tendons des doigts", merge(MAIN, {
    zone: null, start: "p1", thumb: "p3",
    poses: { p1: levee([0, 2, 2, -45, 12, 3, 0], -105), p2: levee([4, 98, 62, -30, 12, 1, 0], -105), p3: levee([84, 98, 62, -12, 46, 0, 1], -105), p4: levee([86, 3, 2, -30, 12, 0, 0], -105), p5: levee([84, 100, 3, -25, 14, 0, 0], -105) },
    steps: [step("p1", 1.5, "Main ouverte, doigts tendus", "Main ouverte", "up"), step("p2", 1.5, "Crochet", "Crochet", "up"), step("p3", 1.5, "Poing fermé", "Poing", "up"), step("p4", 1.5, "Table", "Table", "up"), step("p5", 1.5, "Poing droit", "Poing droit", "up")]
  }));
  /* Torsion de serviette, vraie logique du « Tyler twist » : le poignet douloureux part relevé, l'autre main tord, puis le poignet douloureux freine la détorsion */
  var DEBOUT = lib.STAND(0.12, 4);
  function bras2(l, r, o) { o = o || {}; var x = o.x || 0.17, y = o.y || 1.2, z = o.z || 0.56, t = o.t || 17;
    return merge(DEBOUT, { LA: merge({ hand: { at: [x, y, z], pole: [0.3, -1, 0], grip: 1 }, barre: 1, out: 0.001, roll: -180, ext: l, fing: PRISE, tient: t }, o.a || {}), RA: merge({ hand: { at: [-x, y, z], pole: [-0.3, -1, 0], grip: 1 }, barre: 1, out: 0.001, roll: -180, ext: r, fing: PRISE, tient: t }, o.a || {}) }, o.p || {}); }
  var DEUX = { props: [], tablePos: null, camera: { yaw: 0.5, pitch: 0.3, dist: 1.45, tx: -0.07, ty: 1.14, tz: 0.3 }, inset: { yaw: 0.8, pitch: 0.12, dist: 4.2, tx: 0, ty: 0.9, tz: 0.1 } };
  function tord(l, r, sag) { return bras2(l, r, { p: { tl: l, tr: r, sag: sag } }); }
  reg("Torsion de serviette", merge(DEUX, { rythme: "descente lente en 4 s",
    camera: { yaw: 0.42, pitch: 0.36, dist: 1.5, tx: -0.03, ty: 1.15, tz: 0.36 }, handTool: "towel", start: "flat", thumb: "twist",
    poses: { flat: tord(-45, -45, 0.012), arme: tord(45, 45, 0.012), twist: tord(45, -50, 0) },
    cues: [{ type: "arc", arm: "other", on: ["twist"], from: 40, to: -50, r: 0.15, x: -0.07, color: BLEU }, { type: "arc", on: ["flat"], from: 40, to: -45, r: 0.15, x: -0.07, color: VERT }],
    steps: [step("arme", 1.4, "Relève les deux poignets", null, "up"), step("twist", 1.8, "L'autre main tord la serviette", null, "up"), step("twist", 0.6, "Bras tendus", null, "hold"), step("flat", 4, "On détord lentement", "On détord lentement, quatre secondes", "down")]
  }));

  /* ── Nouveaux exercices repérés en vidéo ── */
  /* Une main tient et tourne le bâton, l'autre s'ouvre, glisse et reprend sa prise. n = quarts de tour déjà enroulés, gl / gr = compteurs de reprise (gauche, droite) */
  function tour(l, r, n, gl, gr) { var p = bras2(l, r, { x: 0.17, y: 1.08, z: 0.42, t: 15.5, p: { lift: n / 4, tour: n * 75 } }); p.LA.glisse = gl; p.RA.glisse = gr; return p; }
  var HA = 42, BA = -33;
  reg("Enrouleur de poignet", merge(DEUX, { rythme: "un poignet puis l'autre, déroule lentement",
    sides: null, sideWord: null, labelSwap: false, camFlip: false, handTool: "roller", start: "bas", thumb: "g2", camera: { yaw: 0.42, pitch: 0.3, dist: 1.42, tx: 0.02, ty: 1.0, tz: 0.34 },
    poses: { bas: tour(BA, HA, 0, 0, 0), g1: tour(HA, BA, 1, 0, 1), d1: tour(BA, HA, 2, 1, 1), g2: tour(HA, BA, 3, 1, 0), d2: tour(BA, HA, 4, 0, 0), r1: tour(HA, BA, 3, 1, 0), r2: tour(BA, HA, 2, 1, 1), r3: tour(HA, BA, 1, 0, 1) },
    cues: [{ type: "arc", on: ["g1", "g2"], from: BA, to: HA, r: 0.15, x: -0.08, color: VERT }, { type: "arc", arm: "other", on: ["d1", "d2"], from: BA, to: HA, r: 0.15, x: -0.08, color: VERT }, { type: "arc", arm: "other", on: ["r1", "r3"], from: HA, to: BA, r: 0.15, x: -0.08, color: BLEU }, { type: "arc", on: ["r2", "bas"], from: HA, to: BA, r: 0.15, x: -0.08, color: BLEU }],
    steps: [step("g1", 1.2, "Un poignet enroule, l'autre reprend", null, "up"), step("d1", 1.2, "Puis l'autre enroule", null, "up"), step("g2", 1.2, "Un poignet enroule, l'autre reprend", null, "up"), step("d2", 1.2, "Puis l'autre enroule", null, "up"), step("r1", 1.5, "Déroule lentement", null, "down"), step("r2", 1.5, "Déroule lentement", null, "down"), step("r3", 1.5, "Déroule lentement", null, "down"), step("bas", 1.5, "Déroule lentement", null, "down")]
  }));
  function cloche(dev, y) { return bras2(0, 0, { x: 0.056, y: y, z: 0.34, t: 12.5, a: { roll: -90, dev: dev, ext: 0, barre: 2 } }); }
  reg("Pouces vers le ciel avec une kettlebell", merge(DEUX, {
    sides: null, sideWord: null, labelSwap: false, camFlip: false, handTool: "bell", zone: { from: 108, to: 90 }, start: "bas", thumb: "haut", camera: { yaw: 0.95, pitch: 0.16, dist: 1.4, tx: 0, ty: 1.04, tz: 0.34 },
    poses: { bas: cloche(-24, 1.0), haut: cloche(20, 1.046) },
    cues: [{ type: "world", on: ["haut"], p: [0.17, 1.02, 0.4], dir: [0, 1, 0], len: 0.09, color: VERT }],
    steps: [step("haut", 1.5, "Les pouces montent vers le ciel", null, "up"), step("haut", 1, "Tiens", null, "hold"), step("bas", 3, "Descente lente", null, "down")]
  }));
  function riz(f, roll) { return merge(DEBOUT, { spine: [12, 0, 0], head: 10, LA: { hand: { at: [0.2, 0.885, 0.44], pole: [0.8, 0.2, -1] }, roll: roll, ext: 0, fing: f }, RA: { ang: [6, 8, 0, 12] } }); }
  var OUVERT = [2, 6, 4, -48, 10, 12, 0];
  reg("Main dans le riz", { rythme: "serre, ouvre, tourne",
    sideWord: "main", handTool: "bucket", bucketAt: [0.2, 0.802, 0.47], tablePos: { x: 0.2, z: 0.62, h: 0.8 }, props: ["table"], start: "ouvre", thumb: "ouvre", camera: { yaw: 0.4, pitch: 0.3, dist: 1.2, tx: 0.2, ty: 0.95, tz: 0.46 }, inset: { yaw: 0.8, pitch: 0.12, dist: 4.2, tx: 0.05, ty: 0.9, tz: 0.15 },
    poses: { ouvre: riz(OUVERT, -90), ferme: riz(POING, -90), dedans: riz(POING, -165), dehors: riz(POING, -20) },
    steps: [step("ferme", 1.3, "Serre une poignée de riz", null, "up"), step("ouvre", 1.3, "Ouvre grand les doigts", null, "up"), step("ferme", 1.3, "Serre une poignée de riz", null, "up"), step("dedans", 1.3, "Tourne d'un côté", null, "up"), step("dehors", 1.8, "Tourne de l'autre", null, "up"), step("ferme", 1, "Reviens au milieu", null, "down"), step("ouvre", 1.3, "Ouvre grand les doigts", null, "up")]
  });
  var curl = KineAvatar._def("Curl marteau tempo lent");
  KineAvatar.register("Curl marteau avec élastique sur le côté", {
    sides: "blocks", sideWord: "bras", labelSwap: true, camFlip: true, uprightBottle: true, load: "L", loadKind: "dumbbell", bands: [["LH", [-0.95, 0.95, 0.95]]], camera: { yaw: 0.45, dist: 3.8 }, start: "down", thumb: "up",
    poses: { down: merge(curl.poses.down, { LA: { ang: [10, 7, 0, 18] }, RA: { ang: [2, 9, 0, 12], roll: -90 } }), up: merge(curl.poses.up, { RA: { ang: [2, 9, 0, 12], roll: -90 } }) },
    steps: [step("up", 3, "On monte en 3 s", "On monte, trois secondes", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 3, "On descend en 3 s", "On descend, trois secondes", "down")]
  });
  function incline(y, z) { return merge(SEAT, { spine: [-14, 0, 0], head: -6, LA: { hand: { at: [0.19, y, z], pole: [1, -1, 0] }, roll: -90 }, RA: { hand: { at: [-0.19, y, z], pole: [-1, -1, 0] }, roll: -90 } }); }
  KineAvatar.register("Bras levés avec élastique, dos appuyé", {
    noIso: true, props: ["chair"], bands: [["LH", "RH"]], camera: { yaw: 0.8, dist: 3.8, ty: 1.0 }, start: "bas", thumb: "haut",
    poses: { bas: incline(1.0, 0.12), haut: incline(1.58, -0.02) },
    steps: [step("haut", 2, "On monte les bras, élastique tendu", null, "up"), step("haut", 1, "On tient", "On tient", "hold"), step("bas", 3, "Descente lente", null, "down")]
  });

  /* ── Fiches ── */
  function E(name, group, color, kit, reps, desc, cue, err, tip, stop) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: stop }; }
  var COUDE = "Arrêt si la douleur au coude dépasse 4 sur 10 ou reste plus forte le lendemain.";
  var F = [
    E("Poignet relevé contre l'autre main", "main", 1, ["une chaise", "une table"], "5 répétitions par poignet",
      "Assis, avant-bras posé sur une table, paume vers le sol, poing fermé, la main dépasse du bord. Pose l'autre main sur le dos de la main. Pousse vers le haut pendant 5 secondes : l'autre main bloque, rien ne bouge. Puis relâche.",
      "On pousse, mais le poignet ne bouge pas.", "On ne bloque pas la respiration.",
      "Une bonne façon de commencer quand le coude est encore sensible : c'est toi qui doses la force. Plus dur : tiens plus longtemps.", COUDE),
    E("Étirement des extenseurs du poignet", "main", 1, ["une chaise"], "30 secondes par bras, 2 fois",
      "Bras tendu devant toi, paume vers le sol. Pose l'autre main sur le dos de la main et tire doucement les doigts vers le bas et vers toi. Tu sens l'étirement sur le dessus de l'avant-bras.",
      "Le coude reste tendu.", "On ne tire pas par à-coups.",
      "L'étirement est léger, jamais douloureux. Plus facile : garde le coude un peu plié.", "Arrêt si douleur vive au coude ou fourmillements dans la main."),
    E("Pouces vers le ciel avec une kettlebell", "main", 2, ["une kettlebell légère"], "10 répétitions",
      "Debout, coudes le long du corps, tiens une kettlebell légère à deux mains par les côtés de la poignée, la boule en haut, pouces vers le haut. Laisse les poignets s'incliner vers l'avant, puis ramène les pouces vers le ciel. Redescends lentement.",
      "Seuls les poignets bougent.", "Les coudes restent immobiles.",
      "Commence très léger. Plus facile : tiens un marteau à deux mains.", COUDE),
    E("Enrouleur de poignet", "main", 3, ["un bâton", "une corde", "un petit poids"], "3 montées et descentes",
      "Debout, bras devant toi, tiens le bâton paumes vers le sol. Enroule la corde en relevant un poignet puis l'autre jusqu'à ce que le poids soit en haut. Déroule ensuite lentement, sans laisser tomber le poids.",
      "Un poignet, puis l'autre, sans à-coups.", "On ne laisse pas la corde se dérouler d'un coup.",
      "Plus facile : poids plus léger ou coudes pliés le long du corps. Plus dur : bras tendus.", COUDE),
    E("Main dans le riz", "main", 1, ["un seau", "du riz cru"], "1 minute par main",
      "Debout, plonge la main dans un seau de riz. Serre une poignée de riz, puis ouvre grand les doigts contre le riz. Ensuite, poing fermé, tourne la main d'un côté puis de l'autre.",
      "Mouvements lents et complets.", "L'épaule ne force pas, c'est la main qui travaille.",
      "Plus dur : enfonce la main plus profond.", "Arrêt si douleur vive au coude, au poignet ou dans les doigts."),
    E("Curl marteau avec élastique sur le côté", "bras", 2, ["un haltère ou une bouteille", "un élastique"], "10 répétitions par bras",
      "Debout, un élastique accroché sur le côté opposé et passé autour du poignet, un haltère dans la main, pouce vers le haut. Monte la charge en 3 secondes sans laisser l'élastique t'attirer vers l'intérieur, tiens 1 seconde, puis redescends en 3 secondes.",
      "L'avant-bras monte droit, malgré l'élastique.", "Le coude ne s'écarte pas du corps.",
      "Le coude et l'épaule travaillent ensemble. Plus facile : sans élastique.", COUDE),
    E("Bras levés avec élastique, dos appuyé", "epaule", 2, ["une chaise", "une boucle élastique"], "10 répétitions",
      "Assis, le dos appuyé contre le dossier, une boucle élastique autour des poignets. Écarte légèrement les mains pour tendre l'élastique, puis monte les deux bras en gardant cette tension. Redescends lentement.",
      "L'élastique reste tendu du début à la fin.", "Le dos reste contre le dossier.",
      "Renforce l'épaule et l'omoplate, qui soutiennent le coude. Plus facile : monte moins haut.", "Arrêt si douleur vive à l'épaule ou au coude.")
  ];
  if (window.KineBiblio && KineBiblio.extend) KineBiblio.extend(F);
  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Poignet relevé contre l'autre main": U("Les muscles qui relèvent le poignet travaillent sans bouger : le tendon du coude s'habitue à l'effort en douceur.", ["Porter une tasse", "Taper au clavier", "Serrer une main"]),
    "Étirement des extenseurs du poignet": U("Le dessus de l'avant-bras s'assouplit et se détend.", ["Souffler après avoir beaucoup serré", "Travailler sur écran", "Bricoler"]),
    "Pouces vers le ciel avec une kettlebell": U("Renforce les muscles côté pouce, qui stabilisent le poignet et le coude.", ["Verser une carafe", "Tenir une poêle", "Utiliser un marteau"]),
    "Enrouleur de poignet": U("Les avant-bras apprennent à durer, à la montée comme au freinage.", ["Porter longtemps", "Bricoler", "Sports de raquette ou d'escalade"]),
    "Main dans le riz": U("Le riz résiste dans tous les sens : la main s'ouvre, se ferme et tourne contre une résistance douce.", ["Ouvrir un bocal", "Cuisiner", "Reprendre le sport"]),
    "Curl marteau avec élastique sur le côté": U("Le coude plie pendant que l'épaule résiste sur le côté : tout le bras apprend à rester stable.", ["Porter un sac", "Soulever une caisse", "Sports de raquette"]),
    "Bras levés avec élastique, dos appuyé": U("L'épaule et l'omoplate se renforcent : le coude a moins à compenser.", ["Ranger en hauteur", "Lancer", "Servir au tennis"])
  };
  document.addEventListener("DOMContentLoaded", function () { if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k]; });

  /* ── Sources affichées sur la fiche. t = référence, u = lien. Pas de source : on n'en invente pas. ── */
  var GUIDE = { t: "Recommandations sur la tendinopathie latérale du coude, Lucado et coll., JOSPT, 2022", u: "https://pubmed.ncbi.nlm.nih.gov/36453071/" };
  var OMO = { t: "Renforcement de l'omoplate et tendinopathie du coude, étude pilote, Day et coll., Journal of Sport Rehabilitation, 2021", u: "https://search.pedro.org.au/search-results/record-detail/63661" };
  window.KineSources = {
    "Excentrique du poignet avec une bouteille": GUIDE,
    "Poignet relevé contre l'autre main": GUIDE,
    "Torsion de serviette": { t: "Exercice inspiré du « Tyler twist », Tyler et coll., Journal of Shoulder and Elbow Surgery, 2010", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2971639" },
    "Excentrique du poignet paume vers le haut": { t: "Travail excentrique et douleur interne du coude, Tyler et coll., International Journal of Sports Physical Therapy, 2014", u: "https://pubmed.ncbi.nlm.nih.gov/24944855/" },
    "Glissements des tendons des doigts": { t: "Tendon gliding exercises, American Journal of Occupational Therapy, 1987", u: "https://pubmed.ncbi.nlm.nih.gov/3318478/" },
    "Bras levés avec élastique, dos appuyé": OMO
  };
  window.KineCoudeEx = { names: F.map(function (f) { return f.name; }) };
})();
