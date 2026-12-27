/* ═══════════ KinéForce — bibliothèque de l'épaule, variantes : isométrique, rapide, alterné ═══════════ */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, STAND = lib.STAND, FEET = lib.SUPINE_FEET;
  function reg(n, d) { KineAvatar.register(n, merge({ noIso: true }, d)); }
  function UN(d) { return merge({ sides: "blocks", sideWord: "bras", camFlip: true }, d); }
  var DOS = { pelvis: { p: [0, 0.135, 0], r: [-90, 0, 0] }, spine: [0, 0, 0], head: 0 };
  var REPOS = { ang: [2, 17, 0, 6] }, POING = [84, 101, 68, -7, 46, 0];
  function H(at, pole) { return { hand: { at: at, pole: pole } }; }
  function deb(o, x, z) { x = x || 0; z = z || 0; return merge(STAND(0.13, 6), { pelvis: { p: [x, "auto", z], r: [0, 0, 0], dy: -0.012 }, L: { foot: { at: [x + 0.13, 0, z + 0.12], yaw: 6 } }, R: { foot: { at: [x - 0.13, 0, z + 0.12], yaw: -6 } } }, o); }
  // Coude placé en E, avant-bras de direction d : le coude reste exactement où on le met
  function bras(S, E, d, fing) {
    var n = 0.258 / Math.hypot(d[0], d[1], d[2]), h = E.map(function (e, i) { return e + d[i] * n; });
    return merge(H(h, E.map(function (e, i) { return (e - (S[i] + h[i]) / 2) * 8; })), fing ? { fing: fing } : {});
  }
  function tour(S, E, d0, d1, t) { var a = t * Math.PI / 180; return bras(S, E, d0.map(function (v, i) { return v * Math.cos(a) + d1[i] * Math.sin(a); })); }
  function droit(L) { return function (t) { var i = Math.max(0, Math.min(L.length - 2, Math.floor(t))); return lib.fil([L[i], L[i + 1]])(t - i); }; }   // en ligne droite d'une pose à l'autre : la main ne dépasse jamais le mur
  // Trois temps : la main approche et se pose, elle pousse (flèche et ondes), elle relâche et s'écarte
  function TENU(l1, l2) { return [step("pose", 1, l1, null, "up"), step("pousse", 0.6, l2, null, "up"), step("pousse", 5, l2, null, "hold"), step("pose", 0.6, "Relâche doucement", null, "down"), step("loin", 0.9, "Relâche doucement", null, "down")]; }
  function POUSSE(p, dir, dec, len) { return [{ type: "pousse", on: ["pousse"], p: p, dir: dir, dec: dec, len: len }]; }

  /* ════════ ISOMÉTRIQUE : on pousse, rien ne bouge ════════ */
  // 1. Dos de la main contre le mur
  function dosMain(x, p) { return deb({ RA: { hand: { at: [x + 0.03, 1.13, 0.27], pole: p || [-0.12, -1, -1.02] }, touche: { at: [x, 1.14, 0.3], n: [1, 0, 0], f: [0, 0, 1], k: 0 }, fing: [4, 6, 4, -12, 6, 4, 0] }, LA: REPOS }, -0.25); }
  var MUR1 = droit([dosMain(-0.4, [-0.62, -1, -0.7]), dosMain(-0.558), dosMain(-0.562)]);
  reg("Pousser le dos de la main contre le mur", UN({
    labelSwap: true, props: ["wallSide"], wallSideX: -0.62, cues: POUSSE([-0.592, 1.14, 0.3], [-1, 0, 0], [0, 0.13, 0]), camera: { yaw: -0.1, pitch: 0.1, dist: 2.3, ty: 1.22, tx: -0.33, tz: 0.1, keep: true }, start: "loin", thumb: "pousse", rythme: "pousse 5 s, relâche 2 s",
    arc: MUR1, poses: lib.arcs(MUR1, { loin: 0, pose: 1, pousse: 2 }), steps: TENU("Pose le dos de la main sur le mur", "Pousse vers le mur, rien ne bouge")
  }));
  // 2. Coude contre le mur, sur le côté
  function coudeCote(x, e) { e = e || 0; return deb({ RA: bras([-0.475 + e, 1.42, 0], [x + e, 1.15, 0.01], [0.12, 0.06, 1], POING), LA: REPOS }, -0.27 + e); }
  var MUR2 = droit([coudeCote(-0.545, 0.12), coudeCote(-0.545), coudeCote(-0.548)]);
  reg("Pousser le coude contre le mur, sur le côté", UN({
    labelSwap: true, props: ["wallSide"], wallSideX: -0.62, cues: POUSSE([-0.592, 1.15, 0.01], [-1, 0, 0], [0, -0.12, 0]), camera: { yaw: -0.1, pitch: 0.08, dist: 2.3, ty: 1.22, tx: -0.33, keep: true }, start: "loin", thumb: "pousse", rythme: "pousse 5 s, relâche 2 s",
    arc: MUR2, poses: lib.arcs(MUR2, { loin: 0, pose: 1, pousse: 2 }), steps: TENU("Pose le coude sur le mur", "Pousse le coude vers le mur, rien ne bouge")
  }));
  // 3. Coude contre le mur, derrière
  function coudeDos(z, x) { return deb({ LA: bras([0.205, 1.42, -0.37], [x || 0.25, 1.165, z], [0, 0.05, 1], POING), RA: REPOS }, 0, -0.37); }
  var MUR3 = droit([coudeDos(-0.37, 0.3), coudeDos(-0.508), coudeDos(-0.512)]);
  reg("Pousser le coude contre le mur, derrière", UN({
    props: ["wallBack"], cues: POUSSE([0.235, 1.165, -0.557], [0, 0, -1], [0, -0.12, 0]), camera: { yaw: 1.67, pitch: 0.08, dist: 2.3, ty: 1.22, tz: -0.3, keep: true }, start: "loin", thumb: "pousse", rythme: "pousse 5 s, relâche 2 s",
    arc: MUR3, poses: lib.arcs(MUR3, { loin: 0, pose: 1, pousse: 2 }), steps: TENU("Pose le coude sur le mur", "Pousse le coude en arrière, rien ne bouge")
  }));
  // 4. Main contre le ventre
  function ventre(h, y) { return deb({ LA: { hand: { at: [0.06, 1.1, 0.2], pole: [1, -0.35, 0.35] }, touche: { peau: { x: 0.03, y: y, z: 1 }, h: h, f: [-1, 0.05, 0], k: 0 }, fing: [6, 8, 6, -14, 8, 4, 0] }, RA: REPOS }); }
  reg("Pousser la main contre le ventre", UN({
    cues: POUSSE([0.03, 1.19, 0.16], [0, 0, -1], [0, -0.13, 0]), camera: { yaw: -0.95, pitch: 0.12, dist: 2.2, ty: 1.2, tz: 0.1, keep: true }, start: "loin", thumb: "pousse", rythme: "appuie 5 s, relâche 2 s",
    poses: { loin: ventre(0.16, 0.17), pose: ventre(0.012, 0.17), pousse: ventre(0.008, 0.17) }, steps: TENU("Pose la main sur le ventre", "Appuie la main vers le ventre")
  }));
  // 5. Bras tenu à mi-hauteur
  reg("Tenir le bras à mi-hauteur", UN({
    load: "L", camera: { yaw: -0.7, pitch: 0.1, dist: 2.9, ty: 1.3, tx: 0.1, keep: true }, start: "bas", thumb: "tenu", rythme: "monte en 2 s, tiens 10 s, redescends en 3 s",
    poses: { bas: deb({ LA: { ang: [12, 14, 0, 6] }, RA: REPOS }), tenu: deb({ LA: { ang: [62, 38, 0, 5] }, RA: REPOS }) },
    steps: [step("tenu", 2, "Lève le bras, un peu sur le côté", null, "up"), step("tenu", 10, "Tiens sans bouger", null, "hold"), step("bas", 3, "Redescends doucement", null, "down")]
  }));

  /* ════════ RAPIDE : petits gestes, l'épaule stabilise ════════ */
  var SE = [0.205, 1.42, 0], CO = [0.295, 1.159, 0.0];
  function vite(a, b, l) { return [step(a, 0.25, l, null, "up"), step(b, 0.25, l, null, "down")]; }
  // 6. Petites rotations rapides, coude au corps
  function rot(t) { return deb({ LA: tour(SE, CO, [0, 0, 1], [1, 0, 0], t), RA: REPOS }); }
  reg("Petites rotations rapides à l'élastique", UN({
    timed: { seconds: 20 }, bands: [["LH", [-0.85, 1.13, 0.27]]], camera: { yaw: 0.3, pitch: 0.25, dist: 2.6, ty: 1.25, keep: true }, start: "dedans", thumb: "dehors", rythme: "petit et rapide",
    arc: rot, poses: lib.arcs(rot, { dedans: 4, dehors: 32 }), steps: vite("dehors", "dedans", "Petit et rapide, coude au corps")
  }));
  // 7. Petites rotations rapides, bras levé
  function haut(t) { return deb({ LA: tour(SE, [0.468, 1.42, 0.08], [0, 0, 1], [0, 1, 0], t), RA: REPOS }); }
  reg("Rotations rapides, coude levé, à l'élastique", UN({
    timed: { seconds: 20 }, bands: [["LH", [0.5, 1.4, 0.98]]], camera: { yaw: 1.95, pitch: 0.1, dist: 2.7, ty: 1.4, keep: true }, start: "bas", thumb: "haut", rythme: "petit et rapide",
    arc: haut, poses: lib.arcs(haut, { bas: 48, haut: 82 }), steps: vite("haut", "bas", "Petit et rapide, coude immobile")
  }));
  // 8. Petits gestes rapides, bras vers le plafond
  function plaf(x, z) { return merge(DOS, FEET, { LA: H([0.21 + x, 0.69, -0.49 + z], [1, 0, 0.4]), RA: H([-0.31, 0.05, 0.0], [-1, 0.4, 0]) }); }
  reg("Petits gestes rapides, bras vers le plafond", UN({
    timed: { seconds: 20 }, load: "L", camera: { yaw: 1.0, pitch: 0.35, dist: 3.5, ty: 0.38, tz: -0.2 }, start: "a", thumb: "a", rythme: "petit et rapide",
    poses: { a: plaf(0, 0.08), b: plaf(0, -0.08), c: plaf(0.08, 0), d: plaf(-0.08, 0) },
    steps: [step("b", 0.25, "Vers la tête, vers les pieds", null, "up"), step("a", 0.25, "Vers la tête, vers les pieds", null, "down"), step("b", 0.25, "Vers la tête, vers les pieds", null, "up"), step("a", 0.25, "Vers la tête, vers les pieds", null, "down"),
      step("c", 0.25, "Dehors, dedans", null, "up"), step("d", 0.25, "Dehors, dedans", null, "down"), step("c", 0.25, "Dehors, dedans", null, "up"), step("d", 0.25, "Dehors, dedans", null, "down")]
  }));

  /* ════════ ALTERNÉ : un bras, puis l'autre ════════ */
  // 9. Ciseaux des bras tendus
  function cis(l, r) { return deb({ LA: H([0.19, l, 0.56], [0.7, -1, 0]), RA: H([-0.19, r, 0.56], [-0.7, -1, 0]) }); }
  reg("Ciseaux rapides des bras à l'élastique", {
    timed: { seconds: 20 }, bands: [["LH", "RH"]], camera: { yaw: 1.1, pitch: 0.1, dist: 2.8, ty: 1.35, tz: 0.1, keep: true }, start: "a", thumb: "a", rythme: "petit et rapide",
    poses: { a: cis(1.5, 1.32), b: cis(1.32, 1.5) }, steps: [step("b", 0.3, "Un bras monte, l'autre descend", null, "up"), step("a", 0.3, "Un bras monte, l'autre descend", null, "up")]
  });
  // 10. Ouvrir un bras, puis l'autre
  function mir(p) { return { hand: { at: [-p.hand.at[0], p.hand.at[1], p.hand.at[2]], pole: [-p.hand.pole[0], p.hand.pole[1], p.hand.pole[2]] } }; }
  function ouvre(a, b) { var f = function (t) { return tour(SE, CO, [0, 0, 1], [1, 0, 0], t); }; return deb({ LA: f(a), RA: mir(f(b)) }); }
  function SEUL(t) { return ouvre(-4 + Math.max(0, t), -4 + Math.max(0, -t)); }
  reg("Ouvrir un bras puis l'autre à l'élastique", {
    timed: { seconds: 30 }, bands: [["LH", "RH"]], camera: { yaw: 0.25, pitch: 0.25, dist: 2.6, ty: 1.25, keep: true }, start: "milieu", thumb: "g", rythme: "un bras, puis l'autre",
    arc: SEUL, poses: lib.arcs(SEUL, { milieu: 0, g: 46, d: -46 }),
    steps: [step("g", 0.5, "Ouvre la main gauche", null, "up"), step("milieu", 0.5, "Reviens", null, "down"), step("d", 0.5, "Ouvre la main droite", null, "up"), step("milieu", 0.5, "Reviens", null, "down")]
  });
  // 11. Coups de poing alternés
  function boxe(l, r, tw) {
    var g = [[0.27, 1.3, 0.24], [1, -0.7, -0.2]], p = [[0.12, 1.4, 0.66], [1, -0.5, 0]], L = l ? p : g, R = r ? p : g;
    return deb({ spine: [2, 0, tw], pelvis: { p: [0, "auto", 0.02], r: [0, 0, 0], dy: -0.03 }, L: { foot: { at: [0.14, 0, 0.26], yaw: 8 } }, R: { foot: { at: [-0.14, 0, -0.04], yaw: -14 } }, LA: H(L[0], L[1]), RA: H([-R[0][0], R[0][1], R[0][2]], [-R[1][0], R[1][1], R[1][2]]) });
  }
  reg("Coups de poing alternés à l'élastique", {
    gripBand: true, timed: { seconds: 30 }, bands: [["LH", [0.8, 1.3, -0.95]], ["RH", [-0.8, 1.3, -0.95]]], camera: { yaw: 0.8, pitch: 0.12, dist: 3.1, ty: 1.3, keep: true }, start: "garde", thumb: "g", rythme: "un bras, puis l'autre",
    poses: { garde: boxe(0, 0, 0), g: boxe(1, 0, -8), d: boxe(0, 1, 8) },
    steps: [step("g", 0.4, "Pousse à gauche", null, "up"), step("garde", 0.45, "Freine le retour", null, "down"), step("d", 0.4, "Pousse à droite", null, "up"), step("garde", 0.45, "Freine le retour", null, "down")]
  });
  // 12. Toucher l'épaule, genoux décollés
  var OU = KineAvatar._def("Marche de l'ours");
  if (OU) {
    var hold = merge(OU.poses.hold, { pelvis: { p: [0, 0.545, -0.02], r: [84, 0, 0] }, L: { foot: { at: [0.17, 0, -0.4], yaw: 0, lift: 75, pole: [0.1, 0, 1] } }, R: { foot: { at: [-0.17, 0, -0.4], yaw: 0, lift: 75, pole: [-0.1, 0, 1] } } });
    reg("Toucher l'épaule, genoux décollés", {
      timed: { seconds: 30 }, sides: "alternate", camera: { yaw: 0.8, pitch: 0.22, dist: 3.7, ty: 0.4, tz: 0.1 }, start: "pret", thumb: "touche", rythme: "un bras, puis l'autre, sans balancer",
      poses: { pret: merge(hold, {}), leve: merge(hold, { LA: H([0.1, 0.27, 0.58], [1, -0.2, 0.2]) }), touche: merge(hold, { LA: H([-0.08, 0.475, 0.585], [1, -0.6, 0.5]) }) },
      steps: [step("leve", 0.45, "Décolle une main", null, "up"), step("touche", 0.45, "Touche l'épaule opposée", null, "up"), step("leve", 0.4, "Reviens", null, "down"), step("pret", 0.4, "Repose sans bruit", null, "down")]
    });
  }
})();
