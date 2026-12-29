/* ═══════════ KinéForce — douleur sous le talon (fascia plantaire) : orteils relevés, renfo lourd, pied fort ═══════════
   Base : essai de Rathleff (2015) sur la montée de pointe orteils relevés, recommandation américaine 2023, essais FIX-Heel et FEET.
   Mouvements repérés en vidéo, redessinés avec Yass, mollet et dessous du pied en rouge. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib || !KineAvatar.flux || !window.KineBiblio || !KineBiblio.extend) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, MP = ["mollets", "pied"], MUR = lib.WALL_HANDS, KB = { load: "L", loadKind: "kettlebell" };
  function copie(o) { return typeof o === "function" ? o : Array.isArray(o) ? o.map(copie) : o && typeof o === "object" ? Object.keys(o).reduce(function (r, k) { r[k] = copie(o[k]); return r; }, {}) : o; }
  function reg(n, d) { if (!KineAvatar.supports(n)) KineAvatar.register(n, d); }
  function dyn(n, d, K) { if (KineAvatar.supports(n)) return; d.poses = { x: K[0].p }; d.steps = [step("x", 1, "x", null, "up")]; d.start = "x"; reg(n, d); KineAvatar.flux(n, K); }
  function Z(q, l) { return { leg: q, m: l || MP }; }
  function cuisse(s) { return { hand: { at: [s * 0.17, 0.7, -0.06], pole: [s, -0.1, -0.3] }, touche: { peau: { j: s > 0 ? "L" : "R", u: 0.45, a: 0 }, h: 0.004, monde: 1, f: [0, 0, 1], k: 0 }, fing: [10, 12, 8, -20, 8, 4, 0] }; }
  // Pied dont l'avant ne bouge pas : l monte le talon, o relève les orteils (posés sur la serviette, ou contre le mur)
  function orteils(x, z, l, o, y) { return { foot: { at: [x, y || 0, z], yaw: 0, lift: l, stepToe: -o, pole: [0, 0.05, 1] } }; }
  var PLI = { ang: [10, 3, 0, 72, 0] };

  /* ═════ CALMER ET ASSOUPLIR ═════ */
  /* 1. Orteils contre le mur, le genou avance : le dessous du pied et le mollet s'étirent ensemble */
  function mur(z, y, r) { return merge({ pelvis: { p: [0.02, y, z], r: [r, 0, 0] }, spine: [2, 0, 0], head: 0, L: orteils(0.1, 0.512, 0, 58), R: { foot: { at: [-0.1, 0, -0.12], yaw: 0, lift: 0, pole: [0, 0.05, 1] } } }, MUR); }
  reg("Orteils contre le mur, le genou avance", {
    sides: "blocks", sideWord: "pied", noIso: true, props: ["wall"], camera: { yaw: 1.8, pitch: 0.12, dist: 1.9, ty: 0.32, tz: 0.28, keep: true }, inset: { yaw: 1.75, pitch: 0.12, dist: 4.4, ty: 0.9 }, zone: Z("work"), start: "loin", thumb: "avant",
    poses: { loin: mur(0.02, 0.87, 4), avant: mur(0.2, 0.8, 3) },
    steps: [step("avant", 2, "Avance le genou", null, "up"), step("avant", 2, "Tiens, talon au sol", null, "hold"), step("loin", 2, "Recule le genou", null, "down")]
  });

  /* 2 et 3. Assis, orteils relevés sur la serviette : première charge, puis avec un poids sur le genou */
  function assis(l, h) {
    return { pelvis: { p: [0, 0.53, -0.36], r: [0, 0, 0] }, spine: [6, 0, 0], head: -3, L: orteils(0.13, 0.16, l, 32), R: orteils(-0.13, 0.16, l, 32), LA: h ? { hand: { at: [0.2, h, 0.0], pole: [1, -0.4, -0.3] }, surCuisse: { u: 0.84 } } : cuisse(1), RA: cuisse(-1) };
  }
  function assisT(x) { return Object.assign({ noIso: true, props: ["chair", "towelRoll"], towelRoll: { x: 0, y: 0.024, z: 0.215, w: 2.1 }, camera: { yaw: 1.05, pitch: 0.16, dist: 2.2, ty: 0.32, tz: 0.02, keep: true }, inset: { yaw: 0.9, pitch: 0.12, dist: 4, ty: 0.7, tz: -0.1 }, zone: Z("both"), start: "bas", thumb: "haut",
    steps: [step("haut", 2, "Monte les talons", null, "up"), step("haut", 2, "Tiens en haut", null, "hold"), step("bas", 3, "Descends lentement", null, "down")] }, x); }
  reg("Talons levés assis, serviette sous les orteils", assisT({ poses: { bas: assis(0), haut: assis(30) } }));

  reg("Talons levés assis, serviette et kettlebell", assisT(Object.assign({ poses: { bas: assis(0, 0.8), haut: assis(30, 0.86) } }, KB)));

  /* 4. Tenir en haut, orteils relevés */
  function debout(l, o) { return merge({ pelvis: { p: [0, "auto", 0], r: [1, 0, 0] }, spine: [2, 0, 0], head: 0, L: orteils(0.1, 0.235, l, o == null ? 34 : o), R: orteils(-0.1, 0.235, l, o == null ? 34 : o) }, MUR); }
  var ROUL = { x: 0, y: 0.024, z: 0.29, w: 2 }, CAMT = { yaw: 1.2, pitch: 0.14, dist: 2.1, ty: 0.34, tz: 0.12, keep: true }, ENS = { yaw: 1.2, pitch: 0.12, dist: 4.4, ty: 0.92 };
  reg("Pointes tenues, serviette sous les orteils", { noIso: true, timed: { byWeek: [20, 30, 40, 45] }, props: ["wall", "towelRoll"], towelRoll: ROUL, camera: CAMT, inset: ENS, zone: Z("both"), start: "pret", thumb: "hold",
    holdSay: { L: "Tiens, talons hauts, orteils relevés", R: "Tiens, talons hauts" }, poses: { pret: debout(0), hold: debout(28) } });

  /* 5. Les orteils appuient contre l'élastique : la main reste immobile devant le genou, une flèche montre que seuls les orteils bougent */
  function plie(o) { return { pelvis: { p: [0, 0.53, -0.36], r: [0, 0, 0] }, spine: [16, 0, 0], head: -8, L: orteils(0.13, 0.2, 0, o), R: { foot: { at: [-0.15, 0, 0.02], yaw: 0 } }, LA: { hand: { at: [0.15, 0.628, 0.168], pole: [1, -0.4, -0.3] } }, RA: cuisse(-1) }; }
  reg("Appuyer les orteils contre l'élastique", {
    sides: "blocks", sideWord: "pied", noIso: true, gripBand: true, props: ["chair"], bands: [["LT", "LH"]], camera: { yaw: 1.3, pitch: 0.12, dist: 1.78, ty: 0.215, tz: 0.15, keep: true }, inset: { yaw: 0.9, pitch: 0.12, dist: 4, ty: 0.7, tz: -0.1 }, zone: Z("work", ["pied"]), start: "haut", thumb: "bas",
    cues: [{ type: "world", on: ["bas"], p: [0.13, 0.23, 0.325], dir: [0, -1, 0], len: 0.1 }, { type: "world", on: ["haut"], p: [0.13, 0.13, 0.325], dir: [0, 1, 0], len: 0.07, color: "#FF9F43" }],
    poses: { haut: plie(50), bas: plie(0) },
    steps: [step("bas", 2, "Baisse les orteils", null, "up"), step("bas", 2, "Tiens, main immobile", null, "hold"), step("haut", 3, "Laisse-les remonter", null, "down")]
  });

  /* ═════ RENFORCER ═════ */
  /* 6. Debout, deux pieds, au sol */
  reg("Talons levés, serviette sous les orteils", { noIso: true, props: ["wall", "towelRoll"], towelRoll: ROUL, camera: CAMT, inset: ENS, zone: Z("both"), start: "bas", thumb: "haut", poses: { bas: debout(0), haut: debout(30) },
    steps: [step("haut", 3, "Monte lentement", null, "up"), step("haut", 2, "Tiens en haut", null, "hold"), step("bas", 3, "Descends lentement", null, "down")] });

  /* 7. Un pied, genou plié */
  function plieUn(l, y) { return merge({ pelvis: { p: [-0.02, y, 0.0], r: [5, 0, 0] }, spine: [4, 0, 0], head: 0, L: PLI, R: orteils(-0.09, 0.235, l, 34) }, MUR); }
  var UN = { sides: "blocks", sideWord: "jambe", labelSwap: true, noIso: true, zone: Z("other") };
  reg("Pointe d'un pied, serviette et genou plié", Object.assign({}, UN, { props: ["wall", "towelRoll"], towelRoll: { x: -0.09, y: 0.024, z: 0.29 }, camera: { yaw: -1.25, pitch: 0.14, dist: 2.3, ty: 0.4, tz: 0.1, keep: true }, inset: { yaw: -1.2, pitch: 0.12, dist: 4.4, ty: 0.92 }, start: "bas", thumb: "haut",
    poses: { bas: plieUn(0, 0.835), haut: plieUn(26, 0.885) },
    steps: [step("haut", 3, "Monte, genou plié", null, "up"), step("haut", 2, "Tiens en haut", null, "hold"), step("bas", 3, "Descends lentement", null, "down")] }));

  /* 8. Sur la marche, avec un haltère (le programme de l'étude, chargé) */
  (function () {
    var B = KineAvatar._def("Montée sur pointe, serviette sous les orteils"); if (!B) return; var d = copie(B);
    Object.keys(d.poses).forEach(function (k) { d.poses[k].RA = { ang: [4, 12, 0, 6] }; });
    d.load = "R"; d.loadKind = "dumbbell"; d.zone = Z("other"); d.noIso = true; d.camera = { yaw: -2.0, pitch: 0.12, dist: 3, ty: 0.62, tz: 0.2, keep: true };
    d.steps = [step("top", 3, "Monte lentement", null, "up"), step("top", 2, "Tiens en haut", null, "hold"), step("low", 3, "Descends lentement", null, "down")];
    reg("Montée sur pointe, serviette et haltère", d);
  })();

  /* 9 et 10. Pas de côté sur la pointe des pieds */
  function cote(xl, yl, xr, yr, px, a) { return { pelvis: { p: [px, 0.952, 0], r: [2, 0, 0] }, spine: [2, 0, 0], head: 0, L: { foot: { at: [xl, yl, 0.12], yaw: 0, lift: 27, pole: [0.05, 0.05, 1] } }, R: { foot: { at: [xr, yr, 0.12], yaw: 0, lift: 27, pole: [-0.05, 0.05, 1] } }, LA: { ang: [8, 14 + a, 0, 24] }, RA: { ang: [8, 14 + a, 0, 24] } }; }
  function lateral(n, x) {
    dyn(n, Object.assign({ noIso: true, timed: { seconds: 30 }, camera: { yaw: 2.7, pitch: 0.12, dist: 4.4, tx: 0.1, ty: 0.86, keep: true }, zone: Z("both"), thumb: "g" }, x), [
      { p: cote(0.08, 0, -0.08, 0, 0, 0), n: "a", fin: "fin", d: 0.45, l: "Ramène l'autre pied", k: "down" },
      { p: cote(0.2, 0.045, -0.08, 0, 0.0, 5), d: 0.4 },
      { p: cote(0.3, 0, -0.08, 0, 0.11, 8), n: "g", d: 0.4, l: "Pas de côté, talons hauts", k: "up" },
      { p: cote(0.3, 0, 0.03, 0.045, 0.22, 5), d: 0.4 },
      { p: cote(0.3, 0, 0.14, 0, 0.22, 0), n: "b", d: 0.4, l: "Reste sur la pointe", k: "down" },
      { p: cote(0.3, 0, 0.02, 0.045, 0.22, 5), d: 0.4 },
      { p: cote(0.3, 0, -0.08, 0, 0.11, 8), n: "d", d: 0.4, l: "Pas de côté, talons hauts", k: "up" },
      { p: cote(0.19, 0.045, -0.08, 0, 0.0, 5), d: 0.4 }
    ]);
  }
  lateral("Pas de côté sur la pointe des pieds");
  lateral("Pas de côté sur la pointe, élastique aux chevilles", { bands: [["LA", "RA"]] });

  /* ═════ TENIR SUR UN PIED ═════ */
  /* 11 et 12. Sur un pied, les orteils se lèvent, l'avant du pied reste posé */
  function unPied(o, r) { return { pelvis: { p: [0.055, "auto", 0], r: [2, 0, 0] }, spine: [2, 0, 0], head: 0, L: orteils(0.1, 0.235, 0, o), R: { ang: [58, 4, 0, 96, 5] }, LA: { ang: [6, 21, 0, 4] }, RA: { ang: [10, r, 0, 18] } }; }
  function leve(n, x) { reg(n, Object.assign({ sides: "blocks", sideWord: "pied", noIso: true, camera: { yaw: 1.5, pitch: 0.16, dist: 1.7, ty: 0.24, tz: 0.1, tx: 0.05, keep: true }, inset: { yaw: 0.7, pitch: 0.12, dist: 4.4, ty: 0.92 }, zone: Z("work"), start: "plat", thumb: "haut",
    poses: { plat: unPied(0, 30), haut: unPied(40, 34) },
    steps: [step("haut", 1.5, "Lève les orteils", null, "up"), step("haut", 3, "Tiens, voûte creusée", null, "hold"), step("plat", 2, "Repose-les doucement", null, "down")] }, x)); }
  leve("Sur un pied, lève les orteils");
  leve("Sur un pied, lève les orteils, avec une kettlebell", KB);

  /* ═════ FICHES ═════ */
  var STOP = "Une gêne jusqu'à 5 sur 10 est acceptée si les premiers pas du lendemain ne font pas plus mal. Sinon, arrête et allège la prochaine séance.";
  function E(name, group, color, kit, reps, desc, cue, err, tip, gear) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: STOP, gear: gear }; }
  var F = [
    E("Orteils contre le mur, le genou avance", "mobilite", 1, ["un mur"], "10 répétitions par pied",
      "Pose les orteils contre le mur, l'avant du pied et le talon au sol. Avance le genou vers le mur, tiens 2 secondes, puis recule.",
      "Ça tire sous le pied et dans le mollet, le talon reste au sol.", "Le talon ne décolle pas pour gagner de l'amplitude.", "Plus facile : avance moins le genou. Plus dur : tiens 10 secondes. Utile le matin, avant de marcher."),
    E("Talons levés assis, serviette sous les orteils", "mollet", 1, ["une chaise", "une serviette roulée"], "15 répétitions",
      "Assis, les orteils des deux pieds posés sur une serviette roulée. Monte les talons, tiens 2 secondes, puis redescends en 3 secondes.",
      "L'avant du pied appuie au sol, les orteils restent relevés.", "Les orteils n'agrippent pas la serviette.", "Plus facile : une serviette plus fine. Plus dur : un poids sur le genou, puis debout."),
    E("Talons levés assis, serviette et kettlebell", "mollet", 2, ["une chaise", "une serviette roulée", "une kettlebell ou un sac lourd"], "12 répétitions par jambe",
      "Même exercice, la charge posée sur la cuisse, près du genou. Monte les talons, tiens 2 secondes, puis redescends en 3 secondes.",
      "La charge appuie bien au-dessus du talon.", "La charge ne se tire pas avec le bras.", "Plus facile : sans charge. Plus dur : une charge plus lourde, puis debout. Change ensuite la charge de côté.", "charge"),
    E("Appuyer les orteils contre l'élastique", "mollet", 1, ["une chaise", "un élastique"], "12 répétitions par pied",
      "Assis, le pied à plat, l'élastique passé sous les orteils. La main tient l'autre bout devant le genou : elle ne bouge pas et ne tire pas. L'élastique relève les orteils : baisse-les jusqu'au sol, tiens 2 secondes, puis laisse-les remonter en 3 secondes.",
      "Seuls les orteils bougent, la main reste immobile.", "Le talon et l'avant du pied ne décollent pas, le bras ne tire pas.", "Plus facile : un élastique plus souple. Plus dur : raccourcis l'élastique.", "elastique"),
    E("Pointes tenues, serviette sous les orteils", "mollet", 1, ["un mur", "une serviette roulée"], "30 secondes",
      "Debout face au mur, les orteils sur une serviette roulée. Monte les talons et tiens la position, le poids au milieu de l'avant du pied.",
      "Les talons restent à la même hauteur jusqu'au bout.", "Les chevilles ne partent pas vers l'extérieur.", "Plus facile : monte moins haut. Plus dur : 45 secondes, puis en montant et descendant."),
    E("Talons levés, serviette sous les orteils", "mollet", 2, ["un mur", "une serviette roulée"], "12 répétitions, un jour sur deux",
      "Debout face au mur, les orteils des deux pieds sur une serviette roulée. Monte en 3 secondes, tiens 2 secondes, puis redescends en 3 secondes.",
      "Lent à la montée comme à la descente.", "On ne se tire pas avec les mains.", "Plus facile : assis. Plus dur : sur un pied, puis au bord d'une marche."),
    E("Pointe d'un pied, serviette et genou plié", "mollet", 3, ["un mur", "une serviette roulée"], "10 répétitions par jambe, un jour sur deux",
      "Sur un pied, les orteils sur une serviette roulée, le genou un peu plié. Monte le talon en 3 secondes, tiens 2 secondes, puis redescends en 3 secondes sans tendre le genou.",
      "Genou plié, c'est le mollet profond qui travaille le plus.", "Le genou ne se tend pas pour aider.", "Plus facile : sur deux pieds. Plus dur : un haltère dans la main."),
    E("Montée sur pointe, serviette et haltère", "mollet", 3, ["une marche", "une serviette roulée", "un mur", "un haltère"], "8 répétitions par jambe, un jour sur deux",
      "Au bord d'une marche, les orteils sur une serviette roulée, une main au mur, l'haltère dans l'autre. Monte en 3 secondes, tiens 2 secondes, puis descends en 3 secondes, le talon sous la marche.",
      "Lourd et lent, comme dans l'étude.", "Le corps ne bascule pas vers le mur.", "Plus facile : sans haltère. Plus dur : ajoute 2 kg quand 12 répétitions sont faciles.", "charge"),
    E("Pas de côté sur la pointe des pieds", "mollet", 2, ["un espace dégagé"], "30 secondes",
      "Monte sur la pointe des pieds et avance de côté à petits pas, puis reviens. Les talons ne se reposent pas entre les pas.",
      "Les talons restent hauts et bien droits.", "Le poids ne part pas sur le petit orteil.", "Plus facile : une main au mur. Plus dur : un élastique autour des chevilles."),
    E("Pas de côté sur la pointe, élastique aux chevilles", "mollet", 3, ["un élastique en boucle", "un espace dégagé"], "30 secondes",
      "Même exercice avec un élastique autour des chevilles. Écarte un pied contre l'élastique, ramène l'autre en le freinant, toujours sur la pointe.",
      "L'élastique reste tendu tout le long.", "Le pied ramené ne claque pas contre l'autre.", "Plus facile : sans élastique. Plus dur : un élastique plus fort.", "elastique"),
    E("Sur un pied, lève les orteils", "equilibre", 2, [], "10 répétitions par pied",
      "Debout sur un pied. Lève les orteils sans décoller l'avant du pied, tiens 3 secondes : la voûte se creuse. Repose les orteils en gardant la voûte.",
      "Trois appuis au sol : le talon, la base du gros orteil, la base du petit.", "Le pied ne roule pas vers l'extérieur.", "Plus facile : sur deux pieds, ou une main au mur. Plus dur : une kettlebell dans la main."),
    E("Sur un pied, lève les orteils, avec une kettlebell", "equilibre", 3, ["une kettlebell ou un haltère"], "8 répétitions par pied",
      "Même exercice, une kettlebell dans la main du côté du pied posé. Lève les orteils, tiens 3 secondes, puis repose-les doucement.",
      "Le buste reste droit malgré la charge.", "Le bassin ne penche pas du côté de la charge.", "Plus facile : sans charge. Plus dur : une charge plus lourde.", "charge")
  ];
  KineBiblio.extend(F);

  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Orteils contre le mur, le genou avance": U("Étire en même temps le dessous du pied et le mollet, les deux zones raides au réveil.", ["Faire ses premiers pas du matin", "Descendre les escaliers", "Repartir après être resté assis"]),
    "Talons levés assis, serviette sous les orteils": U("Orteils relevés, le tissu sous le pied se tend et apprend à porter, sans tout ton poids.", ["Marcher en déroulant le pied", "Rester debout", "Se mettre sur la pointe des pieds"]),
    "Talons levés assis, serviette et kettlebell": U("Le dessous du pied et le mollet portent plus lourd, encore à l'abri du poids du corps.", ["Monter les escaliers", "Marcher longtemps", "Préparer l'exercice debout"]),
    "Appuyer les orteils contre l'élastique": U("Les muscles sous le pied soutiennent la voûte et soulagent le fascia.", ["Pousser à chaque pas", "Marcher pieds nus", "Garder l'équilibre"]),
    "Pointes tenues, serviette sous les orteils": U("Une première charge debout, sans mouvement, facile à doser.", ["Rester debout au travail", "Attraper un objet en hauteur", "Marcher longtemps"]),
    "Talons levés, serviette sous les orteils": U("Le fascia et le mollet se renforcent ensemble, à deux pieds avant de passer sur un seul.", ["Rester debout toute la journée", "Marcher longtemps", "Monter les escaliers"]),
    "Pointe d'un pied, serviette et genou plié": U("Le mollet profond et le dessous du pied portent tout ton poids, comme à chaque foulée.", ["Courir", "Monter une côte", "Marcher vite"]),
    "Montée sur pointe, serviette et haltère": U("La charge continue d'augmenter : c'est ce qui rend le pied plus solide.", ["Reprendre la course", "Porter des charges", "Rester debout longtemps"]),
    "Pas de côté sur la pointe des pieds": U("Le mollet et le pied tiennent sans repos pendant que la cheville reste droite.", ["Se déplacer au tennis", "Danser", "Marcher sur un sol irrégulier"]),
    "Pas de côté sur la pointe, élastique aux chevilles": U("Le pied reste solide pendant que la hanche pousse sur le côté.", ["Changer de direction", "Jouer au foot ou au basket", "Courir en virage"]),
    "Sur un pied, lève les orteils": U("Lever les orteils creuse la voûte : les petits muscles du pied apprennent à la tenir.", ["Garder l'équilibre", "Marcher pieds nus", "Mieux pousser à chaque pas"]),
    "Sur un pied, lève les orteils, avec une kettlebell": U("La voûte apprend à tenir avec une charge en plus.", ["Porter des courses", "Monter un escalier chargé", "Courir"])
  };

  var S = window.KineSources = window.KineSources || {}, SEUL = " (pas d'étude sur cet exercice seul)";
  function src(l, t, u) { l.forEach(function (n) { S[n] = { t: t, u: u }; }); }
  src(["Montée sur pointe, serviette et haltère"], "Programme de Rathleff (2015) : orteils relevés, lent et de plus en plus lourd. Mieux que les étirements à 3 mois, pareil à 1 an", "https://pubmed.ncbi.nlm.nih.gov/25145882/");
  src(["Talons levés, serviette sous les orteils", "Pointe d'un pied, serviette et genou plié", "Talons levés assis, serviette sous les orteils", "Talons levés assis, serviette et kettlebell", "Pointes tenues, serviette sous les orteils"],
    "Version adaptée du programme de Rathleff (2015), qui se fait sur un pied au bord d'une marche" + SEUL, "https://pubmed.ncbi.nlm.nih.gov/25145882/");
  src(["Orteils contre le mur, le genou avance"], "Étirer le fascia et le mollet est recommandé (JOSPT, 2023). Mouvement d'une vidéo de The Prehab Guys" + SEUL, "https://doi.org/10.2519/jospt.2023.0303");
  src(["Appuyer les orteils contre l'élastique"], "Renforcer les muscles du pied et de la cheville est recommandé (JOSPT, 2023)" + SEUL, "https://doi.org/10.2519/jospt.2023.0303");
  src(["Pas de côté sur la pointe des pieds", "Pas de côté sur la pointe, élastique aux chevilles"], "Exercice d'une vidéo TikTok de harry.physio sur la douleur au talon" + SEUL, "https://www.tiktok.com/@harry.physio/video/7676376922414353687");
  src(["Sur un pied, lève les orteils", "Sur un pied, lève les orteils, avec une kettlebell"], "Exercice d'une vidéo YouTube d'Adam Movement Therapy sur la douleur au talon" + SEUL, "https://www.youtube.com/shorts/OmrdfNorvxE");

  var M = { "Appuyer les orteils contre l'élastique": ["pied"], "Sur un pied, lève les orteils": ["pied", "mollets", "moyen_fessier"], "Sur un pied, lève les orteils, avec une kettlebell": ["pied", "mollets", "moyen_fessier"], "Pas de côté sur la pointe, élastique aux chevilles": ["mollets", "pied", "moyen_fessier"] };
  // Dessous du pied en rouge aussi sur les exercices du pied déjà dans l'appli
  var DEJA = [["Étirement de la voûte plantaire", "work", ["pied"]], ["Rouler une balle sous le pied", "work", ["pied"]], ["Serviette ramassée avec les orteils", "work", ["pied"]], ["Yoga des orteils", "both", ["pied"]], ["Pied court", null, ["pied"]], ["Montée sur pointe, serviette sous les orteils", "other", MP]];
  function finir() {
    F.forEach(function (f) { if (window.KineMuscles && KineMuscles.pose) KineMuscles.pose(f.name, M[f.name] || MP); });
    DEJA.forEach(function (x) { var d = KineAvatar._def(x[0]); if (d && !(d.zone && d.zone.m && d.zone.m.indexOf("pied") >= 0)) d.zone = { leg: x[1] || (d.sides ? "work" : "both"), m: x[2] }; });
    if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k];
  }
  finir(); document.addEventListener("DOMContentLoaded", finir);
  window.KineTalonEx = { names: F.map(function (f) { return f.name; }) };
})();
