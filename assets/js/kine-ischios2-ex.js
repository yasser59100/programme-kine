/* ═══════════ KinéForce — lésion des ischio-jambiers, suite : statique, extension de hanche, appuis, freinage rapide ═══════════
   Mouvements du programme d'essai de Silder et coll. (JOSPT, 2013), redessinés avec Yass. Zone orange : arrière de la cuisse qui travaille. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, STAND = lib.STAND, VERT = "#2FD08A";
  var base = { sides: "blocks", sideWord: "jambe", camFlip: true, noIso: true, zone: { leg: "work" } };
  function reg(n, d) { KineAvatar.register(n, merge(base, d)); }

  /* 1. À plat ventre, le talon pousse vers la fesse, l'autre pied (croisé par-dessus) bloque. Trois angles de genou : 30, 60, 90 degrés */
  var BRAS = { LA: { hand: { at: [0.42, 0.06, 0.78], pole: [1, -0.3, -0.3] } }, RA: { hand: { at: [-0.42, 0.06, 0.78], pole: [-1, -0.3, -0.3] } } };
  function croise(k, rl, rr, k2) { return merge(lib.L3_PRONE, BRAS, { pelvis: { p: [0, 0.137, 0], r: [86.5, 0, 0] }, L: { ang: [0, 2, rl, k, -10] }, R: { ang: [0, 2, rr, k2, -10] } }); }
  reg("Talon qui pousse contre l'autre pied, à plat ventre", {
    camera: { yaw: 1.3, pitch: 0.34, dist: 4, ty: 0.25, tz: 0.04 }, start: "a30", thumb: "a60", rythme: "pousse 10 s à chacune des 3 hauteurs",
    poses: { a30: croise(30, 36, 40, 57), a60: croise(60, 21, 29, 84), a90: croise(88, 18, 28, 110) },
    steps: [step("a30", 10, "Talon bas : pousse", null, "hold"), step("a60", 1.5, "Relâche, monte un peu", null, "up"), step("a60", 10, "Au milieu : pousse", null, "hold"), step("a90", 1.5, "Relâche, monte encore", null, "up"), step("a90", 10, "Talon haut : pousse", null, "hold"), step("a30", 2, "Relâche et reviens", null, "down")]
  });

  /* 2 et 5. Buste à plat ventre sur une table, hanches au bord */
  var Y = 0.897, Z = -0.14;
  function pose(x) { return { hand: { at: [x, 0.8, 0.4], pole: [x > 0 ? 1 : -1, 0.25, -0.2] }, touche: { at: [x, 0.761, 0.44], n: [0, -1, 0], f: [-x * 0.8, 0, 1], box: [0, 0.74, 0.38, 0.55, 0.02, 0.4] } }; }
  function bord(h, k) { return merge(lib.L3_PRONE, { pelvis: { p: [0, Y, Z], r: [86.5, 0, 0] }, head: -24, LA: pose(0.34), RA: pose(-0.34), L: { ang: [h, 3, 0, k, 0] }, R: { foot: { at: [-0.11, 0, -0.3], yaw: 0, pole: [-0.11, 0, 1] } } }); }
  var TAB = { props: ["table"], tablePos: { z: 0, turn: true }, camera: { yaw: 1.35, pitch: 0.2, dist: 4.1, ty: 0.68, tz: 0 } };
  reg("Jambe levée à plat ventre, au bord d'une table", merge(TAB, {
    start: "bas", thumb: "haut", rythme: "monte en 2 s, redescends en 3 s", poses: { bas: bord(56, 8), haut: bord(0, 4) },
    steps: [step("haut", 2, "Monte la jambe", null, "up"), step("haut", 0.8, "Dans la ligne du dos", null, "hold"), step("bas", 3, "Descente lente", null, "down")]
  }));
  reg("Jambe lâchée puis rattrapée", merge(TAB, {
    lest: true, start: "bas", thumb: "haut", rythme: "monte, lâche, rattrape", poses: { bas: bord(52, 8), haut: bord(0, 4) },
    steps: [step("haut", 1.6, "Monte la jambe", null, "up"), step("haut", 0.6, "Prépare-toi", null, "hold"), step("bas", 0.4, "Lâche et rattrape", null, "down"), step("bas", 1, "Stop avant le sol", null, "hold")]
  }));

  /* 3. Pas croisés : un pied passe devant, puis derrière */
  function P(px, ry, l, r) { return merge(STAND(0.12, 0), { pelvis: { p: [px, 0.9, 0], r: [4, ry, 0] }, spine: [3, 0, -ry * 0.8], L: { foot: { at: [l[0], 0, l[1]], yaw: 0, via: l[2] || [0, 0, 0] } }, R: { foot: { at: [r[0], 0, r[1]], yaw: 0, via: r[2] || [0, 0, 0] } }, LA: { ang: [22, 32, 0, 42] }, RA: { ang: [22, 32, 0, 42] } }); }
  var V1 = [0, 0, 0.17], V2 = [0, 0, -0.17];
  reg("Pas croisés sur le côté", {
    sides: null, sideWord: null, timed: { seconds: 30 }, zone: { leg: "both" }, camera: { yaw: 0.35, pitch: 0.16, dist: 5, ty: 0.86 }, start: "g0", thumb: "g1", rythme: "léger et régulier",
    poses: {
      g0: P(-0.45, 0, [-0.33, 0], [-0.57, 0]), g1: P(-0.23, 14, [-0.33, 0], [-0.12, 0.24, V1]), g2: P(0, 0, [0.12, 0, V2], [-0.12, 0.24]), g3: P(0.22, -14, [0.12, 0], [0.34, -0.24, V2]), g4: P(0.45, 0, [0.57, 0, V1], [0.33, 0]),
      d1: P(0.23, -14, [0.12, 0.24, V1], [0.33, 0]), d2: P(0, 0, [0.12, 0.24], [-0.12, 0, V2]), d3: P(-0.22, 14, [-0.34, -0.24, V2], [-0.12, 0]), d4: P(-0.45, 0, [-0.33, 0], [-0.57, 0, V1]) },
    steps: [step("g1", 0.6, "Un pied croise devant", null, "up"), step("g2", 0.6, "L'autre s'écarte", null, "up"), step("g3", 0.6, "Il croise derrière", null, "up"), step("g4", 0.6, "L'autre s'écarte", null, "up"),
      step("d1", 0.6, "Dans l'autre sens : devant", null, "up"), step("d2", 0.6, "L'autre s'écarte", null, "up"), step("d3", 0.6, "Il croise derrière", null, "up"), step("d4", 0.6, "L'autre s'écarte", null, "up")]
  });

  /* 4. Petits pas de boxeur : un pied devant, avance et recule sur l'avant des pieds */
  var POING = [84, 98, 60, -12, 46, 0, 1];
  function boxe(z, l, r, y) { return merge(STAND(0.13, 0), { pelvis: { p: [0, y || 0.885, z], r: [6, -14, 0] }, spine: [4, 0, 8], LA: { hand: { at: [0.14, 1.36, z + 0.38], pole: [1, -1, 0] }, fing: POING }, RA: { hand: { at: [-0.15, 1.33, z + 0.3], pole: [-1, -1, 0] }, fing: POING }, L: { foot: { at: [0.13, 0, l], yaw: 6, lift: 8 } }, R: { foot: { at: [-0.14, 0, r], yaw: -22, lift: 26 } } }); }
  reg("Petits pas de boxeur", {
    timed: { seconds: 30 }, camera: { yaw: 0.95, pitch: 0.14, dist: 4.3, ty: 0.9, tz: 0.1 }, start: "p0", thumb: "p2", rythme: "rapide et léger", zone: { leg: "both" },
    poses: { p0: boxe(-0.12, 0.05, -0.3), a1: boxe(-0.02, 0.21, -0.3, 0.875), p1: boxe(0.04, 0.21, -0.14), a2: boxe(0.14, 0.37, -0.14, 0.875), p2: boxe(0.2, 0.37, 0.02), r1: boxe(0.12, 0.37, -0.14, 0.875), r2: boxe(-0.02, 0.21, -0.3, 0.875) },
    steps: [step("a1", 0.28, "Avance", null, "up"), step("p1", 0.28, "Avance", null, "up"), step("a2", 0.28, "Avance", null, "up"), step("p2", 0.28, "Avance", null, "up"),
      step("r1", 0.28, "Recule", null, "down"), step("p1", 0.28, "Recule", null, "down"), step("r2", 0.28, "Recule", null, "down"), step("p0", 0.28, "Recule", null, "down")]
  });

  /* 6. Dos au mur : la jambe part devant et freine avant la fin */
  function mur(h, k) { return merge(STAND(0.1, 0), { pelvis: { p: [0, "auto", -0.44], r: [0, 0, 0] }, spine: [0, 0, 0], R: { foot: { at: [-0.1, 0, -0.3], yaw: 0 } }, L: { ang: [h, 3, 0, k, 0] }, LA: { ang: [2, 14, 0, 8] }, RA: { ang: [2, 14, 0, 8] } }); }
  reg("Jambe lancée puis freinée, dos au mur", {
    props: ["wallBack"], camera: { yaw: 1.4, pitch: 0.12, dist: 4.1, ty: 0.86, tz: -0.1 }, start: "bas", thumb: "loin", rythme: "vite devant, stop net",
    poses: { bas: mur(20, 42), plie: mur(58, 88), loin: mur(62, 14) },
    steps: [step("plie", 0.6, "Monte le genou", null, "up"), step("loin", 0.32, "Lance la jambe", null, "up"), step("loin", 0.6, "Freine : stop net", null, "hold"), step("bas", 0.9, "Reviens", null, "down")]
  });

  /* ── Fiches ── */
  function E(name, group, color, kit, reps, desc, cue, err, tip, stop) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: stop }; }
  var ARRET = "Arrêt si la douleur derrière la cuisse apparaît ou augmente : réduis l'amplitude, et parles-en à ton kiné si elle revient.";
  var F = [
    E("Talon qui pousse contre l'autre pied, à plat ventre", "ischio", 1, ["un tapis"], "3 répétitions par jambe",
      "Allongé sur le ventre, croise l'autre pied par-dessus ton talon. Pousse le talon vers la fesse pendant 10 secondes : l'autre pied bloque, rien ne bouge. Fais-le talon bas, puis au milieu, puis talon haut.",
      "On pousse, mais la jambe ne bouge pas.", "On ne bloque pas la respiration.",
      "Pousse doucement au début, puis un peu plus fort chaque fois, toujours sans douleur. Dosage adapté pour la maison : l'étude va jusqu'à 10 répétitions. Trop facile ? Ajoutes-en avec le bouton +.", ARRET),
    E("Jambe levée à plat ventre, au bord d'une table", "ischio", 2, ["une table solide"], "3 × 12 par jambe",
      "Ventre et poitrine posés sur une table solide, hanches au bord, un pied au sol. Monte l'autre jambe tendue jusqu'à la hauteur du dos, tiens un instant, puis redescends lentement en 3 secondes.",
      "La jambe s'arrête dans la ligne du dos.", "On ne creuse pas le bas du dos pour monter plus haut.",
      "Plus facile : genou plié. Plus dur : un petit lest à la cheville.", ARRET),
    E("Jambe lâchée puis rattrapée", "ischio", 3, ["une table solide", "un petit lest de cheville"], "2 × 10 par jambe",
      "Ventre sur une table solide, hanches au bord, un pied au sol. Monte l'autre jambe à la hauteur du dos. Lâche-la d'un coup, puis rattrape-la juste avant que le pied touche le sol.",
      "Tu freines net, avant le sol.", "On n'accompagne pas la descente : on lâche, puis on freine.",
      "Exercice rapide, pour la fin de la rééducation. Commence sans lest.", ARRET),
    E("Pas croisés sur le côté", "cardio", 1, ["un peu de place"], "5 × 30 secondes",
      "Debout, déplace-toi sur le côté : un pied croise devant, l'autre s'écarte, puis le pied croise derrière. Continue, puis repars dans l'autre sens.",
      "Le bassin tourne un peu, les épaules restent de face.", "On ne fait pas de grands pas.",
      "Commence en marchant, puis accélère si c'est sans douleur.", ARRET),
    E("Petits pas de boxeur", "cardio", 2, ["un peu de place"], "4 × 30 secondes",
      "Debout, un pied devant, les mains en garde. Avance puis recule par petits pas rapides, sur l'avant des pieds. Change de pied devant à la série suivante.",
      "Des pas petits, rapides et légers.", "Les pieds ne se croisent pas.",
      "Plus facile : ralentis et fais des pas encore plus petits.", ARRET),
    E("Jambe lancée puis freinée, dos au mur", "ischio", 3, ["un mur"], "2 × 20 par jambe",
      "Debout, le dos contre un mur. Monte le genou, puis lance le pied vers l'avant comme dans une foulée de course. Freine net avant que la jambe soit complètement tendue, puis reviens.",
      "Tu freines avant la fin du mouvement.", "Le dos ne décolle pas du mur.",
      "C'est le geste du sprint : à garder pour la fin, quand la course rapide est sans douleur.", ARRET)
  ];
  if (window.KineBiblio && KineBiblio.extend) KineBiblio.extend(F);
  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Talon qui pousse contre l'autre pied, à plat ventre": U("L'arrière de la cuisse se remet à travailler sans bouger, donc sans tirer sur la lésion.", ["Marcher sans boiter", "Monter les escaliers", "Reprendre en douceur"]),
    "Jambe levée à plat ventre, au bord d'une table": U("Les ischios et les fessiers ramènent la jambe vers l'arrière sur un grand trajet.", ["Pousser dans la marche", "Monter une côte", "Courir"]),
    "Jambe lâchée puis rattrapée": U("Les ischios apprennent à freiner vite, comme à la fin de chaque foulée.", ["Sprinter", "Changer de rythme", "Taper dans un ballon"]),
    "Pas croisés sur le côté": U("Les hanches et les appuis retrouvent leur agilité sans étirer l'arrière de la cuisse.", ["Changer de direction", "Éviter un obstacle", "Reprendre le sport"]),
    "Petits pas de boxeur": U("Les pieds redeviennent rapides avec de petits gestes, sans grande foulée.", ["Réagir vite", "Sports de raquette ou de combat", "Préparer la course"]),
    "Jambe lancée puis freinée, dos au mur": U("La jambe part vite et les ischios la freinent : c'est le moment le plus exigeant du sprint.", ["Sprinter", "Frapper un ballon", "Éviter une récidive"])
  };
  document.addEventListener("DOMContentLoaded", function () { if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k]; });
  var S = window.KineSources = window.KineSources || {};
  F.forEach(function (f) { S[f.name] = { t: "Programmes de rééducation après lésion des ischio-jambiers, essai de Silder et coll., JOSPT, 2013", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3751188/" }; });
  window.KineIschios2Ex = { names: F.map(function (f) { return f.name; }) };
})();
