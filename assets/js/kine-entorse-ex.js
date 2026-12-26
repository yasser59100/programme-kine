/* ═══════════ KinéForce — entorse de cheville : mobilité en charge, équilibre occupé, sauts stabilisés ═══════════ */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step;
  function reg(n, d) { if (!KineAvatar.supports(n)) KineAvatar.register(n, d); }

  /* 1. Un genou au sol, le genou de devant dépasse les orteils, talon au sol */
  function genou(z, y, r) { return { pelvis: { p: [0, y, z], r: [r, 0, 0] }, spine: [4, 0, 0], head: 0, L: { foot: { at: [0.13, 0, 0.42], yaw: 0 } }, R: { foot: { at: [-0.13, 0, -0.5], yaw: 0, lift: 75 } },
    LA: { hand: { at: [0.15, 0.62, z + 0.42], pole: [2.2, 0.5, -0.1] }, touche: { peau: { j: "L", u: 0.92, a: 0 }, h: 0.004, monde: 1, f: [-0.3, 0, 1], k: 0 }, fing: [10, 12, 8, -20, 8, 4, 0] },
    RA: { ang: [8, 20, 0, 18] } }; }
  reg("Genou devant les orteils, un genou au sol", {
    sides: "blocks", sideWord: "pied", camera: { yaw: 1.4, pitch: 0.1, dist: 3.9, ty: 0.5, tz: 0.1, keep: true }, start: "loin", thumb: "avant",
    poses: { loin: genou(-0.02, 0.5, 0), avant: genou(0.2, 0.465, 6) },
    steps: [step("avant", 2, "Le genou avance, talon au sol", null, "up"), step("avant", 1.5, "Tiens", null, "hold"), step("loin", 1.5, "Reviens", null, "down")]
  });

  /* 2. Sur un pied, la charge passe d'une main à l'autre devant soi */
  function passe(p, l, r, sy) { return { passe: p, pelvis: { p: [0, "auto", 0], r: [4, 0, 0], dy: -0.02 }, spine: [3, sy || 0, 0], head: 0, R: { foot: { at: [-0.1, 0, 0.12], yaw: 0 } }, L: { ang: [18, 4, 0, 62, 0] }, LA: l, RA: r }; }
  var LIBRE = { ang: [14, 24, 0, 22] }, DEVANT = function (s, y) { return { hand: { at: [s * 0.09, y, 0.24], pole: [s * 1.4, -0.7, -0.1] }, touche: { at: [s * 0.03, y, 0.36], n: [-s, 0, 0], f: [-s * 0.35, 0, 1], k: 0 }, fing: [48, 52, 30, -10, 20, 16, 0] }; };
  reg("Passer une bouteille d'une main à l'autre, sur un pied", {
    sides: "blocks", sideWord: "pied", labelSwap: true, noIso: true, load: "L", timed: { byWeek: [20, 30, 40, 45] }, camera: { yaw: 0.45, dist: 4.1, ty: 0.95 }, start: "g", thumb: "g",
    poses: {
      g: passe(0, { ang: [18, 58, 0, 12] }, LIBRE, 3), mg: passe(0, DEVANT(1, 1.15), DEVANT(-1, 1.06)), md: passe(1, DEVANT(1, 1.15), DEVANT(-1, 1.06)),
      d: passe(1, LIBRE, { ang: [18, 58, 0, 12] }, -3)
    },
    steps: [step("mg", 0.9, "Ramène devant toi", null, "up"), step("md", 0.35, "Change de main", null, "hold"), step("d", 0.9, "Écarte de l'autre côté", null, "down"),
            step("md", 0.9, "Ramène devant toi", null, "up"), step("mg", 0.35, "Change de main", null, "hold"), step("g", 0.9, "Écarte de l'autre côté", null, "down")]
  });

  /* 3. Sur un pied face au mur, le ballon part et revient */
  function paume(s, y, z) { return { hand: { at: [s * 0.16, y, z - 0.12], pole: [s, -0.8, -0.3] }, touche: { at: [s * 0.112, y, z], n: [-s, 0, 0], f: [0, 0.25, 1], k: 0 }, fing: [16, 18, 12, -10, 10, 8, 4] }; }   // paume à plat sur le côté du ballon
  function ballon(y, z, v, r) { return { vol: v, pelvis: { p: [0, "auto", -0.62], r: [r || 3, 0, 0], dy: -0.025 }, spine: [3, 0, 0], head: 0, R: { foot: { at: [-0.1, 0, -0.5], yaw: 0 } }, L: { ang: [18, 4, 0, 62, 0] },
    LA: paume(1, y, z), RA: paume(-1, y, z) }; }
  reg("Ballon contre le mur, sur un pied", {
    sides: "blocks", sideWord: "pied", labelSwap: true, noIso: true, tool: "ball", ballMur: [0, 1.42, 0.44], props: ["wall"], timed: { byWeek: [20, 30, 40, 45] }, camera: { yaw: 1.85, pitch: 0.14, dist: 4.5, ty: 0.95, tz: -0.1 }, start: "tient", thumb: "tient",
    poses: { tient: ballon(1.2, -0.32, 0), lance: ballon(1.36, -0.16, 0, 5), mur: ballon(1.34, -0.16, 1, 5) },
    steps: [step("lance", 0.35, "Lance le ballon", null, "up"), step("mur", 0.4, "Lance le ballon", null, "up"), step("lance", 0.4, "Rattrape", null, "down"), step("tient", 0.4, "Rattrape", null, "down"), step("tient", 0.7, "Reste stable", null, "hold")]
  });

  /* 4. Saut sur un pied, réception tenue, puis l'autre pied touche devant */
  var BRAS = { LA: { ang: [22, 26, 0, 45] }, RA: { ang: [22, 26, 0, 45] } };
  function saut(z, y, air) { return merge(BRAS, { pathKind: "bound", apex: air, pelvis: { p: [0, air ? 1.0 : 0.82, z - (air ? 0 : 0.1)], r: [air ? 6 : 16, 0, 0] }, spine: [air ? 6 : 12, 0, 0], head: 0, L: { foot: { at: [0.08, y, z + 0.12], yaw: 0, lift: air ? 15 : 0 } }, R: { ang: [24, 3, 0, 82, 0] } }); }
  var TOUCHE = merge(BRAS, { pelvis: { p: [0, 0.76, 0.31], r: [14, 0, 0] }, spine: [8, 0, 0], head: 0, L: { foot: { at: [0.08, 0, 0.52], yaw: 0, lift: 0 } }, R: { ang: [50, -5, 0, 4, -30] } });   // jambe en angles, comme les poses voisines : pas de saut à la transition
  var STABLE = saut(0.4, 0, false); delete STABLE.pathKind; delete STABLE.apex;
  reg("Saut sur un pied, stabilise puis touche devant", {
    sides: "blocks", sideWord: "jambe", labelSwap: false, noIso: true, camera: { yaw: 1.2, dist: 4.9, ty: 0.95, tz: 0.35 }, start: "debut", thumb: "touche",
    poses: { debut: saut(0, 0, false), air: saut(0.2, 0.12, true), pose: saut(0.4, 0, false), stable: STABLE, touche: TOUCHE, retour: merge(saut(0.0, 0, false), { pathKind: undefined, apex: undefined }) },
    steps: [step("air", 0.35, "Saute vers l'avant", null, "up"), step("pose", 0.35, "Réception sur le même pied", null, "down"), step("stable", 2, "Stabilise", null, "hold"),
            step("touche", 1.2, "L'autre pied touche devant", null, "down"), step("stable", 1, "Reviens au milieu", null, "up"), step("retour", 1, "On revient", null, "up")]
  });
  /* ── Fiches ── */
  function E(name, kit, reps, desc, cue, err, tip, group, color, stop) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: stop }; }
  var F = [
    E("Genou devant les orteils, un genou au sol", [], "12 répétitions par pied",
      "Un genou au sol, l'autre pied à plat devant toi. Avance doucement le genou de devant au-dessus des orteils, tiens, puis reviens.",
      "Le talon de devant reste collé au sol.", "Le genou ne tombe pas vers l'intérieur.", "Plus facile : avance un peu moins loin. Plus dur : appuie sur le genou avec les mains.", "mobilite", 1,
      "Arrêt si la douleur dépasse 4 sur 10, ou si ça pince devant la cheville."),
    E("Passer une bouteille d'une main à l'autre, sur un pied", ["une bouteille d'eau"], "30 secondes par pied",
      "Debout sur un pied, une bouteille dans une main. Ramène-la devant toi, change de main, puis écarte l'autre bras. Continue sans poser le pied.",
      "Le pied d'appui reste à plat, le genou souple.", "Le bassin ne bascule pas avec la bouteille.", "Plus facile : sans bouteille. Plus dur : une charge plus lourde.", "equilibre", 2,
      "Arrêt si la cheville lâche ou si la douleur dépasse 4 sur 10."),
    E("Ballon contre le mur, sur un pied", ["un ballon", "un mur"], "30 secondes par pied",
      "Sur un pied, face au mur. Lance le ballon contre le mur à deux mains, rattrape-le, retrouve ton équilibre et recommence.",
      "Regarde le ballon, la cheville se débrouille toute seule.", "Le genou d'appui ne se bloque pas tendu.", "Plus facile : le bout de l'autre pied touche le sol. Plus dur : lance plus fort ou sur le côté.", "equilibre", 2,
      "Arrêt si la cheville lâche ou si la douleur dépasse 4 sur 10."),
    E("Saut sur un pied, stabilise puis touche devant", [], "6 répétitions par pied",
      "Sur un pied, saute vers l'avant et réceptionne-toi sur le même pied. Tiens 2 secondes, puis va toucher le sol devant toi avec l'autre pied, sans t'appuyer dessus.",
      "Réception douce, genou au-dessus du pied.", "On ne touche pas le sol avant d'être stable.", "Plus facile : un saut plus court. Plus dur : saute en diagonale ou sur le côté.", "equilibre", 3,
      "Arrêt si la cheville lâche ou si la douleur dépasse 4 sur 10.")
  ];
  if (window.KineBiblio && KineBiblio.extend) KineBiblio.extend(F);
  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Genou devant les orteils, un genou au sol": U("La cheville retrouve la flexion qui manque souvent après une entorse.", ["Descendre les escaliers", "S'accroupir", "Marcher sans boiter"]),
    "Passer une bouteille d'une main à l'autre, sur un pied": U("La cheville corrige l'équilibre pendant que les bras sont occupés.", ["Porter un sac", "Marcher sur un sol irrégulier", "S'habiller debout"]),
    "Ballon contre le mur, sur un pied": U("La cheville reste stable alors que tu regardes ailleurs, comme pendant un match.", ["Jouer au ballon", "Marcher en discutant", "Éviter un obstacle"]),
    "Saut sur un pied, stabilise puis touche devant": U("Tu apprends à te réceptionner et à te rattraper sur un pied.", ["Courir", "Sauter et retomber", "Changer de direction"])
  };
  document.addEventListener("DOMContentLoaded", function () { if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k]; });
  // Sources : ce que chaque texte ou vidéo montre vraiment
  var S = window.KineSources = window.KineSources || {};
  S["Genou devant les orteils, un genou au sol"] = { t: "Exercice d'une vidéo de Rehab Science sur l'entorse de cheville (pas d'étude sur cet exercice seul)", u: "https://www.youtube.com/shorts/3hC3BobNVjI" };
  S["Passer une bouteille d'une main à l'autre, sur un pied"] = { t: "Adapté d'une vidéo de drpfitnessandhealth5344, où la charge passe d'une main à l'autre sur un pied (pas d'étude sur cet exercice seul)", u: "https://www.youtube.com/shorts/KqvrA91_z5c" };
  S["Ballon contre le mur, sur un pied"] = { t: "Adapté du protocole de rééducation de l'entorse de cheville de Mass General Brigham (lancers de ballon en équilibre)", u: "https://www.massgeneralbrigham.org/content/dam/unified-xwalk/pdf/patient-education/english/rehabilitation-protocol-for-ankle-sprain.pdf" };
  S["Saut sur un pied, stabilise puis touche devant"] = { t: "Programme de sauts stabilisés de McKeon et coll. 2008, essai randomisé sur la cheville instable (4 semaines, 12 séances)", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5561776/table/i1062-6050-52-8-753-t02" };
  window.KineEntorseEx = { names: F.map(function (f) { return f.name; }) };
})();
