/* ══════════════════════════════════════════════════════════════════════════
   KinéForce, toutes les marches : un vrai pas, et le sol qui défile
   ──────────────────────────────────────────────────────────────────────────
   Chargé après les fichiers d'exercices : reprend les marches existantes (mêmes noms, fiches, consignes et muscles)
   et remplace seulement leur mouvement. Yass reste au milieu de l'image, le couloir défile à la vitesse de ses pas :
   un pied posé avance exactement comme le sol, il ne glisse jamais.
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib || !KineAvatar.lib.reculer) return;
  var lib = KineAvatar.lib, step = lib.step, PI = Math.PI, NOMS = [];
  var copy = function (o) { return JSON.parse(JSON.stringify(o)); };
  function doux(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * x * (x * (6 * x - 15) + 10); }
  function bosse(x) { return x <= 0 || x >= 1 ? 0 : 16 * x * x * (1 - x) * (1 - x); }

  // Remplace le mouvement d'une marche. f(t) : pose à l'instant t, T : durée de la boucle, n : nombre d'étapes affichées
  function pose(nom, f, T, n, couloir, cam, plus) {
    var d = KineAvatar._def(nom); if (!d) return;
    var anciens = d.steps, q = {}, st = [];
    var M = Array.isArray(n) ? [0].concat(n) : null, N = M ? n.length : n;   // n : nombre d'étapes égales, ou instants de fin de chaque étape
    for (var i = 0; i <= N; i++) { var t = M ? M[i] : T * i / N; q["p" + i] = f(t); if (i) { var a = anciens[(i - 1) % anciens.length]; st.push(step("p" + i, t - (M ? M[i - 1] : T * (i - 1) / N), a.label, a.say, a.kind)); } }
    d.poses = q; d.steps = st; d.start = "p0"; d.thumb = "p1"; d.sampleJump = f; d.couloir = couloir; d.noIso = true;
    d.camera = Object.assign({}, d.camera, cam); if (plus) Object.assign(d, plus); NOMS.push(nom);
  }
  function bras(nom) { var d = KineAvatar._def(nom), p = d && (d.poses.hold || d.poses[d.start]); return p ? [copy(p.LA), copy(p.RA)] : null; }

  /* ════════ EN AVANT ════════ : la marche est le pas à reculons joué à l'envers (talon d'abord, puis tout le pied, puis la pointe qui pousse) */
  function avancer(o, N, plus) {
    var g = lib.reculer(o), T = o.T * N;
    return function (t) { var p = g(T - t), w = Math.cos(PI * 2 * (T - t) / o.T - 0.35); p.jumpAt = t; p.defile = -o.S * t / o.T; if (plus) plus(p, w, t, T); return p; };
  }
  var VUE = { pitch: 0.2, dist: 4.75, ty: 0.76 };
  // Bras qui pendent et se balancent à l'opposé des jambes
  function balance(a) { return function (p, w) { p.LA = { ang: [4 + a * w, 9, 0, 16 + 0.4 * a * w] }; p.RA = { ang: [4 - a * w, 9, 0, 16 - 0.4 * a * w] }; }; }
  // Bras chargés : ils suivent à peine le pas
  function charge(A) { return function (p, w) { p.LA = copy(A[0]); p.RA = copy(A[1]); if (p.LA.ang) p.LA.ang[0] += 2.5 * w; if (p.RA.ang) p.RA.ang[0] -= 2.5 * w; }; }

  var TALONS = { T: 1.06, S: 0.42, zp: 0.0, z: 0, fixe: -20, leve: 0.035, releve: 0, inc: 4, dos: 2, tete: -2, calme: 0.8 };
  var POINTES = { T: 1.06, S: 0.5, zp: -0.14, z: 0, fixe: 18, leve: 0.03, releve: 0, inc: 1, dos: 1, tete: 0, calme: 0.8 };
  var PAS = { T: 1.2, S: 0.96, zp: -0.22, z: 0, pointe: 40, talon: 17, leve: 0.005, releve: 26, deroule: 0.24, inc: 2, dos: 1, tete: 0 };
  var LENT = { T: 1.4, S: 0.84, zp: -0.2, z: 0, pointe: 38, talon: 15, leve: 0.01, releve: 26, deroule: 0.24, inc: 2, dos: 1, tete: 0, calme: 0.8 };
  var C = function (o, n) { return { pas: 1, tour: o.S * (n || 2) }; };   // un trait tous les 50 cm, un plot tous les mètres

  pose("Marche sur les talons", avancer(TALONS, 2, balance(8)), 2.12, 4, C(TALONS), VUE);
  pose("Marche sur la pointe des pieds", avancer(POINTES, 2, balance(9)), 2.12, 4, C(POINTES), VUE);
  [["Marche sur les talons lestée", TALONS], ["Marche sur la pointe des pieds lestée", POINTES]].forEach(function (x) {
    pose(x[0], avancer(x[1], 2, charge([{ ang: [2, 15, 0, 4] }, { ang: [2, 15, 0, 4] }])), x[1].T * 2, 4, C(x[1]), VUE); });
  ["Marche du fermier sur place", "Marche du fermier lourde", "Marche avec une charge d'un seul côté"].forEach(function (n) {
    var A = bras(n); if (A) pose(n, avancer(PAS, 2, charge(A)), PAS.T * 2, 4, C(PAS), VUE); });
  ["Porté d'une bouteille bras tendu en l'air", "Marche avec une charge au-dessus de la tête"].forEach(function (n) {
    var A = bras(n); if (A) pose(n, avancer(LENT, 2, function (p) { p.LA = copy(A[0]); p.RA = copy(A[1]); }), LENT.T * 2, 4, C(LENT), { pitch: 0.18, dist: 5.2, ty: 0.95 }); });
  // La tête tourne d'un côté puis de l'autre, tous les deux pas, pendant que le corps garde sa ligne
  pose("Marche en tournant la tête", avancer(LENT, 2, function (p, w, t, T) { balance(13)(p, w); var s = Math.sin(PI * 2 * t / T); p.headY += 52 * s * (1.35 - 0.35 * s * s); }), LENT.T * 2, 4, C(LENT), Object.assign({ yaw: 0.7 }, VUE));
  // Talon contre pointe, sur une seule ligne : un pied dépasse l'autre par le côté, la tête ne bouge pas
  (function () {
    var n = "Marche talon-pointe livre sur la tête", A = bras(n); if (!A) return;
    var o = { T: 2.6, S: 0.58, zp: -0.12, z: 0, pointe: 30, talon: 12, leve: 0.02, releve: 18, deroule: 0.2, inc: 0, dos: 0, tete: 0, calme: 0.35, x: 0, ouvert: 0, ecart: 0.13 };
    pose(n, avancer(o, 1, function (p) { p.LA = copy(A[0]); p.RA = copy(A[1]); p.headY = 0; p.head = 0; p.spine = [0, 0, 0]; p.pelvis.r = [0, 0, 0]; }), 2.6, 2, C(o, 1), VUE);
  })();
  // Mannequin : les pieds se posent sur une ligne, le bassin ondule
  (function () {
    var n = "La marche du mannequin", A = bras(n); if (!A) return;
    var o = { T: 1.3, S: 0.9, zp: -0.17, z: 0, pointe: 40, talon: 14, leve: 0.005, releve: 26, deroule: 0.24, inc: 0, dos: -1, tete: 0, calme: 1.3, bas: 0.014, x: 0.005, ouvert: 2, ecart: 0.11 };
    pose(n, avancer(o, 2, function (p) { p.LA = copy(A[0]); p.RA = copy(A[1]); p.headY = 0; }), 2.6, 4, C(o), { pitch: 0.18, dist: 4.75, ty: 0.78 });
  })();

  /* ════════ PAS À PAS ════════ : chaque pied va d'un endroit à l'autre sur le sol, le corps reste entre les deux.
     o.pieds : départ {L:[x,z], R:[x,z]} ; o.pas : [pied, début, fin, x, z] ; o.axe : sens du déplacement ("x" de côté, "z" en avant) */
  function pasAPas(o) {
    function pied(s, t) {
      var x = o.pieds[s][0], z = o.pieds[s][1], h = 0;
      o.pas.forEach(function (m) { if (m[0] !== s || t <= m[1]) return; var u = (t - m[1]) / (m[2] - m[1]), k = doux(u); x += (m[3] - x) * k; z += (m[4] - z) * k; if (u < 1) h = bosse(u); });
      return { x: x, z: z, h: h };
    }
    return function (t) {
      var l = pied("L", t), r = pied("R", t), cx = (l.x + r.x) / 2, cz = (l.z + r.z) / 2, dx = o.axe === "x" ? cx : 0, dz = o.axe === "z" ? cz : 0;
      var i = { L: { x: l.x - dx, z: l.z - dz, h: l.h }, R: { x: r.x - dx, z: r.z - dz, h: r.h }, cx: cx - dx, cz: cz - dz, t: t };
      var p = o.corps(i); p.jumpAt = t; p.glide = true; p.defile = -(o.axe === "x" ? cx : cz); if (o.axe === "x") p.decote = true; return p;
    };
  }
  function pd(i, s, yaw, leve, lift, zp) { var k = s === "L" ? 1 : -1; return { foot: { at: [i[s].x, leve * i[s].h, i[s].z + (zp == null ? 0.12 : zp)], yaw: k * yaw, lift: lift || 0, pole: [i[s].x + k * (yaw > 10 ? 0.1 : 0.05), 0.05, 1] } }; }

  // Pas de côté avec l'élastique : le pied de devant s'écarte, l'autre suit, l'élastique reste tendu
  (function () {
    var n = "Marche latérale élastique", A = bras(n), D = 0.3; if (!A) return;
    pose(n, pasAPas({ axe: "x", pieds: { L: [0.143, 0], R: [-0.143, 0] }, pas: [["L", 0.02, 0.95, 0.143 + D, 0], ["R", 1.02, 1.95, -0.143 + D, 0]], corps: function (i) {
      return { pelvis: { p: [i.cx + 0.03 * (i.R.h - i.L.h), 0.815, -0.08], r: [14, 0, 1.5 * (i.L.h - i.R.h)] }, spine: [8, 1.5 * (i.R.h - i.L.h), 0], head: -6, L: pd(i, "L", 6, 0.045), R: pd(i, "R", 6, 0.045), LA: copy(A[0]), RA: copy(A[1]) }; } }), 2, 2, { pas: 1, tour: D, axe: "x" }, { yaw: 0.25, pitch: 0.2, dist: 4.6, ty: 0.72 });
  })();
  // Crabe : trois pas chassés d'un côté, trois de l'autre, sans se relever
  (function () {
    var n = "Le pas du crabe", A = bras(n), D = 0.3, E = 0.13, P = [], k, t; if (!A) return;
    for (k = 0; k < 3; k++) { t = k * 1.2; P.push(["L", t + 0.02, t + 0.58, E + D * (k + 1), 0], ["R", t + 0.62, t + 1.18, -E + D * (k + 1), 0]); }
    for (k = 0; k < 3; k++) { t = 3.6 + k * 1.2; P.push(["R", t + 0.02, t + 0.58, -E + D * (2 - k), 0], ["L", t + 0.62, t + 1.18, E + D * (2 - k), 0]); }
    pose(n, pasAPas({ axe: "x", pieds: { L: [E, 0], R: [-E, 0] }, pas: P, corps: function (i) {
      return { pelvis: { p: [i.cx + 0.025 * (i.R.h - i.L.h), 0.7, -0.14], r: [22, 0, 0] }, spine: [14, 0, 0], head: -14, L: pd(i, "L", 12, 0.04), R: pd(i, "R", 12, 0.04), LA: copy(A[0]), RA: copy(A[1]) }; } }), 7.2, 12, { pas: 1, axe: "x" }, { yaw: 0.25, pitch: 0.2, dist: 4.6, ty: 0.66 });
  })();
  // Monster walk : un pas en diagonale, l'autre pied se rapproche, puis de l'autre côté
  (function () {
    var n = "Monster walk", A = bras(n), d = 0.36; if (!A) return;
    pose(n, pasAPas({ axe: "z", pieds: { L: [0.04, 0], R: [-0.24, 0] }, pas: [["L", 0.02, 0.86, 0.24, d], ["R", 0.94, 1.58, -0.04, d], ["R", 1.62, 2.46, -0.24, 2 * d], ["L", 2.54, 3.18, 0.04, 2 * d]], corps: function (i) {
      return { pelvis: { p: [i.cx + 0.03 * (i.R.h - i.L.h), 0.79, -0.08], r: [16, 0, 0] }, spine: [8, 0, 0], head: -10, L: pd(i, "L", 8, 0.045), R: pd(i, "R", 8, 0.045), LA: copy(A[0]), RA: copy(A[1]) }; } }), 3.2, [0.9, 1.6, 2.5, 3.2], { pas: 1, tour: 2 * d }, { yaw: 0.6, pitch: 0.22, dist: 4.7, ty: 0.72 });
  })();
  // Canard : accroupi, petits pas sur l'avant des pieds, le talon arrière plus haut
  (function () {
    var n = "La marche du canard", A = bras(n); if (!A) return;
    pose(n, pasAPas({ axe: "z", pieds: { L: [0.16, 0.1], R: [-0.16, -0.1] }, pas: [["R", 0.03, 0.67, -0.16, 0.3], ["L", 0.73, 1.37, 0.16, 0.5]], corps: function (i) {
      var w = i.L.z / 0.1, L = pd(i, "L", 14, 0.05, 32 - 10 * w, 0.18), R = pd(i, "R", 14, 0.05, 32 + 10 * w, 0.18); L.foot.pole = [0.5, 0.05, 1]; R.foot.pole = [-0.5, 0.05, 1];
      return { pelvis: { p: [0.03 * (i.R.h - i.L.h), 0.42, 0.0], r: [22, 5 * w, 2 * (i.L.h - i.R.h)] }, spine: [22, 0, -5 * w], head: -22, L: L, R: R, LA: copy(A[0]), RA: copy(A[1]) }; } }), 1.4, 2, { pas: 1, tour: 0.4 }, { yaw: 0.9, pitch: 0.2, dist: 4.2, ty: 0.5 });
  })();
  // Fentes en marchant : grand pas et descente, puis la jambe arrière vient à côté de l'autre
  (function () {
    var n = "Fentes en marchant, bras au ciel", A = bras(n), P = 0.78; if (!A) return;
    pose(n, pasAPas({ axe: "z", pieds: { L: [0.1, 0], R: [-0.1, 0] }, pas: [["L", 0.02, 0.95, 0.1, P], ["R", 1.6, 2.45, -0.1, P], ["R", 2.52, 3.45, -0.1, 2 * P], ["L", 4.1, 4.95, 0.1, 2 * P]], corps: function (i) {
      var t = i.t % 2.5, g = i.t % 5 < 2.5 ? "L" : "R", a = g === "L" ? "R" : "L", b = doux((t - 0.1) / 1.35) * (1 - doux((t - 1.5) / 0.95)), k = Math.sin(PI / 2 * Math.max(0, Math.min(1, -i[a].z / 0.3))), l = 64 * k + 30 * i[a].h * (1 - 0.7 * k);
      var p = { pelvis: { p: [0, 0.925 - 0.405 * b, -0.02 * b], r: [2 + 2 * b, 0, 0] }, spine: [0, 0, 0], head: 0, LA: copy(A[0]), RA: copy(A[1]) };
      p[g] = pd(i, g, 3, 0.05); p[a] = pd(i, a, 3, 0.03, l); return p; } }), 5, [1.5, 2.5, 4, 5], { pas: 1, tour: 2 * P }, { yaw: 1.1, pitch: 0.18, dist: 5.1, ty: 0.9 });
  })();

  window.KineMarches = { names: NOMS };
})();
