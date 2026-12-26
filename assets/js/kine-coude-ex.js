/* ═══════════ KinéForce — coude et poignet en gros plan (essai, tennis elbow) ═══════════
   Poses au degré près : ext = extension du poignet, roll −180 = paume vers le sol, fing = doigts, hold = l'autre main. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, SEAT = lib.SEAT;
  var POING = [84, 98, 60, -12, 46, 0, 1], PRISE = [56, 88, 74, -12, 46, 0, 1], SOUPLE = [14, 20, 12, -35, 20, 3, 0.2], ENVELOPPE = [30, 24, 14, -16, 22, 1, 0];
  // Assis, avant-bras posé sur la table à côté de soi ; le poignet dépasse du bord
  var TABLE = { x: 0.75, z: 0.075, h: 0.725 }, W = [0.165, 0.76, 0.06], PO = [1, -0.55, -0.55];
  var SIT = merge(SEAT, { spine: [20, 0, 0], head: -2, headY: 14 });
  var REST = { hand: { at: [-0.15, 0.66, -0.02], pole: [-1, -0.3, -0.5] }, roll: -180, ext: 8, fing: SOUPLE };
  function fore(ext, fing) { return { hand: { at: W, pole: PO }, roll: -180, ext: ext, fing: fing }; }
  // main libre : posée sur le dos de la main qui travaille
  var SUR = { p: [0, -0.056, -0.0175], n: [0, 0, 1], f: [-1, -0.45, 0] };
  function aide(k, gap) { return { hand: REST.hand, roll: -180, ext: 8, fing: k ? ENVELOPPE : SOUPLE, hold: merge(SUR, { gap: gap || 0, lift: 0.17 }), holdK: k }; }
  var LOUPE = { yaw: 0.55, pitch: 0.4, dist: 1.08, tx: 0.17, ty: 0.75, tz: 0.04 }, ENS = { yaw: 0.75, pitch: 0.16, dist: 3.5, tx: 0.12, ty: 0.7, tz: -0.1 };
  var base = { sides: "blocks", sideWord: "poignet", labelSwap: true, camFlip: true, noIso: true, noWatch: true, zone: {}, props: ["chair", "table"], tablePos: TABLE, camera: LOUPE, inset: ENS };
  function reg(n, d) { KineAvatar.register(n, merge(base, d)); }

  reg("Excentrique du poignet, gros plan", {
    load: "L", loadKind: "dumbbell", loadScale: [0.98, 0.66, 0.66], start: "bas", thumb: "haut",
    poses: { bas: merge(SIT, { LA: fore(-45, PRISE), RA: aide(0) }), vient: merge(SIT, { LA: fore(-45, PRISE), RA: aide(1, 0.08) }), quitte: merge(SIT, { LA: fore(45, PRISE), RA: aide(1, 0.07) }), prise: merge(SIT, { LA: fore(-45, PRISE), RA: aide(1) }), haut: merge(SIT, { LA: fore(45, PRISE), RA: aide(1) }), lache: merge(SIT, { LA: fore(45, PRISE), RA: aide(0) }) },
    cues: [{ type: "arc", on: ["haut"], from: -40, to: 40, r: 0.165, color: "#9FB4FF" }, { type: "arc", on: ["bas"], from: 40, to: -45, r: 0.165, color: "#2FD08A" }],
    steps: [step("vient", 0.8, "L'autre main vient aider", null, "up"), step("prise", 0.6, "L'autre main vient aider", null, "up"), step("haut", 1.3, "Elle remonte le poignet", null, "up"), step("quitte", 0.5, "Elle lâche", null, "hold"), step("lache", 0.7, "Elle lâche", null, "hold"), step("bas", 4, "Descente lente, 4 secondes", null, "down")]
  });
  reg("Poignet relevé contre l'autre main", {
    start: "pret", thumb: "pousse",
    poses: { pret: merge(SIT, { LA: fore(5, POING), RA: aide(0) }), vient: merge(SIT, { LA: fore(12, POING), RA: aide(1, 0.08) }), pose: merge(SIT, { LA: fore(20, POING), RA: aide(1) }), pousse: merge(SIT, { LA: fore(21, POING), RA: aide(1) }) },
    cues: [{ type: "push", on: ["pousse"], p: [0, -0.06, 0.15], dir: [0, 0, -1], len: 0.06, color: "#2FD08A" }, { type: "push", arm: "other", on: ["pousse"], p: [0, -0.045, -0.125], dir: [0, 0, 1], len: 0.06, color: "#FFB020" }],
    steps: [step("vient", 0.8, "L'autre main se pose dessus", null, "up"), step("pose", 0.7, "L'autre main se pose dessus", null, "up"), step("pousse", 5, "Pousse vers le haut, rien ne bouge", null, "hold"), step("vient", 0.6, "Relâche", null, "down"), step("pret", 0.8, "Relâche", null, "down")]
  });
  var BRAS = { at: [0.0, 0.93, 0.27], pole: [0.35, -1, 0] };
  function tendu(ext) { return { hand: BRAS, roll: -180, ext: ext, fing: SOUPLE }; }
  function tire(k, gap) { return { hand: REST.hand, roll: -180, ext: 8, fing: k ? ENVELOPPE : SOUPLE, hold: { p: [0, -0.06, -0.0175], c: [0, -0.075, 0.015], n: [0, 0, 1], f: [-1, -0.3, 0], gap: gap || 0 }, holdK: k }; }
  reg("Étirement des extenseurs du poignet", {
    props: ["chair"], tablePos: null, start: "pret", thumb: "etire", camera: { yaw: 1.15, pitch: 0.25, dist: 1.05, tx: -0.04, ty: 0.86, tz: 0.2 },
    poses: { pret: merge(SIT, { LA: tendu(0), RA: tire(0) }), vient: merge(SIT, { LA: tendu(-10), RA: tire(1, 0.09) }), saisit: merge(SIT, { LA: tendu(-25), RA: tire(1) }), etire: merge(SIT, { LA: tendu(-75), RA: tire(1) }) },
    cues: [{ type: "arc", on: ["etire"], from: -10, to: -75, r: 0.15, color: "#2FD08A" }],
    steps: [step("vient", 1, "L'autre main se pose dessus", null, "up"), step("saisit", 0.8, "L'autre main se pose dessus", null, "up"), step("etire", 2, "Elle tire vers le bas et vers toi", null, "down"), step("etire", 2.5, "Tiens, coude tendu", null, "hold"), step("saisit", 0.9, "Relâche", null, "up"), step("vient", 0.6, "Relâche", null, "up"), step("pret", 0.9, "Relâche", null, "up")]
  });
})();
