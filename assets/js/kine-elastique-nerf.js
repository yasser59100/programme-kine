/* ═══════════ KinéForce — tennis elbow à l'élastique et glissement du nerf radial ═══════════ */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, SEAT = lib.SEAT, STAND = lib.STAND;
  var POING = [84, 98, 60, -12, 46, 0, 1], PRISE = [56, 88, 74, -12, 46, 0, 1], SOUPLE = [14, 20, 12, -35, 20, 3, 0.2];
  var TABLE = { x: 0.75, z: 0.075, h: 0.725 }, W = [0.165, 0.76, 0.06], PO = [1, -0.55, -0.55];
  var SIT = merge(SEAT, { spine: [20, 0, 0], head: -2, headY: 14 });
  var REST = { hand: { at: [-0.15, 0.66, -0.02], pole: [-1, -0.3, -0.5] }, roll: -180, ext: 8, fing: SOUPLE };
  function main(roll, ext) { return merge(SIT, { LA: { hand: { at: W, pole: PO }, roll: roll, ext: ext, fing: PRISE }, RA: REST }); }
  var base = { sides: "blocks", sideWord: "poignet", labelSwap: true, camFlip: true, noIso: true, noWatch: true, gripBand: true, zone: { from: 108, to: 90 }, props: ["chair", "table"], tablePos: TABLE,
    camera: { yaw: 0.55, pitch: 0.3, dist: 1.35, tx: 0.17, ty: 0.68, tz: 0.04 }, inset: { yaw: 0.75, pitch: 0.16, dist: 3.5, tx: 0.12, ty: 0.7, tz: -0.1 } };

  KineAvatar.register("Extension du poignet avec élastique", merge(base, {
    bands: [["LH", [-0.1, 0.02, 0.09]]], start: "bas", thumb: "haut",
    poses: { bas: main(-180, -35), haut: main(-180, 40) },
    cues: [{ type: "arc", on: ["haut"], from: -35, to: 40, r: 0.165, color: "#9FB4FF" }, { type: "arc", on: ["bas"], from: 40, to: -35, r: 0.165, color: "#2FD08A" }],
    steps: [step("haut", 1.5, "Relève le poignet", null, "up"), step("haut", 1, "Tiens", null, "hold"), step("bas", 3, "Descente lente", null, "down")]
  }));
  KineAvatar.register("Rotation de l'avant-bras avec élastique", merge(base, {
    bands: [["LH", [-0.1, 0.02, -0.02]]], start: "sol", thumb: "plafond",
    camera: { yaw: 0.35, pitch: 0.3, dist: 1.4, tx: 0.13, ty: 0.7, tz: 0 },
    poses: { sol: main(-172, 8), plafond: main(-8, 8) },
    cues: [{ type: "spin", on: ["plafond"], from: -172, to: -8, off: 90, r: 0.2, y: 0.07, color: "#9FB4FF" }],
    steps: [step("plafond", 2, "Paume vers le plafond", null, "up"), step("plafond", 1, "Tiens", null, "hold"), step("sol", 3, "Reviens lentement", null, "down")]
  }));

  function debout(a, ext) { return merge(STAND(0.11, 6), { LA: { ang: [a, 4, 0, 3], roll: -180, ext: ext, fing: POING }, RA: { ang: [4, 7, 0, 10] } }); }
  KineAvatar.register("Maintien à l'élastique, bras tendu devant", {
    sides: "blocks", sideWord: "bras", labelSwap: true, camFlip: true, noIso: true, noWatch: true, gripBand: true, zone: { from: 108, to: 90 },
    bands: [["LH", [0.115, 0.02, 0.1]]], camera: { yaw: 1.0, pitch: 0.1, dist: 3.5, tx: 0.05, ty: 0.98, tz: 0.15 }, start: "pret", thumb: "tenu",
    poses: { pret: debout(18, 0), tenu: debout(48, 12) },
    steps: [step("tenu", 1.5, "Monte le bras tendu", null, "up"), step("tenu", 30, "Tiens, respire", null, "hold"), step("pret", 1.5, "Redescends", null, "down")]
  });

  function nerf(ext, tete) { return merge(STAND(0.11, 6), { headZ: tete, LA: { ang: [-16, 20, 40, 0], roll: -180, ext: ext, fing: POING }, RA: { ang: [4, 7, 0, 10] } }); }
  KineAvatar.register("Glissement du nerf radial", {
    sides: "blocks", sideWord: "bras", labelSwap: true, camFlip: true, noIso: true, noWatch: true,
    camera: { yaw: 0.8, pitch: 0.06, dist: 2.9, tx: 0.06, ty: 1.15 }, start: "plie", thumb: "plie",
    poses: { plie: nerf(-65, -20), ouvert: nerf(20, 22) },
    steps: [step("ouvert", 2, "Relâche, tête à l'opposé", null, "down"), step("plie", 2, "Plie, tête vers le bras", null, "up")]
  });

  /* ── Fiches ── */
  function E(name, kit, reps, desc, cue, err, tip, stop, group, color) { return { name: name, group: group || "main", color: color || 1, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: stop }; }
  var COUDE = "Arrêt si la douleur au coude dépasse 4 sur 10 ou reste plus forte le lendemain.";
  if (window.KineBiblio && KineBiblio.extend) KineBiblio.extend([
    E("Extension du poignet avec élastique", ["une chaise", "une table", "un élastique"], "10 répétitions par poignet",
      "Assis, avant-bras posé sur la table, paume vers le sol, la main dépasse du bord. Tiens l'élastique, l'autre bout coincé sous le pied opposé. Relève le poignet, tiens 1 seconde, puis redescends en 3 secondes.",
      "Seul le poignet bouge.", "L'avant-bras ne décolle pas de la table.", "Plus facile : élastique plus souple.", COUDE, "main", 2),
    E("Rotation de l'avant-bras avec élastique", ["une chaise", "une table", "un élastique"], "10 répétitions par bras",
      "Assis, avant-bras posé sur la table, la main dépasse du bord. L'élastique part du côté du pouce et se coince sous le pied opposé. Tourne la paume vers le plafond, tiens 1 seconde, puis reviens lentement.",
      "Tu tournes l'avant-bras, pas l'épaule.", "Le coude ne s'écarte pas.", "Plus facile : élastique plus souple.", COUDE, "main", 2),
    E("Maintien à l'élastique, bras tendu devant", ["un élastique"], "30 secondes, 3 fois",
      "Debout, élastique coincé sous le pied du même côté. Monte le bras tendu devant toi, paume vers le sol, poignet légèrement relevé. Tiens sans bouger.",
      "Le poignet ne tombe pas.", "On ne bloque pas la respiration.", "Plus facile : monte le bras moins haut.", COUDE, "main", 1),
    E("Glissement du nerf radial", [], "10 répétitions par bras",
      "Debout, épaule basse, bras un peu écarté et en arrière, tourné vers l'intérieur. Plie le poignet en penchant la tête vers ce bras, puis relâche le poignet en penchant la tête de l'autre côté.",
      "Un mouvement doux, en va-et-vient.", "On ne tient aucune position.", "Le nerf glisse sans être étiré au maximum.", "Arrêt si fourmillements qui persistent après l'exercice.", "mobilite", 1)
  ]);
  // Matériel : sans élastique coché, l'appli saute ces variantes au lieu de les proposer
  var ELASTIQUE = ["Extension du poignet avec élastique", "Rotation de l'avant-bras avec élastique", "Maintien à l'élastique, bras tendu devant", "Curl marteau avec élastique sur le côté"];
  document.addEventListener("DOMContentLoaded", function () { ELASTIQUE.forEach(function (n) { var e = window.KineBiblio && KineBiblio.find(n); if (e) e.gear = "elastique"; }); });
  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Extension du poignet avec élastique": U("Les muscles qui relèvent le poignet se renforcent, à la montée comme à la descente.", ["Porter une casserole", "Jardiner", "Sports de raquette"]),
    "Rotation de l'avant-bras avec élastique": U("L'avant-bras apprend à tourner contre une résistance.", ["Tourner une clé", "Ouvrir une porte", "Visser"]),
    "Maintien à l'élastique, bras tendu devant": U("Le bras travaille sans bouger : un effort doux quand le coude est sensible.", ["Porter un sac", "Tenir une laisse", "Reprendre l'effort"]),
    "Glissement du nerf radial": U("Le nerf qui passe près du coude coulisse en douceur.", ["Tendre le bras", "Taper au clavier", "Porter"])
  };
  document.addEventListener("DOMContentLoaded", function () { if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k]; });
  // Sources : seulement ce qui est vérifié (chargé après kine-coude-ex, qui crée KineSources)
  window.KineSources = window.KineSources || {};
  var GUIDE = { t: "Recommandations sur la tendinopathie latérale du coude, Lucado et coll., JOSPT, 2022", u: "https://pubmed.ncbi.nlm.nih.gov/36453071/" };
  KineSources["Extension du poignet avec élastique"] = GUIDE;
  KineSources["Maintien à l'élastique, bras tendu devant"] = GUIDE;
  KineSources["Glissement du nerf radial"] = { t: "Principe du glissement nerveux, Coppieters et Butler, Manual Therapy, 2008 (nerfs médian et ulnaire), adapté au nerf radial", u: "https://pubmed.ncbi.nlm.nih.gov/17398140/" };
})();
