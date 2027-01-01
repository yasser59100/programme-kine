/* ═══════════ KinéForce — tennis elbow, deuxième lot : du maintien sans bouger jusqu'au geste rapide ═══════════
   Base : recommandations JOSPT (Lucado, 2022) et livret des hôpitaux d'Oxford (NHS). Repérage aussi sur TikTok et YouTube.
   ext = extension du poignet (+), dev = côté pouce (+), roll −180 = paume vers le sol, −90 = pouce vers le haut. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib || !window.KineBiblio || !KineBiblio.extend) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, SEAT = lib.SEAT, STAND = lib.STAND;
  var POING = [84, 98, 60, -12, 46, 0, 1], PRISE = [56, 88, 74, -12, 46, 0, 1], SOUPLE = [14, 20, 12, -35, 20, 3, 0.2], ENV = [30, 24, 14, -16, 22, 1, 0];
  var EXT = { from: 108, to: 0 }, VERT = "#2FD08A", BLEU = "#9FB4FF", ORANGE = "#FFB020";
  var TABLE = { x: 0.75, z: 0.075, h: 0.725 }, W = [0.165, 0.76, 0.06], PO = [1, -0.55, -0.55];
  var SIT = merge(SEAT, { spine: [20, 0, 0], head: -2, headY: 14 });
  var REST = { hand: { at: [-0.21, 0.71, -0.02], pole: [-1, 0.15, 0.35] }, roll: -180, ext: 8, fing: SOUPLE };
  var LOUPE = { yaw: 0.55, pitch: 0.4, dist: 1.08, tx: 0.17, ty: 0.75, tz: 0.04 }, ENS = { yaw: 0.75, pitch: 0.16, dist: 3.5, tx: 0.12, ty: 0.7, tz: -0.1 }, ENSD = { yaw: 0.8, pitch: 0.12, dist: 4.2, tx: 0, ty: 0.9, tz: 0.1 };
  var COTE = { sides: "blocks", sideWord: "bras", labelSwap: true, camFlip: true, noIso: true, noWatch: true, zone: EXT, camera: LOUPE, inset: ENS };
  function reg(n, r, d) { KineAvatar.register(n, merge(COTE, { rythme: r }, d)); }
  // Bras libre le long du corps, debout
  var LIBRE = { ang: [4, 7, 0, 10] }, DEB = STAND(0.12, 5);

  /* ═════ 1. CALMER : le tendon travaille sans bouger ═════ */
  var BRAS = { at: [0.0, 0.93, 0.27], pole: [0.35, -1, 0] };
  function dos(k, gap, n) { return { hand: { at: [-0.15, 0.66, -0.02], pole: [-1, -0.3, -0.5] }, roll: -180, ext: 8, fing: k ? ENV : SOUPLE, hold: { p: [0, -0.06, -0.0175], c: [0, -0.075, 0.015], n: [0, 0, 1], f: n || [-1, -0.3, 0], gap: gap || 0 }, holdK: k }; }
  function devant(ext, f) { return { hand: BRAS, roll: -180, ext: ext, fing: f || POING }; }
  reg("Poignet relevé contre l'autre main, bras tendu", "pousse 5 s, puis relâche", {
    props: ["chair"], start: "pret", thumb: "pousse", camera: { yaw: 1.15, pitch: 0.25, dist: 1.05, tx: -0.04, ty: 0.88, tz: 0.2 },
    poses: { pret: merge(SIT, { LA: devant(0), RA: dos(0) }), vient: merge(SIT, { LA: devant(10), RA: dos(1, 0.09) }), pose: merge(SIT, { LA: devant(18), RA: dos(1) }), pousse: merge(SIT, { LA: devant(20), RA: dos(1) }) },
    cues: [{ type: "push", on: ["pousse"], p: [0, -0.06, 0.15], dir: [0, 0, -1], len: 0.06, color: VERT }, { type: "push", arm: "other", on: ["pousse"], p: [0, -0.045, -0.125], dir: [0, 0, 1], len: 0.06, color: ORANGE }],
    steps: [step("vient", 0.8, "L'autre main arrive", null, "up"), step("pose", 0.7, "Elle se pose dessus", null, "up"), step("pousse", 5, "Pousse, rien ne bouge", null, "hold"), step("vient", 0.6, "Relâche", null, "down"), step("pret", 0.8, "Relâche", null, "down")]
  });
  var PLIE = { at: [0.1, 0.93, 0.17], pole: [0.75, -1, -0.5] };
  function coude(ext) { return { hand: PLIE, roll: -180, ext: ext, fing: SOUPLE }; }
  reg("Étirement doux du poignet, coude plié", "tire doucement, relâche doucement", {
    props: ["chair"], start: "pret", thumb: "etire", camera: { yaw: 1.0, pitch: 0.3, dist: 1.1, tx: 0.04, ty: 0.88, tz: 0.12 },
    poses: { pret: merge(SIT, { LA: coude(0), RA: dos(0) }), vient: merge(SIT, { LA: coude(-10), RA: dos(1, 0.09) }), pose: merge(SIT, { LA: coude(-22), RA: dos(1) }), etire: merge(SIT, { LA: coude(-58), RA: dos(1) }) },
    cues: [{ type: "arc", on: ["etire"], from: -10, to: -58, r: 0.15, color: VERT }],
    steps: [step("vient", 0.9, "L'autre main arrive", null, "up"), step("pose", 0.7, "Elle se pose dessus", null, "up"), step("etire", 2, "Elle plie le poignet", null, "down"), step("etire", 3, "Tiens, sans forcer", null, "hold"), step("pose", 1, "Relâche", null, "up"), step("vient", 0.6, "Relâche", null, "up"), step("pret", 0.8, "Relâche", null, "up")]
  });

  /* ═════ 2. RENFORCER LENTEMENT ═════ */
  var ECH = [0.72, 0.72, 0.72];
  function alt(ext) { return merge(SIT, { LA: { hand: { at: W, pole: PO }, roll: -180, ext: ext, fing: PRISE, tient: 13, out: 0.003 }, RA: REST }); }
  var HALT = { load: "L", loadKind: "dumbbell", loadScale: ECH, props: ["chair", "table"], tablePos: TABLE };
  reg("Monter et descendre l'haltère, poignet seul", "monte en 4 s, descends en 4 s", merge(HALT, {
    start: "bas", thumb: "haut", poses: { bas: alt(-45), haut: alt(42) },
    cues: [{ type: "arc", on: ["haut"], from: -40, to: 40, r: 0.18, color: BLEU }, { type: "arc", on: ["bas"], from: 40, to: -42, r: 0.18, color: VERT }],
    steps: [step("haut", 4, "Monte en 4 secondes", null, "up"), step("haut", 0.8, "Tiens en haut", null, "hold"), step("bas", 4, "Descends en 4 secondes", null, "down")]
  }));
  reg("Tenir l'haltère sans bouger, avant-bras posé", "tiens, respire", merge(HALT, {
    start: "bas", thumb: "tenu", poses: { bas: alt(-30), tenu: alt(16) },
    cues: [{ type: "push", on: ["tenu"], p: [0, -0.06, 0.16], dir: [0, 0, -1], len: 0.06, color: VERT }],
    steps: [step("tenu", 1.8, "Relève le poignet", null, "up"), step("tenu", 30, "Tiens, respire", null, "hold"), step("bas", 2, "Redescends lentement", null, "down")]
  }));
  function cu(a, el, ext) { return merge(DEB, { LA: { ang: [a, 17, 0, el], roll: -180, ext: ext, fing: PRISE, tient: 13, out: 0.003 }, RA: LIBRE }); }
  reg("Plier le coude, paume vers le sol", "monte en 3 s, descends en 4 s", {
    load: "L", loadKind: "dumbbell", loadScale: ECH, start: "bas", thumb: "haut", camera: { yaw: 0.9, pitch: 0.12, dist: 2.1, tx: 0.1, ty: 1.12, tz: 0.12 }, inset: ENSD,
    poses: { bas: cu(8, 12, -12), haut: cu(16, 118, 24) },
    steps: [step("haut", 3, "Plie, poignet relevé", null, "up"), step("haut", 1, "Tiens en haut", null, "hold"), step("bas", 4, "Descends lentement", null, "down")]
  });
  function pend(dev) { return merge(DEB, { LA: { ang: [3, 15, 0, 6], roll: -90, dev: dev, ext: 4, fing: PRISE, tient: 14 }, RA: LIBRE }); }
  reg("Lever la tête du marteau, bras le long du corps", "monte en 2 s, descends en 3 s", {
    load: "L", loadKind: "hammer", zone: { from: 108, to: 90 }, start: "bas", thumb: "haut", camera: { yaw: 1.25, pitch: 0.12, dist: 1.25, tx: 0.2, ty: 0.86, tz: 0.08 }, inset: ENSD,
    poses: { bas: pend(-24), haut: pend(20) },
    steps: [step("haut", 2, "Le marteau monte", null, "up"), step("haut", 1, "Tiens", null, "hold"), step("bas", 3, "Descends lentement", null, "down")]
  });

  /* ═════ 3. BRAS TENDU, PRISE ET GESTE RAPIDE ═════ */
  function loin(roll, x) { return merge(DEB, { LA: merge({ hand: { at: [0.21, 1.3, 0.535], pole: [0.5, -1, 0] }, roll: roll, ext: 6, fing: PRISE, tient: 14 }, x || {}), RA: LIBRE }); }
  reg("Tourner le marteau, bras tendu", "lentement, sans à-coup", {
    load: "L", loadKind: "hammer", zone: { from: 108, to: 90, end: 0.7 }, start: "milieu", thumb: "ciel", camera: { yaw: 0.6, pitch: 0.2, dist: 1.6, tx: 0.16, ty: 1.28, tz: 0.36 }, inset: ENSD,
    poses: { milieu: loin(-90), sol: loin(-168), ciel: loin(-14) },
    cues: [{ type: "spin", on: ["sol"], from: -90, to: -168, off: 90, r: 0.2, y: 0.07, color: VERT }, { type: "spin", on: ["ciel"], from: -90, to: -14, off: 90, r: 0.2, y: 0.07, color: BLEU }],
    steps: [step("sol", 2, "Paume vers le sol", null, "down"), step("milieu", 1.6, "Reviens au milieu", null, "up"), step("ciel", 2, "Paume vers le ciel", null, "up"), step("milieu", 1.6, "Reviens au milieu", null, "down")]
  });
  function tend(a, ext) { return merge(DEB, { LA: { ang: [a, a > 40 ? 5 : 15, 0, 3], roll: -180, ext: ext, fing: PRISE, tient: 13, out: 0.003 }, RA: LIBRE }); }
  reg("Tenir l'haltère devant, bras tendu", "tiens, respire", {
    load: "L", loadKind: "dumbbell", loadScale: ECH, start: "bas", thumb: "tenu", camera: { yaw: 0.95, pitch: 0.12, dist: 2.3, tx: 0.1, ty: 1.15, tz: 0.25 }, inset: ENSD,
    poses: { bas: tend(10, -5), tenu: tend(78, 14) },
    steps: [step("tenu", 2, "Monte le bras tendu", null, "up"), step("tenu", 20, "Tiens, poignet relevé", null, "hold"), step("bas", 2.5, "Redescends lentement", null, "down")]
  });
  function cloche(dx, dz, dev, ext) { return merge(DEB, { LA: { hand: { at: [0.275 + dx, 1.44, 0.2 + dz], pole: [0.2, -1, 0.15] }, roll: -95, ext: ext, dev: dev, fing: POING, out: 0 }, RA: LIBRE }); }
  reg("Kettlebell à l'envers, en équilibre", "serre et garde-la droite", {
    load: "L", loadKind: "kettlebell", envers: true, zone: { from: 108, to: -60 }, start: "a", thumb: "a", camera: { yaw: -0.3, pitch: 0.06, dist: 1.75, tx: 0.16, ty: 1.42, tz: 0.12 }, inset: ENSD,
    poses: { a: cloche(0, 0, 0, 0), b: cloche(0.006, 0.006, 2, -2), c: cloche(-0.006, 0.002, -2, 2) },
    steps: [step("b", 1.3, "La boule reste en haut", null, "hold"), step("c", 1.5, "Serre fort", null, "hold"), step("a", 1.3, "Poignet droit", null, "hold")]
  });
  /* Lâcher et rattraper : la balle tombe vraiment (9,81 m/s²), la main s'ouvre, la dépasse et la reprend par-dessus */
  (function () {
    var n = "Lâcher et rattraper la balle, paume vers le sol", T = 2.4, t0 = 0.55, tc = 0.86, t1 = 2.1, Y0 = 1.36, RET = 0.13, TENU = [34, 42, 30, -30, 30, 2, 0.5], OUVRE = [2, 6, 4, -48, 12, 9, 0];
    function d5(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * x * (x * (6 * x - 15) + 10); }
    function chute(t) { var u = Math.max(0, t - t0); return 9.81 * u * u / 2; }
    var H = chute(tc), FIN = H + 0.04;
    function main(t) {   // descente de la main : elle part un peu après la balle, la rejoint en tc à la même vitesse, puis freine
      if (t <= t0 + RET) return 0;
      if (t <= tc) { var h = tc - t0 - RET, x = (t - t0 - RET) / h, v = 9.81 * (tc - t0), x2 = x * x, x3 = x2 * x; return (3 * x2 - 2 * x3) * H + (x3 - x2) * v * h; }
      var h2 = 0.2, v1 = 9.81 * (tc - t0), y = Math.min(1, (t - tc) / h2); if (t < tc + h2) { var b2 = y * y, b3 = b2 * y; return (2 * b3 - 3 * b2 + 1) * H + (b3 - 2 * b2 + y) * v1 * h2 + (3 * b2 - 2 * b3) * FIN; }
      return FIN * (1 - d5((t - 1.25) / (t1 - 1.25)));
    }
    function pose(t) {
      var m = main(t), o = d5((t - t0 + 0.05) / 0.1) * (1 - d5((t - tc + 0.05) / 0.09)), f = TENU.map(function (v, i) { return v + (OUVRE[i] - v) * o; });
      return merge(DEB, { jumpAt: t, glide: true, chute: t > t0 && t < tc ? Math.max(0, chute(t) - m) : 0, LA: { hand: { at: [0.23, Y0 - m, 0.34], pole: [0.6, -1, -0.5] }, roll: -180, ext: 8 + 40 * m, fing: f }, RA: LIBRE });
    }
    var M = [0, t0, tc, 1.25, t1, T], L = [["Tiens la balle", "hold"], ["Lâche", "down"], ["Rattrape par-dessus", "up"], ["Remonte", "up"], ["Tiens la balle", "hold"]], P = {};
    M.forEach(function (t, i) { P["p" + i] = pose(t); });
    reg(n, "lâche, rattrape aussitôt", { handTool: "balleLibre", sampleJump: pose, start: "p0", thumb: "p1", poses: P, camera: { yaw: 0.75, pitch: 0.12, dist: 1.9, tx: 0.16, ty: 1.1, tz: 0.25 }, inset: ENSD,
      steps: L.map(function (l, i) { return step("p" + (i + 1), M[i + 1] - M[i], l[0], null, l[1]); }) });
    KineAvatar._def(n).sampleJump = pose;   // une fonction ne survit pas à la copie des réglages
  })();

  /* ── Fiches ── */
  function E(name, color, kit, reps, desc, cue, err, tip, stop) { return { name: name, group: "main", color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: stop || "Arrêt si la douleur au coude dépasse 4 sur 10 ou reste plus forte le lendemain." }; }
  var F = [
    E("Poignet relevé contre l'autre main, bras tendu", 1, ["une chaise"], "5 répétitions par bras",
      "Assis, un bras tendu devant toi, paume vers le sol, poing fermé. Pose l'autre main sur le dos de la main. Pousse vers le haut pendant 5 secondes : l'autre main bloque, rien ne bouge. Puis relâche.",
      "Le coude reste tendu, le poignet ne bouge pas.", "On ne bloque pas la respiration.",
      "Bras tendu, le tendon du coude travaille plus. Plus facile : avant-bras posé sur une table. Plus dur : pousse plus fort."),
    E("Étirement doux du poignet, coude plié", 1, ["une chaise"], "3 répétitions par bras, tiens 20 secondes",
      "Assis, coude plié, paume vers le sol, main détendue. Pose l'autre main sur le dos de la main et plie doucement le poignet vers le bas. Tiens, puis relâche.",
      "Ça tire un peu sur le dessus de l'avant-bras.", "On ne tire pas par à-coups.",
      "À choisir quand le coude est sensible. Plus dur : la même chose, coude tendu.", "Arrêt si douleur vive au coude ou fourmillements dans la main."),
    E("Monter et descendre l'haltère, poignet seul", 2, ["un haltère de 1 à 2 kg", "une chaise", "une table"], "10 répétitions par bras",
      "Assis, avant-bras posé sur la table, paume vers le sol, la main dépasse du bord. Monte l'haltère en 4 secondes avec le poignet seul, tiens, puis redescends en 4 secondes.",
      "Lent à la montée, lent à la descente.", "L'avant-bras ne décolle pas de la table.",
      "Plus facile : une petite bouteille, ou l'autre main aide à monter. Plus dur : ajoute 0,5 kg."),
    E("Tenir l'haltère sans bouger, avant-bras posé", 2, ["un haltère de 1 à 2 kg", "une chaise", "une table"], "3 répétitions par bras, tiens 30 secondes",
      "Assis, avant-bras posé sur la table, paume vers le sol, la main dépasse du bord. Relève un peu le poignet et tiens l'haltère sans bouger. Repose la main, puis recommence.",
      "Le poignet reste un peu relevé, sans trembler.", "On ne serre pas plus fort que nécessaire.",
      "Plus facile : sans haltère. Plus dur : tiens 45 secondes, puis ajoute 0,5 kg."),
    E("Plier le coude, paume vers le sol", 2, ["un haltère de 1 à 2 kg"], "10 répétitions par bras",
      "Debout, un haltère dans la main, paume vers l'arrière. Plie le coude en gardant la paume vers le sol et le poignet relevé, tiens 1 seconde, puis redescends lentement.",
      "Le poignet ne s'affaisse pas.", "Le coude ne part pas vers l'arrière.",
      "Le poignet et le coude travaillent ensemble, comme pour soulever une casserole. Plus facile : une bouteille à moitié pleine."),
    E("Lever la tête du marteau, bras le long du corps", 2, ["un marteau"], "10 répétitions par bras",
      "Debout, bras le long du corps, tiens un marteau par le manche, la tête vers l'avant. Lève la tête du marteau avec le poignet, tiens, puis laisse-la redescendre lentement.",
      "Seul le poignet bouge.", "Le coude ne plie pas.",
      "Plus facile : tiens le manche plus près de la tête. Plus dur : tiens-le tout au bout."),
    E("Tourner le marteau, bras tendu", 3, ["un marteau"], "10 répétitions par bras",
      "Debout, bras tendu devant toi, tiens le marteau par le manche, la tête vers le haut. Tourne lentement la paume vers le sol, reviens, puis tourne-la vers le ciel.",
      "Le bras reste tendu, c'est l'avant-bras qui tourne.", "L'épaule ne monte pas vers l'oreille.",
      "Plus facile : avant-bras posé sur une table, ou main plus près de la tête du marteau. Plus dur : tiens le bout du manche."),
    E("Tenir l'haltère devant, bras tendu", 3, ["un haltère de 1 à 2 kg"], "3 répétitions par bras, tiens 20 secondes",
      "Debout, un haltère dans la main, paume vers le sol. Monte le bras tendu devant toi, le poignet un peu relevé. Tiens sans bouger, puis redescends lentement.",
      "Bras tendu, poignet un peu relevé.", "L'épaule ne monte pas vers l'oreille.",
      "C'est la position qui réveille souvent la douleur : commence très léger. Plus facile : coude un peu plié."),
    E("Kettlebell à l'envers, en équilibre", 3, ["une kettlebell légère"], "20 secondes par bras",
      "Debout, coude plié contre toi, tiens une kettlebell par la poignée, la boule en haut. Serre fort et garde-la droite, sans la laisser basculer.",
      "Le poignet reste droit, la boule reste en haut.", "Ne la tiens pas au-dessus de ton visage ni de tes pieds nus.",
      "Commence avec 2 à 4 kg. Plus facile : l'autre main prête à aider. Plus dur : marche en la gardant droite."),
    E("Lâcher et rattraper la balle, paume vers le sol", 3, ["une petite balle"], "10 répétitions par bras",
      "Debout, une balle dans la main, paume vers le sol. Ouvre la main pour lâcher la balle, puis descends vite et rattrape-la par-dessus avant qu'elle tombe.",
      "Ouvre, descends, referme.", "On ne se crispe pas : la main reste souple entre deux essais.",
      "Prépare au tennis et aux gestes rapides, quand la force est revenue. Plus facile : lâche et rattrape avec l'autre main dessous. Plus dur : une balle plus lourde.")
  ];
  KineBiblio.extend(F);

  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Poignet relevé contre l'autre main, bras tendu": U("Le tendon du coude s'habitue à l'effort bras tendu, sans mouvement.", ["Tendre une assiette", "Serrer une main", "Porter un sac"]),
    "Étirement doux du poignet, coude plié": U("Le dessus de l'avant-bras se détend, sans tirer fort sur le coude.", ["Souffler après le clavier", "Bricoler", "Démarrer la journée"]),
    "Monter et descendre l'haltère, poignet seul": U("Les muscles qui relèvent le poignet se renforcent dans les deux sens.", ["Verser une carafe", "Porter une casserole", "Tenir une raquette"]),
    "Tenir l'haltère sans bouger, avant-bras posé": U("Le tendon apprend à tenir un effort longtemps.", ["Tenir un livre", "Taper au clavier", "Conduire"]),
    "Plier le coude, paume vers le sol": U("Le poignet reste solide pendant que le coude plie.", ["Soulever une casserole", "Sortir un plat du four", "Porter un carton"]),
    "Lever la tête du marteau, bras le long du corps": U("Renforce les muscles côté pouce, qui tiennent le poignet.", ["Planter un clou", "Verser une bouteille", "Tenir une poêle"]),
    "Tourner le marteau, bras tendu": U("L'avant-bras tourne avec force, même loin du corps.", ["Visser", "Tourner une clé", "Ouvrir une porte"]),
    "Tenir l'haltère devant, bras tendu": U("Le tendon retrouve sa force dans la position la plus difficile.", ["Attraper un objet loin devant", "Soulever une chaise", "Ranger une étagère"]),
    "Kettlebell à l'envers, en équilibre": U("La main serre, le poignet et l'épaule stabilisent en même temps.", ["Porter un plateau", "Tenir une raquette", "Bricoler en hauteur"]),
    "Lâcher et rattraper la balle, paume vers le sol": U("Les muscles de l'avant-bras réapprennent à réagir vite.", ["Jouer au tennis", "Rattraper un objet", "Marteler"])
  };
  // Sources : on dit quand il n'y a pas d'étude sur l'exercice seul
  var S = window.KineSources = window.KineSources || {}, SEUL = " (pas d'étude sur cet exercice seul)", OXF = "https://www.ouh.nhs.uk/media/lsjlro5o/85220advice.pdf", LUC = "https://pubmed.ncbi.nlm.nih.gov/36453071/";
  function src(l, t, u) { l.forEach(function (n) { S[n] = u ? { t: t, u: u } : { t: t }; }); }
  src(["Poignet relevé contre l'autre main, bras tendu", "Plier le coude, paume vers le sol", "Tourner le marteau, bras tendu"], "Exercice du livret tennis elbow des hôpitaux universitaires d'Oxford (NHS)" + SEUL, OXF);
  src(["Étirement doux du poignet, coude plié"], "Étirement conseillé par Sports Injury Physio, à garder s'il soulage" + SEUL, "https://www.sports-injury-physio.com/post/three-types-of-exercise-for-tennis-elbow-how-to-do-them-properly");
  src(["Monter et descendre l'haltère, poignet seul"], "Rythme de 4 secondes à la montée et à la descente, fiche HANDI du Collège australien de médecine générale (RACGP)", "https://www.racgp.org.au/clinical-resources/clinical-guidelines/handi/handi-interventions/procedures/physiotherapy-for-tennis-elbow");
  src(["Tenir l'haltère sans bouger, avant-bras posé", "Tenir l'haltère devant, bras tendu"], "Maintien sans bouger étudié 8 semaines à la maison chez 40 patients : résultats partagés, à associer au reste du programme (Vuvan et coll., Medicine & Science in Sports & Exercise, 2020)", "https://pubmed.ncbi.nlm.nih.gov/31425384/");
  src(["Lever la tête du marteau, bras le long du corps", "Kettlebell à l'envers, en équilibre"], "Renforcement du poignet recommandé dans le tennis elbow (Lucado et coll., JOSPT, 2022)" + SEUL, LUC);
  src(["Lâcher et rattraper la balle, paume vers le sol"], "Préparation au retour au sport : pas d'étude trouvée sur cet exercice");

  function finir() {
    F.forEach(function (f) { if (window.KineMuscles && KineMuscles.pose) KineMuscles.pose(f.name, /^Plier/.test(f.name) ? ["avant_bras", "biceps"] : /devant|marteau, bras tendu/.test(f.name) ? ["avant_bras", "deltoide_ant"] : ["avant_bras"]); });
    if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k];
  }
  finir(); document.addEventListener("DOMContentLoaded", finir);
  window.KineCoude2Ex = { names: F.map(function (f) { return f.name; }) };
})();
