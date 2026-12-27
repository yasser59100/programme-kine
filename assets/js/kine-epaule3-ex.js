/* ═══════════ KinéForce — bibliothèque de l'épaule, suite : coiffe, omoplate, stabilité et retour au sport ═══════════ */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, STAND = lib.STAND, FEET = lib.SUPINE_FEET;
  function reg(n, d) { KineAvatar.register(n, merge({ noIso: true }, d)); }
  function UN(d) { return merge({ sides: "blocks", sideWord: "bras", camFlip: true }, d); }
  var DOS = { pelvis: { p: [0, 0.135, 0], r: [-90, 0, 0] }, spine: [0, 0, 0], head: 0 };
  var REPOS = { ang: [2, 17, 0, 6] };
  function H(at, pole) { return { hand: { at: at, pole: pole } }; }
  function POSE(at, n, f, pole, fing) { return { hand: { at: [at[0] - n[0] * 0.04, at[1] - n[1] * 0.04, at[2] - n[2] * 0.04], pole: pole }, touche: { at: at, n: n, f: f, k: 0 }, fing: fing || [4, 6, 4, -12, 6, 4, 0] }; }
  function DEUX(x, y, z, p) { return { LA: H([x, y, z], p), RA: H([-x, y, z], [-p[0], p[1], p[2]]) }; }
  function deb(o, w) { return merge(STAND(w || 0.13, 6), { pelvis: { p: [0, "auto", 0], r: [0, 0, 0], dy: -0.012 } }, o); }

  /* ════════ COIFFE DES ROTATEURS ════════ */
  // 2. Le W à l'élastique
  // Rotation pure : le coude reste en E, l'avant-bras tourne de d0 vers d1 (t en degrés)
  function pivot(S, E, d0, d1, t) {
    var a = t * Math.PI / 180, h = E.map(function (e, i) { return e + 0.258 * (Math.cos(a) * d0[i] + Math.sin(a) * d1[i]); });
    return H(h, E.map(function (e, i) { return (e - (S[i] + h[i]) / 2) * 8; }));
  }
  function double(t) { var l = pivot([0.205, 1.42, 0], [0.297, 1.16, 0], [0, 0.08, 0.997], [1, 0, 0], t), h = l.hand; return deb({ LA: l, RA: H([-h.at[0], h.at[1], h.at[2]], [-h.pole[0], h.pole[1], h.pole[2]]) }); }
  reg("Le W à l'élastique", {
    bands: [["LH", "RH"]], camera: { yaw: 0.3, pitch: 0.12, dist: 2.6, ty: 1.25, keep: true }, start: "devant", thumb: "ouvert", rythme: "ouvre en 1 s, tiens, reviens en 3 s",
    arc: double, poses: lib.arcs(double, { devant: -22, ouvert: 48 }),
    steps: [step("ouvert", 1.2, "Ouvre les avant-bras", null, "up"), step("ouvert", 1.5, "Serre les omoplates", null, "hold"), step("devant", 2.5, "Retour lent", null, "down")]
  });

  // 3. Pas de côté, coude collé
  function pas(x, l, r) { return { pelvis: { p: [x, "auto", 0], r: [0, 0, 0], dy: -0.035 }, spine: [2, 0, 0], head: 0, L: { foot: { at: [l, 0, 0.12], yaw: 4 } }, R: { foot: { at: [r, 0, 0.12], yaw: -4 } }, LA: H([x + 0.27, 1.12, 0.27], [0.5, -1, -0.5]), RA: REPOS }; }
  reg("Pas de côté, coude collé", UN({
    bands: [["LH", [-0.95, 1.1, 0.27]]], camera: { yaw: 0.25, pitch: 0.12, dist: 3.6, ty: 0.95, tx: 0.05, keep: true }, start: "pres", thumb: "loin", rythme: "un pas, tiens 3 s, reviens",
    poses: { pres: pas(-0.08, 0.04, -0.2), ecart: pas(0.09, 0.34, -0.2), loin: pas(0.24, 0.36, 0.12) },
    steps: [step("ecart", 0.8, "Un pas sur le côté", null, "up"), step("loin", 0.7, "Ramène l'autre pied", null, "up"), step("loin", 3, "La main ne bouge pas", null, "hold"), step("ecart", 0.8, "Reviens", null, "down"), step("pres", 0.7, "Doucement", null, "down")]
  }));

  // 4. Rotations couché, bras en croix
  function croix(t) { return merge(DOS, FEET, { LA: pivot([0.206, 0.135, -0.49], [0.473, 0.066, -0.49], [0, 1, 0], [0, 0, 1], t), RA: H([-0.31, 0.05, 0.0], [-1, 0.4, 0]) }); }
  reg("Rotations couché, bras en croix", UN({
    load: "L", camera: { yaw: 1.4, pitch: 0.45, dist: 2.7, ty: 0.2, tz: -0.35, tx: 0.1, keep: true }, start: "haut", thumb: "arriere", rythme: "lent dans les deux sens",
    arc: croix, poses: lib.arcs(croix, { haut: 0, avant: 45, arriere: -58 }),
    steps: [step("avant", 1.6, "La main va vers les pieds", null, "down"), step("arriere", 2.8, "Puis vers la tête", null, "up"), step("haut", 1.6, "Reviens au milieu", null, "down")]
  }));

  // 5. Rotation interne à 90 degrés
  function arme(t) { return deb({ LA: pivot([0.205, 1.43, 0], [0.475, 1.43, 0.05], [0, 0, 1], [0, 1, 0], t), RA: REPOS }); }
  reg("Rotation interne à 90° à l'élastique", UN({
    bands: [["LH", [0.5, 1.75, -0.95]]], camera: { yaw: 1.3, pitch: 0.12, dist: 2.7, ty: 1.4, tz: 0, keep: true }, start: "haut", thumb: "bas", rythme: "descends en 1 s, remonte en 3 s",
    arc: arme, poses: lib.arcs(arme, { haut: 88, bas: 0 }),
    steps: [step("bas", 1.2, "L'avant-bras descend", null, "up"), step("bas", 1, "Tiens", null, "hold"), step("haut", 2.5, "Retour lent", null, "down")]
  }));

  // 6. Diagonale vers le haut : dégainer une épée
  // le bras reste presque tendu : la main garde sa distance à l'épaule
  function diag(h, p, tw) { return deb({ spine: [2, 0, tw], LA: H(h, p), RA: REPOS }); }
  var DIAG0 = lib.fil([diag([0.03, 1.08, 0.36], [1, -0.15, 0.15], -8), diag([0.24, 1.42, 0.5], [0.9, -0.7, 0], 0), diag([0.56, 1.86, 0.06], [0.7, -0.5, -0.4], 8)]);
  function DIAG(t) {
    var q = DIAG0(t), S = [0.205, 1.42, 0], h = q.LA.hand.at, d = h.map(function (v, i) { return v - S[i]; }), n = 0.522 / Math.hypot(d[0], d[1], d[2]);
    return merge(q, { LA: H(S.map(function (v, i) { return v + d[i] * n; }), q.LA.hand.pole) });
  }
  reg("Diagonale vers le haut à l'élastique", UN({
    bands: [["LH", [-0.45, 0.35, 0.75]]], camera: { yaw: 0.35, pitch: 0.1, dist: 3.5, ty: 1.25, tx: 0.05, keep: true }, start: "bas", thumb: "haut", rythme: "monte en 2 s, redescends en 3 s",
    arc: DIAG, poses: lib.arcs(DIAG, { bas: 0, mi: 1, haut: 2 }),
    steps: [step("haut", 2, "Dégaine l'épée, main haute", null, "up"), step("haut", 0.8, "Tiens", null, "hold"), step("bas", 2.8, "Retour lent vers la hanche opposée", null, "down")]
  }));

  // 7. Diagonale vers le bas : attacher sa ceinture
  reg("Diagonale vers le bas à l'élastique", UN({
    bands: [["LH", [0.95, 1.95, 0.25]]], camera: { yaw: 0.25, pitch: 0.1, dist: 3.5, ty: 1.3, tx: 0.1, keep: true }, start: "haut", thumb: "bas", rythme: "descends en 2 s, remonte en 3 s",
    arc: DIAG, poses: lib.arcs(DIAG, { bas: 0, mi: 1, haut: 2 }),
    steps: [step("bas", 2, "Tire vers la hanche opposée", null, "up"), step("bas", 0.8, "Tiens", null, "hold"), step("haut", 2.8, "Retour lent jusqu'en haut", null, "down")]
  }));

  // 8. Haut les mains
  reg("Haut les mains à l'élastique", {
    gripBand: true, bands: [["LH", [0.2, 0.75, 1.05]], ["RH", [-0.2, 0.75, 1.05]]], camera: { yaw: 0.95, pitch: 0.1, dist: 4.5, ty: 1.0, tz: 0.15 }, start: "bas", thumb: "haut", rythme: "monte en 1 s, redescends en 3 s",
    poses: { bas: merge(deb(DEUX(0.24, 0.86, 0.5, [0.7, -0.2, -0.8]), 0.15), { pelvis: { p: [0, 0.8, -0.14], r: [38, 0, 0] }, spine: [2, 0, 0], head: -14 }), haut: deb(DEUX(0.48, 1.5, 0.06, [0.5, -1, -0.5]), 0.15) },
    steps: [step("haut", 1.3, "Redresse-toi, mains hautes", null, "up"), step("haut", 1.2, "Omoplates serrées", null, "hold"), step("bas", 2.5, "Retour lent", null, "down")]
  });

  // 9. L'oiseau, buste penché
  function oiseau(x, y, z) { return merge(deb(DEUX(x, y, z, [0.3, 1, -0.3]), 0.14), { pelvis: { p: [0, 0.8, -0.16], r: [58, 0, 0] }, spine: [2, 0, 0], head: -14 }); }
  function AILES(k) { var h = lib.arcBras([0.2, 1.055, 0.275], [0.24, 0.535, 0.31], [0.7, 1.09, 0.32], k); return oiseau(h[0], h[1], h[2]); }
  reg("L'oiseau, buste penché", {
    load: "both", camera: { yaw: 0.75, pitch: 0.14, dist: 4.3, ty: 0.8 }, start: "bas", thumb: "haut", rythme: "monte en 1 s, redescends en 3 s",
    arc: AILES, poses: lib.arcs(AILES, { bas: 0, haut: 1 }),
    steps: [step("haut", 1.3, "Ouvre les ailes", null, "up"), step("haut", 0.8, "Tiens", null, "hold"), step("bas", 2.5, "Descente lente", null, "down")]
  });

  /* ════════ OMOPLATE ════════ */
  // 10. Tirage bras tendus vers les hanches
  function TIRE(k) { var h = lib.arcBras([0.205, 1.42, 0], [0.23, 1.33, 0.53], [0.31, 0.91, -0.08], k); return deb(DEUX(h[0], h[1], h[2], [0.6 - 0.1 * k, -1 + k, -k])); }
  reg("Bras tendus vers les hanches à l'élastique", {
    gripBand: true, bands: [["LH", [0.16, 1.5, 1.05]], ["RH", [-0.16, 1.5, 1.05]]], camera: { yaw: 1.15, pitch: 0.1, dist: 3.1, ty: 1.25, tz: 0.1, keep: true }, start: "devant", thumb: "bas", rythme: "tire en 1 s, reviens en 3 s",
    arc: TIRE, poses: lib.arcs(TIRE, { devant: 0, bas: 1 }),
    steps: [step("bas", 1.5, "Bras tendus vers les hanches", null, "up"), step("bas", 1.5, "Omoplates en arrière", null, "hold"), step("devant", 2.5, "Retour lent", null, "down")]
  });

  // 11. Le grand câlin
  reg("Le grand câlin à l'élastique", {
    gripBand: true, bands: [["LH", [0.85, 1.3, -0.95]], ["RH", [-0.85, 1.3, -0.95]]], camera: { yaw: 0.65, pitch: 0.18, dist: 3.0, ty: 1.3, tz: -0.1, keep: true }, start: "ouvert", thumb: "serre", rythme: "serre en 1 s, ouvre en 3 s",
    poses: { ouvert: deb({ spine: [2, 0, 0], LA: H([0.62, 1.25, 0.16], [0.6, -0.4, -0.8]), RA: H([-0.62, 1.25, 0.16], [-0.6, -0.4, -0.8]) }), serre: deb({ spine: [7, 0, 0], head: -4, curve: 0.3, LA: H([0.13, 1.32, 0.47], [1, 0, 0.1]), RA: H([-0.13, 1.32, 0.47], [-1, 0, 0.1]) }) },
    steps: [step("serre", 1.3, "Fais un grand câlin", null, "up"), step("serre", 1.5, "Pousse encore un peu", null, "hold"), step("ouvert", 2.5, "Retour lent", null, "down")]
  });

  // 12. Les avant-bras montent sur le mur
  function murs(y, x) { var m = function (s) { return POSE([s * x, y, 0.549], [0, 0, 1], [0, 1, 0], [s * 0.6, -1, 0]); }; return deb({ pelvis: { p: [0, "auto", 0.22], r: [0, 0, 0], dy: -0.006 }, spine: [2, 0, 0], L: { foot: { at: [0.12, 0, 0.3], yaw: 4 } }, R: { foot: { at: [-0.12, 0, 0.02], yaw: -4 } }, LA: m(1), RA: m(-1) }); }
  reg("Avant-bras qui montent sur le mur", {
    props: ["wall"], bands: [["LH", "RH"]], camera: { yaw: 2.35, pitch: 0.12, dist: 4.3, ty: 1.2, tz: 0.1 }, start: "bas", thumb: "haut", rythme: "monte en 2 s, redescends en 3 s",
    poses: { bas: murs(1.6, 0.22), haut: murs(1.89, 0.27) },
    steps: [step("haut", 2, "Glisse vers le haut", null, "up"), step("haut", 1, "Pousse dans le mur", null, "hold"), step("bas", 2.5, "Redescends", null, "down")]
  });

  // 13. L'horloge au mur
  function horloge(x, y) { return deb({ pelvis: { p: [0, "auto", 0.12], r: [0, 0, 0], dy: -0.006 }, spine: [4, 0, 0], L: { foot: { at: [0.13, 0, 0.2], yaw: 4 } }, R: { foot: { at: [-0.13, 0, 0.2], yaw: -4 } },
    LA: POSE([x, y, 0.549], [0, 0, 1], [0.1, 1, 0], [0.7, -1, -0.2]), RA: POSE([-0.18, 1.4, 0.55], [0, 0, 1], [-0.1, 1, 0], [-0.7, -1, -0.2]) }); }
  reg("L'horloge au mur", UN({
    props: ["wall"], bands: [["LH", "RH"]], camera: { yaw: 2.6, pitch: 0.12, dist: 4.3, ty: 1.15, tz: 0.1 }, start: "centre", thumb: "midi", rythme: "une heure par seconde",
    poses: { centre: horloge(0.16, 1.4), midi: horloge(0.2, 1.72), trois: horloge(0.48, 1.42), cinq: horloge(0.36, 1.16) },
    steps: [step("midi", 1, "Midi", null, "up"), step("centre", 1, "Reviens au centre", null, "down"), step("trois", 1, "Sur le côté", null, "up"), step("centre", 1, "Reviens au centre", null, "down"), step("cinq", 1, "Vers le bas", null, "up"), step("centre", 1, "Reviens au centre", null, "down")]
  }));

  // 14. Démarrer la tondeuse
  reg("Démarrer la tondeuse à l'élastique", UN({
    gripBand: true, bands: [["LH", [-0.35, 0.3, 0.85]]], camera: { yaw: 1.85, pitch: 0.16, dist: 4.0, ty: 0.95 }, start: "bas", thumb: "haut", rythme: "tire en 1 s, reviens en 3 s",
    poses: { bas: merge(deb({ LA: H([0.02, 0.77, 0.48], [0.8, 0, -0.8]), RA: REPOS }, 0.17), { pelvis: { p: [0, 0.79, -0.15], r: [40, 0, 0] }, spine: [4, 0, -16], head: -10 }), haut: merge(deb({ LA: H([0.33, 1.16, 0.12], [0.3, -0.3, -1]), RA: REPOS }, 0.17), { spine: [0, 0, 18], head: 0 }) },
    steps: [step("haut", 1.2, "Tire et redresse-toi", null, "up"), step("haut", 1, "Omoplate en arrière", null, "hold"), step("bas", 2.5, "Retour lent", null, "down")]
  }));

  /* ════════ STABILITÉ ET RETOUR AU SPORT ════════ */
  // 15. À quatre pattes, la main glisse
  function patte(z, pz, r) { return { pelvis: { p: [0, 0.506, pz], r: [r, 0, 0] }, spine: [0, 0, 0], head: -6, L: { ang: [r, 3, 0, 90, -60] }, R: { ang: [r, 3, 0, 90, -60] }, LA: H([0.2, 0.047, z], [0.6, 0.4, -0.7]), RA: H([-0.2, 0.047, 0.5], [-0.6, 0.4, -0.7]) }; }
  reg("À quatre pattes, la main glisse", UN({
    camera: { yaw: 1.0, pitch: 0.28, dist: 3.8, ty: 0.4, tz: 0.15 }, start: "pret", thumb: "loin", rythme: "glisse en 2 s, reviens en 2 s",
    poses: { pret: patte(0.5, 0, 80), loin: patte(0.86, 0, 88) },
    steps: [step("loin", 2, "Glisse la main devant", null, "down"), step("loin", 0.8, "L'autre bras porte", null, "hold"), step("pret", 2, "Ramène-la", null, "up")]
  }));

  // 16. Ange en planche latérale
  var PL = KineAvatar._def("Side plank sur genoux");
  if (PL) {
    var haut = function (a) { return merge(PL.poses.hold, { RA: { ang: a } }); };
    var ANGL = lib.fil([haut([0, 16, 0, 6]), haut([0, 88, 0, 4]), haut([20, 150, 0, 6])]);
    reg("L'ange en planche latérale", {
      sides: "blocks", sideWord: "bras", labelSwap: true, camera: { yaw: 0.15, pitch: 0.2, dist: 4.1, ty: 0.5, tx: 0.15 }, start: "bas", thumb: "mi", rythme: "monte en 2 s, redescends en 2 s",
      arc: ANGL, poses: lib.arcs(ANGL, { bas: 0, mi: 1, haut: 2 }),
      steps: [step("haut", 2.4, "Le bras se lève au-dessus de la tête", null, "up"), step("bas", 2.4, "Reviens le long du corps", null, "down")]
    });
  }

  // 17. Dribbler contre le mur, bras levé
  // La balle quitte la paume, touche le mur (face à z 0,559), puis revient : p = paume, b = centre de la balle
  function dribble(p, b) {
    return deb({ pelvis: { p: [0, "auto", 0.06], r: [0, 0, 0], dy: -0.006 }, L: { foot: { at: [0.13, 0, 0.06], yaw: 4 } }, R: { foot: { at: [-0.13, 0, 0.22], yaw: -4 } }, balle: [0.29, 1.76, b],
      LA: { hand: { at: [0.29, 1.7, p - 0.03], pole: [0.8, -1, 0.1] }, touche: { at: [0.29, 1.76, p], n: [0, 0, 1], f: [0, 1, 0.12] }, fing: [18, 22, 14, -30, 14, 4, 0] }, RA: REPOS });
  }
  reg("Dribbler contre le mur, bras levé", UN({
    timed: { seconds: 20 }, props: ["wall", "tball"], camera: { yaw: 1.95, pitch: 0.1, dist: 3.3, ty: 1.35, tz: 0.2 }, start: "pret", thumb: "mur", rythme: "petits rebonds rapides",
    poses: { pret: dribble(0.36, 0.401), pousse: dribble(0.405, 0.447), mur: dribble(0.375, 0.526) },
    steps: [step("pousse", 0.2, "Petits rebonds rapides", null, "up"), step("mur", 0.2, "Petits rebonds rapides", null, "up"), step("pret", 0.2, "Petits rebonds rapides", null, "down")]
  }));

  // 18. Pompe explosive contre le mur
  var PM = KineAvatar._def("Pompes contre le mur");
  if (PM) {
    var mains = function (k) { var m = function (s) { return { hand: { at: [s * 0.27, 1.27, 0.42], pole: [s * 0.7, -0.3, -0.7] }, touche: { tk: k, saut: 0.055, at: [s * 0.27, 1.31, 0.559], n: [0, 0, 1], f: [0, 1, 0], k: 0 }, fing: [4, 6, 4, -14, 6, 4, 0] }; }; return { LA: m(1), RA: m(-1) }; };
    reg("Pompe explosive contre le mur", {
      props: ["wall"], camera: merge(PM.camera, {}), start: "haut", thumb: "vol", rythme: "amortis, puis pousse fort",
      poses: { haut: merge(PM.poses.up, mains(1)), bas: merge(PM.poses.down, mains(1)), vol: merge(PM.poses.up, { pelvis: { p: [0, 0.9, -0.21], r: [8, 0, 0] } }, mains(0)) },
      steps: [step("bas", 0.7, "Amortis avec les bras", null, "down"), step("haut", 0.3, "Pousse fort", null, "up"), step("vol", 0.25, "Les mains décollent", null, "up"), step("haut", 0.35, "Reprends contact", null, "down")]
    });
  }

  // 19. Planche, la main glisse sur le côté
  var PT = KineAvatar._def("Toucher d'épaule en planche");
  if (PT) {
    reg("Planche, la main glisse sur le côté", UN({
      bands: [["LH", "RH"]], camera: { yaw: 0.8, pitch: 0.3, dist: 4.1, ty: 0.35, tz: 0 }, start: "pret", thumb: "loin", rythme: "écarte en 1 s, reviens en 1 s",
      poses: { pret: merge(PT.poses.hold, {}), loin: merge(PT.poses.hold, { LA: { hand: { at: [0.42, 0.0202, 0.42], pole: [0.6, 0.3, -0.7] } } }) },
      steps: [step("loin", 1, "La main glisse sur le côté", null, "down"), step("loin", 0.5, "Le bassin ne bouge pas", null, "hold"), step("pret", 1, "Reviens", null, "up")]
    }));
  }
})();
