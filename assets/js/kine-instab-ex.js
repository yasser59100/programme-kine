/* ═══════════ KinéForce — instabilité de cheville : fibulaires, équilibre perturbé, sauts tenus, arrêts ═══════════
   Base : essais sur l'instabilité chronique (sauts puis stabilisation, élastique, équilibre). Mouvements repérés en vidéo, redessinés avec Yass. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib || !KineAvatar.flux || !window.KineBiblio || !KineBiblio.extend) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, EQ = ["mollets", "fibulaires", "moyen_fessier"], KB = { load: "L", loadKind: "kettlebell" };
  function copie(o) { return typeof o === "function" ? o : Array.isArray(o) ? o.map(copie) : o && typeof o === "object" ? Object.keys(o).reduce(function (r, k) { r[k] = copie(o[k]); return r; }, {}) : o; }
  function reg(n, d) { if (!KineAvatar.supports(n)) KineAvatar.register(n, d); }
  function dyn(n, d, K) { if (KineAvatar.supports(n)) return; d.poses = { x: K[0].p }; d.steps = [step("x", 1, "x", null, "up")]; d.start = "x"; reg(n, d); KineAvatar.flux(n, K); }
  function Z(m) { return { leg: "work", m: m }; }
  function blocs(x) { return Object.assign({ sides: "blocks", sideWord: "jambe" }, x); }

  /* ═════ MOBILITÉ ET FIBULAIRES ═════ */
  /* 1. Genou devant les orteils, la kettlebell posée sur le genou appuie dans l'axe */
  (function () {
    var B = KineAvatar._def("Genou devant les orteils, un genou au sol"); if (!B) return;
    var d = copie(B);
    Object.keys(d.poses).forEach(function (k) { d.poses[k].LA = { hand: { at: k === "avant" ? [0.2, 0.7, 0.58] : [0.2, 0.78, 0.36], pole: [1, -0.4, -0.3] }, surCuisse: { u: 0.84 } }; });
    d.load = "L"; d.loadKind = "kettlebell"; d.steps = [step("avant", 3, "Le genou avance", null, "up"), step("avant", 3, "Tiens, talon au sol", null, "hold"), step("loin", 2, "Reviens", null, "down")];
    reg("Genou devant les orteils, avec une kettlebell", d);
  })();

  /* 2. Assis, l'élastique autour des deux avant-pieds : les pointes s'écartent */
  function cuisse(s) { return { hand: { at: [s * 0.17, 0.7, -0.06], pole: [s, -0.1, -0.3] }, touche: { peau: { j: s > 0 ? "L" : "R", u: 0.45, a: 0 }, h: 0.004, monde: 1, f: [0, 0, 1], k: 0 }, fing: [10, 12, 8, -20, 8, 4, 0] }; }
  function assis(x, z, yaw) { function s(q) { return { foot: { at: [q * x, 0, z], yaw: q * yaw, pole: [q * 0.05, 0.05, 1] } }; } return { glide: true, pelvis: { p: [0, 0.53, -0.36], r: [0, 0, 0] }, spine: [4, 0, 0], head: 0, L: s(1), R: s(-1), LA: cuisse(1), RA: cuisse(-1) }; }
  reg("Écarter les pointes de pieds, élastique", {
    noIso: true, props: ["chair"], bands: [["LF", "RF"]], camera: { yaw: 0.35, pitch: 0.3, dist: 3.7, ty: 0.58, tz: -0.1, keep: true }, zone: { leg: "both", m: ["fibulaires"] }, start: "in", thumb: "out",
    poses: { "in": assis(0.1, 0.14, 0), out: assis(0.165, 0.122, 32) },
    steps: [step("out", 1.5, "Écarte les pointes de pieds", null, "up"), step("out", 2, "Tiens, talons au sol", null, "hold"), step("in", 3, "Reviens en freinant", null, "down")]
  });

  /* Éversion et inversion déjà dans l'appli : le talon pivote au sol, le pied ne se soulève plus */
  ["Éversion à l'élastique", "Inversion à l'élastique", "Éversion à l'élastique, retour en 4 secondes", "Inversion à l'élastique, retour en 4 secondes"].forEach(function (n) { var d = KineAvatar._def(n); if (d) Object.keys(d.poses).forEach(function (k) { d.poses[k].glide = true; }); });

  /* 3. Sur un pied, l'élastique tire l'avant du pied vers l'intérieur */
  function tient(x, r) { return { pelvis: { p: [0.045 + x, "auto", 0], r: [2, 0, r], dy: -0.012 }, spine: [2, -r, 0], head: 0, L: { foot: { at: [0.1, 0, 0.12], yaw: 0 } }, R: { ang: [24, 4, 0, 52, 0] }, LA: { ang: [10, 34, 0, 18] }, RA: { ang: [10, 34, 0, 18] } }; }
  reg("Équilibre sur un pied, élastique au pied", blocs({
    sideWord: "pied", noIso: true, timed: { byWeek: [20, 30, 40, 45] }, bands: [["LF", [-0.62, 0.06, 0.14]]], camera: { yaw: 0.75, pitch: 0.2, dist: 3.9, ty: 0.8 }, zone: Z(["fibulaires", "mollets"]), start: "a", thumb: "a",
    poses: { a: tient(0, 0), b: tient(0.012, 1.5) },
    steps: [step("b", 1.6, "Résiste, pied à plat", null, "hold"), step("a", 1.6, "Appuie le gros orteil", null, "hold")]
  }));

  /* ═════ ÉQUILIBRE PERTURBÉ ET FORCE ═════ */
  /* 4 et 5. Kettlebell d'un côté à l'autre, tenue à deux mains */
  function mains(x, y, z) { return { LA: { hand: { at: [x, y, z], pole: [1, -0.7, -0.1], sp: true, tourne: true } }, RA: { hand: { at: [-x, y, z], pole: [-1, -0.45, 0.3], sp: true }, fing: [30, 24, 14, -16, 22, 1, 0], hold: { p: [0, -0.056, -0.017], n: [0, 0, 1], f: [-1, 0.6, 0], gap: 0 }, holdK: 1 } }; }
  function porte(t, h) { return merge({ pelvis: { p: [0.05 - t * 0.0006, 0.905 + h, 0], r: [4, t * 0.25, 0] }, spine: [4, 0, t], head: -4, L: { foot: { at: [0.1, h, 0.12], yaw: 0, pole: [0, 0.05, 1] } }, R: { ang: [20, 4, 0, 56, 0] } }, mains(0.11, 0.3, 0.39)); }
  function balance(n, h, x) {
    dyn(n, blocs(Object.assign({ sideWord: "pied", camera: { yaw: 0.6, dist: 5, ty: 0.86, keep: true }, rythme: "lentement, 1 à 2 s par côté", zone: Z(EQ), thumb: "g" }, KB, x)), [
      { p: porte(30, h), n: "g", fin: "fin", d: 1.1, l: "De ce côté", k: "up" }, { p: porte(29, h), d: 0.35 }, { p: porte(0, h), d: 0.6 },
      { p: porte(-32, h), n: "d", d: 0.6, l: "De l'autre côté", k: "down" }, { p: porte(-31, h), d: 0.35 }, { p: porte(0, h), d: 0.6 }]);
  }
  balance("Kettlebell d'un côté à l'autre, sur un pied", 0);
  balance("Kettlebell d'un côté à l'autre, sur un coussin", 0.08, { props: ["cushion"], cushion: { x: 0.1, z: 0.05 } });

  /* 6. Penché en avant sur un pied, les mains visent trois points */
  function droit() { return { pelvis: { p: [0.05, 0.905, 0], r: [3, 0, 0] }, spine: [3, 0, 0], head: -2, L: { foot: { at: [0.1, 0, 0.12], yaw: 0, pole: [0, 0.05, 1] } }, R: { ang: [14, 4, 0, 40, 5] }, LA: { ang: [24, 12, 0, 40] }, RA: { ang: [24, 12, 0, 40] } }; }
  function vise(t) { return { pelvis: { p: [0.06, 0.865, -0.13], r: [58, t * 0.5, 0] }, spine: [8, 0, t * 0.7], head: -14, L: { foot: { at: [0.1, 0, 0.12], yaw: 0, pole: [0, 0.05, 1] } }, R: { ang: [-6, 4, 0, 14, 15] }, LA: { ang: [94, 6, 0, 8] }, RA: { ang: [94, 6, 0, 8] } }; }
  dyn("Penché sur un pied, vise trois points", blocs({ rythme: "1 à 2 s par point", camera: { yaw: 1.1, dist: 4.6, ty: 0.8 }, zone: Z(["fessiers", "ischios", "mollets", "fibulaires"]), thumb: "milieu" }, 0), [
    { p: droit(), n: "haut", fin: "fin", d: 1.1, l: "Remonte", k: "up" }, { p: vise(32), n: "g", d: 1.3, l: "Vise d'un côté", k: "down" }, { p: vise(32), d: 0.3 },
    { p: droit(), n: "haut2", d: 1.1, l: "Remonte", k: "up" }, { p: vise(0), n: "milieu", d: 1.3, l: "Vise devant", k: "down" }, { p: vise(0), d: 0.3 },
    { p: droit(), n: "haut3", d: 1.1, l: "Remonte", k: "up" }, { p: vise(-32), n: "d", d: 1.3, l: "Vise de l'autre côté", k: "down" }, { p: vise(-32), d: 0.3 }
  ]);

  /* 7. Debout sur la marche, l'autre pied va toucher le sol devant, sur le côté, derrière */
  function haut(P, sp, R, b) { return { pelvis: { p: P.slice(0, 3), r: [P[3], 0, P[4] || 0] }, spine: [sp, 0, 0], head: -sp, L: { foot: { at: [0.1, 0.18, 0.1], yaw: 0, pole: [0, 0.05, 1] } }, R: { foot: { at: R.slice(0, 3), yaw: 0, lift: R[3], sol: false, pole: [-0.05, 0.05, 1] } }, LA: { ang: [b, 24, 0, 22] }, RA: { ang: [b, 24, 0, 22] } }; }
  var SUR = haut([0.045, 1.085, -0.01, 2], 3, [-0.12, 0.26, 0.06, 6], 10);
  dyn("Sur la marche, touche le sol autour", blocs({ props: ["step"], stepAt: { x: 0.3, z: 0.02 }, rythme: "1 à 2 s par descente", camera: { yaw: -0.6, pitch: 0.16, dist: 4.5, ty: 0.85 }, zone: Z(["quadriceps", "mollets", "fibulaires"]), thumb: "cote" }, 0), [
    { p: SUR, n: "haut", fin: "fin", d: 0.9, l: "Remonte", k: "up" }, { p: haut([0.045, 0.9, -0.03, 12], 7, [-0.12, 0, 0.38, 0], 30), n: "devant", d: 1.3, l: "Touche devant", k: "down" },
    { p: SUR, n: "haut2", d: 1, l: "Remonte", k: "up" }, { p: haut([0.05, 0.92, -0.05, 13], 7, [-0.33, 0, 0.1, 0], 30), n: "cote", d: 1.3, l: "Touche sur le côté", k: "down" },
    { p: SUR, n: "haut3", d: 1, l: "Remonte", k: "up" }, { p: haut([0.045, 0.915, -0.03, 16], 8, [-0.14, 0, -0.34, 46], 34), n: "derriere", d: 1.3, l: "Touche derrière", k: "down" }
  ]);

  /* 8 et 9. Fente avant, le pied se pose sur un coussin */
  function fente(P, sp, L, R, B) { return merge({ pelvis: { p: [0, P[0], P[1]], r: [P[2], 0, 0] }, spine: [sp, 0, 0], head: -sp, L: { foot: { at: [0.1, L[0], L[1]], yaw: 0, lift: L[2], sol: false, pole: [0, 0.05, 1] } }, R: { foot: { at: [-0.1, 0, -0.12], yaw: -2, lift: R, pole: [-0.02, 0.05, 1] } } }, B); }
  function fentes(n, B, x) {
    dyn(n, blocs(Object.assign({ props: ["cushion"], cushion: { x: 0.1, z: 0.45 }, rythme: "descends en 1 s, tiens 1 s, repousse", camera: { yaw: 1.2, dist: 5, ty: 0.8, tz: 0.12, keep: true }, zone: Z(["quadriceps", "fessiers", "mollets", "fibulaires"]), thumb: "bas" }, x)), [
      { p: fente([0.93, -0.24, 2], 2, [0, -0.12, 0], 0, B), n: "debout", fin: "fin", d: 0.6, l: "Repousse et reviens", k: "up" }, { p: fente([0.9, -0.08, 4], 3, [0.2, 0.22, 4], 12, B), d: 0.55 },
      { p: fente([0.84, 0.06, 6], 4, [0.08, 0.5, 0], 30, B), n: "pose", d: 0.45, l: "Pose le pied au milieu", k: "down" }, { p: fente([0.71, 0.14, 7], 4, [0.08, 0.5, 0], 50, B), n: "bas", d: 0.9, l: "Descends, genou stable", k: "down" },
      { p: fente([0.713, 0.14, 7], 4, [0.08, 0.5, 0], 50, B), n: "tenu", d: 0.9, l: "Tiens", k: "hold" }, { p: fente([0.84, 0.03, 5], 4, [0.08, 0.5, 0], 30, B), d: 0.7 }, { p: fente([0.9, -0.1, 3], 3, [0.2, 0.2, 4], 10, B), d: 0.45 }]);
  }
  fentes("Fente avant, pied sur un coussin", { LA: { ang: [6, 26, 0, 34] }, RA: { ang: [6, 26, 0, 34] } });
  fentes("Fente sur un coussin, avec deux haltères", { LA: { ang: [4, 19, 0, 6] }, RA: { ang: [4, 19, 0, 6] } }, { load: "both", loadKind: "dumbbell" });

  /* ═════ SAUTS TENUS, ARRÊTS ═════ */
  /* Un appui sur la jambe gauche en (x, z) : ph 0 amorti, 1 poussée, 2 contact, 3 tenu ; vx, vz : sens du saut */
  function appui(x, z, h, ph, vx, vz) {
    var y = [0.8, 0.965, 0.95, 0.835][ph], l = [2, 46, 22, 0][ph], ln = [16, 4, 7, 12][ph], a = [0.015, 0.17, -0.15, 0][ph], b = [22, 34, 30, 16][ph];
    return { pelvis: { p: [x - 0.06 + vx * a, y + h, z - 0.125 + vz * a - (ph === 0 ? 0.03 : 0)], r: [ln, 0, 0] }, spine: [ln * 0.6, 0, 0], head: -ln * 0.6, L: { foot: { at: [x, h, z], yaw: 0, lift: l, pole: [0, 0.05, 1] } }, R: { ang: [[30, 38, 36, 28][ph], 5, 0, [92, 100, 98, 88][ph], 0] }, LA: { ang: [b, [32, 38, 36, 30][ph], 0, 40] }, RA: { ang: [b, [32, 38, 36, 30][ph], 0, 40] } };
  }
  var V = "#0B9E7A";   // plots : vert = où tu te poses, orange = ce que tu passes
  // va et vient entre A et B, chaque réception est tenue
  function tenus(n, A, B, lab, x) {
    var v = [B[0] - A[0], B[1] - A[1]], w = [-v[0], -v[1]], ha = A[2] || 0, hb = B[2] || 0;
    dyn(n, blocs(Object.assign({ zone: Z(EQ), thumb: "tenuB", rythme: "tiens 2 s à chaque réception" }, x)), [
      { p: appui(A[0], A[1], ha, 3, 0, 0), n: "tenuA", fin: "fin", d: 0.5, l: "Tiens, sans bouger", k: "hold" }, { p: appui(A[0], A[1], ha, 3, 0, 0), n: "restA", d: 1.6, l: "Tiens, sans bouger", k: "hold" }, { p: appui(A[0], A[1], ha, 0, v[0], v[1]), d: 0.4 }, { p: appui(A[0], A[1], ha, 1, v[0], v[1]) },
      { p: appui(B[0], B[1], hb, 2, v[0], v[1]), vol: 0.075, tuck: 0.035, air: { n: "airB", l: lab[0] } }, { p: appui(B[0], B[1], hb, 0, v[0], v[1]), n: "posB", d: 0.27, l: "Genou souple", k: "down" },
      { p: appui(B[0], B[1], hb, 3, 0, 0), d: 0.5 }, { p: appui(B[0], B[1], hb, 3, 0, 0), n: "tenuB", d: 1.6, l: "Tiens, sans bouger", k: "hold" }, { p: appui(B[0], B[1], hb, 0, w[0], w[1]), d: 0.4 }, { p: appui(B[0], B[1], hb, 1, w[0], w[1]) },
      { p: appui(A[0], A[1], ha, 2, w[0], w[1]), vol: 0.075, tuck: 0.035, air: { n: "airA", l: lab[1] } }, { p: appui(A[0], A[1], ha, 0, w[0], w[1]), n: "posA", d: 0.27, l: "Genou souple", k: "down" }]);
  }
  tenus("Saut sur le côté, réception tenue", [-0.08, 0.12], [0.3, 0.12], ["Saute sur le côté", "Dans l'autre sens"], { trace: [[-0.08, 0.12], [0.3, 0.12]], plots: [{ x: 0.11, z: 0.1 }, { x: -0.08, z: 0.36, c: V }, { x: 0.3, z: 0.36, c: V }], camera: { yaw: 0.35, pitch: 0.3, dist: 5.2, ty: 0.68, tx: 0.08, tz: 0.12, keep: true } });
  tenus("Saut en diagonale, réception tenue", [-0.08, -0.06], [0.22, 0.3], ["Saute en diagonale", "Reviens en arrière"], { trace: [[-0.08, -0.06], [0.22, 0.3]], plots: [{ x: 0.07, z: 0.11 }, { x: -0.27, z: -0.06, c: V }, { x: 0.41, z: 0.3, c: V }], camera: { yaw: 0.35, pitch: 0.32, dist: 5.4, ty: 0.66, tz: 0.12, keep: true } });
  tenus("Saut sur un pied, réception sur un coussin", [0.08, -0.12], [0.08, 0.35, 0.08], ["Saute sur le coussin", "Reviens au sol"], { props: ["cushion"], cushion: { x: 0.08, z: 0.28 }, trace: [[0.08, -0.12], [0.08, 0.06]], plots: [{ x: 0.27, z: -0.12, c: V }, { x: 0.4, z: 0.3, c: V }], camera: { yaw: 0.95, pitch: 0.28, dist: 5.3, ty: 0.85, tz: 0.06, keep: true } });

  /* 13. Zigzag : avant, puis retour */
  (function () {
    var P = [[0.26, -0.12], [-0.1, 0.1], [0.26, 0.32], [-0.1, 0.1]], K = [], N = P.length, L = ["Saute en zigzag", "Encore un", "Repars en arrière", "Reviens au départ"];
    P.forEach(function (p, i) {
      var q = P[(i + 1) % N], u = P[(i + N - 1) % N], v = [q[0] - p[0], q[1] - p[1]], w = [p[0] - u[0], p[1] - u[1]];
      if (i) K.push({ p: appui(p[0], p[1], 0, 2, w[0], w[1]), vol: 0.075, tuck: 0.035, air: { n: "air" + i, l: L[i - 1] } });
      K.push({ p: appui(p[0], p[1], 0, 0, v[0], v[1]), n: "sol" + i, l: i ? null : "Réception douce", k: "down" }); if (!i) K[0].fin = "fin";
      K.push({ p: appui(p[0], p[1], 0, 1, v[0], v[1]) });
    });
    K.push({ p: appui(P[0][0], P[0][1], 0, 2, P[0][0] - P[3][0], P[0][1] - P[3][1]), vol: 0.075, tuck: 0.035, air: { n: "air4", l: L[3] } });
    dyn("Sauts en zigzag sur une jambe", blocs({ trace: P.slice(0, 3), plots: [{ x: 0.08, z: -0.12 }, { x: 0.08, z: 0.1 }, { x: 0.08, z: 0.32 }], rythme: "sauts enchaînés, réguliers", zone: Z(EQ), thumb: "air1", camera: { yaw: 0.35, pitch: 0.36, dist: 5.3, ty: 0.64, tz: 0.12, keep: true } }), K);
  })();

  /* 14. Course sur place, puis arrêt net sur un pied */
  (function () {
    function foulee(s, ph) {   // ph 0 : appui plié, 1 : poussée, 2 : contact ; s : jambe d'appui
      var S = s > 0 ? "L" : "R", W = s > 0 ? "R" : "L", o = { pelvis: { p: [s * 0.03, [0.895, 0.95, 0.94][ph], 0.0], r: [6, 0, 0] }, spine: [4, 0, 0], head: -5 }, g = [0.5, 0.85, 0.7][ph], ar = [6, 20, 14][ph];
      o[S] = { foot: { at: [s * 0.085, 0, 0.12], yaw: 0, lift: [8, 38, 24][ph], pole: [s * 0.04, 0.05, 1] } };
      o[W] = { foot: { at: [-s * 0.085, 0.1 + 0.22 * g, 0.06 + 0.16 * g], yaw: 0, lift: 14, sol: false, pole: [-s * 0.04, 0.05, 1] } };
      o[S + "A"] = { ang: [6 + ar, 21, 0, 84] }; o[W + "A"] = { ang: [6 - ar, 21, 0, 84] }; return o;
    }
    function stop(y) { return { pelvis: { p: [0.045, y, -0.02], r: [11, 0, 0] }, spine: [6, 0, 0], head: -8, L: { foot: { at: [0.085, 0, 0.12], yaw: 0, lift: 0, pole: [0, 0.05, 1] } }, R: { foot: { at: [-0.1, 0.26, 0.05], yaw: 0, lift: 14, sol: false, pole: [-0.04, 0.05, 1] } }, LA: { ang: [22, 30, 0, 44] }, RA: { ang: [22, 30, 0, 44] } }; }
    var K = [{ p: stop(0.835), n: "stop", fin: "fin", d: 0.4, l: "Stop, sur un pied", k: "hold" }, { p: stop(0.838), n: "tenu", d: 1.8, l: "Tiens, sans bouger", k: "hold" }, { p: foulee(1, 0), d: 0.35 }, { p: foulee(1, 1), d: 0.18 }], s = -1, i;
    for (i = 0; i < 3; i++, s = -s) K.push({ p: foulee(s, 2), vol: 0.028, air: { n: "air" + i, l: "Cours sur place" } }, { p: foulee(s, 0), d: 0.16 }, { p: foulee(s, 1), d: 0.19 });
    K.push({ p: foulee(1, 2), vol: 0.028, air: { n: "airS", l: "Prépare l'arrêt" } }, { p: stop(0.8), d: 0.28 });
    dyn("Course sur place, stop sur un pied", blocs({ rythme: "cours 3 s, tiens 2 s", zone: Z(EQ), thumb: "stop", camera: { yaw: 1, dist: 4.5, ty: 0.92 } }), K);
  })();

  /* ═════ FICHES ═════ */
  var STOP = "Arrête si la cheville tourne, lâche ou devient douloureuse. Reprends plus facile la prochaine fois.", APPUI = "un appui stable à portée de main";
  function E(name, group, color, kit, reps, desc, cue, err, tip, gear) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: STOP, gear: gear || null }; }
  var F = [
    E("Genou devant les orteils, avec une kettlebell", "mobilite", 1, ["un tapis", "une kettlebell ou un sac lourd"], "10 répétitions par pied",
      "Un genou au sol, l'autre pied à plat devant toi, la charge posée sur le genou. Avance le genou au-dessus des orteils en 3 secondes, tiens 3 secondes, puis reviens.",
      "Le talon reste collé au sol, la charge appuie doucement.", "Le genou ne rentre pas vers l'intérieur.", "Plus facile : sans charge. Plus dur : une charge plus lourde, ou tiens 10 secondes.", "charge"),
    E("Écarter les pointes de pieds, élastique", "mollet", 1, ["un élastique", "une chaise"], "15 répétitions",
      "Assis, l'élastique autour de l'avant des deux pieds. Garde les talons au sol, écarte les pointes de pieds, tiens 2 secondes, puis reviens en freinant.",
      "Ce sont les pieds qui tournent, pas les genoux.", "Les genoux ne s'écartent pas pour aider.", "Plus facile : un élastique léger. Plus dur : un élastique plus fort, retour en 5 secondes.", "elastique"),
    E("Équilibre sur un pied, élastique au pied", "equilibre", 2, ["un élastique", "un point fixe solide au ras du sol", APPUI], "30 secondes par pied",
      "L'élastique autour de l'avant du pied, accroché au ras du sol du côté intérieur. Tiens sur ce pied et résiste : le pied ne se laisse pas tirer.",
      "Garde trois appuis : talon, gros orteil, petit orteil.", "Le bord du pied ne se décolle pas.", "Plus facile : une main au mur. Plus dur : éloigne-toi du point fixe.", "elastique"),
    E("Kettlebell d'un côté à l'autre, sur un pied", "equilibre", 2, ["une kettlebell légère", APPUI], "10 allers-retours par pied",
      "Sur un pied, la kettlebell tenue à deux mains devant le ventre. Tourne le buste pour l'emmener d'un côté, puis de l'autre, sans poser le pied.",
      "Le buste tourne, le pied reste immobile au sol.", "Le genou d'appui ne se tend pas à fond.", "Plus facile : sans charge. Plus dur : tends un peu les bras, puis sur un coussin.", "charge"),
    E("Kettlebell d'un côté à l'autre, sur un coussin", "equilibre", 3, ["une kettlebell légère", "un coussin ferme", APPUI], "8 allers-retours par pied",
      "Sur un pied, au milieu d'un coussin ferme. Emmène la kettlebell d'un côté, puis de l'autre, à deux mains, sans poser le pied.",
      "Va lentement : la cheville corrige sans arrêt, c'est le but.", "Le pied ne se place pas au bord du coussin.", "Plus facile : au sol. Plus dur : plus vite, ou une charge plus lourde.", "charge"),
    E("Penché sur un pied, vise trois points", "equilibre", 2, [APPUI], "4 tours par jambe",
      "Sur un pied, penche-toi dos droit, l'autre jambe recule. Tes mains visent un point d'un côté, puis devant, puis de l'autre côté. Remonte entre chaque.",
      "Penche-toi à partir des hanches, le dos reste plat.", "Le genou d'appui ne part pas vers l'intérieur.", "Plus facile : penche-toi moins. Plus dur : une charge légère dans les mains."),
    E("Sur la marche, touche le sol autour", "equilibre", 2, ["une marche basse", APPUI], "4 tours par jambe",
      "Debout sur la marche, sur un pied, au bord. L'autre pied descend effleurer le sol devant, puis sur le côté, puis derrière. Remonte entre chaque.",
      "Effleure le sol, sans t'appuyer dessus.", "Le genou d'appui ne rentre pas vers l'intérieur.", "Plus facile : une marche plus basse ou une main au mur. Plus dur : un haltère dans chaque main."),
    E("Fente avant, pied sur un coussin", "equilibre", 2, ["un coussin ferme"], "8 répétitions par jambe",
      "Fais un pas en avant et pose le pied au milieu d'un coussin ferme. Descends, tiens 1 seconde, cheville et genou stables, puis repousse pour revenir.",
      "Pose le pied à plat, au milieu du coussin.", "Le genou ne part pas sur le côté.", "Plus facile : au sol, sans coussin. Plus dur : avec deux haltères."),
    E("Fente sur un coussin, avec deux haltères", "equilibre", 3, ["un coussin ferme", "deux haltères"], "8 répétitions par jambe",
      "Un haltère dans chaque main, bras le long du corps. Avance un pied au milieu du coussin, descends, tiens 1 seconde, puis repousse pour revenir.",
      "Le buste reste droit, les haltères pendent.", "On ne se laisse pas tomber sur le coussin.", "Plus facile : sans haltères. Plus dur : augmente de 1 à 2 kg par main.", "charge"),
    E("Saut sur le côté, réception tenue", "equilibre", 3, ["un sol antidérapant", "3 plots bas (ou des repères au sol)"], "5 allers-retours par jambe",
      "Sur un pied, saute sur le côté par-dessus le plot et reprends-toi sur le même pied. Tiens 2 secondes sans bouger, puis saute dans l'autre sens.",
      "Réception silencieuse, genou souple au-dessus du pied.", "On ne repart pas avant d'être stable.", "Plus facile : un tout petit saut. Plus dur : saute plus loin, puis tiens 5 secondes."),
    E("Saut en diagonale, réception tenue", "equilibre", 3, ["un sol antidérapant", "3 plots bas (ou des repères au sol)"], "5 allers-retours par jambe",
      "Sur un pied, saute en avant en diagonale par-dessus le plot et reprends-toi sur le même pied. Tiens 2 secondes, puis reviens en arrière par le même chemin.",
      "Regarde devant toi, pas tes pieds.", "La cheville ne roule pas vers l'extérieur.", "Plus facile : un tout petit saut. Plus dur : change de diagonale à chaque fois."),
    E("Saut sur un pied, réception sur un coussin", "equilibre", 3, ["un coussin ferme qui ne glisse pas", "2 plots bas (facultatif)", APPUI], "5 répétitions par jambe",
      "Sur un pied, saute en avant et reprends-toi au milieu d'un coussin ferme. Tiens 2 secondes, puis reviens au sol d'un petit saut.",
      "Vise le milieu du coussin.", "Le coussin ne doit pas glisser : vérifie avant de sauter.", "Plus facile : sans coussin. Plus dur : tiens 5 secondes."),
    E("Sauts en zigzag sur une jambe", "equilibre", 3, ["un sol antidérapant", "3 plots bas (ou des repères au sol)"], "5 tours par jambe",
      "Sur un pied, avance en zigzag entre les plots par petits sauts, puis repars en arrière par le même chemin, sans t'arrêter.",
      "De petits sauts réguliers, la cheville reste solide.", "On ne se réceptionne pas sur le bord du pied.", "Plus facile : sur deux pieds. Plus dur : plus vite, ou plus large."),
    E("Course sur place, stop sur un pied", "equilibre", 3, ["un espace dégagé"], "5 répétitions par jambe",
      "Cours sur place quelques secondes, puis arrête-toi net sur un pied. Tiens 2 secondes sans bouger, puis repars.",
      "Freine en pliant le genou, le pied à plat.", "Le deuxième pied ne se pose pas pour rattraper.", "Plus facile : marche sur place. Plus dur : quelqu'un dit stop par surprise.")
  ];
  KineBiblio.extend(F);

  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Genou devant les orteils, avec une kettlebell": U("Redonne de la souplesse à une cheville raide après des entorses.", ["Descendre un escalier", "S'accroupir", "Atterrir en souplesse"]),
    "Écarter les pointes de pieds, élastique": U("Renforce les muscles du bord de la jambe, ceux qui retiennent la cheville quand elle tourne.", ["Marcher sur un chemin irrégulier", "Porter des chaussures à talon", "Courir en forêt"]),
    "Équilibre sur un pied, élastique au pied": U("Les muscles du côté de la cheville travaillent debout, comme quand elle est sur le point de tourner.", ["Marcher sur des pavés", "Monter sur un trottoir", "Randonner"]),
    "Kettlebell d'un côté à l'autre, sur un pied": U("La cheville apprend à rester stable pendant que le haut du corps bouge.", ["Porter des courses en se tournant", "Passer un ballon", "Ranger en hauteur"]),
    "Kettlebell d'un côté à l'autre, sur un coussin": U("Même travail sur un sol mou : la cheville réagit plus vite.", ["Marcher dans le sable", "Marcher dans l'herbe", "Jouer sur un terrain gras"]),
    "Penché sur un pied, vise trois points": U("La cheville et la hanche tiennent ensemble pendant que tu te penches.", ["Ramasser un objet au sol", "Jardiner", "Changer de direction"]),
    "Sur la marche, touche le sol autour": U("Le pied d'appui contrôle la descente dans toutes les directions.", ["Descendre un escalier", "Descendre d'un trottoir", "Descendre d'un bus"]),
    "Fente avant, pied sur un coussin": U("La cheville se stabilise au moment précis où le pied se pose.", ["Marcher sur un sol mou", "Poser le pied sans regarder", "Avancer vers un ballon"]),
    "Fente sur un coussin, avec deux haltères": U("La jambe entière reste stable avec du poids en plus.", ["Porter des courses", "Randonner avec un sac", "Travailler sur un sol irrégulier"]),
    "Saut sur le côté, réception tenue": U("Apprend à bloquer la cheville après un déplacement sur le côté.", ["Jouer au tennis", "Dribbler", "Éviter un obstacle"]),
    "Saut en diagonale, réception tenue": U("La cheville se stabilise dans des directions variées, comme en jeu.", ["Changer de direction", "Jouer au basket", "Courir en sentier"]),
    "Saut sur un pied, réception sur un coussin": U("La cheville réagit vite quand le sol n'est pas stable.", ["Atterrir sur un terrain irrégulier", "Courir en forêt", "Reprendre les sports de ballon"]),
    "Sauts en zigzag sur une jambe": U("Enchaîner les appuis sans que la cheville lâche.", ["Dribbler", "Slalomer", "Descendre un sentier"]),
    "Course sur place, stop sur un pied": U("Freiner net sur une jambe, sans que la cheville tourne.", ["S'arrêter après un sprint", "Jouer au foot", "Rattraper un déséquilibre"])
  };

  var S = window.KineSources = window.KineSources || {}, SEUL = " (pas d'étude sur cet exercice seul)", E3 = "https://e3rehab.com/blog/cai/";
  function src(l, t, u) { l.forEach(function (n) { S[n] = { t: t, u: u }; }); }
  src(["Saut sur le côté, réception tenue", "Saut en diagonale, réception tenue"], "Mouvement d'un programme de sauts tenus étudié sur l'instabilité chronique (essai de 2018, programme complet, pas l'exercice seul)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6138271/");
  src(["Saut sur un pied, réception sur un coussin"], "Adapté d'un programme de sauts tenus, avec surface instable aux derniers niveaux (essai de 2018, programme complet, pas l'exercice seul)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6138271/");
  src(["Écarter les pointes de pieds, élastique"], "Mouvement d'une vidéo YouTube de renforcement de cheville" + SEUL, "https://www.youtube.com/watch?v=YGPnqHVgohk");
  src(["Équilibre sur un pied, élastique au pied"], "Mouvement d'une vidéo YouTube de kinésithérapie sur la stabilité de cheville" + SEUL, "https://www.youtube.com/shorts/HkhrtutQoPc");
  src(["Kettlebell d'un côté à l'autre, sur un pied", "Kettlebell d'un côté à l'autre, sur un coussin", "Penché sur un pied, vise trois points"], "Adapté du programme d'E3 Rehab, kinésithérapeutes, pour l'instabilité chronique (programme, pas un essai)", E3);
  src(["Sur la marche, touche le sol autour"], "Mouvement d'un programme étudié sur l'instabilité de cheville (Journal of Foot and Ankle Research, 2022, pas l'exercice seul)", "https://jfootankleres.biomedcentral.com/articles/10.1186/s13047-022-00514-x");
  src(["Fente avant, pied sur un coussin", "Fente sur un coussin, avec deux haltères", "Sauts en zigzag sur une jambe"], "Adapté d'un programme étudié sur l'instabilité chronique (IJSPT, programme complet, pas l'exercice seul)", "https://ijspt.scholasticahq.com/article/167120");
  src(["Genou devant les orteils, avec une kettlebell"], "Variante avec charge d'un exercice de Rehab Science pour la cheville" + SEUL, "https://www.youtube.com/shorts/3hC3BobNVjI");
  src(["Course sur place, stop sur un pied"], "Le freinage fait partie de la reprise du sport après entorse (guide de l'Hospital for Special Surgery)" + SEUL, "https://www.hss.edu/files/HSSRehabilitationClinicalGuidelines-Ankle-Sprain-Non-operative.pdf");

  function finir() {
    F.forEach(function (f) { var d = KineAvatar._def(f.name); if (d && window.KineMuscles && KineMuscles.pose) KineMuscles.pose(f.name, d.zone.m); });
    if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k];
  }
  finir(); document.addEventListener("DOMContentLoaded", finir);
  window.KineInstabEx = { names: F.map(function (f) { return f.name; }) };
})();
