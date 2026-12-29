/* ═══════════ KinéForce — le cou : mobilité, contrôle, renforcement, soulagement du bras ═══════════
   Base : essais sur la cervicalgie (élastique, haltères, serviette). Mouvements repérés en vidéo, redessinés avec Yass. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib || !KineAvatar.flux || !window.KineBiblio || !KineBiblio.extend) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, SEAT = lib.SEAT, STAND = lib.STAND, QUAD = lib.QUAD;
  function copie(o) { return typeof o === "function" ? o : Array.isArray(o) ? o.map(copie) : o && typeof o === "object" ? Object.keys(o).reduce(function (r, k) { r[k] = copie(o[k]); return r; }, {}) : o; }
  function reg(n, d) { if (!KineAvatar.supports(n)) KineAvatar.register(n, d); }
  function blocs(x) { return Object.assign({ sides: "blocks", sideWord: "côté", noIso: true }, x); }
  // Main posée sur la cuisse
  function cuisse(s) { return { hand: { at: [s * 0.17, 0.7, -0.06], pole: [s, -0.1, -0.3] }, touche: { peau: { j: s > 0 ? "L" : "R", u: 0.55, a: 0 }, h: 0.004, monde: 1, f: [0, 0, 1], k: 0 }, fing: [10, 12, 8, -20, 8, 4, 0] }; }
  function assis(o) { return merge(SEAT, { spine: [3, 0, 0], head: 0, headY: 0, headZ: 0, cou: [0, 0], LA: cuisse(1), RA: cuisse(-1) }, o || {}); }
  function debout(o) { return merge(STAND(0.12, 6), { head: 0, headY: 0, headZ: 0, cou: [0, 0], LA: { ang: [4, 8, 0, 10] }, RA: { ang: [4, 8, 0, 10] } }, o || {}); }
  // Main posée sur la tête, au point t (repère de la tête), doigts vers f
  function surTete(t, f, pole, tk) { var s = pole[0] > 0 ? 1 : -1; return tk === 0 ? { hand: { at: [s * 0.18, 0.665, -0.08], pole: [s, -0.4, 0.3] }, touche: { tete: t, f: f, h: 0.004, k: 0, tk: 0, saut: 0.12 }, fing: [10, 12, 8, -20, 8, 4, 0] }
    : { hand: { at: [s * 0.2, 1.25, 0], pole: pole }, touche: { tete: t, f: f, h: 0.004, k: 0, tk: 1, saut: 0.05 }, fing: [16, 20, 14, -20, 12, 8, 0] }; }
  var AIS = [[0.02, 0.75, -0.66], [-0.5, 0.6, -0.4]], ORE = [[-0.62, 0.75, 0.05], [-0.8, -0.5, 0]], HAUT = [[0.12, 1, 0.02], [-1, 0.1, 0.15]];
  // Passage : la main monte par le côté avant de se poser sur la tête (ou de redescendre)
  function monte(q) { var a = surTete(q[0], q[1], [1, 0, 0], 0); a.hand = { at: [0.44, 1.2, 0.0], pole: [0.3, -1, 0.1] }; a.touche.saut = 0.02; return assis({ LA: a }); }
  function pose(q, pole, tk) { return surTete(q[0], q[1], pole, tk); }
  var CH = { props: ["chair"] };

  /* ═════ CONTRÔLE ET MOBILITÉ ═════ */
  /* 1. Couché, petit oui : le menton descend, l'arrière de la tête glisse sur le tapis */
  (function () {
    var B = KineAvatar._def("Endurance des fléchisseurs du cou"); if (!B) return; var r = copie(B.poses.rest);
    reg("Petit oui, couché sur le dos", { noIso: true, camera: { yaw: 1.4, pitch: 0.14, dist: 1.45, ty: 0.16, tz: -0.72, keep: true }, cues: [{ type: "courbe", base: "tete", on: ["oui"], pts: [[0, -0.03, 0.165], [0, -0.095, 0.172], [0, -0.15, 0.135]] }], zone: { cou: ["devant"] }, start: "repos", thumb: "oui",
      poses: { repos: merge(r, { head: -3 }), oui: merge(r, { head: 13 }), tenu: merge(r, { head: 13 }) },
      steps: [step("oui", 2, "Fais un petit oui", null, "up"), step("tenu", 8, "Tiens, sans forcer", null, "hold"), step("repos", 2, "Relâche", null, "down")] });
  })();

  /* 2. La serviette tire la nuque pendant que la tête tourne : brin haut le long de la mâchoire, brin bas tenu contre le buste */
  (function () {
    function T(y) {
      var a = y * Math.PI / 180;
      return assis({ headY: y, LA: { hand: { at: [-0.05, 0.91, -0.1], pole: [1, -0.8, 0.1] } }, RA: { hand: { at: [0.07 + 0.38 * Math.sin(a), 1.09, -0.36 + 0.45 * Math.cos(a)], pole: [-1, -0.15, 0.7] } } });
    }
    reg("Tourner la tête avec une serviette", blocs(Object.assign({ labelSwap: true, poings: true, sangle: { tour: "nuque", mains: true, serviette: true, sens: -1, y: 0.03, l: 0.05, e: 0.012 }, camera: { yaw: 0.5, pitch: 0.14, dist: 2.25, ty: 1.12, keep: true }, zone: { cou: ["derriere", "cote"] }, start: "face", thumb: "tourne",
      poses: { face: T(0), tourne: T(-48) },
      steps: [step("tourne", 2.5, "La serviette guide", null, "up"), step("tourne", 2, "Tiens, sans douleur", null, "hold"), step("face", 2.5, "Reviens lentement", null, "down")] }, CH)));
  })();

  /* 3 et 4. Étirements, une main sur la tête */
  reg("Nez vers l'aisselle, main sur la tête", blocs(Object.assign({ camera: { yaw: -0.75, pitch: 0.16, dist: 2.4, ty: 1.12, keep: true }, zone: { cou: ["derriere", "cote"], coteCou: "other", ep: ["trapezes"], haut: 1, cote: "other" }, start: "droit", thumb: "etire",
    poses: { droit: assis({ LA: pose(AIS, [0.8, -0.1, 0.8], 0) }), monte: monte(AIS), pose: assis({ headY: 38, head: 12, cou: [6, 0], LA: pose(AIS, [0.8, -0.1, 0.8]) }), etire: assis({ headY: 40, head: 34, cou: [20, -6], LA: pose(AIS, [0.8, -0.1, 0.8]) }) },
    steps: [step("monte", 1.1, "Lève la main", null, "up"), step("pose", 1.4, "Nez vers l'aisselle", null, "up"), step("etire", 2.5, "La main guide", null, "up"), step("etire", 15, "Tiens, respire", null, "hold"), step("pose", 2, "Relève la tête", null, "down"), step("monte", 1.3, "Relâche", null, "down"), step("droit", 1.2, "Relâche", null, "down")] }, CH)));
  reg("Oreille vers l'épaule, main sur la tête", blocs(Object.assign({ camera: { yaw: 0.1, pitch: 0.12, dist: 2.7, ty: 1.1, keep: true }, zone: { cou: ["cote"], coteCou: "other", ep: ["trapezes"], haut: 1, cote: "other" }, start: "droit", thumb: "etire",
    poses: { droit: assis({ LA: pose(ORE, [0.9, 0.1, 0.6], 0) }), monte: monte(ORE), pose: assis({ headZ: -6, cou: [0, -3], LA: pose(ORE, [0.9, 0.1, 0.6]) }), etire: assis({ headZ: -30, cou: [0, -17], LA: pose(ORE, [0.9, 0.1, 0.6]) }) },
    steps: [step("monte", 1.1, "Lève la main", null, "up"), step("pose", 1.4, "Main sur la tête", null, "up"), step("etire", 2.5, "L'oreille descend", null, "up"), step("etire", 15, "Tiens, épaule basse", null, "hold"), step("pose", 2, "Relève la tête", null, "down"), step("monte", 1.3, "Relâche", null, "down"), step("droit", 1.2, "Relâche", null, "down")] }, CH)));

  /* 5. Le nez dessine un huit couché */
  (function () {
    var n = "Dessiner un huit avec le nez", K = [], N = 16;
    reg(n, Object.assign({ noIso: true, rythme: "un huit en 6 secondes", camera: { yaw: 0.15, pitch: 0.06, dist: 2.2, ty: 1.22, keep: true }, zone: { cou: ["cote", "derriere"] }, cues: [{ type: "huit", h: 30, v: 13, cou: 3, on: ["x"].concat(Array.apply(null, Array(N + 1)).map(function (o, i) { return i < N ? "h" + i : "fin"; })) }], start: "x", thumb: "h4", poses: { x: assis() }, steps: [step("x", 1, "x", null, "up")] }, CH));
    for (var i = 0; i < N; i++) { var t = i / N * Math.PI * 2; K.push({ p: assis({ headY: 30 * Math.sin(t), head: 13 * Math.sin(2 * t), cou: [3 * Math.sin(2 * t), 0] }), n: "h" + i, d: 6 / N, l: i < 1 || i > 8 ? "Puis l'autre boucle" : "Dessine une boucle", k: i > 0 && i < 9 ? "up" : "down" }); if (!i) K[0].fin = "fin"; }
    KineAvatar.flux(n, K);
  })();

  /* 6. Yeux fermés, la tête tourne puis retrouve le centre */
  reg("Retrouver le centre, yeux fermés", Object.assign({ noIso: true, camera: { yaw: 0.95, pitch: 0.12, dist: 2.9, ty: 1.2, tz: 0.12, keep: true }, cues: [{ type: "cible", p: [0, 1.225, 0.72], on: ["face", "ferme", "g", "d"], regard: ["face"] }], zone: { cou: ["cote", "derriere"] }, start: "face", thumb: "g",
    poses: { face: assis({ yeux: 0 }), ferme: assis({ yeux: 1 }), g: assis({ headY: 45, yeux: 1 }), d: assis({ headY: -45, yeux: 1 }) },
    steps: [step("face", 1.5, "Fixe un point devant toi", null, "hold"), step("ferme", 0.6, "Ferme les yeux", null, "hold"), step("g", 2, "Tourne la tête", null, "up"), step("ferme", 2.4, "Reviens au centre", null, "down"), step("face", 1.6, "Ouvre les yeux, vérifie", null, "hold"),
      step("ferme", 0.6, "Ferme les yeux", null, "hold"), step("d", 2, "Tourne de l'autre côté", null, "up"), step("ferme", 2.4, "Reviens au centre", null, "down")] }, CH));

  /* 7. À quatre pattes, la tête tourne */
  reg("Tourner la tête à quatre pattes", { noIso: true, camera: { yaw: 1.75, pitch: 0.42, dist: 3.2, ty: 0.6, tz: 0.35, keep: true }, zone: { cou: ["derriere", "cote"] }, start: "mid", thumb: "g",
    poses: { mid: merge(QUAD, { head: 6, headY: 0 }), g: merge(QUAD, { head: 6, headY: 48 }), d: merge(QUAD, { head: 6, headY: -48 }) },
    steps: [step("g", 2, "Regarde sur le côté", null, "up"), step("g", 1, "Tiens", null, "hold"), step("mid", 1.6, "Reviens, nuque longue", null, "down"), step("d", 2, "De l'autre côté", null, "up"), step("d", 1, "Tiens", null, "hold"), step("mid", 1.6, "Reviens, nuque longue", null, "down")] });

  /* ═════ RENFORCEMENT ═════ */
  /* 8. Sphinx : la tête descend puis remonte */
  (function () {
    var B = KineAvatar._def("Extension couché sur les coudes"); if (!B) return; var u = copie(B.poses.up);
    reg("Sphinx, la tête descend et remonte", { noIso: true, camera: { yaw: 1.3, pitch: 0.2, dist: 2.7, ty: 0.4, tz: 0.55, keep: true }, zone: { cou: ["derriere"], ep: ["trapezes"], haut: 2, cote: "both" }, start: "haut", thumb: "haut",
      poses: { haut: merge(u, { head: -8, cou: [-12, 0] }), bas: merge(u, { head: 30, cou: [24, 0] }) },
      steps: [step("bas", 2.2, "Regarde le tapis", null, "down"), step("haut", 2.2, "Remonte, menton rentré", null, "up"), step("haut", 3, "Tiens", null, "hold")] });
  })();

  /* 9. Couché sur le côté, la tête se décolle du bras */
  (function () {
    var S = lib.SIDE || { pelvis: { p: [0, 0.2, 0], r: [0, 0, -90] }, spine: [0, 0, 0], head: 0 };
    function C(z, c) { return merge(S, { headZ: z, cou: [0, c], L: { ang: [40, 0, 0, 80, 0] }, R: { ang: [40, 0, 0, 80, 0] }, RA: { hand: { at: [0.1, 0.43, 0.02], pole: [0.2, 1, 0.5] }, touche: { peau: { x: -0.186, y: 0.1, z: 0.0 }, h: 0.004, f: [0.2, -0.8, 0.6], k: 0 }, fing: [6, 8, 6, -6, 6, 4, 0] } }); }
    reg("Tête relevée, couché sur le côté", blocs({ camera: { yaw: 0.25, pitch: 0.62, dist: 2.5, ty: 0.22, tx: 0.42, keep: true }, zone: { cou: ["cote"] }, start: "pose", thumb: "leve",
      poses: { pose: C(-14, -12), leve: C(8, 8) },
      steps: [step("leve", 1.8, "Décolle la tête", null, "up"), step("leve", 3, "Tiens, tête droite", null, "hold"), step("pose", 2.2, "Repose doucement", null, "down")] }));
  })();

  function hanche(s, q) { return { hand: { at: [s * 0.26 + (q.x || 0), 0.97, -0.02 + (q.z || 0)], pole: [s, -0.1, -0.7] }, touche: { peau: { x: s * 0.186, y: 0.085, z: 0.0 }, h: 0.004, f: [-s * 0.25, -0.1, 1], k: 0 }, fing: [6, 8, 6, -6, 6, 4, 0] }; }
  /* 10 à 12. Élastique autour de la tête : la tête ne bouge pas, tout le corps se déplace */
  function rigide(n, fixe, dep, cam, zone, lab, fleche, x) {
    function P(k) { var q = dep(k); return debout({ pelvis: { p: [q.x || 0, q.y, q.z || 0], r: [q.r || 0, 0, q.l || 0] }, spine: [0, 0, 0], head: 0, cou: [-4, 0], L: { foot: { at: q.fl, yaw: 4 } }, R: { foot: { at: q.fr, yaw: -4, lift: q.lr || 0 } }, LA: hanche(1, q), RA: hanche(-1, q) }); }
    reg(n, Object.assign({ noIso: true, sangle: { tour: "tete", fixe: fixe, y: 0.075, sens: 1, l: 0.04 }, camera: cam, zone: zone, start: "pres", thumb: "loin", cues: [{ type: "courbe", on: ["loin"], r: 0.012, pts: fleche }], poses: { pres: P(0), loin: P(1), tenu: P(1) },
      steps: [step("loin", 2, lab, null, "up"), step("tenu", 5, "Tiens, tête immobile", null, "hold"), step("pres", 2, "Reviens lentement", null, "down")] }, x || {}));
  }
  rigide("Élastique derrière la tête, recule", [0, 1.68, 0.95], function (k) { return { z: 0.06 - 0.17 * k, y: 0.9 - 0.02 * k, r: -3 * k, fl: [0.11, 0, 0.3], fr: [-0.11, 0, -0.1] }; }, { yaw: 1.95, pitch: 0.1, dist: 3.3, ty: 1.3, tz: 0.2, keep: true }, { cou: ["derriere"] }, "Recule d'un bloc", [[0.36, 1.2, 0.02], [0.36, 1.2, -0.16], [0.36, 1.2, -0.34]]);
  rigide("Élastique sur le front, avance", [0, 1.68, -1.05], function (k) { return { z: -0.06 + 0.17 * k, y: 0.9 - 0.02 * k, r: 3 * k, fl: [0.11, 0, 0.3], fr: [-0.11, 0, -0.1], lr: 14 * k }; }, { yaw: 1.2, pitch: 0.1, dist: 3.3, ty: 1.3, tz: -0.1, keep: true }, { cou: ["devant"] }, "Avance d'un bloc", [[0.36, 1.2, -0.04], [0.36, 1.2, 0.14], [0.36, 1.2, 0.32]]);
  rigide("Élastique sur le côté de la tête, décale", [-1.05, 1.68, 0], function (k) { return { x: -0.07 + 0.16 * k, y: 0.88 - 0.015 * k, fl: [0.22, 0, 0.12], fr: [-0.22, 0, 0.12] }; }, { yaw: 0.15, pitch: 0.1, dist: 3.3, ty: 1.3, tx: -0.1, keep: true }, { cou: ["cote"] }, "Décale-toi d'un bloc", [[-0.04, 1.02, 0.26], [0.14, 1.02, 0.26], [0.32, 1.02, 0.26]], { sides: "blocks", sideWord: "côté" });

  /* 13 et 14. Haussements d'épaules chargés */
  function hausse(n, k, deux) {
    function H(d) { return debout({ LA: { ang: [3, 13, 0, 5], dep: -d }, RA: { ang: [3, 13, 0, 5], dep: deux ? -d : 0 } }); }
    reg(n, Object.assign({ load: deux ? "both" : "L", loadKind: k, camera: { yaw: 2.6, pitch: 0.12, dist: 3.7, ty: 1.05, keep: true }, zone: { cou: ["cote", "derriere"], ep: ["trapezes"], haut: 2, cote: deux ? "both" : "work" }, start: "bas", thumb: "haut", poses: { bas: H(0), haut: H(17) },
      steps: [step("haut", 1.5, deux ? "Monte les épaules" : "Monte l'épaule", null, "up"), step("haut", 1, "Tiens", null, "hold"), step("bas", 2.5, "Redescends lentement", null, "down")] }, deux ? {} : { sides: "blocks", sideWord: "épaule" }));
  }
  hausse("Haussement d'épaules, deux haltères", "dumbbell", true);
  hausse("Haussement d'une épaule, une kettlebell", "kettlebell", false);

  /* ═════ SOULAGER LE BRAS ═════ */
  reg("Main posée sur la tête, coude ouvert", blocs(Object.assign({ sideWord: "bras", timed: { seconds: 60 }, camera: { yaw: 0.3, pitch: 0.1, dist: 3, ty: 1.05, keep: true }, zone: { cou: ["cote"] }, start: "bas", thumb: "haut",
    poses: { bas: assis({ LA: pose(HAUT, [1, 0.3, 0.2], 0) }), monte: monte(HAUT), haut: assis({ LA: pose(HAUT, [1, 0.3, 0.2]) }) },
    steps: [step("monte", 1.1, "Lève la main", null, "up"), step("haut", 1.4, "Main sur la tête", null, "up"), step("haut", 25, "Relâche, respire", null, "hold"), step("monte", 1.4, "Redescends doucement", null, "down"), step("bas", 1.3, "Redescends doucement", null, "down")] }, CH)));

  /* ═════ Exercices du cou déjà dans l'appli : le cou plie à sa base, la main touche vraiment la tête, muscles en rouge ═════ */
  function refaire(n, poses, zone) { var d = KineAvatar._def(n); if (!d) return; for (var k in poses) d.poses[k] = merge(d.poses[k] || {}, poses[k]); if (zone) d.zone = zone; }
  refaire("Rentrer le menton", { rest: { head: -2, cou: [15, 0] }, tuck: { head: 9, cou: [-7, 0] } }, { cou: ["devant"] });
  refaire("La tortue", { out: { spine: [8, 0, 0], head: -8, cou: [30, 0] }, "in": { spine: [0, 0, 0], head: 9, cou: [-7, 0] } }, { cou: ["devant"] });
  refaire("Rotation du cou", {}, { cou: ["cote", "derriere"] });
  refaire("Inclinaison du cou", { mid: { cou: [0, 0] }, l: { cou: [0, 15] }, r: { cou: [0, -15] } }, { cou: ["cote"] });
  refaire("Extension du cou à quatre pattes", { down: { head: 30, cou: [24, 0] }, up: { head: -16, cou: [-14, 0] } }, { cou: ["derriere"] });
  refaire("Endurance des fléchisseurs du cou", {}, { cou: ["devant"] });
  refaire("Glissement du nerf du bras", { bent: { cou: [0, 9] }, ext: { cou: [0, -9] } });
  // Main sur le front, la tempe ou la joue : elle part de la cuisse, arrive par l'extérieur et se pose
  function contre(n, P) {
    var d = KineAvatar._def(n); if (!d) return; var bras = { RA: {}, LA: {} }, dern = {};
    Object.keys(P).forEach(function (k) { var q = P[k]; d.poses[k].RA = d.poses[k].LA = null; dern[q[0]] = dern[q[0]] || q; });
    d.steps.forEach(function (x) { if (x.dur < 1.6) x.dur = 1.7; });
    Object.keys(d.poses).forEach(function (k) { ["RA", "LA"].forEach(function (b) { var q = P[k] && P[k][0] === b ? P[k] : dern[b], on = P[k] && P[k][0] === b; d.poses[k][b] = q ? surTete(q[1], q[2], q[3], on ? 1 : 0) : cuisse(b === "LA" ? 1 : -1); }); });
  }
  var TD = ["RA", [-1, 0.42, 0.15], [0.05, 0.9, 0.35], [-1, -0.6, 0.2]], TG = ["LA", [1, 0.42, 0.15], [-0.05, 0.9, 0.35], [1, -0.6, 0.2]];
  contre("Contraction du cou contre la main", { front: ["RA", [-0.12, 0.42, 1], [0.75, 0.65, 0], [-1, -0.5, 0.3]], right: TD, left: TG });
  contre("Contraction du cou en rotation contre la main", { cheekR: ["RA", [-0.85, -0.3, 0.7], [0.15, 0.95, -0.1], [-1, -0.7, 0.2]], cheekL: ["LA", [0.85, -0.3, 0.7], [-0.15, 0.95, -0.1], [1, -0.7, 0.2]] });
  contre("Contraction du cou en inclinaison contre la main", { sideR: TD, sideL: TG });
  refaire("Contraction du cou contre la main", {}, { cou: ["devant", "cote"] });
  refaire("Contraction du cou en rotation contre la main", {}, { cou: ["cote"] });
  refaire("Contraction du cou en inclinaison contre la main", {}, { cou: ["cote"] });
  /* ═════ FICHES ═════ */
  var STOP = "Arrête si la douleur descend dans le bras, si tu as des fourmillements ou la tête qui tourne, et parles-en à ton kiné.";
  function E(name, group, color, kit, reps, desc, cue, err, tip, gear) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: STOP, gear: gear || null }; }
  var F = [
    E("Petit oui, couché sur le dos", "cou", 1, ["un tapis"], "10 répétitions",
      "Allongé sur le dos, genoux pliés. Fais un tout petit oui de la tête, comme pour rapprocher le menton de la gorge. L'arrière de la tête reste au sol. Tiens 8 secondes, puis relâche.",
      "Le mouvement est minuscule, la mâchoire reste détendue.", "La tête ne se soulève pas et la nuque n'appuie pas fort dans le sol.", "Plus facile : tiens 3 secondes. Plus dur : passe à l'endurance des fléchisseurs du cou, tête décollée."),
    E("Tourner la tête avec une serviette", "cou", 1, ["une serviette fine", "une chaise"], "10 répétitions par côté",
      "Assis, la serviette derrière la nuque, bras croisés. Une main tient un bout contre le buste. L'autre tire l'autre bout vers l'avant, le long de la mâchoire, pendant que tu tournes la tête du même côté.",
      "La serviette accompagne la tête, elle ne force pas.", "On ne tire pas vers le bas ni par à-coups.", "Plus facile : tourne moins loin. Le mouvement doit rester sans douleur."),
    E("Nez vers l'aisselle, main sur la tête", "mobilite", 1, ["une chaise"], "3 fois 15 secondes par côté",
      "Assis, tourne la tête et dirige le nez vers ton aisselle. Pose la main du même côté sur l'arrière de la tête et laisse son poids étirer la nuque. Tiens 15 secondes.",
      "Laisse le poids de la main faire le travail.", "On ne tire pas sur la tête.", "Plus facile : sans la main. Plus dur : tiens 30 secondes."),
    E("Oreille vers l'épaule, main sur la tête", "mobilite", 1, ["une chaise"], "3 fois 15 secondes par côté",
      "Assis bien droit, pose la main sur le côté de la tête. Laisse l'oreille descendre vers l'épaule, l'autre épaule reste basse. Tiens 15 secondes.",
      "Le regard reste devant, l'épaule opposée descend.", "On ne tire pas sur la tête.", "Plus facile : sans la main. Plus dur : tiens 30 secondes."),
    E("Dessiner un huit avec le nez", "cou", 1, ["une chaise"], "5 tours dans chaque sens",
      "Assis bien droit, imagine un grand huit couché devant toi. Suis-le lentement avec le bout du nez, puis repars dans l'autre sens.",
      "Le mouvement est lent et rond, les épaules ne bougent pas.", "On ne va pas chercher les fins de mouvement qui font mal.", "Plus facile : un petit huit. Plus dur : un plus grand huit, encore plus lent."),
    E("Retrouver le centre, yeux fermés", "cou", 1, ["une chaise", "un point à fixer au mur"], "5 répétitions par côté",
      "Assis face à un point au mur. Fixe-le, ferme les yeux, tourne la tête, puis reviens là où tu penses être en face. Ouvre les yeux et vérifie.",
      "Prends ton temps pour revenir, c'est la précision qui compte.", "Le buste ne tourne pas avec la tête.", "Plus dur : regarde en haut ou en bas au lieu de tourner."),
    E("Tourner la tête à quatre pattes", "cou", 2, ["un tapis"], "8 répétitions par côté",
      "À quatre pattes, la nuque longue, dans l'axe du dos. Tourne la tête d'un côté comme pour regarder derrière ton épaule, tiens 1 seconde, reviens, puis change de côté.",
      "La tête reste à la hauteur du dos pendant qu'elle tourne.", "La tête ne pend pas et les épaules ne s'affaissent pas.", "Plus facile : assis. Plus dur : tiens 3 secondes de chaque côté."),
    E("Sphinx, la tête descend et remonte", "cou", 2, ["un tapis"], "10 répétitions",
      "À plat ventre, en appui sur les avant-bras. Repousse le sol pour grandir entre les épaules. Laisse la tête descendre vers le tapis, puis remonte-la, menton rentré, et tiens 3 secondes.",
      "Le menton reste rentré en remontant.", "On ne casse pas la nuque pour regarder loin devant.", "Plus facile : à quatre pattes. Plus dur : tiens 10 secondes en haut."),
    E("Tête relevée, couché sur le côté", "cou", 2, ["un tapis"], "8 répétitions par côté",
      "Allongé sur le côté, la tête posée sur le bras. Décolle la tête jusqu'à l'aligner avec le dos, tiens 3 secondes, puis repose-la doucement.",
      "Le nez regarde droit devant, le menton légèrement rentré.", "L'épaule du dessus ne monte pas vers l'oreille.", "Plus facile : un coussin sous la tête. Plus dur : tiens 10 secondes."),
    E("Élastique derrière la tête, recule", "cou", 2, ["un élastique plat", "un point fixe solide à hauteur de tête"], "8 répétitions",
      "Debout, l'élastique derrière la tête, accroché devant toi. Menton rentré, recule tout le corps d'un bloc pour tendre l'élastique. Tiens 5 secondes, puis reviens.",
      "C'est le corps qui recule, le cou ne bouge pas.", "Pas dans les premières semaines d'une douleur récente.", "Plus facile : un élastique très léger. Plus dur : recule un peu plus.", "elastique"),
    E("Élastique sur le front, avance", "cou", 2, ["un élastique plat", "un point fixe solide à hauteur de tête"], "8 répétitions",
      "Debout, l'élastique sur le front, accroché derrière toi. Menton rentré, avance tout le corps d'un bloc pour tendre l'élastique. Tiens 5 secondes, puis reviens.",
      "C'est le corps qui avance, le cou ne bouge pas.", "Pas dans les premières semaines d'une douleur récente.", "Plus facile : un élastique très léger. Plus dur : avance un peu plus.", "elastique"),
    E("Élastique sur le côté de la tête, décale", "cou", 2, ["un élastique plat", "un point fixe solide à hauteur de tête"], "8 répétitions par côté",
      "Debout, l'élastique autour de la tête, accroché sur le côté. Décale tout le corps d'un bloc à l'opposé pour tendre l'élastique. Tiens 5 secondes, puis reviens.",
      "La tête reste droite, au milieu des épaules.", "Pas dans les premières semaines d'une douleur récente.", "Plus facile : un élastique très léger. Plus dur : décale-toi un peu plus.", "elastique"),
    E("Haussement d'épaules, deux haltères", "epaule", 2, ["deux haltères"], "10 répétitions",
      "Debout, un haltère dans chaque main, bras le long du corps. Monte les épaules vers les oreilles, tiens 1 seconde, puis redescends lentement.",
      "Les bras restent tendus, seules les épaules montent.", "On ne fait pas rouler les épaules et on n'avance pas la tête.", "Plus facile : sans charge. Plus dur : augmente de 1 à 2 kg par main.", "charge"),
    E("Haussement d'une épaule, une kettlebell", "epaule", 2, ["une kettlebell ou un sac lourd"], "10 répétitions par épaule",
      "Debout, la charge dans une main, bras le long du corps. Monte l'épaule vers l'oreille, tiens 1 seconde, puis redescends lentement. Le buste reste droit.",
      "Le buste ne penche pas du côté de la charge.", "La tête ne vient pas à la rencontre de l'épaule.", "Plus facile : une charge plus légère. Plus dur : tiens 3 secondes en haut.", "charge"),
    E("Main posée sur la tête, coude ouvert", "cou", 1, ["une chaise"], "1 minute",
      "Assis, pose la main du bras douloureux sur le dessus de la tête, le coude ouvert sur le côté. Relâche l'épaule et respire tranquillement.",
      "Le bras repose sur la tête, il ne force pas.", "On ne garde pas la position si elle augmente la douleur.", "Position de repos, à refaire dans la journée si elle soulage. Les deux bras se montrent, garde seulement celui qui fait mal.")
  ];
  KineBiblio.extend(F);

  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Petit oui, couché sur le dos": U("Réveille les petits muscles profonds de l'avant du cou, ceux qui tiennent la tête sans fatiguer.", ["Travailler sur écran", "Lire longtemps", "Moins de tension dans la nuque"]),
    "Tourner la tête avec une serviette": U("La serviette soutient la nuque et aide la tête à tourner plus loin sans douleur.", ["Regarder derrière soi en voiture", "Traverser la rue", "Se retourner quand on t'appelle"]),
    "Nez vers l'aisselle, main sur la tête": U("Étire l'arrière et le côté de la nuque, souvent tendus en fin de journée.", ["Regarder ses pieds", "Lacer ses chaussures", "Après une journée d'écran"]),
    "Oreille vers l'épaule, main sur la tête": U("Étire le haut du trapèze, entre le cou et l'épaule.", ["Porter un sac à l'épaule", "Téléphoner", "Après une journée au bureau"]),
    "Dessiner un huit avec le nez": U("Le cou bouge dans toutes les directions, en douceur et avec précision.", ["Suivre un ballon des yeux", "Conduire en ville", "Moins de raideur le matin"]),
    "Retrouver le centre, yeux fermés": U("Le cou réapprend à sentir où est la tête. Ce sens est souvent moins précis quand le cou fait mal.", ["Garder l'équilibre", "Marcher dans le noir", "Tourner la tête en marchant"]),
    "Tourner la tête à quatre pattes": U("Les muscles de la nuque portent la tête pendant qu'elle tourne.", ["Regarder derrière soi", "Jardiner", "Nager le crawl"]),
    "Sphinx, la tête descend et remonte": U("Renforce l'arrière du cou et le haut du dos ensemble.", ["Tenir devant un écran", "Lire à plat ventre", "Rouler à vélo"]),
    "Tête relevée, couché sur le côté": U("Renforce les muscles du côté du cou avec le seul poids de la tête.", ["Se relever du lit", "Porter un sac d'un côté", "Tenir la tête droite"]),
    "Élastique derrière la tête, recule": U("L'arrière du cou tient bon pendant que le corps bouge : il gagne en force sans mouvement.", ["Encaisser un freinage en voiture", "Travailler penché", "Porter un casque"]),
    "Élastique sur le front, avance": U("L'avant du cou gagne en force sans mouvement.", ["Se relever du lit", "Encaisser un démarrage en voiture", "Pratiquer un sport de contact"]),
    "Élastique sur le côté de la tête, décale": U("Le côté du cou gagne en force sans mouvement.", ["Porter une charge d'un côté", "Prendre un virage", "Pratiquer un sport de contact"]),
    "Haussement d'épaules, deux haltères": U("Renforce le haut des trapèzes, souvent douloureux quand on travaille sur écran.", ["Porter les courses", "Travailler au bureau", "Porter un enfant"]),
    "Haussement d'une épaule, une kettlebell": U("Même travail un côté à la fois, pour rattraper une différence de force.", ["Porter une valise", "Porter un sac à l'épaule", "Monter un pack d'eau"]),
    "Main posée sur la tête, coude ouvert": U("Cette position détend le bras et peut calmer la douleur qui descend.", ["Souffler pendant la journée", "Soulager le bras au bureau", "Se reposer le soir"])
  };

  var S = window.KineSources = window.KineSources || {}, SEUL = " (pas d'étude sur cet exercice seul)", PM = "https://pubmed.ncbi.nlm.nih.gov/";
  function src(l, t, u) { l.forEach(function (n) { S[n] = { t: t, u: u }; }); }
  src(["Petit oui, couché sur le dos"], "Flexion douce de la tête, étudiée sur les muscles profonds du cou (revue de Blomgren et al., BMC Musculoskeletal Disorders, 2018)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6263552/");
  src(["Tourner la tête avec une serviette"], "Technique étudiée sur les maux de tête venant du cou (essai de Hall et al., JOSPT, 2007, 32 personnes)", "https://search.pedro.org.au/search-results/record-detail/18543");
  src(["Nez vers l'aisselle, main sur la tête"], "Étirement de la fiche cou de l'hôpital universitaire de Cambridge, NHS" + SEUL, "https://www.cuh.nhs.uk/patient-information/neck-exercises-and-advice/");
  src(["Oreille vers l'épaule, main sur la tête"], "Étirement de la vidéo cou de Lilly Sabri, kinésithérapeute, Patient.info" + SEUL, "https://patient.info/health/neck-pain/features/video-neck-pain-exercises");
  src(["Dessiner un huit avec le nez"], "Inspiré des programmes de coordination du cou (essai de Revel et al., 1994, programme complet, pas l'exercice seul)", "https://search.pedro.org.au/search-results/record-detail/425");
  src(["Retrouver le centre, yeux fermés"], "Exercice d'un programme étudié sur la cervicalgie (essai de Jull et al., Journal of Orthopaedic Research, 2007, programme complet)", PM + "17143898/");
  src(["Tourner la tête à quatre pattes"], "Le travail à quatre pattes est utilisé pour renforcer le cou" + SEUL, "https://theprehabguys.com/vimeo-video/how-to-get-rid-of-neck-pain-episode-36/");
  src(["Sphinx, la tête descend et remonte"], "Fiche de renforcement du cou de la CCGI, avec ses vidéos YouTube" + SEUL, "https://www.chiropractic.ca/wp-content/uploads/2017/08/Neck-Motor-Control-Strengthening-Instructions.pdf");
  src(["Tête relevée, couché sur le côté"], "Mouvement repéré en vidéo TikTok ; les levers de tête font partie d'un programme étudié (Ylinen et al., JAMA, 2003, autres positions)", PM + "12759322/");
  src(["Élastique derrière la tête, recule", "Élastique sur le front, avance", "Élastique sur le côté de la tête, décale"], "Renforcement du cou à l'élastique sans mouvement, étudié sur la douleur chronique (Ylinen et al., JAMA, 2003, 180 femmes, programme complet)", PM + "12759322/");
  src(["Haussement d'épaules, deux haltères"], "Exercice d'un programme de force étudié sur les trapèzes douloureux (Andersen et al., 2008, 48 femmes, programme complet)", PM + "18163419/");
  src(["Haussement d'une épaule, une kettlebell"], "Variante d'un côté du haussement d'épaules étudié par Andersen et al., 2008" + SEUL, PM + "18163419/");
  src(["Main posée sur la tête, coude ouvert"], "Position de soulagement connue des kinés (signe de Bakody)" + SEUL, "");

  /* ═════ APPRENDRE ÉTAPE PAR ÉTAPE : les gestes combinés ═════ */
  if (window.KinePas) {
    var SV = function (sens) { return Object.assign({ poings: true, sangle: { tour: "nuque", mains: true, serviette: true, sens: sens, y: 0.03, l: 0.05, e: 0.012 }, zone: { cou: ["derriere", "cote"] } }, CH); }, D = KineAvatar._def("Tourner la tête avec une serviette").poses;
    var tient = function (l, r) { return assis({ LA: { hand: { at: l, pole: [1, -0.8, 0.1] } }, RA: { hand: { at: r, pole: [-1, -0.8, 0.1] } } }); };
    KinePas.add("Tourner la tête avec une serviette", [
      { t: "Serviette sur la nuque", s: "Passe la serviette derrière la nuque, un bout dans chaque main.", a: tient([0.17, 1.0, 0.0], [-0.17, 1.0, 0.0]), b: tient([0.15, 1.04, 0.1], [-0.15, 1.04, 0.1]), cam: { yaw: 0.6, pitch: 0.14, dist: 2.2, ty: 1.12 }, inset: null, x: SV(1) },
      { t: "Croise les bras", s: "Bras croisés : la main du bas bloque son bout contre le buste, l'autre tient le sien devant le menton.", a: tient([-0.02, 0.99, 0.0], [0.02, 1.13, 0.16]), b: D.face, cam: { yaw: 0.5, pitch: 0.14, dist: 2.2, ty: 1.12 }, inset: null, x: SV(-1) },
      { t: "Tourne et guide", s: "La main du haut tire vers l'avant le long de la mâchoire, et la tête tourne avec elle.", a: D.face, b: D.tourne, cam: { yaw: 0.3, pitch: 0.34, dist: 2.3, ty: 1.14 }, inset: null, x: Object.assign({ cues: [{ type: "courbe", base: "tete", on: ["b"], pts: [[0.12, 0.19, 0.06], [0.03, 0.19, 0.13], [-0.07, 0.19, 0.12], [-0.13, 0.19, 0.06]] }] }, SV(-1)) }
    ]);
    var E3 = KineAvatar._def("Nez vers l'aisselle, main sur la tête"), XZ = Object.assign({ zone: E3.zone }, CH);
    KinePas.add("Nez vers l'aisselle, main sur la tête", [
      { t: "Tourne la tête", s: "Tourne la tête vers le côté, à moitié, sans bouger les épaules.", a: assis(), b: assis({ headY: 40 }), cam: { yaw: 0.1, pitch: 0.1, dist: 2.2, ty: 1.14 }, inset: null, x: XZ },
      { t: "Baisse le nez", s: "Le nez descend vers l'aisselle, la nuque s'allonge de l'autre côté.", a: assis({ headY: 40 }), b: assis({ headY: 40, head: 30, cou: [17, -5] }), cam: { yaw: -0.5, pitch: 0.12, dist: 2.2, ty: 1.14 }, inset: null, x: XZ },
      { t: "Pose la main", s: "Pose la main sur l'arrière de la tête. Son poids suffit, on ne tire pas.", a: merge(E3.poses.monte, { headY: 40, head: 30, cou: [17, -5] }), b: E3.poses.etire, cam: { yaw: -0.75, pitch: 0.16, dist: 2.4, ty: 1.14 }, inset: null, x: XZ }
    ]);
  }

  var TRAP = ["Nez vers l'aisselle, main sur la tête", "Oreille vers l'épaule, main sur la tête", "Sphinx, la tête descend et remonte"], HAUSSE = ["Haussement d'épaules, deux haltères", "Haussement d'une épaule, une kettlebell"];
  function finir() {
    F.forEach(function (f) { if (window.KineMuscles && KineMuscles.pose) KineMuscles.pose(f.name, HAUSSE.indexOf(f.name) >= 0 ? ["trapezes", "cou"] : TRAP.indexOf(f.name) >= 0 ? ["cou", "trapezes"] : ["cou"]); });
    if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k];
  }
  finir(); document.addEventListener("DOMContentLoaded", finir);
  window.KineCouEx = { names: F.map(function (f) { return f.name; }) };
})();
