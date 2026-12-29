/* ═══════════ KinéForce — après une fracture du poignet : doigts, mobilité, force et appui ═══════════
   Base : recommandations APTA (Mehta, JOSPT, 2024) et programme de l'essai WISE (Sheehan, Bone & Joint Open, 2026).
   Poses au degré près : ext = extension du poignet (+), dev = côté pouce (+), roll −180 = paume vers le sol, 0 = paume vers le plafond.
   opp = part de chaque doigt contre le pouce, oppG = écart entre les pulpes. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib || !window.KineBiblio || !KineBiblio.extend) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, SEAT = lib.SEAT, STAND = lib.STAND;
  var POING = [84, 98, 60, -12, 46, 0, 1], PRISE = [56, 88, 74, -12, 46, 0, 1], SOUPLE = [14, 20, 12, -35, 20, 3, 0.2], GRAND = [0, 3, 2, -50, 10, 12, 0], PLAT = [2, 4, 3, -42, 12, 4, 0], ENV = [30, 24, 14, -16, 22, 1, 0], LEGER = [46, 60, 40, -14, 34, 0, 0.7];
  var EXT = { from: 108, to: 0 }, FLE = { from: -80, to: 0, w: 1.45, end: 0.9 }, VERT = "#2FD08A", BLEU = "#9FB4FF", ORANGE = "#FFB020";
  // Résumé du rythme affiché sur la fiche, à la place du détail de chaque étape
  var RY = { "Ouvrir et fermer la main, bras levé": "lentement, jusqu'au bout", "Le pouce touche chaque doigt": "un doigt à la fois, sans te presser", "La main dans le miroir": "lentement, les yeux sur le reflet", "Lever et baisser le poignet, main dans le vide": "tiens 1 s en haut et en bas",
    "Incliner la main d'un côté puis de l'autre": "lentement, sans à-coup", "Paume au ciel, paume au sol, coude au corps": "tiens 1 s de chaque côté", "Le lancer de fléchette": "souple et lent", "Paume au ciel, l'autre main tire les doigts": "tire doucement, relâche doucement", "Paumes jointes, mains qui descendent": "descends lentement",
    "Tourner la paume avec l'autre main": "tourne doucement, relâche doucement", "Pincer la pâte, un doigt après l'autre": "pince, tiens 1 s, relâche", "Plier le poignet contre l'élastique": "tiens 1 s, descente en 3 s", "Ouvrir le bocal": "serre, tourne, lâche", "Faire rouler une balle sous la main": "cercles lents, dans les deux sens",
    "Poids du corps sur les mains, debout à la table": "avance en 2 s, tiens 2 s, recule en 2 s", "À quatre pattes, avance les épaules": "avance en 2 s, reviens en 2 s" };
  function reg(n, d) { if (!KineAvatar.supports(n)) KineAvatar.register(n, Object.assign({ rythme: RY[n] }, d)); }

  /* Assis, avant-bras posé sur la table à côté de soi, la main dépasse du bord */
  var TABLE = { x: 0.75, z: 0.075, h: 0.725 }, W = [0.165, 0.76, 0.06], PO = [1, -0.55, -0.55];
  var SIT = merge(SEAT, { spine: [20, 0, 0], head: -2, headY: 14 });
  var REST = { hand: { at: [-0.15, 0.66, -0.02], pole: [-1, -0.3, -0.5] }, roll: -180, ext: 8, fing: SOUPLE };
  var LOUPE = { yaw: 0.55, pitch: 0.4, dist: 1.08, tx: 0.17, ty: 0.75, tz: 0.04 }, ENS = { yaw: 0.75, pitch: 0.16, dist: 3.5, tx: 0.12, ty: 0.7, tz: -0.1 };
  var COTE = { sides: "blocks", sideWord: "poignet", labelSwap: true, camFlip: true, noIso: true, noWatch: true, zone: EXT, props: ["chair", "table"], tablePos: TABLE, camera: LOUPE, inset: ENS };
  function av(roll, ext, dev, fing, x) { return merge({ hand: { at: W, pole: PO }, roll: roll, ext: ext, dev: dev || 0, fing: fing || SOUPLE }, x || {}); }
  function bord(L, R, S) { return merge(SIT, S || {}, { LA: L, RA: R || REST }); }

  /* Assis, bras levé, la main à hauteur du visage */
  var MAIN = { sides: "blocks", sideWord: "main", labelSwap: true, camFlip: true, noIso: true, noWatch: true, zone: FLE, props: ["chair"], camera: { yaw: -0.08, pitch: 0.08, dist: 0.76, tx: 0.29, ty: 1.19, tz: 0.04 }, inset: { yaw: 0.6, pitch: 0.14, dist: 3.4, tx: 0.05, ty: 0.75, tz: -0.1 } };
  function levee(f, o) { o = o || {}; return merge(SEAT, { spine: [4, 0, 0], head: 0, headY: 16, LA: { hand: { at: o.at || [0.36, 1.16, 0.02], pole: [0.2, -1, 0.8] }, roll: o.roll || -150, ext: o.ext || 0, fing: f, opp: o.opp || [0, 0, 0, 0], oppG: o.g || 0 }, RA: merge(REST, { hand: { at: [-0.17, 0.62, 0.02], pole: [-1, -0.2, -0.4] } }) }); }

  /* ═════ 1. LIBÉRER LES DOIGTS ═════ */
  reg("Ouvrir et fermer la main, bras levé", merge(MAIN, {
    start: "ouverte", thumb: "ferme", camera: { yaw: -0.08, pitch: 0.06, dist: 0.8, tx: 0.31, ty: 1.35, tz: 0.04 },
    poses: { ouverte: levee(GRAND, { at: [0.37, 1.32, 0.05], roll: -140 }), ferme: levee(POING, { at: [0.37, 1.32, 0.05], roll: -140 }) },
    steps: [step("ferme", 1.4, "Ferme le poing", null, "up"), step("ferme", 1, "Serre doucement", null, "hold"), step("ouverte", 1.4, "Ouvre grand les doigts", null, "down"), step("ouverte", 0.8, "Étire les doigts", null, "hold")]
  }));
  function touche(i, k, g, f) { var o = [0, 0, 0, 0]; if (i >= 0) o[i] = k; return levee(f || [8, 10, 7, -46, 12, 5, 0], { roll: -125, opp: o, g: g || 0 }); }
  reg("Le pouce touche chaque doigt", merge(MAIN, {
    start: "ouvre", thumb: "d1", camera: { yaw: 0.1, pitch: 0.1, dist: 0.5, tx: 0.345, ty: 1.245, tz: 0.05 },
    poses: { ouvre: touche(-1), d0: touche(0, 1), d1: touche(1, 1), d2: touche(2, 1), d3: touche(3, 1) },
    steps: ["Pouce contre index", "Pouce contre majeur", "Pouce contre annulaire", "Pouce et petit doigt"].reduce(function (l, t, i) { return l.concat([step("d" + i, 0.8, t, null, "up"), step("d" + i, 0.4, t, null, "hold"), step("ouvre", 0.7, "Ouvre la main", null, "down")]); }, [])
  }));
  /* Le miroir : vu du côté sain, l'autre main apparaît exactement à la place du reflet */
  var FACE = { z: 0.1, turn: true };
  function miroir(f, ext) { function b(s) { return { hand: { at: [s * 0.17, 0.845, 0.27], pole: [s, -0.5, -0.6] }, roll: -170, ext: ext, fing: f }; } return merge(SEAT, { spine: [16, 0, 0], head: 14, headY: -8, LA: b(1), RA: b(-1) }); }
  reg("La main dans le miroir", {
    noIso: true, noWatch: true, zone: EXT, props: ["chair", "table"], tablePos: FACE, handTool: "miroir", outilAt: [0, 0.76, 0.37], start: "ouvre", thumb: "ouvre",
    camera: { yaw: -0.62, pitch: 0.42, dist: 1.75, tx: -0.02, ty: 0.92, tz: 0.2 }, inset: { yaw: 0.5, pitch: 0.3, dist: 3.3, tx: 0, ty: 0.85, tz: 0.05 },
    poses: { ouvre: miroir(GRAND, 12), ferme: miroir(POING, 12), haut: miroir(LEGER, 48), bas: miroir(LEGER, -30) },
    steps: [step("ferme", 1.6, "Ferme la main saine", null, "up"), step("ouvre", 1.6, "Ouvre-la", null, "down"), step("haut", 1.8, "Lève le poignet", null, "up"), step("bas", 1.8, "Baisse le poignet", null, "down"), step("ouvre", 1.4, "Regarde le reflet", null, "up")]
  });

  /* ═════ 2. RETROUVER LE MOUVEMENT ═════ */
  reg("Lever et baisser le poignet, main dans le vide", merge(COTE, {
    start: "bas", thumb: "haut", poses: { bas: bord(av(-180, -52, 0, [6, 8, 6, -35, 16, 2, 0])), haut: bord(av(-180, 52, 0, LEGER)) },
    cues: [{ type: "arc", on: ["haut"], from: -50, to: 50, r: 0.175, color: BLEU }, { type: "arc", on: ["bas"], from: 50, to: -50, r: 0.175, color: VERT }],
    steps: [step("haut", 1.6, "Lève la main", null, "up"), step("haut", 0.8, "Tiens en haut", null, "hold"), step("bas", 1.6, "Laisse-la descendre", null, "down"), step("bas", 0.8, "Tiens en bas", null, "hold")]
  }));
  var D2 = Math.PI / 180, PW = [0.2, 0.761, 0.27];
  function plat(a) { return merge(SEAT, { spine: [14, 0, 0], head: 16, headY: 10, LA: { hand: { at: [0.2, 0.8, 0.27], pole: [1, 0.05, -0.5] }, touche: { at: [PW[0] - Math.sin(a * D2) * 0.056, PW[1], PW[2] + Math.cos(a * D2) * 0.056], n: [0, -1, 0], f: [-Math.sin(a * D2), 0, Math.cos(a * D2)], box: [0, 0.74, 0.48, 0.55, 0.02, 0.4], k: 1 }, fing: PLAT }, RA: { hand: { at: [-0.2, 0.62, 0.02], pole: [-1, -0.3, -0.5] }, roll: -180, ext: 8, fing: SOUPLE } }); }
  reg("Incliner la main d'un côté puis de l'autre", {
    sides: "blocks", sideWord: "poignet", labelSwap: true, camFlip: true, noIso: true, noWatch: true, zone: EXT, props: ["chair", "table"], tablePos: FACE, start: "milieu", thumb: "pouce",
    camera: { yaw: 0.2, pitch: 0.95, dist: 0.85, tx: 0.2, ty: 0.76, tz: 0.3 }, inset: { yaw: 0.75, pitch: 0.22, dist: 3.4, tx: 0.05, ty: 0.75, tz: 0.05 },
    poses: { milieu: plat(0), pouce: plat(20), petit: plat(-32) },
    cues: [{ type: "world", on: ["pouce"], p: [0.15, 0.79, 0.44], dir: [-1, 0, -0.35], len: 0.07, color: BLEU }, { type: "world", on: ["petit"], p: [0.25, 0.79, 0.44], dir: [1, 0, -0.35], len: 0.07, color: VERT }],
    steps: [step("pouce", 1.5, "Vers le pouce", null, "up"), step("milieu", 1, "Reviens au milieu", null, "down"), step("petit", 1.6, "Vers le petit doigt", null, "up"), step("milieu", 1, "Reviens au milieu", null, "down")]
  });
  function coude(roll, x) { return merge(SEAT, { spine: [4, 0, 0], head: 8, headY: 12, LA: merge({ hand: { at: [0.215, 0.95, 0.2], pole: [0.25, -1, -0.35] }, roll: roll, ext: 0, fing: PLAT }, x || {}), RA: REST }); }
  reg("Paume au ciel, paume au sol, coude au corps", {
    sides: "blocks", sideWord: "avant-bras", labelSwap: true, camFlip: true, noIso: true, noWatch: true, zone: { from: 108, to: 0 }, props: ["chair"], start: "sol", thumb: "ciel",
    camera: { yaw: 0.5, pitch: 0.3, dist: 1.35, tx: 0.14, ty: 0.97, tz: 0.1 }, inset: ENS,
    poses: { sol: coude(-172), ciel: coude(-6) },
    cues: [{ type: "spin", on: ["ciel"], from: -172, to: -6, off: 90, r: 0.12, y: 0.1, color: BLEU }, { type: "spin", on: ["sol"], from: -6, to: -172, off: 90, r: 0.12, y: 0.1, color: VERT }],
    steps: [step("ciel", 2, "Paume vers le ciel", null, "up"), step("ciel", 1, "Tiens", null, "hold"), step("sol", 2, "Paume vers le sol", null, "down"), step("sol", 1, "Tiens", null, "hold")]
  });
  reg("Le lancer de fléchette", merge(COTE, {
    zone: { from: 108, to: 60 }, start: "arme", thumb: "arme", camera: { yaw: 0.35, pitch: 0.24, dist: 1.05, tx: 0.16, ty: 0.79, tz: 0.04 },
    poses: { arme: bord(av(-125, 42, 16, LEGER, { opp: [1, 0, 0, 0], oppG: 0 })), lance: bord(av(-125, -38, -24, PLAT, { opp: [0, 0, 0, 0], oppG: 0 })) },
    cues: [{ type: "arc", roll: -125, on: ["lance"], from: 40, to: -42, r: 0.19, color: VERT }, { type: "arc", roll: -125, on: ["arme"], from: -42, to: 40, r: 0.19, color: BLEU }],
    steps: [step("arme", 1.6, "Recule vers le pouce", null, "up"), step("arme", 0.5, "Vise", null, "hold"), step("lance", 1, "Lance doucement", null, "down"), step("lance", 0.6, "Main relâchée", null, "hold")]
  }));
  /* Bras devant soi, paume vers le ciel : l'autre main ramène les doigts vers le bas et vers soi */
  function devant(ext) { return { hand: { at: [0.06, 0.98, 0.25], pole: [0.5, -1, 0] }, roll: -8, ext: ext, fing: PLAT }; }
  function doigts(k, gap) { return { hand: REST.hand, roll: -180, ext: 8, fing: k ? ENV : SOUPLE, hold: { p: [0, -0.1, 0.012], c: [0, -0.07, 0.0165], n: [0, 0, -1], f: [1, 0.15, 0], gap: gap || 0, lift: 0.1 }, holdK: k }; }
  reg("Paume au ciel, l'autre main tire les doigts", merge(COTE, {
    props: ["chair"], tablePos: null, zone: FLE, start: "pret", thumb: "etire", camera: { yaw: -0.35, pitch: 0.62, dist: 1.15, tx: 0.05, ty: 0.95, tz: 0.16 },
    poses: { pret: bord(devant(5), doigts(0)), vient: bord(devant(8), doigts(1, 0.08)), pose: bord(devant(15), doigts(1)), etire: bord(devant(62), doigts(1)) },
    steps: [step("vient", 0.9, "L'autre main arrive", null, "up"), step("pose", 0.6, "Elle prend les doigts", null, "up"), step("etire", 2, "Elle tire vers le bas", null, "down"), step("etire", 3, "Tiens, sans forcer", null, "hold"), step("pose", 1.2, "Relâche", null, "up"), step("vient", 0.6, "Relâche", null, "up"), step("pret", 0.8, "Relâche", null, "up")]
  }));
  function priere(y) { function b(s) { return { hand: { at: [s * 0.03, y - 0.06, 0.08], pole: [s, (1.13 - y) * 2.2 - 0.25, -0.15] }, touche: { at: [s * -0.003, y, 0.06], n: [-s, 0, 0], f: [0, 1, 0.12] }, fing: [0, 0, 0, -20, 6, 0, 0] }; } return merge(SEAT, { spine: [2, 0, 0], head: 8, LA: b(1), RA: b(-1) }); }
  reg("Paumes jointes, mains qui descendent", {
    noIso: true, noWatch: true, zone: Object.assign({}, FLE, { deux: true }), props: ["chair"], start: "haut", thumb: "bas", camera: { yaw: 0.25, pitch: -0.05, dist: 1.55, tx: 0, ty: 1.1, tz: 0 }, inset: { yaw: 0.8, pitch: 0.14, dist: 3.6, tx: 0, ty: 0.78, tz: -0.1 },
    poses: { haut: priere(1.22), bas: priere(1.03) },
    cues: [1, -1].map(function (s) { return { type: "world", on: ["bas"], p: [s * 0.13, 1.2, 0.12], dir: [0, -1, 0], len: 0.09, color: VERT }; }),
    steps: [step("bas", 2.5, "Descends les mains, paumes collées", null, "down"), step("bas", 3, "Tiens, les coudes s'ouvrent", null, "hold"), step("haut", 2, "Remonte doucement", null, "up")]
  });
  /* L'autre main attrape le poignet par-dessus, du côté du pouce, les doigts autour du dos de l'avant-bras, puis roule avec lui */
  function tourne(k, gap) { return { hand: { at: [-0.04, 0.95, 0.2], pole: [-1, -0.35, 0] }, roll: -110, ext: 10, fing: k ? [62, 62, 40, -34, 26, 4, 0.2] : SOUPLE, hold: { fin: 21, p: [0.0165, 0.05, 0.0155], c: [0, -0.056, 0.0165], n: [-0.7, 0, -0.7], f: [0.7, -0.25, -0.7], gap: gap || 0, lift: 0.06 }, holdK: k }; }
  function aide(roll, k, gap) { return merge(coude(roll, { hand: { at: [0.17, 0.95, 0.23], pole: [0.4, -1, -0.35] } }), { spine: [6, 0, 0], head: 14, RA: tourne(k, gap) }); }
  /* Vu de face et de tout près : le coude reste caché derrière, on ne voit tourner que le poignet et la main */
  reg("Tourner la paume avec l'autre main", {
    sides: "blocks", sideWord: "poignet", labelSwap: true, camFlip: true, noIso: true, noWatch: true, zone: { from: 0, to: 0, w: 9, debut: 0.52, end: 0.84 }, props: ["chair"], start: "pret", thumb: "ciel",
    camera: { yaw: -0.7, pitch: 0.4, dist: 0.6, tx: 0.125, ty: 0.975, tz: 0.222 }, inset: ENS,
    poses: { pret: aide(-95, 0), vient: aide(-95, 1, 0.05), pose: aide(-95, 1), ciel: aide(-8, 1) },
    cues: [{ type: "spin", on: ["ciel"], from: -95, to: -8, off: 90, r: 0.08, y: 0.05, color: VERT }],
    steps: [step("vient", 0.9, "L'autre main arrive", null, "up"), step("pose", 0.6, "Elle tient le poignet", null, "up"), step("ciel", 2, "Le poignet tourne", null, "up"), step("ciel", 1.5, "Tiens, sans forcer", null, "hold"), step("pose", 1.6, "Reviens doucement", null, "down"), step("ciel", 2, "Le poignet tourne", null, "up"), step("ciel", 1.5, "Tiens, sans forcer", null, "hold"), step("pose", 1.6, "Reviens doucement", null, "down"), step("vient", 0.6, "Relâche", null, "down"), step("pret", 0.8, "Relâche", null, "down")]
  });

  /* ═════ 3. FORCE ET APPUI ═════ */
  function pince(w, g) { return levee([10, 14, 10, -46, 12, 4, 0], { roll: -125, opp: w, g: g }); }
  var UN = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]], PP = {}, PS = [];
  UN.forEach(function (w, i) { PP["o" + i] = pince(w, 1); PP["s" + i] = pince(w, 0.34); var t = ["Index", "Majeur", "Annulaire", "Petit doigt"][i]; PS.push(step("o" + i, 0.7, t + " : pose", null, "down"), step("s" + i, 0.9, t + " : pince", null, "up"), step("s" + i, 0.8, t + " : tiens", null, "hold"), step("o" + i, 0.8, "Relâche", null, "down")); });
  reg("Pincer la pâte, un doigt après l'autre", merge(MAIN, { handTool: "pate", start: "o0", thumb: "s0", camera: { yaw: 0.1, pitch: 0.1, dist: 0.5, tx: 0.345, ty: 1.245, tz: 0.05 }, poses: PP, steps: PS }));
  reg("Plier le poignet contre l'élastique", merge(COTE, {
    gripBand: true, zone: FLE, bands: [["LH", [-0.1, 0.02, 0.09]]], start: "bas", thumb: "haut", camera: { yaw: -0.72, pitch: 0.5, dist: 1.15, tx: 0.19, ty: 0.73, tz: 0.02 },
    poses: { bas: bord(av(-4, 36, 0, PRISE), 0, { spine: [22, -14, 0] }), haut: bord(av(-4, -46, 0, PRISE), 0, { spine: [22, -14, 0] }) },
    cues: [{ type: "arc", roll: 0, on: ["haut"], from: 34, to: -46, r: 0.175, color: BLEU }, { type: "arc", roll: 0, on: ["bas"], from: -46, to: 34, r: 0.175, color: VERT }],
    steps: [step("haut", 1.5, "Plie le poignet", null, "up"), step("haut", 1, "Tiens", null, "hold"), step("bas", 3, "Descente lente", null, "down")]
  }));
  /* Le bocal : une main tient le verre, l'autre dévisse le couvercle */
  var BOC = [0.03, 0.76, 0.3], CO = [BOC[0], BOC[1] + 0.114, BOC[2], 0.0385, 0.0105], VE = [BOC[0], BOC[1] + 0.055, BOC[2], 0.036, 0.05];
  function bocal(a, v, h) {
    var f = [-Math.sin(a * D2), 0, Math.cos(a * D2)], c = [0.004, -0.058, 0.0165];
    return merge(SEAT, { visse: v, spine: [16, 0, 0], head: 16,
      LA: { hand: { at: [0.1, 0.95, 0.24], pole: [1, 0.15, -0.5] }, touche: { at: [CO[0], CO[1] + 0.0115 + (h || 0), CO[2]], n: [0, -1, 0], f: f, c: c, cyl: CO, k: h ? 0.35 : 1 }, fing: [30, 40, 20, -30, 24, 6, 0.3] },
      RA: { hand: { at: [-0.06, 0.83, 0.25], pole: [-1, -0.25, -0.5] }, touche: { at: [VE[0] - 0.0365, VE[1], VE[2]], n: [1, 0, 0.05], f: [0.05, 0.1, 1], cyl: VE, k: 1 }, fing: [30, 30, 20, -40, 20, 2, 0.2] } }); }
  reg("Ouvrir le bocal", {
    sides: "blocks", sideWord: "main", labelSwap: true, camFlip: true, noIso: true, noWatch: true, zone: { from: 108, to: 0, end: 0.9 }, props: ["chair", "table"], tablePos: FACE, handTool: "bocal", outilAt: BOC, start: "pose", thumb: "tourne",
    camera: { yaw: 0.5, pitch: 0.5, dist: 1.2, tx: 0.05, ty: 0.86, tz: 0.24 }, inset: { yaw: 0.75, pitch: 0.22, dist: 3.4, tx: 0.05, ty: 0.75, tz: 0.05 },
    poses: { pose: bocal(35, 0), tourne: bocal(-18, 53), leve: bocal(-18, 53, 0.03), revient: bocal(35, 53, 0.03) },
    steps: [step("pose", 0.6, "Serre le couvercle", null, "hold"), step("tourne", 1.6, "Dévisse lentement", null, "up"), step("leve", 0.6, "Lâche", null, "down"), step("revient", 0.8, "Reviens", null, "down"), step("pose", 0.6, "Reprends", null, "down")]
  });
  /* La balle roule sous la paume : la main avance deux fois plus que la balle */
  var OB = [0.2, 0.76, 0.27];
  function roule(x, z) { var bx = OB[0] + x, bz = OB[2] + z; return merge(SEAT, { tb: [x, z], spine: [16, 0, 0], head: 16, headY: 8,
    LA: { hand: { at: [0.2, 0.87, 0.3], pole: [1, 0.1, -0.5] }, touche: { at: [bx, OB[1] + 0.0685, bz], n: [0, -1, 0], f: [-0.1, 0, 1], c: [x / 1.12, -0.052 + z / 1.12, 0.0165], boule: [bx, OB[1] + 0.034, bz, 0.034], k: 0.45, pouce: true }, fing: [12, 14, 10, -42, 14, 4, 0] },
    RA: { hand: { at: [-0.2, 0.62, 0.02], pole: [-1, -0.3, -0.5] }, roll: -180, ext: 8, fing: SOUPLE } }); }
  var RB = 0.022;
  reg("Faire rouler une balle sous la main", {
    sides: "blocks", sideWord: "main", labelSwap: true, camFlip: true, noIso: true, noWatch: true, zone: EXT, props: ["chair", "table"], tablePos: FACE, handTool: "balleTable", outilAt: OB, start: "avant", thumb: "avant",
    camera: { yaw: 0.75, pitch: 0.3, dist: 0.95, tx: 0.19, ty: 0.83, tz: 0.22 }, inset: { yaw: 0.75, pitch: 0.22, dist: 3.4, tx: 0.05, ty: 0.75, tz: 0.05 },
    poses: { avant: roule(0, RB), dehors: roule(RB, 0), arriere: roule(0, -RB), dedans: roule(-RB, 0) },
    steps: [step("dehors", 0.9, "Dessine des cercles", null, "up"), step("arriere", 0.9, "Dessine des cercles", null, "up"), step("dedans", 0.9, "La balle reste dessous", null, "up"), step("avant", 0.9, "La balle reste dessous", null, "up")]
  });
  /* Debout face à la table : le poids du corps va sur les mains */
  function appui(z, p) { function b(s) { return { hand: { at: [s * 0.2, 0.8, 0.44], pole: [s * 0.35, 0.1, -1] }, touche: { at: [s * 0.2, 0.761, 0.49], n: [0, -1, 0], f: [-s * 0.08, 0, 1], box: [0, 0.74, 0.81, 0.55, 0.02, 0.4] }, fing: PLAT }; } return merge(STAND(0.13, 6), { pelvis: { p: [0, "auto", z], r: [p, 0, 0] }, spine: [p * 0.45, 0, 0], head: -p * 0.6, LA: b(1), RA: b(-1), L: { foot: { at: [0.13, 0, -0.1], yaw: 6 } }, R: { foot: { at: [-0.13, 0, -0.1], yaw: -6 } } }); }
  reg("Poids du corps sur les mains, debout à la table", {
    noIso: true, noWatch: true, zone: { ep: ["triceps"], cote: "both" }, props: ["table"], tablePos: { z: 0.43, turn: true }, start: "leger", thumb: "charge", camera: { yaw: 1.15, pitch: 0.16, dist: 2.4, tx: 0, ty: 1.0, tz: 0.25 }, inset: { yaw: 1.1, pitch: 0.12, dist: 4.4, ty: 0.9, tz: 0.1 },
    poses: { leger: appui(0.05, 24), charge: appui(0.1, 24) },
    cues: [1, -1].map(function (s) { return { type: "world", on: ["charge"], p: [s * 0.32, 1.02, 0.49], dir: [0, -1, 0], len: 0.13, color: VERT }; }),
    steps: [step("charge", 2, "Avance les épaules sur les mains", null, "down"), step("charge", 2, "Tiens, le poids dans les mains", null, "hold"), step("leger", 2, "Recule, allège", null, "up")]
  });
  /* À quatre pattes : les épaules passent devant les mains, puis reviennent */
  function quatre(d) {
    var t = Math.asin(d / 0.42) / D2;
    function b(s) { return { hand: { at: [s * 0.2, 0.06, 0.5], pole: [s * 0.3, 0, -1] }, touche: { at: [s * 0.2, 0.012, 0.55], n: [0, -1, 0], f: [-s * 0.05, 0, 1], box: [0, -0.05, 0.5, 1, 0.061, 1], k: 1 }, fing: PLAT }; }
    return { pelvis: { p: [0, 0.506 - 0.42 * (1 - Math.cos(t * D2)), d], r: [80, 0, 0] }, spine: [0, 0, 0], head: -8, L: { ang: [80 - t, 3, 0, 90 - t, -60] }, R: { ang: [80 - t, 3, 0, 90 - t, -60] }, LA: b(1), RA: b(-1) };
  }
  reg("À quatre pattes, avance les épaules", {
    noIso: true, noWatch: true, zone: { ep: ["triceps"], cote: "both" }, start: "arriere", thumb: "avant", camera: { yaw: 1.15, pitch: 0.14, dist: 2.5, tx: 0, ty: 0.34, tz: 0.28 },
    poses: { arriere: quatre(-0.08), avant: quatre(0.13) },
    cues: [{ type: "world", on: ["avant"], p: [0.34, 0.62, 0.3], dir: [0, 0, 1], len: 0.13, color: VERT }],
    steps: [step("avant", 2, "Épaules devant les mains", null, "down"), step("avant", 1.5, "Tiens, mains bien à plat", null, "hold"), step("arriere", 2, "Reviens doucement", null, "up")]
  });

  /* ═════ Fiches ═════ */
  function E(name, group, color, kit, reps, desc, cue, err, tip, stop) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: stop || "Arrêt si la douleur dépasse 4 sur 10 ou reste plus forte le lendemain." }; }
  var OK = "À faire seulement quand ton médecin ou ton kiné autorise à forcer sur le poignet. Arrêt si douleur vive.";
  var F = [
    E("Ouvrir et fermer la main, bras levé", "main", 1, ["une chaise"], "10 répétitions, 3 fois par jour",
      "Lève la main à hauteur du visage. Ferme le poing en douceur, puis ouvre grand les doigts. Le bras levé aide la main à dégonfler.",
      "Ferme bien, puis ouvre jusqu'au bout.", "L'épaule ne se hausse pas.", "Tu peux le faire avec le plâtre ou l'attelle : seuls les doigts bougent. Plus dur : serre une balle souple.", "Arrêt et avis médical si les doigts deviennent froids, blancs, bleus ou s'engourdissent."),
    E("Le pouce touche chaque doigt", "main", 1, [], "5 tours, 3 fois par jour",
      "Main ouverte, touche le bout de l'index avec le pouce, ouvre la main, puis passe au majeur, à l'annulaire et au petit doigt.",
      "Le bout du pouce touche le bout du doigt.", "Le poignet reste droit.", "Plus facile : va aussi loin que tu peux, sans toucher. Plus dur : pince de la pâte à modeler."),
    E("La main dans le miroir", "main", 1, ["un miroir", "une table"], "5 minutes",
      "Assis, un miroir posé debout devant toi, la main blessée cachée derrière. Bouge la main saine et regarde son reflet : on dirait que l'autre main bouge. Derrière le miroir, elle suit un peu, ou reste au repos.",
      "Regarde le reflet, jamais la main cachée.", "Pas de geste rapide : le cerveau doit pouvoir suivre.", "Retire montre et bagues de la main saine : l'illusion marche mieux. Plus dur : prends un petit objet.", "Arrêt si la main blessée devient plus douloureuse ou si le reflet te met mal à l'aise."),
    E("Lever et baisser le poignet, main dans le vide", "main", 1, ["une chaise", "une table"], "10 répétitions par poignet",
      "Avant-bras posé sur la table, paume vers le sol, la main dépasse du bord. Lève la main, doigts un peu repliés, tiens, puis laisse-la descendre, doigts relâchés.",
      "L'avant-bras reste collé à la table.", "Le poignet monte, pas seulement les doigts.", "Plus facile : pouce vers le ciel, la main va et vient sans lutter contre son poids. Plus dur : avec un élastique."),
    E("Incliner la main d'un côté puis de l'autre", "main", 1, ["une chaise", "une table"], "10 répétitions par poignet",
      "Avant-bras et main à plat sur la table. Fais glisser la main vers le pouce, reviens au milieu, puis vers le petit doigt, comme un essuie-glace.",
      "Seule la main tourne.", "Le coude ne bouge pas.", "Un chiffon sous la main aide à glisser. C'est normal que la main aille plus loin du côté du petit doigt."),
    E("Paume au ciel, paume au sol, coude au corps", "main", 1, ["une chaise"], "10 répétitions par bras",
      "Assis, coude plié contre le corps. Tourne la paume vers le ciel, tiens, puis vers le sol, tiens.",
      "Le coude reste contre le corps.", "L'épaule ne tourne pas à la place de l'avant-bras.", "Tourner la paume vers le ciel est souvent le plus long à retrouver. Plus dur : avec un marteau dans la main."),
    E("Le lancer de fléchette", "main", 1, ["une chaise", "une table"], "10 répétitions par poignet",
      "Avant-bras sur la table, pouce vers le haut. Recule la main en arrière, du côté du pouce, puis lance doucement vers l'avant, du côté du petit doigt, comme une fléchette.",
      "Un geste en diagonale, souple.", "L'avant-bras reste posé.", "C'est la diagonale des gestes de tous les jours : lancer, verser, marteler. Plus dur : avec une petite balle à lancer."),
    E("Paume au ciel, l'autre main tire les doigts", "main", 2, ["une chaise"], "3 répétitions par poignet, tiens 30 secondes",
      "Avant-bras devant toi, paume vers le ciel. Avec l'autre main, ramène doucement la paume et les doigts vers le bas et vers toi. Tiens, puis relâche lentement.",
      "Ça tire devant le poignet, sans douleur vive.", "On ne tire pas par à-coups.", "Plus facile : garde le coude bien plié. Plus dur : tends le coude.", "Arrêt si douleur vive ou fourmillements dans les doigts."),
    E("Paumes jointes, mains qui descendent", "main", 2, ["une chaise"], "3 répétitions, tiens 30 secondes",
      "Assis, paumes collées devant la poitrine, doigts vers le haut. Descends lentement les mains en gardant les paumes collées : les coudes s'ouvrent. Tiens, puis remonte.",
      "Le bas des paumes reste collé.", "Les épaules ne montent pas vers les oreilles.", "Plus facile : descends moins bas. Compare les deux poignets : c'est un bon repère de tes progrès.", "Arrêt si douleur vive ou fourmillements dans les doigts."),
    E("Tourner la paume avec l'autre main", "main", 2, ["une chaise"], "3 répétitions par bras, tiens 30 secondes",
      "Coude plié contre le corps. L'autre main attrape le poignet par-dessus et tourne doucement la paume vers le ciel. Tiens, puis relâche lentement.",
      "L'autre main tient le poignet, pas les doigts.", "Le coude ne s'écarte pas.", "Même chose dans l'autre sens, paume vers le sol, si c'est ce côté qui manque."),
    E("Pincer la pâte, un doigt après l'autre", "main", 2, ["de la pâte à modeler"], "10 pincements par doigt",
      "Une boulette de pâte à modeler entre le pouce et l'index. Pince, tiens, relâche. Puis passe au majeur, à l'annulaire et au petit doigt.",
      "Le doigt reste arrondi quand il pince.", "Le poignet ne plie pas.", "Plus facile : une pâte plus molle ou une éponge. Plus dur : une pâte plus ferme."),
    E("Plier le poignet contre l'élastique", "main", 2, ["une chaise", "une table", "un élastique"], "10 répétitions par poignet",
      "Assis, avant-bras posé sur la table, paume vers le ciel, la main dépasse du bord. Tiens l'élastique, l'autre bout coincé sous le pied opposé. Plie le poignet vers toi, tiens 1 seconde, puis redescends en 3 secondes.",
      "La descente est lente.", "L'avant-bras ne décolle pas.", "Effort visé : dur, sans douleur vive. Plus facile : élastique plus souple. Plus dur : un haltère.", OK),
    E("Ouvrir le bocal", "main", 2, ["un bocal", "une table"], "10 répétitions par main",
      "Une main tient le bocal posé sur la table, l'autre serre le couvercle. Dévisse lentement, lâche, reviens, puis reprends.",
      "Serre d'abord, tourne ensuite.", "L'épaule ne force pas.", "Plus facile : couvercle à peine vissé. Plus dur : visse un peu plus fort avant de commencer.", OK),
    E("Faire rouler une balle sous la main", "main", 2, ["une table", "une petite balle"], "1 minute par main",
      "Assis, une balle sous la paume. Fais des cercles lents en gardant la balle au milieu de la main. Puis change de sens.",
      "La balle ne s'échappe jamais.", "On n'écrase pas la balle.", "Le poignet réapprend à sentir et à doser. Plus dur : ferme les yeux, puis appuie un peu plus."),
    E("Poids du corps sur les mains, debout à la table", "main", 2, ["une table solide"], "10 répétitions",
      "Debout face à une table solide, mains à plat, bras tendus. Avance doucement les épaules au-dessus des mains pour mettre du poids dessus, tiens 2 secondes, puis recule.",
      "Le poids se partage entre les deux mains.", "Les coudes ne plient pas.", "Plus facile : mains contre un mur. Plus dur : à quatre pattes.", OK),
    E("À quatre pattes, avance les épaules", "main", 3, ["un tapis"], "10 répétitions",
      "À quatre pattes, mains à plat sous les épaules. Avance les épaules devant les mains, tiens, puis reviens.",
      "Le bas de la paume reste collé au sol.", "Le dos ne se creuse pas.", "Plus facile : debout, mains sur une table. Plus dur : décolle les genoux, puis passe aux pompes.", OK)
  ];
  KineBiblio.extend(F);

  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Ouvrir et fermer la main, bras levé": U("Les doigts restent souples et la main dégonfle.", ["Tenir ses couverts", "S'habiller", "Taper un message"]),
    "Le pouce touche chaque doigt": U("Le pouce retrouve tous ses trajets : c'est lui qui fait la pince.", ["Fermer un bouton", "Attraper une pièce", "Tourner une clé"]),
    "La main dans le miroir": U("Le cerveau voit la main bouger sans douleur : il réapprend le geste avant de forcer.", ["Oser réutiliser sa main", "Bouger avec moins de douleur", "Préparer la suite des exercices"]),
    "Lever et baisser le poignet, main dans le vide": U("Le poignet retrouve ses deux grands mouvements, avant d'ajouter de la force.", ["Boire un verre", "Se coiffer", "Conduire"]),
    "Incliner la main d'un côté puis de l'autre": U("Le poignet retrouve son mouvement de côté.", ["Verser de l'eau", "Utiliser une souris", "Couper sa viande"]),
    "Paume au ciel, paume au sol, coude au corps": U("L'avant-bras retrouve sa rotation, souvent raide après un plâtre.", ["Recevoir sa monnaie", "Tourner une poignée", "Se laver le visage"]),
    "Le lancer de fléchette": U("Le poignet retrouve la diagonale qu'il utilise le plus.", ["Lancer", "Marteler", "Verser une casserole"]),
    "Paume au ciel, l'autre main tire les doigts": U("Le devant du poignet s'assouplit pour pouvoir le relever.", ["Pousser une porte", "S'appuyer pour se lever", "Faire du vélo"]),
    "Paumes jointes, mains qui descendent": U("Les deux poignets se relèvent ensemble : le bon côté guide l'autre.", ["S'appuyer sur une table", "Pousser un chariot", "Se relever d'un fauteuil"]),
    "Tourner la paume avec l'autre main": U("On regagne en douceur les derniers degrés de rotation.", ["Porter un plateau", "Tenir un bol de soupe", "Se laver le visage"]),
    "Pincer la pâte, un doigt après l'autre": U("Chaque doigt retrouve sa force de pince.", ["Ouvrir un sachet", "Tenir un stylo", "Étendre le linge"]),
    "Plier le poignet contre l'élastique": U("Les muscles du devant de l'avant-bras se renforcent.", ["Porter un sac", "Soulever une casserole", "Bricoler"]),
    "Ouvrir le bocal": U("La main serre et tourne en même temps, comme dans la vraie vie.", ["Ouvrir un bocal", "Visser une ampoule", "Tourner un robinet"]),
    "Faire rouler une balle sous la main": U("Le poignet réapprend à se situer et à doser sa force.", ["Attraper un objet sans regarder", "Se rattraper en cas de déséquilibre", "Manipuler avec précision"]),
    "Poids du corps sur les mains, debout à la table": U("Le poignet s'habitue peu à peu à porter ton poids.", ["Se lever d'une chaise", "Pousser une porte lourde", "Jardiner"]),
    "À quatre pattes, avance les épaules": U("Le poignet porte plus de poids, bien relevé.", ["Se relever du sol", "Jouer par terre avec un enfant", "Reprendre les pompes"])
  };

  var S = window.KineSources = window.KineSources || {}, SEUL = " (pas d'étude sur cet exercice seul)", WISE = "https://pmc.ncbi.nlm.nih.gov/articles/PMC13680054", APTA = "https://www.jospt.org/doi/10.2519/jospt.2024.0301";
  function src(l, t, u) { l.forEach(function (n) { S[n] = { t: t, u: u }; }); }
  src(["Ouvrir et fermer la main, bras levé", "Paume au ciel, l'autre main tire les doigts", "Paumes jointes, mains qui descendent", "Tourner la paume avec l'autre main", "Pincer la pâte, un doigt après l'autre", "Plier le poignet contre l'élastique"],
    "Mouvement du programme de l'essai WISE (Sheehan et coll., Bone & Joint Open, 2026), résultats de l'essai attendus", WISE);
  src(["Ouvrir le bocal"], "Geste de la vie quotidienne, comme dans le programme de l'essai WISE (protocole, Bone & Joint Open, 2025)" + SEUL, "https://pmc.ncbi.nlm.nih.gov/articles/PMC12235327/");
  src(["Le pouce touche chaque doigt", "Lever et baisser le poignet, main dans le vide", "Incliner la main d'un côté puis de l'autre", "Paume au ciel, paume au sol, coude au corps"], "Mobilité active recommandée après une fracture du poignet (Mehta et coll., JOSPT, 2024)" + SEUL, APTA);
  src(["Le lancer de fléchette"], "Geste étudié après une fracture du poignet, sans supériorité prouvée (cité dans Mehta et coll., JOSPT, 2024)", APTA);
  src(["La main dans le miroir"], "Le miroir est une étape de l'imagerie motrice graduée : moins de douleur et plus de mobilité à 8 semaines (Dilek et coll., Journal of Hand Therapy, 2018, 36 patients)", "https://search.pedro.org.au/search-results/record-detail/53152");
  src(["Faire rouler une balle sous la main"], "Rééducation des sensations du poignet après une fracture opérée (Wollstein et coll., Journal of Wrist Surgery, 2019)" + SEUL, "https://www.thieme-connect.com/products/ejournals/html/10.1055/s-0038-1672151");
  src(["Poids du corps sur les mains, debout à la table", "À quatre pattes, avance les épaules"], "Appui progressif, présent dans une vidéo YouTube de Hands-on Therapy Services" + SEUL, "https://www.youtube.com/watch?v=XJhhkq0tXh8");

  function finir() {
    F.forEach(function (f) { if (window.KineMuscles && KineMuscles.pose) KineMuscles.pose(f.name, /Poids du corps|quatre pattes/.test(f.name) ? ["avant_bras", "triceps"] : ["avant_bras"]); });
    if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k];
  }
  finir(); document.addEventListener("DOMContentLoaded", finir);
  window.KinePoignetEx = { names: F.map(function (f) { return f.name; }) };
})();
