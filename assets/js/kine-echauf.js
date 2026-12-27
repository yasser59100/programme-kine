/* ═══════════ KinéForce — échauffements : mouvements continus et enchaînements refaits ═══════════
   Trois temps à chaque fois : on se réveille, on mobilise, on active. Cinq ou six gestes de 20 à 40 secondes, environ 2 minutes 30.
   Le pied d'appui ne glisse pas, le poids passe d'une jambe à l'autre, les bras balancent. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib || !KineAvatar.flux || !window.KineRoutine || !KineRoutine.addMove) return;
  var lib = KineAvatar.lib, merge = lib.merge, SIN = function (t) { return Math.sin(t * Math.PI / 180); }, COS = function (t) { return Math.cos(t * Math.PI / 180); };
  function bras(a, b, el, ab, el2) { return { LA: { ang: [a, ab == null ? 12 : ab, 0, el == null ? 60 : el] }, RA: { ang: [b == null ? a : b, ab == null ? 12 : ab, 0, el2 == null ? (el == null ? 60 : el) : el2] } }; }
  function pied(x, y, z, lift, yaw) { return { foot: { at: [x, y, z], yaw: yaw || 0, lift: lift || 0 } }; }
  function corps(x, y, z, lean, tw, head) { return { pelvis: { p: [x, y, z], r: [lean || 0, 0, 0] }, spine: [(lean || 0) * 0.5, 0, tw || 0], head: head == null ? -(lean || 0) * 0.5 : head }; }
  function pose(x, y, z, lean, tw, l, r, b) { return merge(corps(x, y, z, lean, tw), { L: l, R: r }, b); }
  // Une pose vue dans un miroir : le même geste de l'autre côté
  function miroir(p) {
    var o = JSON.parse(JSON.stringify(p)), f = function (q) { if (!q) return q; if (q.foot) { q.foot.at[0] *= -1; q.foot.yaw = -(q.foot.yaw || 0); if (q.foot.pole) q.foot.pole[0] *= -1; } if (q.hand) { q.hand.at[0] *= -1; if (q.hand.pole) q.hand.pole[0] *= -1; } return q; };
    var L = f(o.L), LA = f(o.LA); o.L = f(o.R); o.R = L; o.LA = f(o.RA); o.RA = LA;
    o.pelvis.p[0] *= -1; o.pelvis.r[1] *= -1; o.pelvis.r[2] *= -1; o.spine[1] *= -1; o.spine[2] *= -1; if (o.headY) o.headY *= -1; return o;
  }
  // Enregistre (ou remplace) un mouvement d'échauffement à partir de ses positions clés
  function geste(k, d, K) {
    var ex = { camera: d.camera, props: d.props, sides: d.sides, aid: d.aid, zone: d.zone, poings: d.poings, miroir: true, start: "x", poses: { x: K[0].p }, steps: [lib.step("x", 1, "x")] };
    Object.keys(ex).forEach(function (i) { if (ex[i] == null) delete ex[i]; });
    KineRoutine.addMove(k, ex); KineAvatar.flux("move:" + k, K);
    ex.loop = ex.steps.map(function (s) { return { pose: s.pose, dur: s.dur }; }); ex.thumb = d.thumb || ex.start; ex.continu = true;
  }
  function double(K) { return K.concat(K.map(function (q) { var o = Object.assign({}, q, { p: miroir(q.p) }); if (o.n) o.n += "2"; return o; })); }   // un côté puis l'autre
  var AR = lib.surMurCote(1.18, 0.1), JAMBES = { leg: "both", m: ["quadriceps"] };

  /* ── Se réveiller ── */
  function pas(haut, z, y, lift, a, el) { return double([
    { p: pose(-0.035, y, 0, 2, 0, pied(0.1, haut, z, 16), pied(-0.1, 0, 0.12, lift), bras(-a, a + 4, el)), n: "a", l: "Un genou", d: 0.27, k: "up" },
    { p: pose(-0.005, y - 0.018, 0, 3, 0, pied(0.1, 0, 0.12, 18), pied(-0.1, 0, 0.12, 12), bras(2, 2, el - 8)), d: 0.24 }]); }
  geste("march", { camera: { yaw: 0.85, dist: 4.1 }, thumb: "a" }, pas(0.24, 0.24, 0.945, 0, 24, 68));
  geste("highKnees", { camera: { yaw: 0.85, dist: 4.2 }, thumb: "a", zone: JAMBES }, pas(0.47, 0.4, 0.955, 8, 34, 82));
  // Un pas sur le côté, les bras montent, retour : sans saut
  function lat(x, xl, ab, y, ll) { return pose(x, y, 0, 2, 0, pied(xl, 0, 0.12, ll, 8), pied(-0.1, 0, 0.12, 0, -6), { LA: { ang: [6, ab, 0, 12] }, RA: { ang: [6, ab, 0, 12] } }); }
  geste("jacks", { camera: { yaw: 0.2, dist: 4.7, ty: 1.0 }, thumb: "ouvert" }, double([
    { p: lat(0, 0.1, 12, 0.945, 0), n: "joint", l: "Pieds joints", d: 0.3, k: "down", fin: "fin" },
    { p: merge(lat(0.02, 0.26, 82, 0.94, 0), { L: pied(0.27, 0.07, 0.12, 14, 8) }), d: 0.24 },
    { p: lat(0.12, 0.44, 150, 0.9, 0), n: "ouvert", l: "Un pas sur le côté, bras au ciel", d: 0.28, k: "up" },
    { p: merge(lat(0.03, 0.26, 86, 0.935, 0), { L: pied(0.27, 0.07, 0.12, 14, 8) }), d: 0.28 }]));

  /* ── Mobiliser ── */
  geste("ankleSeated", { camera: { yaw: 1.05, dist: 4.1 }, thumb: "pointe", zone: { leg: "both", m: ["mollets"] } }, [
    { p: pose(0, 0.95, 0.01, 2, 0, pied(0.1, 0, 0.12, 0, 4), pied(-0.1, 0, 0.12, 0, -4), bras(-14, null, 26)), n: "plat", l: "Pose les talons", d: 0.75, k: "down", fin: "fin" },
    { p: pose(0, 1.03, 0.075, 0, 0, pied(0.1, 0, 0.12, 48, 4), pied(-0.1, 0, 0.12, 48, -4), bras(52, null, 26)), n: "pointe", l: "Monte sur la pointe des pieds", d: 0.75, k: "up" }]);
  function balance(h, g, a, b, lean) { return merge(corps(-0.03, 0.948, 0.0, lean, 0), { L: { ang: [h, 3, 0, g, 0] }, R: pied(-0.1, 0, 0.12, 0) }, { LA: { ang: [a, b, 0, 24] } }, AR); }
  geste("legSwingFB", { sides: true, props: ["wallSide"], camera: { yaw: 1.15, dist: 4.2 }, thumb: "avant" }, [
    { p: balance(-24, 26, 34, 14, 5), n: "arriere", l: "En arrière", d: 0.78, k: "down", fin: "fin" },
    { p: balance(52, 10, -26, 14, -3), n: "avant", l: "En avant", d: 0.78, k: "up" }]);
  function balLat(h, ab, x, y) { return merge(corps(x, 0.948, 0, 1, 0), { L: { ang: [h, ab, 0, 6, 0] }, R: pied(-0.1, 0, 0.12, 0) }, { LA: { ang: [6, y, 0, 18] } }, AR); }
  geste("legSwingLat", { sides: true, props: ["wallSide"], camera: { yaw: 0.22, dist: 4.3 }, thumb: "dehors" }, [
    { p: balLat(20, -14, -0.05, 34), n: "dedans", l: "Devant l'autre jambe", d: 0.75, k: "down", fin: "fin" },
    { p: balLat(12, 8, -0.04, 24), d: 0.3 }, { p: balLat(2, 32, -0.03, 12), n: "dehors", l: "Sur le côté", d: 0.45, k: "up" }, { p: balLat(12, 8, -0.04, 24), d: 0.45 }]);
  geste("abdWall", { sides: true, props: ["wallSide"], camera: { yaw: 0.15, dist: 4.2 }, thumb: "haut", zone: { leg: "work", m: ["moyen_fessier"] } }, [
    { p: merge(balLat(0, 4, -0.03, 10), { L: { ang: [0, 4, 0, 2, 0] } }), n: "bas", l: "Redescends", d: 0.95, k: "down", fin: "fin" },
    { p: merge(balLat(0, 32, -0.045, 14), { L: { ang: [0, 32, 0, 0, 0] } }), n: "haut", l: "Écarte la jambe", d: 0.75, k: "up" }, { p: merge(balLat(0, 31, -0.045, 14), { L: { ang: [0, 31, 0, 0, 0] } }), d: 0.25 }]);
  // Grands cercles du bassin : huit points sur le cercle, les mains restent sur les hanches
  function rond(t) {
    var x = 0.075 * SIN(t), z = 0.065 * COS(t); function main(s) { return { hand: { at: [s * 0.2 + x, 0.99, -0.02 + z], pole: [s, -0.1, -0.7] } }; }
    return { pelvis: { p: [x, 0.925, z], r: [-9 * COS(t), 0, 6 * SIN(t)] }, spine: [9 * COS(t), 6 * SIN(t), 0], head: 0, L: pied(0.15, 0, 0.12, 0, 8), R: pied(-0.15, 0, 0.12, 0, -8), LA: main(1), RA: main(-1) };
  }
  geste("hipCircles", { camera: { yaw: 0.55, dist: 4.1 }, thumb: "c0" }, [0, 45, 90, 135, 180, 225, 270, 315].map(function (t, i) { return { p: rond(t), d: 0.3, n: "c" + i, l: i % 4 ? "" : "Grand cercle", fin: "fin" }; }));
  // Buste qui tourne, les bras suivent, le talon opposé se décolle
  function tour(a) { var s = a > 0 ? 1 : -1, l = Math.abs(a) / 42 * 34; return { pelvis: { p: [0.04 * s * Math.abs(a) / 42, 0.925, 0], r: [2, a * 0.45, 0] }, spine: [2, 0, a * 0.75], head: 0, headY: a * 0.3, L: pied(0.17, 0, 0.12, s < 0 ? l : 0, 8), R: pied(-0.17, 0, 0.12, s > 0 ? l : 0, -8), LA: { ang: [48, s > 0 ? 34 : 6, 0, s > 0 ? 24 : 78] }, RA: { ang: [48, s < 0 ? 34 : 6, 0, s < 0 ? 24 : 78] } }; }
  geste("trunkRot", { camera: { yaw: 0.4, dist: 4.2 }, thumb: "gauche", zone: { ep: ["obliques"], cote: "both" } }, [
    { p: tour(42), n: "gauche", l: "Tourne d'un côté", d: 0.85, k: "up", fin: "fin" }, { p: tour(-42), n: "droite", l: "Puis de l'autre", d: 0.85, k: "up" }]);
  // Grands cercles de bras : montent devant, redescendent sur les côtés
  function cercle(a, ab, y, l) { return pose(0, y, 0, 0, 0, pied(0.12, 0, 0.12, l, 4), pied(-0.12, 0, 0.12, l, -4), { LA: { ang: [a, ab, 0, 8] }, RA: { ang: [a, ab, 0, 8] } }); }
  geste("shoulderCircles", { camera: { yaw: 0.75, dist: 4.5, ty: 1.0 }, thumb: "haut" }, [
    { p: cercle(6, 10, 0.93, 0), n: "bas", l: "Redescends par les côtés", d: 0.6, k: "down", fin: "fin" },
    { p: cercle(88, 8, 0.938, 0), d: 0.5 }, { p: cercle(168, 10, 0.95, 10), n: "haut", l: "Monte les bras devant toi", d: 0.55, k: "up" },
    { p: cercle(120, 62, 0.945, 5), d: 0.3 }, { p: cercle(30, 82, 0.937, 0), d: 0.4 }]);
  function omo(a, ab, sp) { return merge(corps(0, 0.938, 0, 0, 0, sp > 0 ? 6 : -2), { spine: [sp, 0, 0], L: pied(0.12, 0, 0.12, 0, 4), R: pied(-0.12, 0, 0.12, 0, -4), LA: { ang: [a, ab, 0, 92] }, RA: { ang: [a, ab, 0, 92] } }); }
  geste("scapula", { camera: { yaw: 2.75, pitch: 0.12, ty: 1.15, dist: 3.3 }, aid: "scapula", thumb: "in", zone: { ep: ["trapezes"], cote: "both" } }, [
    { p: omo(42, 4, 7), n: "out", l: "Relâche vers l'avant", d: 1.1, k: "down", fin: "fin" }, { p: omo(-34, 22, -5), n: "in", l: "Serre les omoplates", d: 0.9, k: "up" }, { p: omo(-32, 21, -5), d: 0.5 }]);
  // Pendule : le corps balance doucement, le bras suit
  function pend(t) { var x = 0.03 * SIN(t), z = 0.025 * COS(t); return { pelvis: { p: [x, 0.9, -0.1 + z], r: [38, 0, 0] }, spine: [22, 0, 0], head: -14, L: pied(0.16, 0, 0.12, 0, 6), R: pied(-0.16, 0, 0.12, 0, -6), LA: { ang: [60 + 16 * COS(t), 6 + 13 * SIN(t), 0, 4] }, RA: { ang: [60 + 16 * COS(t), 6 - 13 * SIN(t), 0, 4] } }; }
  geste("pendulum", { camera: { yaw: 1.0, dist: 4.1, ty: 0.75 }, thumb: "c0" }, [0, 45, 90, 135, 180, 225, 270, 315].map(function (t, i) { return { p: pend(t), d: 0.27, n: "c" + i, l: i % 4 ? "" : "Petits cercles, bras relâchés", fin: "fin" }; }));

  /* ── Activer ── */
  geste("miniSquat", { camera: { yaw: 0.95, dist: 4.4, ty: 0.9 }, thumb: "bas", zone: JAMBES }, [
    { p: pose(0, 0.945, 0, 2, 0, pied(0.15, 0, 0.12, 0, 8), pied(-0.15, 0, 0.12, 0, -8), bras(160, null, 12, 14)), n: "haut", l: "Monte, bras au ciel", d: 0.8, k: "up", fin: "fin" },
    { p: pose(0, 0.815, -0.095, 21, 0, pied(0.15, 0, 0.12, 0, 8), pied(-0.15, 0, 0.12, 0, -8), bras(-18, null, 16, 14)), n: "bas", l: "Plie les genoux, bras en arrière", d: 0.95, k: "down" }]);
  // Coude vers le genou opposé, debout
  geste("crossKnee", { camera: { yaw: 0.5, dist: 4.3, ty: 0.95 }, thumb: "croise", zone: { ep: ["abdominaux", "obliques"], cote: "both" } }, double([
    { p: pose(-0.035, 0.94, 0, 8, 30, pied(0.06, 0.5, 0.36, 18), pied(-0.1, 0, 0.12, 0), { LA: { ang: [30, 34, 0, 100] }, RA: { ang: [74, -6, 0, 104] } }), n: "croise", l: "Le coude vers le genou opposé", d: 0.5, k: "up" },
    { p: pose(0, 0.932, 0, 1, 0, pied(0.11, 0, 0.12, 8), pied(-0.11, 0, 0.12, 8), { LA: { ang: [62, 58, 0, 112] }, RA: { ang: [62, 58, 0, 112] } }), n: "droit", l: "Redresse-toi", d: 0.5, k: "down" }]));
  // Coups de poing doux, le bassin tourne, le talon arrière se décolle
  var BOX = KineAvatar._def("Le boxeur"); if (BOX) BOX.poings = true;
  geste("boxe", { poings: true, camera: { yaw: 0.6, dist: 4.1, ty: 0.98 }, thumb: "poing" }, double([
    { p: { pelvis: { p: [0.03, 0.905, 0.02], r: [5, -20, 0] }, spine: [4, 0, -24], head: 0, headY: 34, L: pied(0.17, 0, 0.14, 24, 0), R: pied(-0.17, 0, 0.1, 0, -8), LA: { ang: [90, 2, 0, 8] }, RA: { ang: [38, 14, 0, 128] } }, n: "poing", l: "Un poing devant toi", d: 0.24, k: "up" },
    { p: { pelvis: { p: [0, 0.895, 0], r: [5, 0, 0] }, spine: [4, 0, 0], head: 0, headY: 0, L: pied(0.17, 0, 0.13, 8, 4), R: pied(-0.17, 0, 0.11, 8, -4), LA: { ang: [40, 12, 0, 126] }, RA: { ang: [40, 12, 0, 126] } }, n: "garde", l: "Reviens en garde", d: 0.34, k: "down" }]));
  // Bras qui s'ouvrent et montent avec la respiration
  var souffle = function (ab, y, l, h) { return merge(corps(0, y, 0, 0, 0, h), { L: pied(0.12, 0, 0.12, l, 4), R: pied(-0.12, 0, 0.12, l, -4), LA: { ang: [8, ab, 0, 8] }, RA: { ang: [8, ab, 0, 8] } }); };
  geste("bigBreaths", { camera: { yaw: 0.3, dist: 4.6, ty: 1.0 }, aid: "breath", thumb: "up" }, [
    { p: souffle(10, 0.93, 0, 4), n: "down", l: "Souffle, bras vers le bas", d: 4, k: "down", fin: "fin" }, { p: souffle(158, 0.945, 0, -8), n: "up", l: "Inspire, bras vers le haut", d: 4, k: "up" }]);

  /* ════════ Les enchaînements ════════ */
  function e(name, dur, move, cue, o) { return Object.assign({ name: name, dur: dur, move: move, cue: cue }, o || {}); }
  var S = { sides: true },
    MARCHE = e("Marche sur place", 30, "march", "Commence tranquille, puis accélère un peu."),
    TALONS = e("Pointes de pieds", 25, "ankleSeated", "Monte sur la pointe des pieds, repose doucement. Une main sur un mur si besoin."),
    SQUAT = e("Petites flexions, bras au ciel", 30, "miniSquat", "Plie un peu les genoux, puis grandis-toi."),
    BASSIN = e("Grands cercles du bassin", 20, "hipCircles", "Mains sur les hanches, des cercles de plus en plus grands."),
    TRONC = e("Le buste tourne", 25, "trunkRot", "Tourne d'un côté puis de l'autre, le talon se décolle."),
    CERCLES = e("Grands cercles de bras", 25, "shoulderCircles", "Monte devant toi, redescends par les côtés. Va seulement où c'est confortable."),
    GENOUX = e("Genoux hauts", 25, "highKnees", "Monte les genoux, les bras suivent."),
    PAS = e("Pas sur le côté, bras au ciel", 30, "jacks", "Un pas à gauche, un pas à droite. Sans sauter."),
    CROISE = e("Coude vers le genou opposé", 25, "crossKnee", "Debout, rapproche le coude du genou opposé, puis redresse-toi."),
    OMO = e("Omoplates : serre, relâche", 25, "scapula", "Tire les coudes en arrière, puis laisse-les revenir."),
    SOUFFLE = e("Grandes respirations", 24, "bigBreaths", "Inspire en levant les bras, souffle en les baissant.", { breath: [4, 4] });
  var E = {
    "Mobilisation articulaire progressive": [MARCHE, TALONS, e("Balancés de jambe", 32, "legSwingFB", "Une main au mur, la jambe balance d'avant en arrière.", S), BASSIN, SQUAT],
    "Mobilisation membres supérieurs": [CERCLES, OMO, TRONC, e("Pompes contre le mur", 32, "wallPushup", "Corps droit, plie les bras puis repousse le mur."), e("Boxe dans le vide", 25, "boxe", "Des coups de poing légers, sans tendre le coude à fond.")],
    "Activation transverse et mobilisation": [e("Souffle et ventre", 40, "breathTransverse", "Inspire en gonflant le ventre. Souffle en rentrant doucement le nombril.", { breath: [4, 6] }), e("Dos rond, dos creux", 40, "catCow", "À quatre pattes. Inspire en creusant le dos, souffle en l'arrondissant.", { breath: [4, 4] }), TRONC, CROISE],
    "Activation ceinture pelvienne": [BASSIN, e("Jambe sur le côté", 30, "abdWall", "Une main au mur, écarte la jambe tendue, buste droit.", S), e("Balancés sur le côté", 30, "legSwingLat", "La jambe passe devant l'autre, puis s'ouvre sur le côté.", S), SQUAT, GENOUX],
    "Échauffement global progressif": [MARCHE, CERCLES, PAS, TRONC, SQUAT, CROISE],
    "Échauffement court": [e("Marche sur place", 25, "march", MARCHE.cue), e("Grands cercles de bras", 15, "shoulderCircles", CERCLES.cue), e("Grands cercles du bassin", 15, "hipCircles", BASSIN.cue), e("Petites flexions, bras au ciel", 25, "miniSquat", SQUAT.cue)],
    // Séances du kiné : un échauffement selon la zone, et une version douce au tout début
    "Échauffement des jambes": [MARCHE, TALONS, BASSIN, SQUAT, GENOUX],
    "Échauffement du dos": [MARCHE, e("Dos rond, dos creux", 32, "catCow", "À quatre pattes. Inspire en creusant le dos, souffle en l'arrondissant.", { breath: [4, 4] }), BASSIN, TRONC, SQUAT],
    "Échauffement de l'épaule": [MARCHE, e("Bras en pendule", 30, "pendulum", "Penché en avant, laisse les bras dessiner de petits cercles."), OMO, TRONC, SOUFFLE],
    "Échauffement en douceur": [SOUFFLE, OMO, e("Marche sur place, tranquille", 30, "march", "À ton rythme, une main sur un appui si tu veux."), e("Le buste tourne", 20, "trunkRot", "Doucement, sans forcer.")]
  };
  function duree(n) { return (E[n] || []).reduce(function (a, s) { return a + s.dur; }, 0); }
  function texte(s) { var m = Math.floor(s / 60), r = Math.round(s % 60 / 5) * 5; if (r === 60) { m++; r = 0; } return m + " minute" + (m > 1 ? "s" : "") + (r ? " " + r : ""); }
  Object.keys(E).forEach(function (n) { KineRoutine.define(n, E[n]); });
  function resume(n) { return E[n].map(function (s) { return s.name; }).join(", ") + "."; }
  // Les fiches des séances disent ce qu'on fait vraiment
  if (typeof SEQ_DAYS !== "undefined") Object.keys(SEQ_DAYS).forEach(function (d) { SEQ_DAYS[d].exercises.forEach(function (x) { if (x.phase === "warm" && E[x.name]) { x.repsLabel = texte(duree(x.name)); x.desc = resume(x.name); } }); });

  /* Quel échauffement pour la séance du kiné : selon le parcours, en douceur à la première étape */
  var ZONE = [[/^(epaule|coiffe|coiffe_op|capsulite|instab_ep|stab_op|pte|fx_humerus|tennis_elbow|cervicalgie|nevralgie_cb)$/, "Échauffement de l'épaule"], [/^(dos|sciatique)$/, "Échauffement du dos"], [/^hopital$/, "Échauffement global progressif"]];
  function pour(parcours, etape) { if (!parcours) return "Échauffement global progressif"; if (!etape) return "Échauffement en douceur"; for (var i = 0; i < ZONE.length; i++) if (ZONE[i][0].test(parcours)) return ZONE[i][1]; return "Échauffement des jambes"; }
  function fiche(n) { return { name: n, phase: "warm", series: 1, repsLabel: texte(duree(n)), restAfter: 0, desc: resume(n) }; }
  window.KineEchauf = { liste: E, pour: pour, fiche: fiche, duree: duree };
})();
