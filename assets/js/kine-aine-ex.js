/* ═══════════ KinéForce — douleur de l'aine (pubalgie) : mobilité de hanche, adducteurs, abdos, psoas, retour au sport ═══════════
   Base : programmes d'Hölmich (1999) et de Serner (2020). Mouvements repérés en vidéo, redessinés avec Yass, muscles en rouge. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib || !KineAvatar.lib.arcs || !KineAvatar.lib.surMurCote || !KineAvatar.flux) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, STAND = lib.STAND, BR = lib.BRIDGE_DOWN, D = Math.PI / 180, CU = 0.44, JA = 0.42;
  function reg(n, d) { if (!KineAvatar.supports(n)) KineAvatar.register(n, d); }
  function dyn(n, d, K) { if (KineAvatar.supports(n)) return; d.poses = { x: K[0].p }; d.steps = [step("x", 1, "x", null, "up")]; d.start = "x"; reg(n, d); KineAvatar.flux(n, K); }

  /* Jambe placée par ses articulations : genou vers K, cheville vers A (repère du monde). Le reste se calcule. */
  function moins(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function plus(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function sc(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function un(a) { var n = Math.sqrt(sc(a, a)) || 1; return [a[0] / n, a[1] / n, a[2] / n]; }
  function vec(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function base(r) {   // bassin : rotations x, puis y, puis z (colonnes de la matrice)
    var a = r[0] * D, b = (r[1] || 0) * D, c = (r[2] || 0) * D, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sn = Math.sin(c);
    return [[cb * cc, ca * sn + sa * sb * cc, sa * sn - ca * sb * cc], [-cb * sn, ca * cc - sa * sb * sn, sa * cc + ca * sb * sn], [sb, -sa * cb, ca * cb]];
  }
  function jambe(pel, s, K, A, chev, av) {
    var M = base(pel.r), H = pel.p.slice(), h = [s * 0.095, 0, 0]; for (var i = 0; i < 3; i++) H = plus(H, M[i], h[i]);
    var d = un(moins(K, H)), G = plus(H, d, CU), e = un(moins(A, G)), loc = function (v) { return [sc(v, M[0]), sc(v, M[1]), sc(v, M[2])]; };
    d = loc(d); e = loc(e);
    var c = Math.max(-1, Math.min(1, sc(d, e))), z = av ? loc(un(av)) : null;
    if (!z) { z = plus(e, d, -c); z = [-z[0], -z[1], -z[2]]; }   // genou plié : la rotule regarde à l'opposé du tibia ; genou tendu : av donne la direction
    var y = [-d[0], -d[1], -d[2]]; z = un(plus(z, y, -sc(z, y))); var x = vec(y, z);
    return { ang: [-Math.atan2(y[2], y[1]) / D, s * Math.asin(Math.max(-1, Math.min(1, -y[0]))) / D, s * Math.atan2(z[0], x[0]) / D, Math.acos(c) / D, chev || 0] };
  }
  function hanche(s) { return { hand: { at: [s * 0.26, 0.97, -0.02], pole: [s, -0.1, -0.7] }, touche: { peau: { x: s * 0.186, y: 0.085, z: 0.0 }, h: 0.004, f: [-s * 0.25, -0.1, 1], k: 0 }, fing: [6, 8, 6, -6, 6, 4, 0] }; }
  var HANCHES = { LA: hanche(1), RA: hanche(-1) }, ADD = ["adducteurs"], PSO = ["flechisseurs_hanche"], VERT = "#2FD08A";
  function jointe(s) { return { hand: { at: [s * 0.1, 0.3, 0.3], sp: true, pole: [s, -0.7, -0.1] } }; }
  function couvre(o, f) { o.LA.fing = [34, 40, 26, -16, 26, 2, 0]; o.RA.fing = [30, 24, 14, -16, 22, 1, 0]; o.RA.hold = { p: [0, -0.056, -0.017], n: [0, 0, 1], f: f, gap: 0 }; o.RA.holdK = 1; return o; }
  var JOINTES = couvre({ LA: jointe(1), RA: jointe(-1) }, [-1, 0.6, 0]);   // mains jointes devant la poitrine
  function pel(x, y, z, r) { return { p: [x, y, z], r: r || [0, 0, 0] }; }
  function deux(P, f) { return { pelvis: P, L: f(1), R: f(-1) }; }

  /* ═════ MOBILITÉ ═════ */
  /* 1. À quatre pattes, une jambe tendue sur le côté : le bassin recule */
  function bascule(a) {
    var s = Math.sin(a * D), P = pel(0, 0.066 + CU * Math.cos(a * D), -CU * s, [80 + a * 0.4, 0, 0]);
    return { pelvis: P, spine: [0, 0, 0], head: 0, R: jambe(P, -1, [-0.1, 0.066, 0], [-0.1, 0.06, -0.42], -50), L: { foot: { at: [0.74, 0, 0.3], yaw: 14, pole: [0.2, 1, 0.6] } },
      LA: { hand: { at: [0.2, 0.047, 0.42], pole: [0.6, 0.1, -1] } }, RA: { hand: { at: [-0.2, 0.047, 0.42], pole: [-0.6, 0.1, -1] } } };
  }
  reg("Bascule à quatre pattes, une jambe sur le côté", {
    sides: "blocks", sideWord: "jambe", noIso: true, camera: { yaw: 0.62, pitch: 0.3, dist: 4.1, ty: 0.32, tx: 0.2 }, zone: { leg: "work", m: ADD }, start: "avant", thumb: "arriere",
    arc: bascule, poses: lib.arcs(bascule, { avant: -8, arriere: 44 }),
    steps: [step("arriere", 2.2, "Recule le bassin", null, "down"), step("arriere", 1, "Sens l'étirement", null, "hold"), step("avant", 1.8, "Reviens", null, "up")]
  });

  /* 2. La grenouille */
  function grenouille(a) {
    var o = 0.3, zf = Math.sin(a * D) * CU, y = 0.066 + Math.sqrt(CU * CU - o * o - zf * zf), P = pel(0, y, -zf, [84 + a * 0.3, 0, 0]);
    return merge({ spine: [0, 0, 0], head: -8, LA: { hand: { at: [0.17, 0.047, 0.7], pole: [0.5, -1, -0.4] } }, RA: { hand: { at: [-0.17, 0.047, 0.7], pole: [-0.5, -1, -0.4] } } }, deux(P, function (s) { return jambe(P, s, [s * (0.095 + o), 0.066, 0], [s * (0.095 + o + 0.02), 0.06, -0.42], 10); }));
  }
  reg("La grenouille", {
    noIso: true, camera: { yaw: 2.85, pitch: 0.34, dist: 3.7, ty: 0.24, tz: 0.05 }, sansOurlet: true, zone: { leg: "both", m: ADD }, start: "avant", thumb: "arriere",
    arc: grenouille, poses: lib.arcs(grenouille, { avant: -10, arriere: 38 }),
    steps: [step("arriere", 2.5, "Recule vers tes talons", null, "down"), step("arriere", 2, "Respire", null, "hold"), step("avant", 2, "Reviens", null, "up")]
  });

  /* 3. Papillon assis */
  function papillon(h, sp) {   // pieds posés sur leur bord externe, plantes l'une contre l'autre, tenus par les mains
    var P = pel(0, 0.13, -0.14, [-4 + sp * 0.5, 0, 0]);
    function f(s) { return { foot: { at: [s * 0.004, 0.052, 0.3], yaw: s * 6, lift: 0, tilt: -s * 82, libre: true, pole: [s * Math.cos(h * D), Math.sin(h * D) * 1.25, 0.1] } }; }
    return { pelvis: P, spine: [sp, 0, 0], head: -sp * 0.3, L: f(1), R: f(-1), LA: { hand: { at: [0.085, 0.135, 0.31], pole: [h > 24 ? 0.25 : 1, h > 24 ? 0.5 : 0.2, h > 24 ? -1 : -0.5] } }, RA: { hand: { at: [-0.085, 0.135, 0.31], pole: [h > 24 ? -0.25 : -1, h > 24 ? 0.5 : 0.2, h > 24 ? -1 : -0.5] } } };
  }
  reg("Papillon assis, plantes de pieds collées", {
    noIso: true, camera: { yaw: 0.35, pitch: 0.24, dist: 3.1, ty: 0.36, tz: 0.05 }, zone: { leg: "both", m: ADD }, start: "ferme", thumb: "ouvert",
    poses: { ferme: papillon(40, 2), ouvert: papillon(8, 16) },
    steps: [step("ouvert", 2.5, "Laisse descendre les genoux", null, "down"), step("ouvert", 15, "Tiens, sans rebondir", null, "hold"), step("ferme", 2, "Remonte les genoux", null, "up")]
  });

  /* 4. Hanches 90/90 : les genoux passent d'un côté à l'autre, talons au sol */
  function essuie(t) {   // t : -1 (genoux à droite) à 1 (genoux à gauche)
    var P = pel(0, 0.13, -0.16, [-14, 0, 0]), A = 62 * t;
    // Le pied roule sur son talon : on cherche la hauteur de cheville qui pose juste la semelle, sans la faire entrer dans le sol
    var SEM = [[-0.04, -0.092, -0.087], [0.04, -0.092, -0.087], [-0.045, -0.092, 0.12], [0.045, -0.092, 0.12], [-0.03, -0.088, 0.18], [0.03, -0.088, 0.18]], CH = 14;
    function g(s) {
      var a = A * D, F = [s * 0.27, 0.1, 0.3], H = [s * 0.095, 0.13, -0.16], K, n;
      for (n = 0; n < 8; n++) {
        var v = moins(F, H), L = Math.sqrt(sc(v, v)), u = un(v), k = (CU * CU - JA * JA + L * L) / (2 * L), h = Math.sqrt(CU * CU - k * k), c = plus(H, u, k), hx = [Math.sin(a), Math.cos(a), 0]; hx = un(plus(hx, u, -sc(hx, u))); K = plus(c, hx, h);
        var th = un(moins(K, H)), ti = un(moins(F, K)), z = un(plus(th, ti, -sc(th, ti))), y = [-ti[0], -ti[1], -ti[2]], x = vec(y, z), cc = Math.cos(CH * D), ss = Math.sin(CH * D), f = plus([z[0] * cc, z[1] * cc, z[2] * cc], y, ss), m = plus([y[0] * cc, y[1] * cc, y[2] * cc], z, -ss);
        var bas = Math.min.apply(null, SEM.map(function (q) { return F[1] + q[0] * x[1] + q[1] * m[1] + q[2] * f[1]; })); F[1] += 0.001 - bas;
      }
      return jambe(P, s, K, F, CH);
    }
    return { pelvis: P, spine: [2, 0, 0], head: 6, L: g(1), R: g(-1), LA: { hand: { at: [0.27, 0.05, -0.5], pole: [1, 0, -0.4] } }, RA: { hand: { at: [-0.27, 0.05, -0.5], pole: [-1, 0, -0.4] } } };
  }
  reg("Hanches d'un côté à l'autre, assis", {
    noIso: true, camera: { yaw: 0.3, pitch: 0.34, dist: 3.4, ty: 0.32 }, zone: { leg: "both", m: ["adducteurs", "moyen_fessier"] }, start: "milieu", thumb: "gauche",
    arc: essuie, poses: lib.arcs(essuie, { milieu: 0, gauche: 1.14, droite: -1.14 }),
    steps: [step("gauche", 2, "Les genoux tombent à gauche", null, "down"), step("gauche", 0.8, "Respire", null, "hold"), step("droite", 3, "Puis à droite", null, "down"), step("droite", 0.8, "Respire", null, "hold")]
  });

  /* 5. Balancer la jambe sur le côté, face au mur */
  function pendule(ab, fl) { return merge(lib.WALL_HANDS, { pelvis: { p: [-0.05, "auto", 0], r: [3, 0, 0] }, spine: [2, 0, 0], head: 0, R: { foot: { at: [-0.09, 0, 0.12], yaw: -4 } }, L: { ang: [fl, ab, 0, 6, 8] } }); }
  reg("Balancer la jambe sur le côté, face au mur", {
    sides: "blocks", sideWord: "jambe", noIso: true, props: ["wall"], camera: { yaw: 2.75, pitch: 0.12, dist: 4.2, ty: 0.88 }, zone: { leg: "work", m: ADD }, start: "dedans", thumb: "dehors",
    poses: { dehors: pendule(42, 8), dedans: pendule(-12, 42) },
    steps: [step("dehors", 0.9, "La jambe part dehors", null, "up"), step("dedans", 0.9, "Puis passe devant", null, "down")]
  });

  /* 6. Grands cercles de hanche, debout */
  function cercle(t) {
    var a = t * D, c = Math.cos(a), s = Math.sin(a);
    return { pelvis: { p: [-0.05, "auto", 0], r: [0, 0, 0] }, spine: [2, 0, 0], head: 0, R: { foot: { at: [-0.1, 0, 0.12], yaw: -3 } }, L: { ang: [52 + 44 * c, 24 + 22 * s, 0, 78 + 20 * c, 6] }, RA: lib.surMurCote(1.18, 0.1), LA: { ang: [6, 38, 0, 22] } };
  }
  reg("Grands cercles de hanche, debout", {
    sides: "blocks", sideWord: "jambe", noIso: true, props: ["wallSide"], camera: { yaw: 0.5, pitch: 0.12, dist: 4.1, ty: 0.88 }, zone: { leg: "work", m: ["flechisseurs_hanche", "adducteurs"] }, start: "haut", thumb: "cote", rythme: "un tour en 4 s",
    arc: cercle, arcLoop: [0, 360], poses: lib.arcs(cercle, { haut: 0, cote: 90, tour: 360 }),
    steps: [step("tour", 4, "Devant, puis dehors", null, "up")]
  });

  /* 7. Un genou au sol, l'autre pied sur le côté : le bassin glisse vers lui */
  function glisse(x) {
    var P = pel(x, 0.066 + Math.sqrt(CU * CU - x * x) , 0, [0, 0, 0]);
    return merge({ pelvis: P, spine: [2, 0, 0], head: 0, R: jambe(P, -1, [-0.095, 0.066, 0], [-0.1, 0.06, -0.42], -50), L: { foot: { at: [0.66, 0, 0.1], yaw: 62, pole: [1, 0.7, 0.45] } } }, JOINTES);
  }
  reg("Genou au sol, le bassin glisse sur le côté", {
    sides: "blocks", sideWord: "jambe", noIso: true, camera: { yaw: 0.3, pitch: 0.16, dist: 4.0, ty: 0.55, tx: 0.2 }, zone: { leg: "other", m: ADD }, start: "droit", thumb: "cote",
    arc: glisse, poses: lib.arcs(glisse, { droit: -0.02, cote: 0.3 }),
    steps: [step("cote", 2.2, "Glisse vers le pied", null, "down"), step("cote", 1.2, "Le buste reste droit", null, "hold"), step("droit", 1.8, "Reviens", null, "up")]
  });

  /* ═════ ADDUCTEURS ═════ */
  /* 8. Ballon entre les chevilles, jambes tendues */
  var DOS = merge(BR, { head: 0 }); delete DOS.L; delete DOS.R;
  function chev(ab) { return merge(DOS, { L: { ang: [-1.5, ab, 0, 1, 0] }, R: { ang: [-1.5, ab, 0, 1, 0] } }); }
  function serre(x, y, z, dx) { return [1, -1].map(function (s) { return { type: "pousse", on: ["serre"], p: [s * x, y, z], dir: [-s, 0, 0], len: 0.12, dec: [s * (dx || 0.03), 0, 0] }; }); }
  reg("Serrer le ballon entre les chevilles", {
    tool: "ballAnkles", noIso: true, camera: { yaw: 0.42, pitch: 0.46, dist: 3.5, ty: 0.15, tz: 0.3 }, zone: { leg: "both", m: ADD }, start: "pose", thumb: "serre", cues: serre(0.19, 0.12, 0.86),
    poses: { pose: chev(3.6), serre: chev(2.6) },
    steps: [step("serre", 1, "Serre le ballon", null, "up"), step("serre", 10, "Tiens et souffle", null, "hold"), step("pose", 1.5, "Relâche doucement", null, "down")]
  });

  /* 9. Ballon entre les genoux, jambes en l'air, les pieds s'écartent */
  function neuf(ab, rot) { return merge(DOS, { L: { ang: [90, ab, rot, 90, 0] }, R: { ang: [90, ab, rot, 90, 0] } }); }
  reg("Serrer le ballon, jambes en l'air", {
    tool: "ballKnees", noIso: true, camera: { yaw: 0.55, pitch: 0.36, dist: 3.4, ty: 0.32, tz: 0.05 }, zone: { leg: "both", m: ADD }, start: "pose", thumb: "ecarte",
    cues: [1, -1].map(function (s) { return { type: "pousse", on: ["serre", "ecarte"], p: [s * 0.21, 0.56, 0], dir: [-s, 0, 0], len: 0.1, dec: [s * 0.03, 0, 0] }; }),
    poses: { pose: neuf(10.5, 0), serre: neuf(9, 0), ecarte: neuf(9, -24) },
    steps: [step("serre", 1, "Serre le ballon", null, "up"), step("ecarte", 1.6, "Écarte les pieds", null, "up"), step("ecarte", 3, "Serre toujours", null, "hold"), step("serre", 1.4, "Ramène les pieds", null, "down"), step("pose", 1, "Relâche", null, "down")]
  });

  /* 10. Couché sur le côté, ballon entre les chevilles : les deux jambes montent */
  function duo(a) { return merge(lib.SIDE, { spine: [0, 7, 0], head: 0, LA: { ang: [172, -10, 0, 6] }, L: { ang: [4, 2.5 - a, 0, 0, 0] }, R: { ang: [4, 2.5 + a, 0, 0, 0] } }); }
  reg("Lever les deux jambes sur le côté, ballon serré", {
    sides: "blocks", sideWord: "côté", snapSideChange: true, noIso: true, tool: "ballAnkles", camera: { yaw: 0.05, pitch: 0.34, dist: 4.3, ty: 0.34, tx: -0.22 }, zone: { leg: "both", m: ADD, ep: ["obliques"], cote: "both" }, start: "bas", thumb: "haut",
    poses: { bas: duo(2), haut: duo(17) },
    steps: [step("haut", 1.5, "Monte les deux jambes", null, "up"), step("haut", 1.5, "Serre le ballon", null, "hold"), step("bas", 2.5, "Redescends lentement", null, "down")]
  });

  /* 11. Debout, la jambe revient contre l'élastique */
  function ramene(ab, fl) { return merge(HANCHES, { pelvis: { p: [-0.055, "auto", 0], r: [2, 0, 0] }, spine: [2, 0, 0], head: 0, R: { foot: { at: [-0.1, 0, 0.12], yaw: -4 } }, L: { ang: [fl, ab, 0, 3, 10] } }); }
  reg("Ramener la jambe contre l'élastique, debout", {
    sides: "blocks", sideWord: "jambe", noIso: true, bands: [["LA", [1.35, 0.12, 0.05]]], camera: { yaw: 0.2, pitch: 0.12, dist: 4.4, ty: 0.85, tx: 0.22 }, zone: { leg: "work", m: ADD }, start: "dehors", thumb: "dedans",
    poses: { dehors: ramene(24, 6), dedans: ramene(-10, 29) },
    steps: [step("dedans", 1.2, "Ramène la jambe", null, "up"), step("dedans", 0.8, "Tiens", null, "hold"), step("dehors", 3, "Retour lent, freine", null, "down")]
  });

  /* 12. À genoux, les deux genoux glissent */
  function ecart(o) {
    var P = pel(0, 0.066 + Math.sqrt(CU * CU - o * o), 0, [0, 0, 0]);
    return merge({ spine: [2, 0, 0], head: 0 }, HANCHES, deux(P, function (s) { return jambe(P, s, [s * (0.095 + o), 0.066, 0], [s * (0.095 + o), 0.06, -0.42], -50); }));
  }
  reg("À genoux, les genoux glissent", {
    noIso: true, props: ["floorTowel"], floorTowel: { follow: "L", deux: true, joint: "knee", w: 0.24, l: 0.34 }, camera: { yaw: 0.35, pitch: 0.2, dist: 3.6, ty: 0.55 }, zone: { leg: "both", m: ADD }, start: "serre", thumb: "ecarte",
    arc: ecart, poses: lib.arcs(ecart, { serre: 0.02, ecarte: 0.25 }),
    steps: [step("ecarte", 3, "Écarte en freinant", null, "down"), step("ecarte", 0.5, "Arrête-toi avant la douleur", null, "hold"), step("serre", 2, "Ramène les genoux", null, "up")]
  });

  /* 13. Fente, l'élastique tire le genou vers l'extérieur */
  function fente(y, k) { return merge(HANCHES, { pelvis: { p: [0, y, -0.02 + k * 0.02], r: [4, 0, 0] }, spine: [3, 0, 0], head: 0, L: { foot: { at: [0.1, 0, 0.46], yaw: 0, pole: [0, 0.05, 1] } }, R: { foot: { at: [-0.1, 0, -0.42], yaw: 0, lift: 52, pole: [0, -0.4, 1] } } }); }
  reg("Fente, élastique au genou", {
    sides: "blocks", sideWord: "jambe", noIso: true, bands: [["LK", [1.35, 0.5, 0.3]]], camera: { yaw: 0.62, pitch: 0.12, dist: 4.5, ty: 0.78, tx: 0.15, tz: 0.1 }, zone: { leg: "work", m: ["adducteurs", "quadriceps"] }, start: "haut", thumb: "bas",
    poses: { haut: fente(0.86, 0), bas: fente(0.56, 1) },
    steps: [step("bas", 2.4, "Descends, genou stable", null, "down"), step("bas", 0.8, "Résiste à l'élastique", null, "hold"), step("haut", 1.5, "Remonte", null, "up")]
  });

  /* ═════ ABDOS ET PSOAS ═════ */
  /* 14. Le couteau plié, ballon entre les genoux */
  function couteau(sp, fl, kn, arms) { return merge(DOS, { spine: [sp, 0, 0], head: sp * 0.3, L: { ang: [fl, 9, 0, kn, 0] }, R: { ang: [fl, 9, 0, kn, 0] } }, arms); }
  reg("Le couteau plié, ballon entre les genoux", {
    tool: "ballKnees", noIso: true, camera: { yaw: 1.2, pitch: 0.28, dist: 3.8, ty: 0.32, tz: 0.05 }, zone: { leg: "both", m: ["adducteurs", "flechisseurs_hanche"], ep: ["abdominaux"], cote: "both" }, start: "long", thumb: "plie",
    poses: { long: couteau(4, 14, 14, { LA: { ang: [150, 10, 0, 12] }, RA: { ang: [150, 10, 0, 12] } }), plie: couteau(48, 100, 104, { LA: { ang: [62, 14, 0, 6] }, RA: { ang: [62, 14, 0, 6] } }) },
    steps: [step("plie", 1.4, "Buste et genoux se rejoignent", null, "up"), step("plie", 0.6, "Serre le ballon", null, "hold"), step("long", 2.2, "Allonge-toi lentement", null, "down")]
  });

  /* 15. Abdos en diagonale */
  function temple(s) { return { hand: { at: [s * 0.1, 0.66, -0.15], sp: true, pole: [s, 0.15, 0.2] } }; }
  var TEMPES = { LA: temple(1), RA: temple(-1) };
  reg("Abdos en diagonale, coude vers le genou", {
    sides: "alternate", sideWord: "genou", noIso: true, camera: { yaw: 0.95, pitch: 0.34, dist: 3.4, ty: 0.3 }, zone: { ep: ["abdominaux", "obliques"], cote: "both" }, start: "pose", thumb: "croise",
    poses: { pose: merge(BR, TEMPES, { spine: [17, 0, 0], head: 4 }), croise: merge(BR, TEMPES, { spine: [38, 0, 30], head: 8, L: { ang: [104, 0, 0, 100, 0] } }) },
    steps: [step("croise", 1.4, "Coude vers le genou", null, "up"), step("croise", 0.6, "Souffle", null, "hold"), step("pose", 2, "Repose lentement", null, "down")]
  });

  /* 16. Debout, le genou monte contre l'élastique */
  function monte(fl, kn, an) { return merge(HANCHES, { pelvis: { p: [-0.05, "auto", 0], r: [2, 0, 0] }, spine: [3, 0, 0], head: 0, R: { foot: { at: [-0.1, 0, 0.12], yaw: -3 } }, L: { ang: [fl, 3, 0, kn, an] } }); }
  reg("Monter le genou contre l'élastique, debout", {
    sides: "blocks", sideWord: "jambe", noIso: true, bands: [["LA", [0.13, 0.12, -1.35]]], camera: { yaw: 1.15, pitch: 0.12, dist: 4.4, ty: 0.85, tz: -0.2 }, zone: { leg: "work", m: PSO }, start: "bas", thumb: "haut",
    poses: { bas: monte(-9, 22, 0), haut: monte(86, 92, 4) },
    steps: [step("haut", 1.2, "Monte le genou", null, "up"), step("haut", 0.8, "Tiens, dos droit", null, "hold"), step("bas", 2.6, "Retour lent, freine", null, "down")]
  });

  /* 17. Couché, élastique autour des pieds : une jambe s'allonge */
  reg("Marche couchée, élastique aux pieds", {
    sides: "alternate", sideWord: "jambe", noIso: true, bands: [["LF", "RF"]], camera: { yaw: 1.15, pitch: 0.3, dist: 3.7, ty: 0.32, tz: 0.15 }, zone: { leg: "both", m: PSO, ep: ["abdominaux"], cote: "both" }, start: "pret", thumb: "long",
    poses: { pret: merge(DOS, { L: { ang: [88, 1, 0, 88, 12] }, R: { ang: [88, 1, 0, 88, 12] } }), long: merge(DOS, { L: { ang: [22, 1, 0, 12, 12] }, R: { ang: [92, 1, 0, 92, 12] } }) },
    steps: [step("long", 2, "Allonge une jambe", null, "down"), step("long", 0.6, "Le dos reste à plat", null, "hold"), step("pret", 1.6, "Ramène le genou", null, "up")]
  });

  /* 18. L'arc tendu : bras et jambe opposés partent en arrière puis reviennent devant */
  function tendu(k) {   // k : 0 armé derrière, 1 ramené devant
    return { pelvis: { p: [-0.05, "auto", 0], r: [-4 + 6 * k, 0, 0] }, spine: [-10 + 26 * k, 0, -14 + 30 * k], head: 4 - 6 * k, R: { foot: { at: [-0.1, 0, 0.12], yaw: -4 } }, L: { ang: [-16 + 62 * k, 14 - 18 * k, 0, 32 - 22 * k, -10 + 6 * k] },
      RA: { ang: [-38 + 112 * k, 62 - 60 * k, 0, 10] }, LA: { ang: [30 - 44 * k, 34 - 10 * k, 0, 24] } };
  }
  reg("L'arc tendu, bras et jambe à l'élastique", {
    sides: "blocks", sideWord: "jambe", noIso: true, gripBand: true, bands: [["LA", [0.2, 0.12, -1.45]], ["RH", [-0.55, 1.5, -1.45]]], camera: { yaw: 1.0, pitch: 0.12, dist: 4.8, ty: 0.92, tz: -0.2 }, zone: { leg: "work", m: ["flechisseurs_hanche", "adducteurs"], ep: ["abdominaux", "obliques"], cote: "both" }, start: "arme", thumb: "arme",
    arc: tendu, poses: lib.arcs(tendu, { arme: 0, devant: 1 }),
    steps: [step("devant", 1.8, "Ramène bras et jambe", null, "up"), step("devant", 0.4, "Tiens", null, "hold"), step("arme", 2.8, "Repars en freinant", null, "down")]
  });

  /* 19. Tourner le buste contre l'élastique */
  function tourne(t) {
    var a = t * D, x = 0.53 * Math.sin(a), z = 0.53 * Math.cos(a), c = Math.cos(a), s = Math.sin(a), m = function (k) { return { hand: { at: [x + (k * 0.045 + 0.02) * c, 1.16, z - (k * 0.045 + 0.02) * s], pole: [k * c, -0.8, -k * s] } }; };
    return merge(STAND(0.17, 8), { pelvis: { p: [0, 0.88, 0], r: [3, t * 0.14, 0] }, spine: [2, 0, t * 0.62], head: 0, LA: m(1), RA: Object.assign(m(-1), { fing: [30, 24, 14, -16, 22, 1, 0], hold: { p: [0, -0.095, -0.012], n: [0, 0, 1], f: [-1, -0.45, 0], gap: 0 }, holdK: 1 }) });
  }
  reg("Tourner le buste contre l'élastique", {
    sides: "blocks", sideWord: "côté", labelSwap: true, noIso: true, gripBand: true, bands: [["LH", [1.25, 1.16, 0.25]]], camera: { yaw: 0.35, pitch: 0.16, dist: 4.4, ty: 1.02, tx: 0.2 }, zone: { ep: ["obliques", "abdominaux"], cote: "both" }, start: "pret", thumb: "fin",
    arc: tourne, poses: lib.arcs(tourne, { pret: 38, fin: -42 }),
    steps: [step("fin", 1.8, "Tourne le buste", null, "up"), step("fin", 0.8, "Tiens, bras tendus", null, "hold"), step("pret", 2.6, "Retour lent, freine", null, "down")]
  });

  /* ═════ CONTRÔLE ET RETOUR AU SPORT ═════ */
  function pasBras(l, r) { return { LA: { ang: [l, 30, 0, 36] }, RA: { ang: [r, 30, 0, 36] } }; }
  /* 20. Ski de fond sur une jambe */
  function ski(y, z, lean, l, r, L) { return merge({ pelvis: { p: [-0.05, y, z], r: [lean, 0, 0] }, spine: [lean * 0.5, 0, 0], head: -lean * 0.7, R: { foot: { at: [-0.09, 0, 0.12], yaw: 0, pole: [0, 0.05, 1] } }, L: { ang: L } }, pasBras(l, r)); }
  dyn("Ski de fond sur une jambe", { sides: "blocks", sideWord: "jambe", labelSwap: true, camera: { yaw: 1.15, pitch: 0.12, dist: 4.4, ty: 0.85 }, zone: { leg: "other", m: ["quadriceps", "moyen_fessier", "fessiers"] }, thumb: "arriere" }, [
    { p: ski(0.92, 0.02, 8, -30, 48, [50, 4, 0, 50, 8]), n: "avant", fin: "fin", d: 0.85, l: "La jambe passe devant", k: "up" },
    { p: ski(0.82, -0.04, 20, 14, 8, [12, 4, 0, 62, 8]), d: 0.45 },
    { p: ski(0.86, -0.02, 24, 62, -36, [-2, 5, 0, 34, -10]), n: "arriere", d: 0.45, l: "Puis glisse derrière", k: "down" },
    { p: ski(0.82, -0.04, 20, 14, 8, [12, 4, 0, 62, 8]), d: 0.4 }
  ]);

  /* 21. Passe de l'intérieur du pied, sans ballon */
  function passe(P, sp, tw, F, l, r) { return { pelvis: P, spine: [sp, 0, tw], head: -sp * 0.6, R: { foot: { at: [-0.1, 0, 0.12], yaw: -6, pole: [0, 0.05, 1] } }, L: { foot: { at: [F[0], F[1], F[2]], yaw: F[3], lift: F[4], sol: false, pole: [0.45, 0.05, 1] } }, LA: { ang: [l, 38, 0, 24] }, RA: { ang: [r, 40, 0, 24] } }; }
  dyn("Passe de l'intérieur du pied, sans ballon", { sides: "blocks", sideWord: "jambe", camera: { yaw: 0.6, pitch: 0.14, dist: 4.4, ty: 0.86 }, zone: { leg: "work", m: ["adducteurs", "flechisseurs_hanche"] }, thumb: "passe" }, [
    { p: passe({ p: [-0.05, 0.89, 0.01], r: [2, 0, 0] }, 4, 0, [0.12, 0.07, 0.02, 20, 14], 4, 14), n: "pret", fin: "fin", d: 1.2, l: "Reviens en équilibre", k: "down" },
    { p: passe({ p: [-0.05, 0.875, 0.01], r: [6, 0, 0] }, 8, -9, [0.16, 0.24, -0.4, 44, 42], 34, -18), n: "arme", d: 0.85, l: "Arme, pied ouvert", k: "down" },
    { p: passe({ p: [-0.05, 0.868, 0.02], r: [3, 0, 0] }, 8, 3, [0.11, 0.075, 0.14, 58, 8], 4, 10), d: 0.42 },
    { p: passe({ p: [-0.05, 0.89, 0.03], r: [-3, 0, 0] }, 6, 12, [0.02, 0.24, 0.66, 56, -16], -20, 40), n: "passe", d: 0.42, l: "Passe devant toi", k: "up" },
    { p: passe({ p: [-0.05, 0.89, 0.03], r: [-3, 0, 0] }, 6, 12, [0.022, 0.235, 0.65, 55, -15], -19, 39), n: "tenu", d: 0.7, l: "Tiens l'équilibre", k: "hold" }
  ]);

  /* 22. Grand pas de côté, freine, repousse */
  function cote(x, y, z, lean, inc, fx, fy, yaw, l, r, lr) { return { pelvis: { p: [x, y, z], r: [lean, 0, inc] }, spine: [lean * 0.5, 0, -inc], head: -lean * 0.6, L: { foot: { at: [fx, fy, 0.12], yaw: yaw, sol: fy < 0.01, pole: [0.35, 0.05, 1] } }, R: { foot: { at: [-0.12, 0, 0.12], yaw: -5, lift: lr || 0, pole: [-0.12, 0.05, 1] } }, LA: { ang: [l, 30, 0, 40] }, RA: { ang: [r, 30, 0, 40] } }; }
  dyn("Grand pas de côté, freine et repousse", { sides: "blocks", sideWord: "jambe", camera: { yaw: 0.28, pitch: 0.12, dist: 4.6, ty: 0.82, tx: 0.25 }, zone: { leg: "both", m: ["adducteurs", "quadriceps"] }, thumb: "frein" }, [
    { p: cote(0, 0.86, -0.03, 10, 0, 0.13, 0, 6, 22, 22), n: "pret", fin: "fin", d: 0.55, l: "Reviens au départ", k: "up" },
    { p: cote(0.14, 0.82, -0.05, 14, 0, 0.42, 0.1, 10, 10, 34), d: 0.34 },
    { p: cote(0.33, 0.77, -0.1, 20, 0, 0.72, 0, 14, 30, 30), d: 0.3 },
    { p: cote(0.44, 0.68, -0.17, 30, 0, 0.72, 0, 14, 48, 48), n: "frein", d: 0.36, l: "Grand pas, freine", k: "down" },
    { p: cote(0.44, 0.685, -0.165, 29, 0, 0.72, 0, 14, 47, 47), n: "tenu", d: 0.6, l: "Stable une seconde", k: "hold" },
    { p: cote(0.3, 0.8, -0.09, 16, 0, 0.6, 0.06, 10, 20, 34), d: 0.34, l: "Repousse", k: "up" },
    { p: cote(0.1, 0.85, -0.04, 11, 0, 0.26, 0.08, 7, 16, 30), d: 0.24 }
  ]);

  /* ═════ FICHES ═════ */
  function E(name, group, color, kit, reps, desc, cue, err, tip, stop) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: stop || GEN }; }
  var GEN = "Arrêt si la douleur à l'aine dépasse 2 sur 10, ou si elle est plus forte le lendemain.", ETIR = "Arrêt si ça pince à l'aine. On n'étire pas une douleur récente : demande à ton kiné.", TAP = ["un tapis"], EL = "un élastique attaché";
  var F = [
    E("Bascule à quatre pattes, une jambe sur le côté", "mobilite", 1, TAP, "10 répétitions par jambe",
      "À quatre pattes, tends une jambe sur le côté, le pied à plat. Recule doucement le bassin vers le talon de l'autre jambe, tiens 1 s, puis reviens.",
      "Le dos reste plat, c'est la hanche qui bouge.", "On ne tourne pas le bassin vers la jambe tendue.", "Plus facile : recule moins loin. Plus loin : écarte un peu plus le pied.", ETIR),
    E("La grenouille", "mobilite", 2, TAP, "8 répétitions",
      "Sur les avant-bras et les genoux, écarte les genoux, les pieds dans leur alignement. Recule le bassin vers les talons, respire 2 s, puis reviens.",
      "On recule jusqu'à sentir l'intérieur des cuisses, sans forcer.", "Le bas du dos ne se creuse pas.", "Plus facile : genoux moins écartés, un coussin dessous. Plus loin : reste 20 s en bas.", ETIR),
    E("Papillon assis, plantes de pieds collées", "mobilite", 1, TAP, "3 répétitions, tiens 15 s",
      "Assis, plantes de pieds l'une contre l'autre. Laisse les genoux descendre sur les côtés, tiens 15 s en respirant, puis remonte-les.",
      "Le dos reste droit, les genoux descendent avec leur poids.", "On ne fait pas rebondir les genoux.", "Plus facile : éloigne les pieds, ou assieds-toi sur un coussin.", ETIR),
    E("Hanches d'un côté à l'autre, assis", "mobilite", 1, TAP, "8 répétitions",
      "Assis, mains derrière toi, genoux pliés, pieds écartés. Laisse tomber les deux genoux d'un côté, puis de l'autre, sans décoller les pieds de leur place.",
      "Le mouvement est lent, les deux hanches tournent ensemble.", "Le buste ne se couche pas sur le côté.", "Plus facile : descends moins bas. Plus dur : garde les bras devant toi.", ETIR),
    E("Balancer la jambe sur le côté, face au mur", "mobilite", 1, ["un mur"], "15 répétitions par jambe",
      "Face au mur, mains posées dessus. Balance une jambe tendue sur le côté, puis fais-la passer devant l'autre jambe. Commence petit, puis agrandis le geste.",
      "Le bassin reste face au mur.", "On ne lance pas la jambe à fond dès le début.", "Plus facile : balance moins loin. C'est aussi un bon échauffement avant la course."),
    E("Grands cercles de hanche, debout", "mobilite", 1, ["un mur"], "8 répétitions par jambe",
      "Debout, une main au mur. Monte un genou devant toi, ouvre-le sur le côté, descends-le, puis recommence : le genou dessine un grand cercle.",
      "Le cercle est lent, le buste ne bouge pas.", "Le dos ne se penche pas pour agrandir le cercle.", "Plus facile : un cercle plus petit. Change de sens d'une série à l'autre."),
    E("Genou au sol, le bassin glisse sur le côté", "mobilite", 2, TAP, "10 répétitions par jambe",
      "Un genou au sol, l'autre pied posé sur le côté. Glisse le bassin vers ce pied, buste droit : ça s'ouvre à l'intérieur de la cuisse du genou au sol. Reviens.",
      "Le genou plié suit la pointe du pied.", "Le buste ne penche pas sur le côté.", "Plus facile : glisse moins loin. Mets un coussin sous le genou.", ETIR),
    E("Serrer le ballon entre les chevilles", "hanche", 1, ["un tapis", "un ballon"], "8 répétitions, tiens 10 s",
      "Allongé sur le dos, jambes tendues, un ballon entre les chevilles. Serre le ballon sans bouger, tiens 10 s en soufflant, puis relâche doucement.",
      "On monte la force petit à petit, en 2 à 3 s.", "On ne bloque pas la respiration.", "Trop sensible ? Serre moins fort, ou mets le ballon entre les genoux. Plus dur : serre plus fort."),
    E("Serrer le ballon, jambes en l'air", "hanche", 2, ["un tapis", "un ballon"], "10 répétitions",
      "Allongé sur le dos, hanches et genoux à angle droit, un ballon entre les genoux. Serre le ballon, puis écarte les pieds sans desserrer. Tiens 3 s, ramène les pieds.",
      "Le bas du dos reste posé au sol.", "Le ballon ne doit pas glisser quand les pieds s'écartent.", "Plus facile : garde les pieds immobiles et serre seulement."),
    E("Lever les deux jambes sur le côté, ballon serré", "hanche", 2, ["un tapis", "un ballon"], "8 répétitions par côté",
      "Allongé sur le côté, jambes tendues, un ballon entre les chevilles. Serre le ballon et monte les deux jambes ensemble, tiens, puis redescends lentement.",
      "Le corps reste bien aligné, de la tête aux pieds.", "Le bassin ne roule pas vers l'arrière.", "Plus facile : lève seulement la jambe du dessous. Plus dur : tiens 5 s en haut."),
    E("Ramener la jambe contre l'élastique, debout", "hanche", 2, [EL + " à un pied de meuble solide"], "12 répétitions par jambe",
      "Debout, l'élastique autour de la cheville te tire vers l'extérieur. Ramène la jambe devant l'autre, tiens, puis laisse-la repartir en freinant pendant 3 s.",
      "C'est le retour lent qui compte le plus.", "Le buste ne penche pas pour aider.", "Plus facile : un élastique léger, une main sur une chaise. Plus dur : un élastique plus fort."),
    E("À genoux, les genoux glissent", "hanche", 2, ["deux serviettes", "un sol lisse"], "8 répétitions",
      "À genoux, une serviette sous chaque genou. Laisse les genoux glisser vers l'extérieur en freinant, puis ramène-les en serrant.",
      "On descend lentement, buste droit.", "On ne se laisse pas glisser d'un coup.", "Plus facile : écarte peu, mains sur une chaise devant toi. Plus dur : descends un peu plus loin.", "Arrêt si la douleur à l'aine dépasse 2 sur 10, ou si ça tire d'un coup."),
    E("Fente, élastique au genou", "hanche", 2, [EL + " sur le côté"], "8 répétitions par jambe",
      "En position de fente, l'élastique tire le genou avant vers l'extérieur. Descends en gardant le genou au-dessus du pied, tiens, puis remonte.",
      "L'intérieur de la cuisse empêche le genou de partir.", "Le genou ne suit pas l'élastique.", "Plus facile : descends moins bas. Plus dur : un élastique plus fort."),
    E("Le couteau plié, ballon entre les genoux", "gainage", 3, ["un tapis", "un ballon"], "10 répétitions",
      "Allongé, bras derrière la tête, un ballon entre les genoux. Rapproche en même temps le buste et les genoux en serrant le ballon, puis allonge-toi lentement.",
      "On souffle en se pliant, on freine en s'allongeant.", "On ne tire pas sur la nuque.", "Plus facile : garde le buste au sol et ramène seulement les genoux."),
    E("Abdos en diagonale, coude vers le genou", "gainage", 2, TAP, "10 répétitions par côté",
      "Allongé, genoux pliés, mains derrière la tête. Enroule le buste en diagonale : le coude va vers le genou opposé, qui monte. Repose lentement, puis change de côté.",
      "C'est le ventre qui tire, pas les bras.", "On ne tire pas sur la tête.", "Plus facile : garde les pieds au sol. Plus dur : tiens 3 s en haut."),
    E("Monter le genou contre l'élastique, debout", "hanche", 2, [EL + " derrière toi, au ras du sol"], "12 répétitions par jambe",
      "Debout, dos au point d'attache, l'élastique autour de la cheville. Monte le genou à hauteur de hanche, tiens, puis redescends en freinant.",
      "Le dos reste droit, le bassin ne bascule pas.", "On ne se penche pas en arrière pour monter le genou.", "Plus facile : sans élastique, une main au mur. Plus dur : un élastique plus fort."),
    E("Marche couchée, élastique aux pieds", "hanche", 2, ["un tapis", "un petit élastique"], "10 répétitions par jambe",
      "Allongé, hanches et genoux à angle droit, un petit élastique autour des pieds. Allonge une jambe pendant que l'autre genou reste au-dessus de la hanche, puis reviens.",
      "Le bas du dos reste posé au sol.", "Le genou qui reste en haut ne suit pas l'autre.", "Plus facile : sans élastique, ou allonge moins la jambe."),
    E("L'arc tendu, bras et jambe à l'élastique", "hanche", 3, ["deux élastiques attachés derrière toi"], "8 répétitions par jambe",
      "Debout sur une jambe, un élastique à la cheville, l'autre dans la main opposée. Pars bras et jambe en arrière, comme un arc, puis ramène-les ensemble devant toi. Freine le retour.",
      "Le ventre relie le bras et la jambe : tout part ensemble.", "Le bas du dos ne se creuse pas d'un coup.", "Plus facile : seulement la jambe, l'autre main au mur. C'est le geste de la frappe, au ralenti."),
    E("Tourner le buste contre l'élastique", "gainage", 2, [EL + " à hauteur de poitrine"], "10 répétitions par côté",
      "Debout, pieds écartés, bras tendus devant toi, l'élastique sur le côté. Tourne le buste à l'opposé de l'attache, tiens, puis reviens en freinant.",
      "Le ventre tourne, les bras suivent.", "Les pieds et les genoux ne tournent pas.", "Plus facile : plie les coudes. Plus dur : éloigne-toi de l'attache."),
    E("Ski de fond sur une jambe", "hanche", 2, [], "15 répétitions par jambe",
      "Debout sur une jambe, l'autre balance d'avant en arrière avec les bras, comme en ski de fond. Le genou d'appui plie et se tend en rythme.",
      "Le genou d'appui reste au-dessus du pied.", "Le bassin ne tombe pas du côté de la jambe qui balance.", "Plus facile : une main sur une chaise. Plus dur : sur un coussin."),
    E("Passe de l'intérieur du pied, sans ballon", "hanche", 2, [], "10 répétitions par jambe",
      "Debout sur une jambe, arme l'autre en arrière, pied ouvert, puis passe-la devant toi comme pour une passe de l'intérieur du pied. Tiens l'équilibre, puis reviens.",
      "Commence au ralenti, accélère de séance en séance.", "Le genou d'appui ne rentre pas vers l'intérieur.", "Étape d'avant le ballon. Ensuite : petites passes au mur, puis passes plus longues avec ton kiné."),
    E("Grand pas de côté, freine et repousse", "hanche", 3, ["un espace dégagé"], "8 répétitions par jambe",
      "Fais un grand pas sur le côté, plie la jambe pour freiner, reste stable 1 s, puis repousse dans le pied pour revenir.",
      "Le genou plié reste au-dessus du pied, le buste reste face devant.", "Le buste ne penche pas du côté du pas.", "Plus facile : un pas plus court. Plus dur : plus vite, sans pause.")
  ];
  if (window.KineBiblio && KineBiblio.extend) KineBiblio.extend(F);
  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Bascule à quatre pattes, une jambe sur le côté": U("L'intérieur de la cuisse retrouve de la longueur en douceur.", ["Enjamber un muret", "Sortir de la voiture", "S'échauffer avant le sport"]),
    "La grenouille": U("Les deux hanches s'ouvrent ensemble.", ["S'accroupir bas", "Jouer au sol avec un enfant", "Monter à cheval"]),
    "Papillon assis, plantes de pieds collées": U("L'intérieur des cuisses se détend.", ["S'asseoir en tailleur", "Enfiler ses chaussures", "Se détendre après le sport"]),
    "Hanches d'un côté à l'autre, assis": U("Les hanches retrouvent leur rotation, dans les deux sens.", ["Se retourner vite", "Sortir de la voiture", "Changer de direction"]),
    "Balancer la jambe sur le côté, face au mur": U("La hanche s'échauffe avant l'effort.", ["S'échauffer avant un match", "Faire un pas de côté", "Enjamber un obstacle"]),
    "Grands cercles de hanche, debout": U("La hanche bouge dans toutes les directions, sur une jambe stable.", ["Enjamber une barrière", "Monter sur un vélo", "S'échauffer avant la course"]),
    "Genou au sol, le bassin glisse sur le côté": U("L'intérieur de la cuisse s'habitue à être étiré pendant que tu bouges.", ["Faire un grand pas de côté", "Jardiner", "Défendre au foot ou au basket"]),
    "Serrer le ballon entre les chevilles": U("L'intérieur des cuisses se réveille sans bouger : c'est la première étape quand l'aine est sensible.", ["Se retourner dans le lit", "Marcher vite", "Reprendre le sport"]),
    "Serrer le ballon, jambes en l'air": U("L'intérieur des cuisses et le ventre travaillent ensemble.", ["Monter à cheval", "Nager la brasse", "Courir"]),
    "Lever les deux jambes sur le côté, ballon serré": U("L'intérieur des cuisses et les côtés du ventre se renforcent en même temps.", ["Changer d'appui en courant", "Skier", "Sauter sur le côté"]),
    "Ramener la jambe contre l'élastique, debout": U("L'intérieur de la cuisse apprend à tirer, puis à freiner.", ["Faire une passe au foot", "Changer de direction", "Croiser les pas"]),
    "À genoux, les genoux glissent": U("L'intérieur des cuisses freine quand les jambes s'écartent.", ["Se rattraper sur un sol glissant", "Tacler", "Patiner"]),
    "Fente, élastique au genou": U("Le genou reste dans l'axe grâce à l'intérieur de la cuisse.", ["Monter les escaliers", "Freiner en courant", "Porter une charge"]),
    "Le couteau plié, ballon entre les genoux": U("Le ventre et l'intérieur des cuisses travaillent ensemble, comme dans une frappe.", ["Frapper dans un ballon", "Sortir du lit", "Sprinter"]),
    "Abdos en diagonale, coude vers le genou": U("Le ventre travaille en diagonale, comme quand on court.", ["Courir", "Frapper au foot", "Lancer"]),
    "Monter le genou contre l'élastique, debout": U("L'avant de la hanche devient plus fort pour monter la cuisse.", ["Monter les escaliers", "Sprinter", "Enjamber une haie"]),
    "Marche couchée, élastique aux pieds": U("L'avant de la hanche tient pendant que le ventre stabilise le dos.", ["Courir", "Monter une côte", "Lever la jambe pour s'habiller"]),
    "L'arc tendu, bras et jambe à l'élastique": U("Tout l'avant du corps travaille en chaîne, du bras à la jambe opposée.", ["Frapper dans un ballon", "Servir au tennis", "Lancer"]),
    "Tourner le buste contre l'élastique": U("Les côtés du ventre font tourner le buste et freinent le retour.", ["Lancer un ballon", "Jouer au tennis", "Passer un carton à quelqu'un"]),
    "Ski de fond sur une jambe": U("La hanche garde le bassin stable pendant que l'autre jambe balance.", ["Courir", "Shooter sans perdre l'équilibre", "Marcher sur un sol irrégulier"]),
    "Passe de l'intérieur du pied, sans ballon": U("L'aine se réhabitue au geste de la passe, sans choc.", ["Faire une passe au foot", "Dégager un objet du pied", "Reprendre l'entraînement"]),
    "Grand pas de côté, freine et repousse": U("L'intérieur des cuisses freine puis relance : c'est la base du changement de direction.", ["Défendre au foot ou au hand", "Éviter quelqu'un", "Jouer au tennis"])
  };
  var S = window.KineSources = window.KineSources || {}, SEUL = " (pas d'étude sur cet exercice seul)", P = "https://pmc.ncbi.nlm.nih.gov/articles/", TT = "https://www.tiktok.com/@";
  function src(l, t, u) { l.forEach(function (n) { S[n] = { t: t, u: u }; }); }
  src(["Balancer la jambe sur le côté, face au mur", "Grands cercles de hanche, debout", "Ramener la jambe contre l'élastique, debout", "Monter le genou contre l'élastique, debout", "Tourner le buste contre l'élastique", "L'arc tendu, bras et jambe à l'élastique"],
    "Mouvement du programme de rééducation des adducteurs de Serner et coll., 2020 (programme complet étudié, pas l'exercice seul)", P + "PMC6990618");
  src(["Serrer le ballon entre les chevilles", "Le couteau plié, ballon entre les genoux", "Ski de fond sur une jambe"], "Activité musculaire mesurée sur les exercices d'Hölmich : assez intense pour renforcer (21 footballeurs)", P + "PMC5455186");
  src(["Papillon assis, plantes de pieds collées", "Abdos en diagonale, coude vers le genou"], "Fait partie du protocole d'Hölmich modifié pour la douleur de l'aine (programme complet étudié, pas l'exercice seul)", P + "PMC5867683/");
  src(["Bascule à quatre pattes, une jambe sur le côté", "À genoux, les genoux glissent"], "Exercice d'une vidéo TikTok de Dr. Leada, kinésithérapeute" + SEUL, TT + "drmalekpt/video/7057365905029860654");
  src(["Fente, élastique au genou", "Genou au sol, le bassin glisse sur le côté", "Grand pas de côté, freine et repousse"], "Adapté d'une progression TikTok de harry.physio" + SEUL, TT + "harry.physio/video/7683615437631933718");
  src(["La grenouille"], "Étirement d'une vidéo TikTok de Squat University" + SEUL, TT + "squatuniversity/video/7634228106206678302");
  src(["Serrer le ballon, jambes en l'air"], "Exercice d'une vidéo TikTok de The Athletes Room" + SEUL, TT + "theathletesroomuk/video/7555809380810181910");
  src(["Hanches d'un côté à l'autre, assis", "Lever les deux jambes sur le côté, ballon serré", "Marche couchée, élastique aux pieds", "Passe de l'intérieur du pied, sans ballon"], "La force progressive et les gestes du sport sont le traitement le mieux étudié de la douleur de l'aine (Thorborg, 2023)" + SEUL, P + "PMC10569248/");

  /* Muscles en rouge : la même liste que le mode « Muscles », aussi sur les exercices déjà dans l'appli */
  var DEJA = {
    both: ["Serrage de ballon entre les genoux", "Pont avec ballon entre les genoux", "Écart assis, étirement des adducteurs", "Squat sumo", "Squat sumo lesté", "Squat sumo ballon au sol", "Le squat du cosaque", "Fente latérale", "Fente latérale lestée", "Fente latérale glissée", "Fente latérale avec toucher sol", "Bonds du patineur", "Fentes sautées", "Le pas du crabe", "Skater latéral sans saut", "Montées de genoux", "Squat sauté", "Saut en contrebas puis rebond (drop jump)"],
    work: ["Adduction couché sur le côté, jambe du dessous", "Fente basse, étirement du psoas", "Fente psoas dynamique", "Montée de genou assis", "La porte du saloon", "Abduction hanche debout", "Abduction debout, retour en 4 secondes", "Rotation de hanche vers l'extérieur à l'élastique, assis", "Rotation de hanche vers l'intérieur à l'élastique, assis", "Planche latérale avec levée de la jambe", "Hip thrust sur une jambe", "Squat bulgare", "Squat bulgare lesté"],
    other: ["Planche Copenhague", "Planche Copenhague genou", "Copenhague dynamique", "Copenhague dynamique genou", "Copenhague dynamique, descente en 4 secondes", "Avion sur une jambe", "Adduction de hanche à la poulie"]
  }, JAMBE = ["adducteurs", "flechisseurs_hanche", "rotateurs_hanche", "moyen_fessier", "fessiers", "quadriceps", "ischios"], TRONC = ["abdominaux", "obliques", "lombaires"];
  function rouge() {
    var KM = window.KineMuscles; if (!KM || !KM.plus || !KM.of) return;
    var DB = KineAvatar._def("Dead bug"), PC = KineAvatar._def("Pas croisés sur le côté");
    if (DB) { DB.zone = { ep: ["abdominaux", "obliques"], cote: "both" }; KM.plus("Dead bug", ["obliques"]); }   // de profil, seuls les côtés du ventre se voient
    if (PC) { PC.zone = { leg: "both", m: ["adducteurs", "moyen_fessier", "mollets"] }; KM.plus("Pas croisés sur le côté", ["adducteurs"]); }
    Object.keys(DEJA).forEach(function (c) { DEJA[c].forEach(function (n) {
      var d = KineAvatar._def(n), l = KM.of(n); if (!d || d.zone || !l) return;
      var m = l.filter(function (x) { return JAMBE.indexOf(x) >= 0; }), ep = l.filter(function (x) { return TRONC.indexOf(x) >= 0; });
      d.zone = { leg: c, m: m }; if (ep.length) { d.zone.ep = ep; d.zone.cote = "both"; }
    }); });
  }
  rouge();
  document.addEventListener("DOMContentLoaded", function () {
    rouge();
    if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k];
    ["Ramener la jambe contre l'élastique, debout", "Fente, élastique au genou", "Monter le genou contre l'élastique, debout", "Marche couchée, élastique aux pieds", "L'arc tendu, bras et jambe à l'élastique", "Tourner le buste contre l'élastique"].forEach(function (n) { var e = window.KineBiblio && KineBiblio.find(n); if (e) e.gear = "elastique"; });
  });
  window.KineAineEx = { names: F.map(function (f) { return f.name; }) };
})();
