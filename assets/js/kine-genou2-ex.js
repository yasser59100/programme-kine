/* ═══════════ KinéForce — genou, de la mobilité au retour au sport : pied qui glisse au mur, genou qui avance, jambe par-dessus un objet,
   traîneau tiré, squat du patineur, marche genou haut, descente éclair, fente freinée, quart de tour ═══════════ */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib || !KineAvatar.flux) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step;
  function reg(n, d) { if (!KineAvatar.supports(n)) KineAvatar.register(n, d); }
  function hanche(s) { return { hand: { at: [s * 0.26, 0.97, -0.02], pole: [s, -0.1, -0.7] }, touche: { peau: { x: s * 0.186, y: 0.085, z: 0.0 }, h: 0.004, f: [-s * 0.25, -0.1, 1], k: 0 }, fing: [6, 8, 6, -6, 6, 4, 0] }; }
  var HANCHES = { LA: hanche(1), RA: hanche(-1) };
  function bras(a, b, el, ab) { return { LA: { ang: [a, ab || 14, 0, el == null ? 60 : el] }, RA: { ang: [b == null ? a : b, ab || 14, 0, el == null ? 60 : el] } }; }
  function pied(x, y, z, lift, yaw, sol) { var f = { at: [x, y, z], yaw: yaw || 0, lift: lift || 0 }; if (sol != null) f.sol = sol; return { foot: f }; }
  function corps(x, y, z, lean, sp, head) { return { pelvis: { p: [x, y, z], r: [lean || 0, 0, 0] }, spine: [sp == null ? (lean || 0) * 0.5 : sp, 0, 0], head: head == null ? -(lean || 0) * 0.6 : head }; }

  /* 1. Couché, le pied glisse vers le bas du mur : le genou plie tout seul */
  var LIE = { pelvis: { p: [0, 0.12, 0.2], r: [-90, 0, 0] }, spine: [0, 0, 0], head: 0, LA: lib.SUPINE_HANDS.LA, RA: lib.SUPINE_HANDS.RA };
  function glisse(y) { return merge(LIE, { LA: { hand: { at: [0.3, 0.05, 0.2] } }, RA: { hand: { at: [-0.3, 0.05, 0.2] } }, L: { foot: { at: [0.1, y, 0.558], yaw: 0, lift: -90, pole: [0.12, 0.6, -1] } }, R: { foot: { at: [-0.11, 0.86, 0.558], yaw: 0, lift: -90, pole: [-0.12, 0.6, -1] } } }); }
  reg("Glissement du pied sur le mur, couché", {
    sides: "blocks", sideWord: "jambe", noIso: true, props: ["wall"], camera: { yaw: 1.72, pitch: 0.2, dist: 3.5, ty: 0.45, tz: -0.05 }, zone: { leg: "work", m: ["quadriceps"] }, start: "haut", thumb: "bas",
    poses: { haut: glisse(0.98), bas: glisse(0.3) },
    steps: [step("bas", 3, "Laisse glisser le pied", null, "down"), step("bas", 3, "Tiens, sans forcer", null, "hold"), step("haut", 2.5, "Remonte le pied", null, "up")]
  });

  /* 2. Pied sur une chaise, le genou avance */
  function avance(z, r, lz) { return merge(HANCHES, { pelvis: { p: [0, "auto", z], r: [r, 0, 0], dy: -0.01 }, spine: [r * 0.3, 0, 0], head: 0, L: { foot: { at: [0.1, 0.45, 0.42], yaw: 0, pole: [0.05, 0.4, 1] } }, R: { foot: { at: [-0.1, 0, -0.12], yaw: -4, lift: lz } } }); }
  reg("Flexion du genou, pied sur une chaise", {
    sides: "blocks", sideWord: "jambe", noIso: true, props: ["chair"], chair: { z: 0.2, turn: true }, camera: { yaw: 1.3, dist: 4.1, ty: 0.8, tz: 0.15 }, zone: { leg: "work", m: ["quadriceps"] }, start: "droit", thumb: "plie",
    poses: { droit: avance(-0.14, 4, 0), plie: avance(0.19, 11, 36) },
    steps: [step("plie", 2.5, "Avance le genou", null, "down"), step("plie", 3, "Tiens, sans forcer", null, "hold"), step("droit", 2, "Reviens", null, "up")]
  });

  /* 3. Assis au sol, la jambe tendue passe par-dessus un objet */
  function assis(h, ab) { return { pelvis: { p: [0, 0.115, -0.3], r: [-10, 0, 0] }, spine: [4, 0, 0], head: 4, L: { ang: [h, ab, 0, 0, 5] }, R: { foot: { at: [-0.14, 0, 0.2], yaw: 0, pole: [-0.15, 1, 0] } }, LA: { hand: { at: [0.27, 0.05, -0.58], pole: [1, 0, -0.4] } }, RA: { hand: { at: [-0.27, 0.05, -0.58], pole: [-1, 0, -0.4] } } }; }
  reg("Jambe tendue par-dessus un objet, assis", {
    sides: "blocks", sideWord: "jambe", noIso: true, props: ["planche"], planche: { x: 0.225, z: 0.36, w: 0.07, h: 0.16 }, camera: { yaw: 0.75, pitch: 0.24, dist: 3.5, ty: 0.36 }, zone: { leg: "work", m: ["quadriceps"] }, start: "dedans", thumb: "dessus",
    poses: { dedans: assis(80, 1), dessus: assis(104, 13), dehors: assis(80, 25) },
    steps: [step("dessus", 0.9, "Lève la jambe tendue", null, "up"), step("dehors", 0.9, "Pose dehors", null, "down"), step("dessus", 0.9, "Lève la jambe tendue", null, "up"), step("dedans", 0.9, "Pose dedans", null, "down")]
  });

  /* 4. Traîneau tiré en marche arrière */
  // Même pas à reculons, plus court et plus lent : le bassin bas, le corps penché en arrière contre la charge, les bras tendus
  var TIR = lib.reculer && lib.reculer({ T: 1.5, S: 0.62, zp: -0.04, z: 0, pointe: 34, talon: 10, leve: 0.01, releve: 25, deroule: 0.26, bas: 0.05, inc: -11, dos: 3, tete: 6, bras: function (p) {
    p.pelvis.r[1] *= 0.5; p.spine[2] = -p.pelvis.r[1]; p.headY = 0;
    p.LA = { hand: { at: [0.2, 0.98, 0.4], pole: [0.7, -0.6, -0.4] } }; p.RA = { hand: { at: [-0.2, 0.98, 0.4], pole: [-0.7, -0.6, -0.4] } }; } });
  if (TIR) reg("Traîneau tiré en marche arrière", Object.assign({
    noIso: true, timed: { seconds: 30 }, gripBand: true, props: ["sled"], sled: { z: 1.7 }, couloir: { pas: 0.62, z: 0.6, demi: 2.8 }, bands: [["LH", [0.26, 0.62, 1.5]], ["RH", [-0.26, 0.62, 1.5]]], camera: { yaw: 1.05, pitch: 0.2, dist: 5.2, ty: 0.68, tz: 0.65 }, zone: { leg: "both", m: ["quadriceps"] }, thumb: "p1"
  }, lib.cycle(TIR, 1.5 * 2, 4, "Recule, pointe puis talon")));

  /* 5. Squat du patineur : le genou arrière descend vers un coussin */
  function patin(y, z, r, k, a) { return { pelvis: { p: [0.035, y, z], r: [r, 0, 0] }, spine: [r * 0.35, 0, 0], head: -r * 0.5, L: { foot: { at: [0.07, 0, 0.12], yaw: 2, pole: [0.06, 0.05, 1] } }, R: { ang: [r - 6, 3, 0, k, -10] }, LA: { ang: [a, 13, 0, 14] }, RA: { ang: [a, 13, 0, 14] } }; }
  reg("Squat du patineur", {
    sides: "blocks", sideWord: "jambe", noIso: true, props: ["cushion"], cushion: { x: -0.1, z: -0.36 }, camera: { yaw: 1.2, dist: 4.2, ty: 0.75 }, zone: { leg: "work", m: ["quadriceps"] }, start: "haut", thumb: "bas",
    poses: { haut: patin("auto", -0.03, 4, 62, 10), bas: patin(0.567, -0.17, 34, 98, 74) },
    steps: [step("bas", 2.6, "Descends vers le coussin", null, "down"), step("haut", 1.4, "Remonte sur une jambe", null, "up")]
  });

  /* ── Mouvements dynamiques : une seule courbe continue ── */
  function dyn(n, d, K) { if (KineAvatar.supports(n)) return; d.poses = { x: K[0].p }; d.steps = [step("x", 1, "x", null, "up")]; d.start = "x"; reg(n, d); KineAvatar.flux(n, K); }

  /* 6. Montée de marche, genou haut */
  var H = 0.18, ZM = 0.42;
  function marche(x, y, z, lean, r, b, l) { return merge(corps(x, y, z, lean), { L: { foot: { at: [0.1, H, ZM], yaw: 0, lift: l || 0, sol: true } }, R: r }, b); }
  dyn("Montée de marche, genou haut", { sides: "blocks", sideWord: "jambe", props: ["step"], stepAt: { z: ZM - 0.05 }, camera: { yaw: 1.2, dist: 4.4, ty: 0.95, tz: 0.15 }, zone: { leg: "work", m: ["quadriceps"] }, thumb: "haut" }, [
    { p: marche(0.0, 0.905, 0.02, 14, pied(-0.1, 0, -0.06, 0), bras(26, -24, 66)), n: "bas", fin: "fin", d: 0.55, l: "Redescends doucement", k: "down" },
    { p: marche(0.03, 0.915, 0.12, 20, pied(-0.1, 0, -0.06, 34), bras(20, -16, 70)), d: 0.3 },
    { p: marche(0.06, 1.05, 0.27, 9, pied(-0.1, 0.36, 0.2, 40, 0, false), bras(-8, 22, 78)), d: 0.26 },
    { p: marche(0.065, 1.115, 0.31, 2, pied(-0.09, 0.66, 0.6, 14, 0, false), bras(-26, 46, 84)), n: "haut", d: 0.28, l: "Monte, genou haut", s: "Monte", k: "up" },
    { p: marche(0.065, 1.112, 0.31, 2, pied(-0.09, 0.65, 0.6, 14, 0, false), bras(-24, 44, 84)), n: "tenu", d: 1, l: "Tiens l'équilibre", k: "hold" },
    { p: marche(0.05, 1.05, 0.22, 10, pied(-0.1, 0.3, 0.1, 24, 0, false), bras(6, 8, 74)), d: 0.55 }
  ]);

  /* 7. Descente éclair, puis stop */
  function deux(x, z, y, lift, lean, dz, b) { return merge(corps(x, y, z - 0.12 + dz, lean), { L: pied(0.12, 0, z, lift, 6), R: pied(-0.12, 0, z, lift, -6) }, b); }
  dyn("Descente éclair et stop", { camera: { yaw: 1.2, dist: 4.8, ty: 1.02 }, zone: { leg: "both", m: ["quadriceps"] }, thumb: "bas" }, [
    { p: deux(0, 0.12, 0.985, 44, 0, 0.005, bras(168, null, 10, 12)), n: "haut", fin: "fin", d: 1.1, l: "Remonte, bras en l'air", s: "Remonte", k: "up" },
    { p: deux(0, 0.12, 0.985, 44, 0, 0.005, bras(168, null, 10, 12)), d: 0.6 },
    { p: merge(deux(0, 0.12, 0.7, 0, 32, -0.16, bras(-34, null, 14, 14)), { head: -20 }), n: "bas", d: 0.34, l: "Descends d'un coup", s: "Descends", k: "down" },
    { p: merge(deux(0, 0.12, 0.715, 0, 31, -0.155, bras(-30, null, 16, 14)), { head: -20 }), n: "tenu", d: 1.9, l: "Stop, ne bouge plus", s: "Stop", k: "hold" }
  ]);

  /* 8. Fente avant freinée */
  function fente(x, y, z, lean, l, r, b) { return merge(corps(x, y, z, lean), { L: l, R: r }, b); }
  var ZF = 0.5, ZB = -0.12;
  dyn("Fente avant freinée", { sides: "blocks", sideWord: "jambe", camera: { yaw: 1.25, dist: 4.5, ty: 0.8, tz: 0.08 }, zone: { leg: "work", m: ["quadriceps"] }, thumb: "stop" }, [
    { p: fente(0, 0.93, ZB - 0.12, 2, pied(0.1, 0, ZB, 0, 3), pied(-0.1, 0, ZB, 0, -3), bras(4, null, 24, 12)), n: "debout", fin: "fin", d: 0.32, l: "Repousse et reviens", k: "up" },
    { p: fente(-0.02, 0.92, ZB - 0.02, 6, pied(0.1, 0.11, 0.1, 8, 2, false), pied(-0.1, 0, ZB, 14, -3), bras(-6, 26, 60, 14)), d: 0.32 },
    { p: fente(0, 0.84, 0.08, 9, pied(0.1, 0, ZF, 0, 2), pied(-0.1, 0, ZB, 36, -3), bras(-12, 30, 66, 16)), d: 0.2 },
    { p: fente(0, 0.665, 0.13, 10, pied(0.1, 0, ZF, 0, 2), pied(-0.1, 0, ZB, 54, -3), bras(-18, 34, 70, 18)), n: "stop", d: 0.26, l: "Plonge et freine", s: "Freine", k: "down" },
    { p: fente(0, 0.672, 0.128, 9, pied(0.1, 0, ZF, 0, 2), pied(-0.1, 0, ZB, 53, -3), bras(-16, 32, 70, 18)), n: "tenu", d: 1.8, l: "Tiens, genou solide", k: "hold" },
    { p: fente(0, 0.86, 0.03, 4, pied(0.1, 0, ZF, 16, 2), pied(-0.1, 0, ZB, 26, -3), bras(8, 6, 50, 14)), d: 0.42 },
    { p: fente(-0.02, 0.925, ZB - 0.07, 2, pied(0.1, 0.1, 0.12, 14, 2, false), pied(-0.1, 0, ZB, 4, -3), bras(6, 2, 36, 13)), d: 0.3 }
  ]);

  /* 9. Saut avec un quart de tour */
  function tourne(t, y, lift, lean, dz, b, fy) {   // t : orientation du corps ; tout tourne autour du même axe
    var c = Math.cos(t * Math.PI / 180), s = Math.sin(t * Math.PI / 180), at = function (x, z) { return [x * c + z * s, fy || 0, -x * s + z * c]; };
    var q = at(0, dz), o = merge(corps(0, y, 0, lean), b); o.pelvis = { p: [q[0], y, q[2]], r: [lean, t, 0] };
    o.L = { foot: { at: at(0.12, 0.12), yaw: t + 6, lift: lift } }; o.R = { foot: { at: at(-0.12, 0.12), yaw: t - 6, lift: lift } }; return o;
  }
  function quart(a, b, i) { return [
    { p: tourne(a, 0.75, 0, 24, -0.1, bras(-28, null, 26, 12)), n: "elan" + i, d: 0.5, l: "Prends ton élan", k: "down" },
    { p: tourne(a + (b - a) * 0.12, 0.965, 46, 4, 0.0, bras(38, null, 40, 16)) },
    { p: tourne(b - (b - a) * 0.04, 0.95, 24, 5, 0.0, bras(34, null, 40, 18)), vol: 0.13, tuck: 0.05, elan: 16, air: { n: "vol" + i, l: "Saute et tourne d'un quart de tour", s: "Saute" } },
    { p: tourne(b, 0.72, 0, 25, -0.11, bras(22, null, 42, 14)), n: "pose" + i, d: 0.3, l: "Réception souple", k: "down" },
    { p: tourne(b, 0.745, 0, 22, -0.1, bras(18, null, 44, 14)), n: "tenu" + i, d: 1.3, l: "Tiens, genoux bien dans l'axe", k: "hold" }
  ]; }
  var Q = quart(0, 78, 1).concat(quart(78, 0, 2)); Q[0].fin = "fin";
  dyn("Saut avec un quart de tour", { camera: { yaw: 0.55, dist: 4.4, ty: 0.85 }, zone: { leg: "both", m: ["quadriceps", "mollets"] }, thumb: "pose1" }, Q);
  /* 10. Descente de marche, un élastique tire le genou vers l'intérieur */
  function desc(o) { return merge({ LA: { ang: [42, 8, 0, 30] }, RA: { ang: [42, 8, 0, 30] }, L: { foot: { at: [0.1, 0.18, 0.1], yaw: 0, pole: [0.06, 0.05, 1] } } }, o); }
  reg("Descente de marche, élastique au genou", {
    sides: "blocks", sideWord: "jambe", noIso: true, camera: { yaw: 0.4, dist: 4.6, ty: 0.98, tx: -0.1 }, props: ["step"], stepAt: { x: 0.3, z: 0.02 }, bands: [["LK", [-1.0, 0.55, 1.5]]], zone: { leg: "work", m: ["quadriceps"] }, start: "haut", thumb: "bas",
    poses: {
      haut: desc({ pelvis: { p: [0.05, "auto", 0], r: [2, 0, 0] }, spine: [3, 0, 0], head: 0, R: { ang: [2, 8, 0, 55, -8] } }),
      bas: desc({ pelvis: { p: [0.02, "auto", -0.05], r: [12, 0, 0] }, spine: [10, 0, 0], head: -4, R: { foot: { at: [-0.17, 0, 0.02], yaw: 0, lift: -8 } } })
    },
    steps: [step("bas", 2.6, "Descends lentement", null, "down"), step("bas", 0.5, "Le talon effleure le sol", null, "hold"), step("haut", 1.5, "Remonte, genou dans l'axe", null, "up")]
  });

  /* ── Fiches ── */
  function E(name, kit, reps, desc, cue, err, tip, color, stop) { return { name: name, group: "genou", color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: stop }; }
  var GEN = "Arrêt si la douleur au genou dépasse 5 sur 10, ou si le genou gonfle ou fait plus mal le lendemain.", OP = " Après une opération, respecte la limite de flexion donnée par ton chirurgien.";
  var F = [
    E("Glissement du pied sur le mur, couché", ["un tapis", "un mur"], "10 répétitions par jambe",
      "Allongé sur le dos, fesses près du mur, les pieds sur le mur. Laisse un pied glisser doucement vers le bas : le genou plie tout seul. Tiens 3 s, puis remonte le pied.",
      "C'est le poids de la jambe qui plie le genou.", "On ne force pas d'un coup au bout du mouvement.", "En chaussettes, le pied glisse mieux. Plus facile : aide-toi de l'autre pied pour remonter.", 1, "Arrêt si la douleur dépasse 5 sur 10 ou si le genou gonfle." + OP),
    E("Flexion du genou, pied sur une chaise", ["une chaise stable, calée contre un mur"], "10 répétitions par jambe",
      "Debout, un pied posé sur une chaise. Avance doucement le genou au-dessus du pied jusqu'à sentir que ça tire, tiens 3 s, puis reviens.",
      "Le talon reste posé sur la chaise.", "Le genou ne part pas vers l'intérieur.", "Plus facile : une marche d'escalier, plus basse. Plus loin : avance encore un peu le bassin.", 1, "Arrêt si la douleur dépasse 5 sur 10 ou si le genou gonfle." + OP),
    E("Jambe tendue par-dessus un objet, assis", ["un tapis", "une petite boîte"], "8 allers-retours par jambe",
      "Assis au sol, mains derrière toi, une petite boîte à côté du mollet. Lève la jambe tendue, passe-la par-dessus la boîte, effleure le sol, puis reviens.",
      "Le genou reste tendu tout le long.", "Le buste ne part pas en arrière pour aider.", "Plus facile : un objet plus bas, ou allongé sur les coudes. Plus dur : un objet plus haut.", 2, "Arrêt si ça pince à l'avant de la hanche ou si le genou n'arrive plus à rester tendu."),
    E("Descente de marche, élastique au genou", ["une marche", "un élastique attaché sur le côté"], "8 répétitions par jambe",
      "Sur une marche, l'élastique autour du genou d'appui le tire vers l'intérieur. Descends lentement l'autre talon jusqu'à effleurer le sol, puis remonte, sans laisser le genou se faire tirer.",
      "Le genou d'appui reste au-dessus du pied.", "Le bassin ne penche pas d'un côté.", "Plus facile : une main sur un mur, ou sans élastique. Plus dur : un élastique plus fort.", 3, GEN),
    E("Traîneau tiré en marche arrière", ["un traîneau lesté", "des sangles"], "30 secondes",
      "Face au traîneau, une sangle dans chaque main, bras tendus. Recule à petits pas en gardant les genoux un peu pliés : pose la pointe, puis le talon, et pousse.",
      "Ce sont les cuisses qui poussent, les bras restent tendus.", "On ne tire pas avec le dos.", "Commence léger. Sans traîneau : la marche arrière simple. Regarde derrière toi avant de partir.", 2, GEN),
    E("Squat du patineur", ["un coussin"], "6 répétitions par jambe",
      "Debout sur une jambe, un coussin derrière toi. Descends en envoyant le genou arrière vers le coussin, bras devant pour l'équilibre, effleure, puis remonte sur une seule jambe.",
      "Le genou avant suit la pointe du pied.", "Le genou arrière ne tombe pas sur le coussin.", "Plus facile : empile deux coussins, ou garde une main sur un support. Plus dur : tiens un poids devant toi.", 3, GEN),
    E("Montée de marche, genou haut", ["une marche"], "10 répétitions par jambe",
      "Un pied sur la marche. Pousse dans ce pied pour monter et lève l'autre genou devant toi. Tiens l'équilibre 1 s, puis redescends doucement.",
      "La jambe sur la marche fait le travail.", "On ne prend pas d'élan avec le pied du bas.", "Plus facile : une marche plus basse, une main sur la rampe. Plus dur : un poids dans la main.", 2, GEN),
    E("Descente éclair et stop", [], "6 répétitions",
      "Sur la pointe des pieds, bras en l'air. Descends d'un coup en position de squat, bras vers l'arrière, et arrête-toi net. Tiens 2 s sans bouger.",
      "On freine vite et sans bruit, genoux dans l'axe.", "Les genoux ne rentrent pas vers l'intérieur.", "C'est l'étape avant les sauts : on apprend à freiner sans décoller du sol. Plus facile : descends moins vite.", 2, GEN),
    E("Fente avant freinée", [], "6 répétitions par jambe",
      "Fais un grand pas en avant et freine net, genou plié et solide. Tiens 2 s, puis repousse dans le pied avant pour revenir.",
      "Le pied se pose, le genou plie et bloque.", "Le genou avant ne tremble pas vers l'intérieur.", "Plus facile : un pas plus court. Plus dur : un pas plus rapide.", 3, GEN),
    E("Saut avec un quart de tour", ["un espace dégagé"], "4 allers-retours",
      "Prends ton élan, saute et tourne d'un quart de tour. Atterris sur les deux pieds, genoux souples, tiens 1 s, puis reviens dans l'autre sens.",
      "Tout le corps tourne en l'air, avant de toucher le sol.", "Les pieds ne tournent pas après l'atterrissage.", "À faire quand les sauts sur place sont faciles. Plus dur : un demi-tour.", 3, GEN)
  ];
  if (window.KineBiblio && KineBiblio.extend) KineBiblio.extend(F);
  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Glissement du pied sur le mur, couché": U("Le genou regagne de la flexion sans effort, avec le poids de la jambe.", ["S'asseoir dans un fauteuil bas", "Monter dans la voiture", "Faire du vélo"]),
    "Flexion du genou, pied sur une chaise": U("Le genou retrouve de la flexion en s'habituant à porter un peu de poids.", ["Lacer sa chaussure", "Monter une grande marche", "S'accroupir"]),
    "Jambe tendue par-dessus un objet, assis": U("La cuisse tient le genou tendu pendant que la hanche soulève la jambe.", ["Enjamber le bord de la baignoire", "Sortir la jambe de la voiture", "Se retourner dans le lit"]),
    "Descente de marche, élastique au genou": U("Le genou apprend à rester dans l'axe même quand quelque chose le tire.", ["Descendre les escaliers", "Courir en descente", "Changer d'appui"]),
    "Traîneau tiré en marche arrière": U("Les cuisses travaillent fort, sans choc.", ["Monter une côte", "Pousser ou tirer un meuble", "Reprendre la course"]),
    "Squat du patineur": U("Une jambe porte tout le poids, sur une grande amplitude.", ["Ramasser un objet sur une jambe", "Monter deux marches à la fois", "Skier"]),
    "Montée de marche, genou haut": U("La cuisse et la fesse montent le corps, la hanche tient l'équilibre.", ["Monter les escaliers", "Marcher en côte", "Courir"]),
    "Descente éclair et stop": U("Les cuisses apprennent à freiner vite, comme à l'atterrissage d'un saut.", ["Atterrir d'un saut", "S'arrêter net en courant", "Rattraper un déséquilibre"]),
    "Fente avant freinée": U("Une jambe freine tout le corps : c'est la base des changements de direction.", ["Freiner en courant", "Jouer au foot ou au tennis", "Descendre une pente"]),
    "Saut avec un quart de tour": U("Le genou apprend à atterrir après une rotation du corps.", ["Se retourner vite au sport", "Jouer au basket ou au hand", "Danser"])
  };
  document.addEventListener("DOMContentLoaded", function () {
    if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k];
    var e = window.KineBiblio && KineBiblio.find("Descente de marche, élastique au genou"); if (e) e.gear = "elastique";
  });
  var S = window.KineSources = window.KineSources || {}, Y = "https://www.youtube.com/", SEUL = " (pas d'étude sur cet exercice seul)";
  S["Glissement du pied sur le mur, couché"] = { t: "Exercice d'une vidéo YouTube de rééducation du genou" + SEUL, u: Y + "watch?v=b00UCkvYgzE" };
  S["Jambe tendue par-dessus un objet, assis"] = { t: "Exercice d'une vidéo YouTube de rééducation du genou" + SEUL, u: Y + "watch?v=SgBGf-J21Xc" };
  S["Flexion du genou, pied sur une chaise"] = { t: "Adapté d'une vidéo de Physio REHAB sur YouTube" + SEUL, u: Y + "shorts/eGkC13BQH08" };
  S["Descente de marche, élastique au genou"] = { t: "Adapté de la progression de Physio REHAB sur YouTube" + SEUL, u: Y + "watch?v=rvI7OxBQqS4" };
  S["Traîneau tiré en marche arrière"] = { t: "Exercice d'une vidéo YouTube sur le renforcement du genou" + SEUL, u: Y + "shorts/MRbl3m5pY04" };
  S["Squat du patineur"] = { t: "Exercice d'une vidéo YouTube, 5 niveaux du squat du patineur" + SEUL, u: Y + "shorts/6FscHoEllmE" };
  S["Descente éclair et stop"] = { t: "Exercice d'une vidéo YouTube sur la reprise des sauts" + SEUL, u: Y + "shorts/ZPXOms4Qoso" };
  S["Saut avec un quart de tour"] = { t: "Exercice d'une vidéo YouTube sur la reprise des sauts" + SEUL, u: Y + "watch?v=tebGciOpZlo" };
  S["Montée de marche, genou haut"] = S["Fente avant freinée"] = { t: "Le renforcement en appui et le travail des sauts font partie de la rééducation du genou opéré (recommandations Aspetar, 2023)" + SEUL, u: "https://pubmed.ncbi.nlm.nih.gov/36731908/" };
  window.KineGenou2Ex = { names: F.map(function (f) { return f.name; }) };
})();
