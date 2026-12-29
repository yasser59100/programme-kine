/* ═══════════ KinéForce — arthrose de la hanche : soulager, retrouver l'amplitude, se lever, marcher, enjamber ═══════════
   Base : recommandation JOSPT 2025 (exercice individualisé), programme NEMEX (Ageberg 2010) et essais en circuit. Mouvements redessinés avec Yass. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib || !KineAvatar.flux || !window.KineBiblio || !KineBiblio.extend) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step;
  function reg(n, d) { if (!KineAvatar.supports(n)) KineAvatar.register(n, d); }
  function dyn(n, d, K) { if (KineAvatar.supports(n)) return; d.poses = { x: K[0].p }; d.steps = [step("x", 1, "x", null, "up")]; d.start = "x"; reg(n, d); KineAvatar.flux(n, K); }
  function Z(m) { return { leg: "work", m: m }; }
  function blocs(x) { return Object.assign({ sides: "blocks", sideWord: "jambe", noIso: true, camFlip: true }, x); }
  // Mains posées sur le haut du dossier d'une chaise placée devant soi, dossier vers soi
  var ZC = 0.44, CHAISE = { props: ["chair"], chair: { z: ZC + 0.56 } };
  function dossier(s) { return { hand: { at: [s * 0.17, 0.95, ZC - 0.05], pole: [s * 0.7, -0.6, -0.6] }, touche: { at: [s * 0.17, 0.896, ZC], n: [0, -1, 0], f: [-s * 0.15, 0, 1], box: [0, 0.788, ZC, 0.25, 0.106, 0.018] } }; }
  var DOS = { LA: dossier(1), RA: dossier(-1) };
  // Charge tenue à deux mains devant la poitrine
  var GOB = { LA: { hand: { at: [0.12, 0.45, 0.32], pole: [1, -0.7, -0.1], sp: true } }, RA: { hand: { at: [-0.12, 0.45, 0.32], pole: [-1, -0.7, -0.1], sp: true }, fing: [30, 24, 14, -16, 22, 1, 0], hold: { p: [0, -0.056, -0.017], n: [0, 0, 1], f: [-1, 0.6, 0], gap: 0 }, holdK: 1 } };

  /* ═════ SOULAGER ET ASSOUPLIR ═════ */
  /* 1 et 2. Debout sur la marche, une main au mur : l'autre jambe pend dans le vide et se balance */
  function pend(f) { return { pelvis: { p: [-0.09, "auto", 0], r: [1, 0, -3] }, spine: [2, 3, 0], head: 0, R: { foot: { at: [-0.16, 0.18, 0.12], yaw: -2 } }, L: { ang: [f, 9, 0, 6, -12] }, LA: { ang: [4, 14, 0, 14] }, RA: lib.surMurCote(1.22, 0.16) }; }
  function pendule(n, x) {
    dyn(n, blocs(Object.assign({ props: ["step", "wallSide"], stepAt: { x: -0.25, z: 0.05, along: "z" }, rythme: "tout doux, comme un pendule", camera: { yaw: 0.5, pitch: 0.14, dist: 5.6, ty: 0.86, keep: true }, zone: { leg: "other", m: ["moyen_fessier"] }, thumb: "avant" }, x)), [
      { p: pend(-9), n: "arriere", fin: "fin", d: 1, l: "Puis vers l'arrière", k: "down" }, { p: pend(15), n: "avant", d: 1, l: "Laisse aller devant", k: "up" }]);
  }
  pendule("Jambe suspendue au bord de la marche");
  pendule("Jambe suspendue, cheville lestée", { lest: true });

  /* 3. À plat ventre, genoux pliés : les pieds s'écartent, les hanches tournent */
  function ventre(r) { return { pelvis: { p: [0, 0.137, 0], r: [86.5, 0, 0] }, spine: [0, 0, 0], head: -12, L: { ang: [0, 4, r, 90, 0] }, R: { ang: [0, 4, r, 90, 0] }, LA: { hand: { at: [0.42, 0.06, 0.78], pole: [1, -0.3, -0.3] } }, RA: { hand: { at: [-0.42, 0.06, 0.78], pole: [-1, -0.3, -0.3] } } }; }
  reg("Pieds qui s'écartent, à plat ventre", {
    noIso: true, rythme: "tiens 3 s", camera: { yaw: 2.85, pitch: 0.5, dist: 3.5, ty: 0.24, tz: 0 }, zone: { leg: "both", m: ["rotateurs_hanche"] }, start: "droit", thumb: "ouvert",
    poses: { droit: ventre(0), ouvert: ventre(-28) },
    steps: [step("ouvert", 2, "Laisse les pieds s'écarter", null, "down"), step("ouvert", 3, "Tiens, sans forcer", null, "hold"), step("droit", 2, "Remonte les pieds", null, "up")]
  });

  /* 4. Au bord d'un banc, un genou tenu contre soi, l'autre jambe pend */
  // Les mains tiennent le haut du tibia, une de chaque côté du genou droit : la gauche en dedans, la droite en dehors, doigts par-dessus
  function genouTenu(s) { return { hand: { at: [s > 0 ? 0.03 : -0.24, 0.98, s > 0 ? -0.15 : -0.2], pole: [s, 0, -0.3] }, touche: { tk: 1, peau: { j: "R", u: s > 0 ? 1.27 : 1.2, a: s > 0 ? -55 : 58 }, h: 0.004, monde: 1, f: [-s, 0.6, 0.1], k: 0 }, fing: [30, 32, 24, -20, 14, 4, 0] }; }
  function bord(f, k) { return { pelvis: { p: [0, 0.57, -0.1], r: [-90, 0, 0] }, spine: [0, 0, 0], head: 0, L: { ang: [f, 3, 0, k, 0] }, R: { ang: [112, 2, 0, 118, 0] }, LA: genouTenu(1), RA: genouTenu(-1) }; }
  reg("Cuisse dans le vide, au bord du lit", blocs({
    props: ["bench"], bench: { x: 0, z: -0.62 }, rythme: "20 s par tenue", camera: { yaw: 1.25, pitch: 0.2, dist: 4, ty: 0.55, tz: -0.2 }, zone: Z(["flechisseurs_hanche"]), start: "haut", thumb: "bas",
    poses: { haut: bord(22, 62), bas: bord(-8, 62) },
    steps: [step("bas", 3, "Laisse pendre la jambe", null, "down"), step("bas", 20, "Tiens, respire", null, "hold"), step("haut", 2.5, "Remonte doucement", null, "up")]
  }));

  /* 5. Se lever en s'aidant des mains sur les cuisses */
  function cuisse(s, u) { return { hand: { at: [s * 0.17, 0.7, -0.06], pole: [s, 0.2, -0.6] }, touche: { peau: { j: s > 0 ? "L" : "R", u: u, a: 14 }, h: 0.004, monde: 1, f: [0, -0.3, 1], k: 0 }, fing: [10, 12, 8, -20, 8, 4, 0] }; }
  function chaise(y, z, r, sp, hd, u) { function s(q) { return { foot: { at: [q * 0.14, 0, 0.08], yaw: q * 6 } }; } return { pelvis: { p: [0, y, z], r: [r, 0, 0] }, spine: [sp, 0, 0], head: hd, L: s(1), R: s(-1), LA: cuisse(1, u), RA: cuisse(-1, u) }; }
  reg("Assis-debout, mains en appui sur les cuisses", {
    noIso: true, props: ["chair"], rythme: "lève-toi en 2 s, redescends en 3 s", camera: { yaw: 1.1, dist: 5, ty: 0.74, keep: true }, zone: { leg: "both", m: ["quadriceps", "fessiers"] }, start: "assis", thumb: "penche",
    poses: { assis: chaise(0.53, -0.36, 0, 6, 0, 0.6), penche: chaise(0.55, -0.3, 33, 8, -20, 0.72), monte: chaise(0.76, -0.17, 26, 6, -16, 0.6), debout: chaise("auto", -0.02, 0, 2, 0, 0.3) },
    steps: [step("penche", 0.9, "Penche-toi en avant", null, "up"), step("monte", 0.8, "Pousse sur tes cuisses", null, "up"), step("debout", 0.8, "Redresse-toi", null, "up"), step("monte", 1.1, "Redescends lentement", null, "down"), step("penche", 1.1, "Redescends lentement", null, "down"), step("assis", 0.9, "Assis", null, "down")]
  });

  /* ═════ TENDRE ET TOURNER LA HANCHE, DEBOUT ═════ */
  /* 6. Jambe en arrière, mains sur le dossier */
  function recule(f, k, M, z) { return merge({ pelvis: { p: [-0.05, "auto", z || 0], r: [7, 0, 0] }, spine: [3, 0, 0], head: -5, L: { ang: [f, 3, 0, k, 4] }, R: { foot: { at: [-0.1, 0, 0.08], yaw: -3 } } }, M); }
  var STEPS_RECULE = [step("arriere", 1.4, "Pousse en arrière", null, "up"), step("arriere", 1.5, "Tiens, fesse serrée", null, "hold"), step("devant", 2.6, "Reviens lentement", null, "down")];
  reg("Jambe en arrière, mains sur un dossier", blocs(Object.assign({ camFlip: "dos", rythme: "tiens 2 s, reviens en 3 s", camera: { yaw: 1.75, dist: 5, ty: 0.79, tz: 0.12, keep: true }, zone: Z(["fessiers", "ischios"]), start: "devant", thumb: "arriere",
    poses: { devant: recule(5, 6, DOS), arriere: recule(-15, 6, DOS) }, steps: STEPS_RECULE }, CHAISE)));
  /* 7. Même geste, un élastique accroché devant tire la cheville */
  reg("Jambe en arrière contre l'élastique", blocs({ props: ["wall"], bands: [["LA", [0.1, 0.1, 0.55]]], camFlip: "dos", rythme: "tiens 2 s, reviens en 3 s", camera: { yaw: 1.75, dist: 5, ty: 0.79, tz: 0.05, keep: true }, zone: Z(["fessiers", "ischios"]), start: "devant", thumb: "arriere",
    poses: { devant: recule(5, 6, lib.WALL_HANDS, 0.04), arriere: recule(-15, 6, lib.WALL_HANDS, 0.04) }, steps: STEPS_RECULE }));

  /* 8. Sur une jambe, le bassin tourne autour de la hanche d'appui, qui reste au-dessus du pied */
  function pivote(y) { var a = y * Math.PI / 180; return merge({ pelvis: { p: [0.105 - 0.095 * Math.cos(a), 0.905, 0.095 * Math.sin(a)], r: [3, y, 0] }, spine: [2, 0, -y * 0.95], head: 0, L: { foot: { at: [0.1, 0, 0.12], yaw: 0, pole: [0, 0.05, 1] } }, R: { ang: [30, 4, 0, 78, 4] } }, DOS); }
  dyn("Tourner le bassin sur une jambe, mains sur un dossier", blocs(Object.assign({ rythme: "2 s de chaque côté", camFlip: "dos", camera: { yaw: 2.3, pitch: 0.2, dist: 5, ty: 0.79, tz: 0.1, keep: true }, zone: Z(["rotateurs_hanche", "moyen_fessier"]), thumb: "dehors" }, CHAISE)), [
    { p: pivote(-22), n: "dedans", fin: "fin", d: 1.5, l: "Tourne vers l'appui", k: "down" }, { p: pivote(-22), d: 0.5 }, { p: pivote(22), n: "dehors", d: 1.5, l: "Tourne de l'autre côté", k: "up" }, { p: pivote(22), d: 0.5 }]);

  /* ═════ MARCHER, ENJAMBER, MONTER ═════ */
  /* 9 et 10. Enjamber un obstacle, puis revenir */
  function enjambe(P, L, lr) { return { pelvis: { p: [P[0], P[1], P[2]], r: [P[3] || 2, 0, 0] }, spine: [2, 0, 0], head: 0, L: { foot: { at: [0.1, L[0], L[1]], yaw: 0, lift: L[2], sol: false, pole: [0, 0.05, 1] } }, R: { foot: { at: [-0.1, 0, 0.1], yaw: -3, lift: lr || 0, pole: [0, 0.05, 1] } }, LA: { ang: [8, 16, 0, 24] }, RA: lib.surMurCote(1.18, 0.2) }; }
  function enjamber(n, x) {
    dyn(n, blocs(Object.assign({ props: ["planche", "wallSide"], planche: { x: 0.12, z: 0.4, w: 0.34, h: 0.17, d: 0.4 }, rythme: "2 s à l'aller, 2 s au retour", camera: { yaw: 1.05, pitch: 0.16, dist: 4.9, ty: 0.72, tz: 0.15, keep: true }, zone: Z(["flechisseurs_hanche", "quadriceps"]), thumb: "haut" }, x)), [
      { p: enjambe([-0.02, 0.918, 0.0], [0, 0.1, 0]), n: "depart", fin: "fin", d: 0.45, l: "Repose derrière", k: "down" },
      { p: enjambe([-0.055, 0.918, 0.0], [0.24, 0.14, 12]), d: 0.45 },
      { p: enjambe([-0.055, 0.918, 0.02], [0.32, 0.36, 6]), n: "haut", d: 0.45, l: "Monte le genou", k: "up" },
      { p: enjambe([-0.04, 0.91, 0.08], [0.25, 0.64, 0]), d: 0.4 },
      { p: enjambe([0, 0.88, 0.2, 3], [0, 0.72, 0], 16), n: "devant", d: 0.45, l: "Pose devant", k: "down" },
      { p: enjambe([0, 0.88, 0.2, 3], [0, 0.72, 0], 16), d: 0.35 },
      { p: enjambe([-0.04, 0.91, 0.08], [0.25, 0.64, 0]), d: 0.45 },
      { p: enjambe([-0.055, 0.918, 0.02], [0.32, 0.36, 6]), n: "retour", d: 0.4, l: "Repasse au-dessus", k: "up" },
      { p: enjambe([-0.055, 0.918, 0.0], [0.24, 0.14, 12]), d: 0.45 }]);
  }
  enjamber("Enjamber un obstacle, une main au mur");
  enjamber("Enjamber un obstacle, cheville lestée", { lest: true });

  /* 11 et 12. Sur la jambe d'appui : l'autre pied touche la marche, puis part loin derrière */
  function passe(P, R, b, ll) { return { pelvis: { p: [P[0], P[1], P[2]], r: [P[3], 0, 0] }, spine: [P[3] * 0.4, 0, 0], head: -P[3] * 0.8, L: { foot: { at: [0.1, 0, 0.12], yaw: 0, lift: ll || 0, pole: [0, 0.05, 1] } }, R: { foot: { at: [-0.1, R[0], R[1]], yaw: 0, lift: R[2], sol: false, pole: [0, 0.05, 1] } }, LA: { ang: b[0] }, RA: { ang: b[1] } }; }
  function marche(n, bras, x) {
    dyn(n, blocs(Object.assign({ props: ["step"], stepAt: { z: 0.56 }, rythme: "1 à 2 s dans chaque sens", camera: { yaw: 1.2, pitch: 0.14, dist: 5, ty: 0.76, tz: 0.08, keep: true }, zone: Z(["fessiers", "quadriceps", "moyen_fessier"]), thumb: "derriere" }, x)), [
      { p: passe([0.03, 0.9, 0.05, 3], [0.18, 0.54, 0], bras(0)), n: "marche", fin: "fin", d: 0.5, l: "Pose sur la marche", k: "up" },
      { p: passe([0.03, 0.9, 0.05, 3], [0.18, 0.54, 0], bras(0)), d: 0.45 },
      { p: passe([0.05, 0.905, 0.02, 3], [0.3, 0.32, 8], bras(0.35)), d: 0.4 },
      { p: passe([0.05, 0.905, 0, 5], [0.14, -0.12, 30], bras(0.6)), d: 0.4 },
      { p: passe([0.02, 0.8, -0.08, 12], [0, -0.52, 48], bras(1)), n: "derriere", d: 0.55, l: "Loin derrière, plie", k: "down" },
      { p: passe([0.02, 0.73, -0.1, 14], [0, -0.52, 52], bras(1)), n: "bas", d: 0.5, l: "Loin derrière, plie", k: "down" },
      { p: passe([0.03, 0.84, -0.05, 9], [0.04, -0.42, 44], bras(0.8)), d: 0.5 },
      { p: passe([0.05, 0.905, 0, 4], [0.16, -0.06, 26], bras(0.5)), d: 0.4 },
      { p: passe([0.05, 0.905, 0.02, 3], [0.3, 0.34, 8], bras(0.2)), n: "passe", d: 0.4, l: "Remonte et avance", k: "up" }]);
  }
  marche("Pied sur la marche, puis loin derrière", function (t) { return [[22 - 38 * t, 13, 0, 40], [-12 + 40 * t, 13, 0, 40]]; });
  marche("Marche puis loin derrière, deux haltères", function (t) { return [[4 + 8 * t, 15, 0, 6], [4 + 8 * t, 15, 0, 6]]; }, { load: "both", loadKind: "dumbbell" });

  /* ═════ SE LEVER AVEC UNE CHARGE ═════ */
  function leve(y, z, r, sp, hd, l, d) { return merge({ pelvis: { p: [0, y, z], r: [r, 0, 0] }, spine: [sp, 0, 0], head: hd, L: { foot: { at: l, yaw: 4 } }, R: { foot: { at: d, yaw: -4 } } }, GOB); }
  function kb(n, l, r, x) {
    reg(n, Object.assign({ noIso: true, props: ["chair"], load: "L", loadKind: "kettlebell", rythme: "lève-toi en 2 s, redescends en 3 s", camera: { yaw: 1.05, dist: 5, ty: 0.75, keep: true }, start: "assis", thumb: "penche",
      poses: { assis: leve(0.53, -0.36, 0, 4, 0, l, r), penche: leve(0.55, -0.3, 30, 3, -20, l, r), debout: leve("auto", -0.01, 0, 1, 0, l, r) },
      steps: [step("penche", 0.9, "Penche-toi en avant", null, "up"), step("debout", 1.3, "Lève-toi", null, "up"), step("penche", 3, "Redescends en 3 s", null, "down"), step("assis", 0.9, "Assis", null, "down")] }, x));
  }
  kb("Assis-debout avec une kettlebell", [0.14, 0, 0.1], [-0.14, 0, 0.1], { zone: { leg: "both", m: ["fessiers", "quadriceps"] } });
  kb("Assis-debout, un pied devant, avec une kettlebell", [0.12, 0, -0.02], [-0.12, 0, 0.24], blocs({ zone: Z(["fessiers", "quadriceps"]) }));

  /* ═════ FICHES ═════ */
  var STOP = "Une gêne jusqu'à 5 sur 10 est acceptée si elle est redevenue comme d'habitude le lendemain. Au-delà, arrête et allège la prochaine séance.";
  var DOUX = "Arrête si une douleur vive ou un blocage apparaît dans l'aine. L'étirement doit rester confortable.";
  function E(name, group, color, kit, reps, desc, cue, err, tip, gear, stop) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: stop || STOP, gear: gear || null }; }
  var F = [
    E("Jambe suspendue au bord de la marche", "mobilite", 1, ["une marche solide", "un mur ou une rampe"], "20 balancés par jambe",
      "Debout au bord d'une marche, une main au mur. Laisse pendre l'autre jambe dans le vide, bien lourde, et laisse-la se balancer un peu d'avant en arrière.",
      "La jambe est lourde et détendue : c'est elle qui se laisse porter.", "On ne lance pas la jambe.", "Plus facile : de tout petits balancés. Plus dur : un lest à la cheville.", null, DOUX),
    E("Jambe suspendue, cheville lestée", "mobilite", 1, ["une marche solide", "un mur ou une rampe", "un lest de cheville léger"], "20 balancés par jambe",
      "Même position, un lest léger à la cheville de la jambe qui pend. Le poids tire doucement la jambe vers le bas pendant qu'elle se balance.",
      "Relâche la hanche et laisse le poids travailler.", "On ne penche pas le buste du côté du lest.", "Plus facile : sans lest. Commence à 1 kg, monte seulement si c'est agréable.", null, DOUX),
    E("Pieds qui s'écartent, à plat ventre", "mobilite", 1, ["un tapis"], "10 répétitions",
      "À plat ventre, genoux serrés et pliés à angle droit. Laisse les deux pieds s'écarter vers l'extérieur, tiens 3 secondes, puis ramène-les.",
      "Les genoux restent au sol, ce sont les cuisses qui tournent.", "Le bassin ne se soulève pas d'un côté.", "Plus facile : un coussin sous le ventre, petite amplitude. Plus dur : tiens 10 secondes.", null, DOUX),
    E("Cuisse dans le vide, au bord du lit", "mobilite", 1, ["un lit ferme ou un banc"], "3 fois 20 secondes par jambe",
      "Allongé sur le dos, les fesses au bord du lit. Tiens un genou contre toi à deux mains et laisse l'autre cuisse descendre dans le vide. Respire et tiens 20 secondes.",
      "Le bas du dos reste à plat sur le lit.", "On ne creuse pas le dos pour descendre plus bas.", "Plus facile : pose le pied sur un tabouret. Plus loin : plie un peu plus le genou qui pend.", null, DOUX),
    E("Assis-debout, mains en appui sur les cuisses", "genou", 1, ["une chaise stable"], "10 répétitions",
      "Assis au bord de la chaise, mains sur les cuisses. Penche-toi en avant, pousse sur tes cuisses et dans tes pieds pour te lever, puis rassieds-toi lentement.",
      "Le nez passe au-dessus des orteils avant de pousser.", "On ne se laisse pas tomber sur la chaise.", "Plus facile : une chaise plus haute. Plus dur : pousse de moins en moins avec les mains, puis sans les mains."),
    E("Jambe en arrière, mains sur un dossier", "hanche", 1, ["une chaise stable"], "10 répétitions par jambe",
      "Debout, les mains sur le dossier d'une chaise. Pousse une jambe tendue en arrière en serrant la fesse, tiens 2 secondes, puis reviens lentement.",
      "Petit mouvement, fesse serrée, buste immobile.", "On ne creuse pas le bas du dos pour monter plus haut.", "Plus facile : garde la pointe du pied au sol. Plus dur : contre un élastique."),
    E("Jambe en arrière contre l'élastique", "hanche", 2, ["un élastique", "un point fixe solide au ras du sol", "un mur"], "10 répétitions par jambe",
      "Face au mur, mains en appui, l'élastique accroché devant toi au ras du sol et passé à la cheville. Pousse la jambe tendue en arrière, tiens 2 secondes, puis reviens en freinant.",
      "Le retour est lent : retiens l'élastique.", "Le buste ne plonge pas vers le mur.", "Plus facile : un élastique léger. Plus dur : un élastique plus fort, retour en 4 secondes.", "elastique"),
    E("Tourner le bassin sur une jambe, mains sur un dossier", "hanche", 2, ["une chaise stable"], "8 allers-retours par jambe",
      "Debout sur une jambe, genou souple, mains sur le dossier. Tourne le bassin d'un côté puis de l'autre, lentement, autour de la hanche d'appui.",
      "Le pied et le genou d'appui regardent toujours devant.", "Le pied d'appui ne pivote pas au sol.", "Plus facile : la pointe de l'autre pied reste au sol. Plus dur : une seule main sur le dossier."),
    E("Enjamber un obstacle, une main au mur", "hanche", 2, ["un obstacle bas et léger (une boîte à chaussures)", "un mur"], "10 allers-retours par jambe",
      "Debout, une main au mur, l'obstacle devant toi. Monte le genou, passe le pied par-dessus, pose-le devant, puis repasse en arrière par le même chemin.",
      "Monte le genou droit devant toi.", "La jambe ne tourne pas sur le côté pour éviter l'obstacle.", "Plus facile : un objet plus bas. Plus dur : un objet plus haut, ou un lest à la cheville."),
    E("Enjamber un obstacle, cheville lestée", "hanche", 3, ["un obstacle bas et léger (une boîte à chaussures)", "un lest de cheville", "un mur"], "8 allers-retours par jambe",
      "Un lest à la cheville, une main au mur. Monte le genou, passe le pied par-dessus l'obstacle, pose-le devant en douceur, puis repasse en arrière.",
      "Pose le pied sans bruit, en freinant.", "Le buste ne part pas en arrière pour lever la jambe.", "Plus facile : sans lest. Plus dur : 1 kg de plus, ou un obstacle plus haut."),
    E("Pied sur la marche, puis loin derrière", "hanche", 2, ["une marche", "un appui stable à portée de main"], "8 répétitions par jambe",
      "Debout sur une jambe. Pose l'autre pied sur la marche, sans t'appuyer dessus, puis emmène-le loin derrière et descends en fente. Remonte et recommence.",
      "La jambe d'appui fait tout le travail.", "Le genou d'appui ne rentre pas vers l'intérieur.", "Plus facile : une main au mur, descends moins. Plus dur : deux haltères."),
    E("Marche puis loin derrière, deux haltères", "hanche", 3, ["une marche", "deux haltères"], "8 répétitions par jambe",
      "Un haltère dans chaque main, debout sur une jambe. Pose l'autre pied sur la marche, puis emmène-le loin derrière et descends en fente. Remonte en poussant dans le pied d'appui.",
      "Les haltères pendent le long du corps, le buste reste fier.", "On ne prend pas d'élan avec la jambe arrière.", "Plus facile : sans haltères. Plus dur : 1 à 2 kg de plus par main, descente en 3 secondes.", "charge"),
    E("Assis-debout avec une kettlebell", "genou", 2, ["une chaise stable", "une kettlebell ou un haltère"], "10 répétitions",
      "Assis au bord de la chaise, la charge tenue à deux mains devant la poitrine. Penche-toi en avant, lève-toi, puis redescends en 3 secondes.",
      "Serre les fesses une fois debout.", "On ne se laisse pas tomber sur la chaise.", "Plus facile : sans charge. Plus dur : une charge plus lourde, ou un pied devant l'autre.", "charge"),
    E("Assis-debout, un pied devant, avec une kettlebell", "genou", 3, ["une chaise stable", "une kettlebell ou un haltère"], "8 répétitions par jambe",
      "Assis au bord de la chaise, un pied en arrière, l'autre plus en avant, la charge devant la poitrine. Lève-toi surtout avec la jambe arrière, puis redescends en 3 secondes.",
      "C'est la jambe arrière qui pousse.", "Le bassin ne se décale pas vers la jambe avant.", "Plus facile : sans charge. Plus dur : une charge plus lourde, ou une chaise plus basse.", "charge")
  ];
  KineBiblio.extend(F);

  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Jambe suspendue au bord de la marche": U("Détend la hanche et la soulage un moment, avec le poids de la jambe.", ["Se dérouiller le matin", "Soulager la hanche après une longue marche", "Préparer la séance"]),
    "Jambe suspendue, cheville lestée": U("Même détente, le lest tire un peu plus sur la hanche.", ["Se dérouiller le matin", "Soulager la hanche après une longue marche", "Récupérer après la séance"]),
    "Pieds qui s'écartent, à plat ventre": U("Entretient la rotation de la hanche, souvent la première à se raidir.", ["Monter dans la voiture", "Se retourner en marchant", "Croiser un obstacle"]),
    "Cuisse dans le vide, au bord du lit": U("Assouplit l'avant de la hanche pour que la jambe parte mieux en arrière.", ["Faire de plus grands pas", "Se tenir droit après être resté assis", "Dormir jambes allongées"]),
    "Assis-debout, mains en appui sur les cuisses": U("Apprend à se lever avec les jambes, en s'aidant juste ce qu'il faut.", ["Se lever du canapé", "Se lever des toilettes", "Sortir de la voiture"]),
    "Jambe en arrière, mains sur un dossier": U("Réveille la fesse, le muscle qui pousse le corps vers l'avant.", ["Marcher plus longtemps", "Monter une côte", "Se tenir droit"]),
    "Jambe en arrière contre l'élastique": U("Renforce la fesse et l'arrière de la cuisse pour allonger le pas.", ["Marcher vite", "Monter les escaliers", "Pousser une porte lourde"]),
    "Tourner le bassin sur une jambe, mains sur un dossier": U("La hanche apprend à tourner en portant le poids du corps.", ["Se retourner sur place", "Sortir de la voiture", "Danser"]),
    "Enjamber un obstacle, une main au mur": U("La hanche monte haut et la jambe se pose en contrôle.", ["Entrer dans la baignoire", "Monter un trottoir", "Passer par-dessus un tuyau d'arrosage"]),
    "Enjamber un obstacle, cheville lestée": U("Renforce les muscles qui lèvent la cuisse, dans un geste de tous les jours.", ["Entrer dans la baignoire", "Marcher en forêt", "Monter sur un vélo"]),
    "Pied sur la marche, puis loin derrière": U("Une jambe porte tout le corps pendant que l'autre avance et recule, comme à la marche.", ["Monter les escaliers", "Marcher sans boiter", "Ramasser un objet au sol"]),
    "Marche puis loin derrière, deux haltères": U("Même travail avec du poids : la hanche devient plus forte.", ["Porter les courses dans l'escalier", "Randonner avec un sac", "Jardiner"]),
    "Assis-debout avec une kettlebell": U("Des jambes et des fesses plus fortes : se lever devient facile.", ["Se lever d'un siège bas", "Porter un enfant", "Soulever un sac"]),
    "Assis-debout, un pied devant, avec une kettlebell": U("Une jambe fait presque tout : on rattrape la différence de force entre les deux côtés.", ["Se lever sans les mains", "Monter deux marches à la fois", "Se relever du sol"])
  };

  var S = window.KineSources = window.KineSources || {}, SEUL = " (pas d'étude sur cet exercice seul)";
  var NEMEX = "https://www.fysio.dk/globalassets/epi6/nemex.pdf", CIRCUIT = "https://pmc.ncbi.nlm.nih.gov/articles/PMC5237464", JOSPT = "https://www.orthopt.org/uploads/content_files/files/Hip_pain_and_mobility_deficits_hip_osteoarthritis_2025.pdf";
  function src(l, t, u) { l.forEach(function (n) { S[n] = { t: t, u: u }; }); }
  src(["Jambe suspendue au bord de la marche", "Jambe suspendue, cheville lestée"], "Exercice décrit par Physitrack, bibliothèque de kinésithérapie. La recommandation JOSPT 2025 étudie la traction faite par le kiné, pas celle-ci" + SEUL, "https://us.physitrack.com/home-exercise-video/hip-traction-in-standing");
  src(["Pieds qui s'écartent, à plat ventre"], "Adapté des rotations de hanche à plat ventre d'E3 Rehab, kinésithérapeutes" + SEUL, "https://e3rehab.com/how-to-improve-your-hip-range-of-motion/");
  src(["Cuisse dans le vide, au bord du lit"], "Des étirements tenus 20 à 60 s font partie d'un programme de kinésithérapie étudié dans l'arthrose de hanche (protocole d'essai, 2010) ; la position est un classique de kiné" + SEUL, "https://bmcmusculoskeletdisord.biomedcentral.com/articles/10.1186/1471-2474-11-238/tables/2");
  src(["Assis-debout, mains en appui sur les cuisses"], "Premier niveau du lever de chaise du programme NEMEX pour l'arthrose sévère (Ageberg, 2010 ; programme complet, pas l'exercice seul)", NEMEX);
  src(["Jambe en arrière, mains sur un dossier"], "Exercice du dépliant de kinésithérapie du NHS (Berkshire Healthcare) pour l'arthrose de hanche" + SEUL, "https://www.berkshirehealthcare.nhs.uk/media/109514461/osteoarthritis-of-the-hip-physio-leaflet-berkshire-healthcare.pdf");
  src(["Jambe en arrière contre l'élastique"], "L'extension de hanche debout, avec élastique ou lest, fait partie d'un programme de 12 semaines étudié dans l'arthrose de hanche (essai pilote, 2017 ; 13 femmes, programme complet)", CIRCUIT);
  src(["Tourner le bassin sur une jambe, mains sur un dossier"], "Adapté de la mobilité de hanche en rotation, en appui, du programme NEMEX (Ageberg, 2010)" + SEUL, NEMEX);
  src(["Enjamber un obstacle, une main au mur", "Enjamber un obstacle, cheville lestée"], "Geste du quotidien choisi par KinéForce. La recommandation JOSPT 2025 conseille un programme d'exercices adapté à chacun" + SEUL, JOSPT);
  src(["Pied sur la marche, puis loin derrière"], "Mouvement décrit dans une publication TikTok d'un coach de l'arthrose (drnososteoarthritiscoach)" + SEUL, "https://www.tiktok.com/@drnososteoarthritiscoach/video/7371004631708716304");
  src(["Marche puis loin derrière, deux haltères"], "Variante avec charge d'un mouvement décrit sur TikTok (drnososteoarthritiscoach)" + SEUL, "https://www.tiktok.com/@drnososteoarthritiscoach/video/7371004631708716304");
  src(["Assis-debout avec une kettlebell"], "Se lever d'une chaise avec une charge fait partie d'un programme de 12 semaines étudié dans l'arthrose de hanche (essai pilote, 2017, avec un gilet lesté ; programme complet)", CIRCUIT);
  src(["Assis-debout, un pied devant, avec une kettlebell"], "Dernier niveau du lever de chaise du programme NEMEX (Ageberg, 2010), avec une charge ajoutée par KinéForce" + SEUL, NEMEX);

  function finir() {
    F.forEach(function (f) { var d = KineAvatar._def(f.name); if (d && window.KineMuscles && KineMuscles.pose) KineMuscles.pose(f.name, d.zone.m); });
    if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k];
  }
  finir(); document.addEventListener("DOMContentLoaded", finir);
  window.KineCoxarthroseEx = { names: F.map(function (f) { return f.name; }) };
})();
