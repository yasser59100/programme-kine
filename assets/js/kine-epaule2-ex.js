/* ═══════════ KinéForce — bibliothèque de l'épaule : mobilité, coiffe, omoplate, stabilité ═══════════
   Mouvements repérés en vidéo et dans les livrets de rééducation, redessinés avec Yass. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, STAND = lib.STAND, SEAT = lib.SEAT, FEET = lib.SUPINE_FEET;
  function reg(n, d) { KineAvatar.register(n, merge({ noIso: true }, d)); }
  function UN(d) { return merge({ sides: "blocks", sideWord: "bras", camFlip: true }, d); }
  var DOS = { pelvis: { p: [0, 0.135, 0], r: [-90, 0, 0] }, spine: [0, 0, 0], head: 0 };
  var ASSIS = merge(SEAT, { pelvis: { p: [0, 0.545, -0.35], r: [0, 0, 0] } });
  function H(at, pole) { return { hand: { at: at, pole: pole } }; }
  // Main à plat sur une surface : n va de la main vers la surface, f est la direction des doigts
  function POSE(at, n, f, pole, fing) { return { hand: { at: [at[0] - n[0] * 0.04, at[1] - n[1] * 0.04, at[2] - n[2] * 0.04], pole: pole }, touche: { at: at, n: n, f: f, k: 0 }, fing: fing || [4, 6, 4, -12, 6, 4, 0] }; }
  var REPOS = { ang: [2, 17, 0, 6] };   // bras au repos le long du corps, sans entrer dedans
  function CUISSE(s) { return { hand: { at: [s * 0.17, 0.7, -0.06], pole: [s, 0.15, -0.1] }, touche: { peau: { j: s > 0 ? "L" : "R", u: 0.55, a: 0 }, h: 0.004, monde: 1, f: [0, 0, 1], k: 0 }, fing: [10, 12, 8, -20, 8, 4, 0] }; }

  /* ════════ MOBILITÉ ════════ */
  // 1. Bras seul, couché : coude plié (levier court), puis tendu
  function couche(a) { return merge(DOS, FEET, { LA: { ang: a }, RA: H([-0.31, 0.05, 0.0], [-1, 0.4, 0]) }); }
  reg("Lever le bras seul, couché", UN({
    camera: { yaw: 1.1, pitch: 0.38, dist: 3.6, ty: 0.3, tz: -0.2 }, start: "bas", thumb: "plafond", rythme: "lent, sans à-coup",
    poses: { bas: couche([18, 14, 0, 95]), plie: couche([88, 6, 0, 100]), plafond: couche([90, 5, 0, 2]), fond: couche([158, 8, 0, 2]) },
    steps: [step("plie", 1.5, "Lève le coude", null, "up"), step("plafond", 1, "Tends le bras", null, "up"), step("fond", 2, "Va vers l'arrière", null, "up"), step("plafond", 1.5, "Reviens", null, "down"), step("plie", 1, "Plie le coude", null, "down"), step("bas", 1.5, "Repose", null, "down")]
  }));

  // 2. Écarter le bras avec un bâton
  function ecart(l, r) { return merge(STAND(0.13, 6), { LA: H(l, [0, -1, -0.4]), RA: H(r, [-1, -0.1, 0.35]) }); }
  reg("Écarter le bras avec un bâton", UN({
    tool: "stick", camera: { yaw: 0.2, pitch: 0.1, dist: 4.1, ty: 1.05, tx: 0.1 }, start: "bas", thumb: "haut", rythme: "monte en 2 s, tiens, redescends",
    poses: { bas: ecart([0.42, 0.95, 0.12], [-0.12, 1.0, 0.3]), haut: ecart([0.725, 1.53, 0.07], [-0.02, 1.16, 0.42]) },
    steps: [step("haut", 2, "Le bâton pousse le bras", null, "up"), step("haut", 2, "Tiens", null, "hold"), step("bas", 2, "Redescends", null, "down")]
  }));

  // 3. Le bassin recule, mains sur la table
  function recul(z, y, r, sp, f, f2) { return { pelvis: { p: [0, y, z], r: [r, 0, 0] }, spine: [sp, 0, 0], head: -4, L: { foot: { at: [0.12, 0, f], yaw: 4 } }, R: { foot: { at: [-0.12, 0, f2 != null ? f2 : f], yaw: -4 } },
    LA: POSE([0.17, 0.768, 0.42], [0, -1, 0], [0.1, 0, 1], [1, 0.3, -0.3]), RA: POSE([-0.17, 0.768, 0.42], [0, -1, 0], [-0.1, 0, 1], [-1, 0.3, -0.3]) }; }
  reg("Reculer le bassin, mains sur la table", {
    props: ["table"], tablePos: { z: 0.36, turn: true }, camera: { yaw: 1.35, pitch: 0.12, dist: 4.2, ty: 0.75, tz: -0.05 }, start: "pret", thumb: "loin", rythme: "recule en 2 s, tiens 5 s",
    poses: { pret: recul(-0.12, 0.9, 34, 4, -0.02), pas: recul(-0.36, 0.885, 55, 4, -0.36, -0.02), loin: recul(-0.6, 0.87, 74, 2, -0.36) },
    steps: [step("pas", 1, "Recule un pied", null, "up"), step("loin", 1, "Puis l'autre, fesses en arrière", null, "up"), step("loin", 3, "Tiens, bras tendus", null, "hold"), step("pas", 1, "Avance un pied", null, "down"), step("pret", 1, "Reviens", null, "down")]
  });

  // 4. La main glisse sur le côté, sur la table
  function cote(x, lat) { return merge(ASSIS, { spine: [3, lat, 0], head: 0, headZ: -lat * 0.4, LA: POSE([x, 0.76, -0.28], [0, -1, 0], [1, 0, 0.25], [0, 0.5, -1]), RA: CUISSE(-1) }); }
  reg("Glisser la main sur le côté, sur la table", UN({
    props: ["chair", "table"], tablePos: { x: 0.82, z: -0.54, turn: true }, camera: { yaw: 0.25, pitch: 0.2, dist: 3.9, ty: 0.8, tx: 0.25 }, start: "pres", thumb: "loin", rythme: "glisse en 2 s, tiens, reviens",
    poses: { pres: cote(0.42, 0), loin: cote(0.83, -20) },
    steps: [step("loin", 2, "Glisse vers le côté", null, "up"), step("loin", 2, "Tiens", null, "hold"), step("pres", 2, "Reviens", null, "down")]
  }));

  // Rotation pure : le coude ne bouge pas (E), l'avant-bras tourne autour du bras. d0 : avant-bras à 0 degré, d1 : à 90 degrés vers l'extérieur
  function pivot(S, E, d0, d1, t) {
    var a = t * Math.PI / 180, c = Math.cos(a), k = Math.sin(a), h = E.map(function (e, i) { return e + 0.258 * (c * d0[i] + k * d1[i]); });
    return H(h, E.map(function (e, i) { return (e - (S[i] + h[i]) / 2) * 8; }));
  }
  // 5. Rotation, coude posé sur la table
  function essuie(t) { return merge(ASSIS, { spine: [2, 0, 0], head: 0, LA: merge(pivot([0.205, 1.03, -0.335], [0.378, 0.845, -0.235], [-0.5, 0, 0.866], [0.596, 0.724, 0.344], t), { fing: [8, 12, 8, -14, 8, 4, 0] }), RA: CUISSE(-1) }); }
  reg("Tourner le bras, coude sur la table", UN({
    props: ["chair", "table"], tablePos: { x: 0.8, z: -0.54, h: 0.8, turn: true }, camera: { yaw: 0.55, pitch: 0.2, dist: 3.1, ty: 0.9, tx: 0.2 }, start: "bas", thumb: "haut", rythme: "monte en 2 s, redescends en 2 s",
    poses: { bas: essuie(4), q1: essuie(35), q2: essuie(65), haut: essuie(95) },
    steps: [step("q1", 0.7, "Le coude reste posé", null, "up"), step("q2", 0.6, "La main monte", null, "up"), step("haut", 0.7, "La main monte", null, "up"), step("haut", 1, "Tiens", null, "hold"), step("q2", 0.7, "Redescends doucement", null, "down"), step("q1", 0.6, "Redescends doucement", null, "down"), step("bas", 0.7, "Redescends doucement", null, "down")]
  }));

  // 6. La serviette dans le dos
  function serviette(b, h) { return merge(STAND(0.12, 6), { head: 6, LA: H(b, [1, 0.15, -1]), RA: H(h, [-0.6, 1, 0.1]) }); }
  reg("La serviette dans le dos", UN({
    gripTowel: true, tool: "towel", camera: { yaw: 2.75, pitch: 0.08, dist: 3.8, ty: 1.15 }, start: "bas", thumb: "haut", rythme: "tire en 2 s, tiens, relâche",
    poses: { bas: serviette([0.12, 0.99, -0.27], [-0.1, 1.6, -0.22]), haut: serviette([0.08, 1.14, -0.27], [-0.13, 1.76, -0.2]) },
    steps: [step("haut", 2, "La main du haut tire", null, "up"), step("haut", 2, "Tiens", null, "hold"), step("bas", 2, "Relâche doucement", null, "down")]
  }));

  // 7. Le bâton dans le dos
  function arriere(y, z, sp) { var m = function (s) { return H([s * 0.31, y, z], [s, 0, -0.6]); }; return merge(STAND(0.12, 6), { spine: [sp, 0, 0], LA: m(1), RA: m(-1) }); }
  reg("Le bâton dans le dos", {
    tool: "stick", camera: { yaw: 2.0, pitch: 0.12, dist: 3.9, ty: 1.05 }, start: "bas", thumb: "haut", rythme: "éloigne en 2 s, reviens en 2 s",
    poses: { bas: arriere(0.9, -0.19, 0), haut: arriere(1.03, -0.36, 0) },
    steps: [step("haut", 2, "Éloigne le bâton", null, "up"), step("haut", 1, "Tiens", null, "hold"), step("bas", 2, "Reviens", null, "down")]
  });

  // 8. Rotation au bâton, couché : le coude reste au sol, l'autre main pousse le bâton (écart des mains constant)
  function tourne(t) {
    var g = pivot([0.204, 0.135, -0.495], [0.39, 0.05, -0.309], [0.218, 0.951, 0.218], [0.708, 0, -0.708], t), h = g.hand.at, u = (t + 35) / 90, d = [-0.482, 0.03 + 0.09 * u, -0.05 + 0.17 * u], n = 0.56 / Math.hypot(d[0], d[1], d[2]);
    return merge(DOS, FEET, { LA: g, RA: H([h[0] + d[0] * n, h[1] + d[1] * n, h[2] + d[2] * n], [-1, -0.25 + 1.4 * u, 0.3]) });
  }
  reg("Tourner le bras avec un bâton, couché", UN({
    tool: "stick", camera: { yaw: 2.5, pitch: 0.6, dist: 3.0, ty: 0.2, tz: -0.2, tx: 0.08 }, start: "droit", thumb: "ouvert", rythme: "ouvre en 2 s, tiens, reviens",
    poses: { droit: tourne(-35), q1: tourne(-5), q2: tourne(25), ouvert: tourne(55) },
    steps: [step("q1", 0.7, "L'autre main pousse le bâton", null, "up"), step("q2", 0.6, "Le coude reste au sol", null, "up"), step("ouvert", 0.7, "Le coude reste au sol", null, "up"), step("ouvert", 2, "Tiens", null, "hold"), step("q2", 0.7, "Reviens doucement", null, "down"), step("q1", 0.6, "Reviens doucement", null, "down"), step("droit", 0.7, "Reviens doucement", null, "down")]
  }));

  // 9. Le bâton passe par-dessus la tête : les mains suivent un arc de cercle, bras tendus (t : 0 en bas, 90 devant, 180 au-dessus, 330 derrière)
  var PASSE = (function () {
    var P = {}, D = Math.PI / 180;
    [15, 55, 95, 135, 175, 215, 255, 290, 322].forEach(function (t, i) {
      var y = 1.43 + (t > 120 && t < 240 ? 0.02 : 0) - 0.455 * Math.cos(t * D), z = 0.455 * Math.sin(t * D), m = function (s) { return H([s * 0.56, y, z], [s * 0.1, -Math.sin(t * D), -Math.cos(t * D)]); };
      P["p" + i] = merge(STAND(0.14, 8), { spine: [0, 0, 0], LA: m(1), RA: m(-1) });
    });
    return P;
  })();
  reg("Le bâton passe par-dessus la tête", {
    tool: "stick", camera: { yaw: 0.8, pitch: 0.1, dist: 4.5, ty: 1.15 }, start: "p0", thumb: "p4", rythme: "très lent, bras tendus",
    poses: PASSE,
    steps: [1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1, 0].map(function (k, i) { return step("p" + k, 0.55, i < 2 ? "Monte, bras tendus" : i < 4 ? "Au-dessus de la tête" : i < 8 ? "Passe derrière" : i < 12 ? "Remonte" : "Reviens devant", null, i < 4 || (i > 7 && i < 12) ? "up" : "down"); })
  });

  // 10. Le grand cercle lent : la main suit un vrai cercle, bras tendu (t : 0 en bas, 90 devant, 180 au plafond, 320 derrière)
  var CERCLE = (function () {
    var P = {}, D = Math.PI / 180;
    [[5, 0.17], [45, 0.1], [90, 0.05], [135, 0.05], [178, 0.1], [196, 0.17], [214, 0.24], [232, 0.29], [255, 0.33], [290, 0.33], [325, 0.27]].forEach(function (q, i) {
      var t = q[0] * D, k = Math.sqrt(0.55 * 0.55 - q[1] * q[1]);
      P["c" + i] = merge(STAND(0.13, 6), { spine: [0, 0, 0], LA: H([0.205 + q[1], 1.435 + (q[0] > 120 && q[0] < 240 ? 0.03 : 0) - k * Math.cos(t), k * Math.sin(t)], [0.15, -Math.sin(t), -Math.cos(t)]), RA: REPOS });
    });
    return P;
  })();
  reg("Le grand cercle lent", UN({
    camera: { yaw: 0.75, pitch: 0.1, dist: 4.4, ty: 1.15 }, start: "c0", thumb: "c4", rythme: "un tour en 7 s",
    poses: CERCLE,
    steps: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0].map(function (k, i) { return step("c" + k, i > 3 && i < 8 ? 0.45 : 0.75, i < 2 ? "Bras devant" : i < 4 ? "Vers le plafond" : i < 8 ? "Ouvre vers l'arrière" : "Descends derrière", null, i < 4 ? "up" : "down"); })
  }));

  // 11. L'ange au sol
  function ange(x, z, fx, fz) { var m = function (s) { return POSE([s * x, 0.05, z], [0, 1, 0], [s * fx, 0, fz], [s * 0.3, 0.25, 1], [10, 14, 10, -10, 8, 4, 0]); }; return merge(DOS, FEET, { LA: m(1), RA: m(-1) }); }
  reg("L'ange au sol", {
    camera: { yaw: 0.9, pitch: 0.75, dist: 4.0, ty: 0.15, tz: -0.3 }, start: "bas", thumb: "mi", rythme: "monte en 3 s, redescends en 3 s",
    poses: { bas: ange(0.38, 0.06, 0.25, 1), mi: ange(0.77, -0.46, 1, 0.05), haut: ange(0.45, -1.04, 0.35, -1) },
    steps: [step("mi", 1.5, "Les bras glissent", null, "up"), step("haut", 1.5, "Au-dessus de la tête", null, "up"), step("mi", 1.5, "Redescends", null, "down"), step("bas", 1.5, "Le long du corps", null, "down")]
  });

  // 12. Lever le bras sur le côté, couché, coude plié puis tendu
  var RCL = KineAvatar._def("Rotation externe couché sur le côté"), CL = RCL && RCL.poses[RCL.start];
  if (CL) {
    var lat = function (a) { return merge(CL, { pelvis: { p: [0, 0.222, 0], r: [0, 0, -90] }, spine: [0, 0, 0], RA: { ang: a }, LA: { hand: { at: [0.44, 0.035, 0.55], pole: [1, 0.25, 0] }, touche: { at: [0.44, 0.055, 0.55], n: [0, 1, 0], f: [0, 0, 1], k: 0 }, fing: [10, 14, 10, -10, 8, 4, 0] } }); };
    reg("Lever le bras sur le côté, couché", UN({
      labelSwap: true, camera: { yaw: 0.35, pitch: 0.4, dist: 3.9, ty: 0.4, tx: 0.2 }, start: "bas", thumb: "tendu", rythme: "lent, sans élan",
      poses: { bas: lat([10, 20, 0, 90]), haut: lat([12, 85, 0, 90]), tendu: lat([12, 88, 0, 4]) },
      steps: [step("haut", 1.5, "Lève le coude", null, "up"), step("tendu", 1, "Tends le bras", null, "up"), step("haut", 1, "Plie le coude", null, "down"), step("bas", 1.5, "Redescends", null, "down")]
    }));
  }

  // 13. La main grimpe sur le mur, de côté
  function grimpe(y, x, lat) { return merge(STAND(0.12, 0), { pelvis: { p: [x, "auto", 0], r: [0, 0, 0], dy: -0.006 }, spine: [0, lat, 0], head: 0, L: { foot: { at: [x + 0.12, 0, 0.12], yaw: 0 } }, R: { foot: { at: [x - 0.12, 0, 0.12], yaw: 0 } }, RA: POSE([-0.595, y, 0.06], [-1, 0, 0], [0, 1, 0], [0.1, -1, -0.8]), LA: REPOS }); }
  reg("Grimper avec la main sur le mur, de côté", UN({
    labelSwap: true, props: ["wallSide"], wallSideX: -0.62, camera: { yaw: 0.3, pitch: 0.08, dist: 4.2, ty: 1.1, tx: -0.15 }, start: "bas", thumb: "haut", rythme: "monte en 3 s, tiens, redescends",
    poses: { bas: grimpe(1.24, -0.05, 0), mi: grimpe(1.55, -0.05, 0), haut: grimpe(1.84, -0.06, 0) },
    steps: [step("mi", 1.5, "La main grimpe", null, "up"), step("haut", 1.5, "Le plus haut possible", null, "up"), step("haut", 1.5, "Tiens", null, "hold"), step("mi", 1.2, "Redescends", null, "down"), step("bas", 1.2, "Jusqu'en bas", null, "down")]
  }));
})();
