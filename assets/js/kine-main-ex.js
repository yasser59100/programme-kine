/* ═══════════ KinéForce — canal carpien et tendinite du pouce (De Quervain) ═══════════
   Base : recommandations APTA sur le canal carpien (Erickson, JOSPT, 2026), essai de Lewis (Journal of Physiotherapy, 2020)
   et essai de faisabilité sur l'extension isométrique du pouce (Hand Therapy, 2023).
   pou = pouce réglé seul : [avant de la paume (−), torsion, écart (−), 2e articulation x, z, bout x, z]. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib || !window.KineBiblio || !KineBiblio.extend) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, SEAT = lib.SEAT;
  var POING = [84, 98, 60, -12, 46, 0, 1], PRISE = [56, 88, 74, -12, 46, 0, 1], SOUPLE = [14, 20, 12, -35, 20, 3, 0.2], DROIT = [0, 2, 2, -30, 10, 0, 0], ENV = [30, 24, 14, -16, 22, 1, 0];
  var COL = [-6, 0, -24, 0, 6, -2, 4], ECART = [-4, 0, -72, 0, 2, -4, 2], DEVANT = [-62, 0, -24, 0, 6, -2, 4], REPLI = [-42, 0, 14, 0, 38, 8, 24];
  var EXT = { from: 108, to: 30, w: 1.2, end: 0.95 }, FLE = { from: -80, to: 0, w: 1.45, end: 0.9 }, VERT = "#2FD08A", BLEU = "#9FB4FF";
  var RY = {
    "Glissement du nerf médian à la main": "les gestes s'enchaînent, sans rien tenir", "Écarter le pouce, main à plat": "lentement, sans douleur",
    "Lever le pouce devant la paume": "lentement, sans douleur", "Pousser le pouce contre l'autre main": "monte la force en 2 s, relâche en 2 s", "Écarter le pouce contre l'élastique": "tiens 1 s, reviens en 3 s",
    "Descendre le marteau, pouce vers le haut": "remonte avec l'autre main, descente en 4 s", "Pouce dans la main, incliner le poignet": "va doucement, reviens doucement" };
  function reg(n, d) { if (!KineAvatar.supports(n)) KineAvatar.register(n, Object.assign({ rythme: RY[n] }, d)); }
  var TABLE = { x: 0.75, z: 0.075, h: 0.725 }, W = [0.165, 0.76, 0.06], PO = [1, -0.55, -0.55], FACE = { z: 0.1, turn: true };
  var SIT = merge(SEAT, { spine: [20, 0, 0], head: -2, headY: 14 });
  var REST = { hand: { at: [-0.15, 0.66, -0.02], pole: [-1, -0.3, -0.5] }, roll: -180, ext: 8, fing: SOUPLE };
  var ENS = { yaw: 0.75, pitch: 0.16, dist: 3.5, tx: 0.12, ty: 0.7, tz: -0.1 };
  var BASE = { sides: "blocks", sideWord: "main", labelSwap: true, camFlip: true, noIso: true, noWatch: true };
  var COTE = Object.assign({}, BASE, { props: ["chair", "table"], tablePos: TABLE, zone: EXT, camera: { yaw: 0.35, pitch: 0.3, dist: 0.62, tx: 0.1, ty: 0.79, tz: 0.1 }, inset: ENS });
  var HAUT = Object.assign({}, BASE, { props: ["chair"], zone: FLE, camera: { yaw: -0.08, pitch: 0.06, dist: 0.8, tx: 0.31, ty: 1.2, tz: 0.04 }, inset: { yaw: 0.6, pitch: 0.14, dist: 3.4, tx: 0.05, ty: 0.75, tz: -0.1 } });
  function av(roll, ext, dev, fing, pou, x) { return merge({ hand: { at: W, pole: PO }, roll: roll, ext: ext, dev: dev || 0, fing: fing, pou: pou }, x || {}); }
  function bord(L, R) { return merge(SIT, { LA: L, RA: R || REST }); }
  function levee(f, pou, o) { o = o || {}; return merge(SEAT, { spine: [4, 0, 0], head: 0, headY: 16, LA: { hand: { at: [0.34, 1.14, 0.04], pole: [0.2, -1, 0.8] }, roll: o.roll == null ? -150 : o.roll, ext: o.ext || 0, fing: f, pou: pou }, RA: o.R || merge(REST, { hand: { at: [-0.17, 0.62, 0.02], pole: [-1, -0.2, -0.4] } }) }); }

  /* ═════ Canal carpien ═════ */
  var PFERME = [-46, 0, -12, 0, 42, 24, 20];
  reg("Glissement du nerf médian à la main", merge(HAUT, {
    nerfMain: true, zone: null, start: "p1", thumb: "p4", camera: { yaw: -0.1, pitch: 0.04, dist: 0.95, tx: 0.31, ty: 1.15, tz: 0.04 },
    poses: { p1: levee(POING, PFERME), p2: levee(DROIT, COL), p3: levee(DROIT, COL, { ext: 45 }), p4: levee(DROIT, ECART, { ext: 45 }), p5: levee(DROIT, ECART, { ext: 45, roll: -40 }) },
    steps: [step("p2", 1.2, "Ouvre la main", null, "up"), step("p3", 1.2, "Relève le poignet", null, "up"), step("p4", 1, "Écarte le pouce", null, "up"), step("p5", 1.4, "Paume vers toi", null, "up"), step("p4", 1.2, "Reviens", null, "down"), step("p2", 1.2, "Poignet droit", null, "down"), step("p1", 1.2, "Ferme le poing", null, "down")]
  }));

  /* ═════ Tendinite du pouce ═════ */
  var D2 = Math.PI / 180, PW = [0.2, 0.761, 0.27];
  function plat(pou) { return merge(SEAT, { spine: [14, 0, 0], head: 16, headY: 10, LA: { hand: { at: [0.2, 0.8, 0.27], pole: [1, 0.05, -0.5] }, touche: { at: [PW[0], PW[1], PW[2] + 0.056], n: [0, -1, 0], f: [0, 0, 1], box: [0, 0.74, 0.48, 0.55, 0.02, 0.4], k: 1 }, fing: [2, 4, 3, -42, 12, 0, 0], pou: pou }, RA: merge(REST, { hand: { at: [-0.2, 0.62, 0.02], pole: [-1, -0.3, -0.5] } }) }); }
  reg("Écarter le pouce, main à plat", merge(BASE, {
    zone: EXT, props: ["chair", "table"], tablePos: FACE, start: "col", thumb: "ecart", camera: { yaw: 0.05, pitch: 0.95, dist: 0.62, tx: 0.18, ty: 0.76, tz: 0.3 }, inset: { yaw: 0.75, pitch: 0.22, dist: 3.4, tx: 0.05, ty: 0.75, tz: 0.05 },
    poses: { col: plat(COL), ecart: plat(ECART) },
    steps: [step("ecart", 1.6, "Écarte le pouce", null, "up"), step("ecart", 0.8, "Tiens", null, "hold"), step("col", 1.6, "Ramène-le", null, "down")]
  }));
  reg("Lever le pouce devant la paume", merge(HAUT, {
    zone: EXT, start: "col", thumb: "devant", camera: { yaw: 1.15, pitch: 0.1, dist: 0.62, tx: 0.33, ty: 1.2, tz: 0.08 },
    poses: { col: levee(DROIT, COL, { roll: -120 }), devant: levee(DROIT, DEVANT, { roll: -120 }) },
    steps: [step("devant", 1.6, "Avance le pouce", null, "up"), step("devant", 0.8, "Tiens", null, "hold"), step("col", 1.6, "Ramène-le", null, "down")]
  }));
  /* L'autre main posée sur le dos du pouce : il pousse vers le haut, rien ne bouge */
  function presse(k, gap) { return { hand: { at: [-0.05, 0.9, 0.12], pole: [-1, 0.1, -0.2] }, roll: -170, ext: 0, fing: k ? [6, 8, 6, -22, 26, 0, 0] : SOUPLE, hold: { p: [0.056, -0.042, 0.006], c: [-0.004, -0.106, 0.009], n: [-0.77, -0.64, 0], f: [0.05, -0.06, -1], gap: gap || 0, lift: 0.06 }, holdK: k }; }
  var AXE = [-6, 0, -40, 0, 0, -2, 0];
  reg("Pousser le pouce contre l'autre main", merge(COTE, {
    camera: { yaw: -1.25, pitch: 0.34, dist: 0.6, tx: 0.09, ty: 0.8, tz: 0.07 },
    start: "pret", thumb: "pousse", poses: { pret: bord(av(-90, 18, 0, DROIT, COL)), vient: bord(av(-90, 18, 0, DROIT, AXE), presse(1, 0.05)), pose: bord(av(-90, 18, 0, DROIT, AXE), presse(1)), pousse: bord(av(-90, 18, 0, DROIT, [-6, 0, -43, 0, 0, -2, 0]), presse(1)) },
    cues: [{ type: "world", on: ["pousse"], p: [0.1, 0.76, 0.02], dir: [0, 1, 0], len: 0.05, color: VERT }],
    steps: [step("vient", 0.9, "L'autre main arrive", null, "up"), step("pose", 0.6, "Elle bloque le pouce", null, "up"), step("pousse", 1.5, "Pousse vers le haut", null, "up"), step("pousse", 4, "Tiens, rien ne bouge", null, "hold"), step("pose", 1.5, "Relâche la force", null, "down"), step("vient", 0.6, "Repos", null, "down"), step("pret", 0.8, "Repos", null, "down")]
  }));
  reg("Écarter le pouce contre l'élastique", merge(HAUT, {
    handTool: "loop", zone: EXT, start: "col", thumb: "ecart", camera: { yaw: -0.1, pitch: 0.08, dist: 0.62, tx: 0.33, ty: 1.21, tz: 0.05 },
    poses: { col: levee([8, 10, 6, -30, 10, 0, 0], [-12, 0, -24, 0, 6, -2, 4]), ecart: levee([8, 10, 6, -30, 10, 0, 0], ECART) },
    steps: [step("ecart", 1.2, "Écarte le pouce", null, "up"), step("ecart", 1, "Tiens", null, "hold"), step("col", 3, "Reviens lentement", null, "down")]
  }));
  function marteau(dev) { return bord(av(-90, 8, dev, PRISE, null, { tient: 14 })); }
  reg("Descendre le marteau, pouce vers le haut", merge(COTE, {
    load: "L", loadKind: "hammer", start: "haut", thumb: "bas", camera: { yaw: 0.35, pitch: 0.18, dist: 1, tx: 0.12, ty: 0.83, tz: 0.07 },
    poses: { haut: marteau(18), bas: marteau(-28) },
    steps: [step("bas", 4, "Descends en freinant", null, "down"), step("bas", 0.5, "Pouce vers l'avant", null, "hold"), step("haut", 1.5, "Remonte", null, "up")]
  }));
  reg("Pouce dans la main, incliner le poignet", merge(COTE, {
    start: "droit", thumb: "incline", camera: { yaw: -1.3, pitch: 0.3, dist: 0.56, tx: 0.1, ty: 0.785, tz: 0.06 },
    poses: { droit: bord(av(-90, 5, 6, [72, 84, 46, -20, 30, 0, 0.5], REPLI)), incline: bord(av(-90, 5, -28, [72, 84, 46, -20, 30, 0, 0.5], REPLI)) },
    steps: [step("incline", 2, "Baisse la main", null, "down"), step("incline", 1.5, "Tiens, ça tire à peine", null, "hold"), step("droit", 2, "Remonte", null, "up")]
  }));

  /* ═════ Fiches ═════ */
  function E(name, group, color, kit, reps, desc, cue, err, tip, stop) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: stop }; }
  var NERF = "Arrêt si les fourmillements augmentent ou durent plus de quelques minutes après l'exercice.", POUCE = "Arrêt si la douleur du pouce dépasse 4 sur 10 ou reste plus forte le lendemain.";
  var F = [
    E("Glissement du nerf médian à la main", "main", 1, ["une chaise"], "5 répétitions, 3 fois par jour",
      "Main levée, poing fermé. Ouvre la main, relève le poignet, écarte le pouce, puis tourne la paume vers toi. Refais le chemin dans l'autre sens. Le trait jaune montre le trajet du nerf.",
      "Un mouvement fluide, sans rien tenir.", "On ne cherche pas à étirer.", "Trop fort ? Arrête-toi une étape plus tôt. Plus dur : enchaîne avec le glissement du nerf du bras.", NERF),
    E("Écarter le pouce, main à plat", "main", 1, ["une chaise", "une table"], "10 répétitions, 3 fois par jour",
      "Main à plat sur la table. Fais glisser le pouce loin de l'index, tiens 1 seconde, puis ramène-le.",
      "Le poignet reste droit.", "La main ne tourne pas avec le pouce.", "Reste dans la zone sans douleur. Plus dur : avec un élastique.", POUCE),
    E("Lever le pouce devant la paume", "main", 1, ["une chaise"], "10 répétitions, 3 fois par jour",
      "Main levée, doigts tendus. Avance le pouce devant la paume, comme pour tenir un verre, tiens 1 seconde, puis ramène-le contre l'index.",
      "Le pouce avance tout droit.", "Les autres doigts ne plient pas.", "Reste dans la zone sans douleur. Plus dur : touche ensuite chaque doigt avec le pouce.", POUCE),
    E("Pousser le pouce contre l'autre main", "main", 2, ["une chaise", "une table"], "5 répétitions, tiens 20 secondes",
      "Avant-bras posé, pouce vers le haut. Pose les doigts de l'autre main sur le pouce et bloque-le. Pousse le pouce vers le haut : rien ne bouge. Tiens 20 secondes, relâche, puis repose-toi 1 minute.",
      "La force monte doucement, sans à-coup.", "Le poignet ne bouge pas.", "Plus facile : pousse moins fort, ou tiens 10 secondes et fais-en 10. Plus dur : pousse plus fort, sans douleur vive.", POUCE),
    E("Écarter le pouce contre l'élastique", "main", 2, ["un élastique de bureau"], "10 répétitions par main",
      "Un petit élastique autour des doigts et du pouce. Écarte le pouce, tiens 1 seconde, puis reviens en 3 secondes.",
      "Le retour est lent.", "Le poignet ne penche pas.", "Plus facile : élastique plus souple. Plus dur : deux élastiques.", POUCE),
    E("Descendre le marteau, pouce vers le haut", "main", 2, ["une chaise", "une table", "un marteau"], "10 répétitions par poignet",
      "Avant-bras posé sur la table, pouce vers le haut, marteau tenu dans la main. Laisse descendre la tête du marteau vers l'avant en 4 secondes, puis remonte-la, avec l'aide de l'autre main au début.",
      "Tu freines la descente.", "L'avant-bras ne décolle pas.", "Plus facile : tiens le marteau plus près de la tête. Plus dur : tiens-le au bout du manche, ou prends un haltère.", POUCE),
    E("Pouce dans la main, incliner le poignet", "main", 2, ["une chaise", "une table"], "5 répétitions, tiens 5 secondes",
      "Avant-bras posé, pouce vers le haut. Pose le pouce dans la paume et referme les doigts dessus, sans serrer. Baisse doucement la main vers le petit doigt, tiens, puis remonte.",
      "Ça tire à peine, du côté du pouce.", "On ne force jamais ce mouvement.", "À garder pour quand le pouce est calme. Plus facile : laisse le pouce hors de la main.", "Arrêt dès que la douleur du côté du pouce est vive. Attends quelques jours avant de réessayer.")
  ];
  KineBiblio.extend(F);
  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Glissement du nerf médian à la main": U("Le nerf qui passe devant le poignet coulisse en douceur.", ["Dormir sans fourmillements", "Tenir un téléphone", "Conduire"]),
    "Écarter le pouce, main à plat": U("Le pouce garde sa souplesse sans tirer sur le tendon sensible.", ["Attraper un verre", "Ouvrir la main", "Écrire un message"]),
    "Lever le pouce devant la paume": U("Le pouce retrouve le geste qui sert à saisir.", ["Tenir une bouteille", "Porter un bébé", "Tourner une clé"]),
    "Pousser le pouce contre l'autre main": U("Les tendons du pouce travaillent sans bouger : un effort doux pour commencer.", ["Soulever une casserole", "Porter un enfant", "Tenir un outil"]),
    "Écarter le pouce contre l'élastique": U("Le pouce redevient fort quand il s'écarte.", ["Ouvrir un bocal", "Prendre une assiette", "Jardiner"]),
    "Descendre le marteau, pouce vers le haut": U("Le côté pouce du poignet s'habitue à freiner une charge.", ["Verser une bouteille", "Bricoler", "Porter un sac"]),
    "Pouce dans la main, incliner le poignet": U("Le tendon s'habitue peu à peu à être allongé.", ["Verser de l'eau", "Essorer", "Porter un bébé"])
  };
  var S = window.KineSources = window.KineSources || {}, SEUL = " (pas d'étude sur cet exercice seul)", ISO = "https://pmc.ncbi.nlm.nih.gov/articles/PMC10584067";
  S["Glissement du nerf médian à la main"] = { t: "Glissements du nerf et des tendons, avec attelle de nuit et conseils (Lewis et coll., Journal of Physiotherapy, 2020). Preuves encore contradictoires pour le glissement seul", u: "https://search.pedro.org.au/search-results/record-detail/60724" };
  S["Pousser le pouce contre l'autre main"] = { t: "Extension du pouce sans bouger, 5 fois 20 secondes (essai de faisabilité, Hand Therapy, 2023, 28 patients) : bien toléré, efficacité propre pas encore prouvée", u: ISO };
  ["Écarter le pouce, main à plat", "Lever le pouce devant la paume"].forEach(function (n) { S[n] = { t: "Mobilité du pouce sans douleur, comme au début de l'essai de Hand Therapy, 2023" + SEUL, u: ISO }; });
  S["Écarter le pouce contre l'élastique"] = { t: "Exercice à l'élastique montré par la chaîne YouTube Rehab Science" + SEUL, u: "https://www.youtube.com/watch?v=Hm0uVjHaXGk" };
  S["Descendre le marteau, pouce vers le haut"] = { t: "Principe du travail en freinage, testé sur 9 patients seulement (Orvosi Hetilap, 2020)" + SEUL, u: "https://pubmed.ncbi.nlm.nih.gov/32148092/" };
  S["Pouce dans la main, incliner le poignet"] = { t: "Étirement utilisé dans le traitement de comparaison d'un essai sur la tendinite du pouce (NCT02442622)" + SEUL, u: "https://cdn.clinicaltrials.gov/large-docs/22/NCT02442622/Prot_SAP_000.pdf" };
  function finir() {
    F.forEach(function (f) { if (window.KineMuscles && KineMuscles.pose) KineMuscles.pose(f.name, ["avant_bras"]); });
    if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k];
  }
  finir(); document.addEventListener("DOMContentLoaded", finir);
  window.KineMainEx = { names: F.map(function (f) { return f.name; }) };
})();
