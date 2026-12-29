/* ═══════════ KinéForce — périostite tibiale : jambe, mollet et hanche du coureur ═══════════
   Mouvements repérés en vidéo ou dans des programmes de kinés, redessinés avec Yass. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib || !KineAvatar.lib.surMur) return;   // ancienne version de Yass gardée en cache : on attend la prochaine ouverture
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, STAND = lib.STAND, SEAT = lib.SEAT, lifted = lib.lifted;
  function reg(n, d) { if (!KineAvatar.supports(n)) KineAvatar.register(n, d); }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  // Mains posées sur la vraie peau, comme dans kine-lombaire-ex.js
  function hanche(s) { return { hand: { at: [s * 0.26, 0.97, -0.02], pole: [s, -0.1, -0.7] }, touche: { peau: { x: s * 0.186, y: 0.085, z: 0.0 }, h: 0.004, f: [-s * 0.25, -0.1, 1], k: 0 }, fing: [6, 8, 6, -6, 6, 4, 0] }; }
  function cuisse(s) { return { hand: { at: [s * 0.17, 0.7, -0.06], pole: [s, -0.1, -0.3] }, touche: { peau: { j: s > 0 ? "L" : "R", u: 0.45, a: 0 }, h: 0.004, monde: 1, f: [0, 0, 1], k: 0 }, fing: [10, 12, 8, -20, 8, 4, 0] }; }
  var COURSE = { LA: { ang: [30, 10, 0, 80] }, RA: { ang: [-20, 10, 0, 80] } };

  /* 1. Pied vers soi : talon au sol, l'élastique tire l'avant du pied vers l'avant */
  function tire(l, y, z) { return merge(SEAT, { spine: [4, 0, 0], head: 6, L: { foot: { at: [0.13, y || 0, z || 0.36], yaw: 0, lift: l } }, R: { foot: { at: [-0.14, 0, 0.12], yaw: -5 } }, LA: cuisse(1), RA: cuisse(-1) }); }
  reg("Pied vers soi à l'élastique", {
    sides: "blocks", sideWord: "pied", camFlip: true, props: ["chair"], bands: [["LF", [0.13, 0.05, 1.05]]], camera: { yaw: 1.15, pitch: 0.2, dist: 3.4, ty: 0.55, tz: 0.15 }, start: "loin", thumb: "vers",
    poses: { loin: tire(0), vers: tire(-30, -0.012, 0.337) },
    steps: [step("vers", 1.2, "Ramène le pied vers toi", null, "up"), step("vers", 1, "Tiens", null, "hold"), step("loin", 2.5, "Freine le retour", null, "down")]
  });

  /* 2. Chaise contre le mur, les talons montent */
  var C = KineAvatar._def("Chaise contre le mur");
  function assis(p) { p = merge(copy(p), { LA: cuisse(1), RA: cuisse(-1) }); p.pelvis.p[2] += 0.025; return p; } // dos au contact du mur, sans y entrer
  if (C) reg("Chaise contre le mur, talons levés", {
    props: ["wallBack"], camera: { yaw: 1.2, pitch: 0.12, dist: 4, ty: 0.42, keep: true }, start: "bas", thumb: "haut",
    poses: { bas: assis(C.poses.hold), haut: assis(lifted(C.poses.hold, 26)) },
    steps: [step("haut", 1, "Monte les talons", null, "up"), step("haut", 0.8, "Tiens", null, "hold"), step("bas", 2, "Redescends lentement", null, "down")]
  });

  /* 3. Pousser le mur, sur la pointe d'un pied : le corps en ligne droite, le talon ne redescend pas */
  function pousse(z, y, r, lift, fz) { return { pelvis: { p: [0.01, y, z], r: [r, 0, 0] }, spine: [0, 0, 0], head: -8, R: { foot: { at: [-0.09, 0, fz], yaw: 0, lift: lift } }, L: { ang: [42, 3, 0, 96, 0] }, LA: lib.surMur(0.2, 1.3, [0.6, -1, -0.3]), RA: lib.surMur(-0.2, 1.3, [-0.6, -1, -0.3]) }; }
  reg("Pousser le mur sur la pointe d'un pied", {
    sides: "blocks", sideWord: "jambe", labelSwap: true, noIso: true, timed: { byWeek: [20, 30, 30, 45] }, props: ["wall"], camera: { yaw: 1.4, pitch: 0.1, dist: 4.3, ty: 0.85, tz: -0.05 }, start: "pret", thumb: "hold",
    holdSay: { L: "Pousse le mur, le talon reste haut", R: "Pousse le mur, le talon reste haut" },
    poses: { pret: pousse(-0.1, 0.86, 22, 8, -0.42), hold: pousse(-0.1, 0.885, 25, 32, -0.46) }
  });

  /* 4. Fente, pied avant sur une marche */
  function fente(y, z, r, l) { return { pelvis: { p: [0, y, z], r: [r, 0, 0] }, spine: [2, 0, 0], head: 0, L: { foot: { at: [0.1, 0.18, 0.44], yaw: 0 } }, R: { foot: { at: [-0.1, 0, -0.42], yaw: 0, lift: l } }, LA: hanche(1), RA: hanche(-1) }; }
  reg("Fente, pied avant sur une marche", {
    sides: "blocks", sideWord: "jambe", props: ["step"], stepAt: { x: 0, z: 0.41 }, camera: { yaw: 1.25, pitch: 0.12, dist: 5, ty: 0.62, tz: 0.05, keep: true }, start: "haut", thumb: "bas",
    poses: { haut: fente(0.93, 0.04, 3, 38), bas: fente(0.57, 0.08, 8, 46) },
    steps: [step("bas", 2.5, "Descends droit", null, "down"), step("haut", 1.5, "Pousse sur le pied avant", null, "up")]
  });

  /* 5. Soulevé de terre sur une jambe, puis montée de genou */
  var S = KineAvatar._def("Soulevé de terre roumain unipodal");
  if (S) reg("Soulevé de terre sur une jambe, montée de genou", {
    sides: "blocks", sideWord: "jambe", labelSwap: true, noIso: true, camera: { yaw: 1.4, dist: 4.5 }, start: "genou", thumb: "genou",
    poses: { bas: copy(S.poses.down), genou: merge(copy(S.poses.up), COURSE, { L: { ang: [82, 3, 0, 92, 5] }, LA: { ang: [-22, 18, 0, 80] }, RA: { ang: [38, 14, 0, 85] } }) },
    steps: [step("bas", 2.5, "Bascule, la jambe recule", null, "down"), step("genou", 1.2, "Remonte, genou devant", null, "up"), step("genou", 1, "Tiens, bien droit", null, "hold")]
  });

  /* 6. Sur un pied, élastique au-dessus des genoux : les deux genoux s'écartent, rien ne bouge ensuite */
  function ecart(abd, kx) { return { pelvis: { p: [-0.05, "auto", -0.07], r: [16, 0, 0], dy: -0.035 }, spine: [6, 0, 0], head: -6, R: { foot: { at: [-0.1, 0, 0.12], yaw: -4, pole: [kx, 0.05, 1] } }, L: { ang: [28, abd, 0, 62, 0] }, LA: hanche(1), RA: hanche(-1) }; }
  reg("Écart de hanche à l'élastique, sur un pied", {
    sides: "blocks", sideWord: "jambe", labelSwap: true, noIso: true, timed: { byWeek: [20, 30, 45, 45] }, bands: [["LK", "RK"]], camera: { yaw: 0.3, dist: 4.1, ty: 0.85 }, start: "pret", thumb: "hold",
    holdSay: { L: "Écarte les genoux, le bassin ne bouge pas", R: "Écarte les genoux, le bassin ne bouge pas" },
    poses: { pret: ecart(4, -0.05), hold: ecart(27, -0.22) }
  });

  /* ── Fiches ── */
  function E(name, kit, reps, desc, cue, err, tip, group, color) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: ARRET }; }
  var ARRET = "Arrêt si la douleur au tibia atteint 4 sur 10, ou si elle devient précise, sur un seul point de l'os.";
  var F = [
    E("Pied vers soi à l'élastique", ["une chaise", "un élastique"], "20 répétitions par pied",
      "Assis, un talon au sol devant toi. L'élastique passe autour de l'avant du pied, l'autre bout est fixé loin devant, au ras du sol. Ramène le pied vers toi, tiens 1 seconde, puis freine le retour.",
      "Le talon reste au sol, seule la cheville bouge.", "La jambe ne recule pas pour aider.", "Plus facile : rapproche la chaise du point fixe. Plus dur : élastique plus fort.", "mollet", 1),
    E("Chaise contre le mur, talons levés", ["un mur"], "15 répétitions",
      "Dos contre le mur, genoux pliés comme sur une chaise. Sans bouger les cuisses, monte les deux talons, tiens un instant, puis redescends lentement.",
      "Le dos reste plaqué, les talons montent droit.", "Les fesses ne remontent pas le long du mur.", "Plus facile : assieds-toi moins bas.", "mollet", 2),
    E("Pousser le mur sur la pointe d'un pied", ["un mur"], "30 secondes par jambe",
      "Penché en avant, mains sur le mur, le corps bien droit. Sur la pointe d'un pied, l'autre genou plié, pousse le mur comme pour l'avancer et tiens.",
      "Le talon reste haut tout le long.", "Le bas du dos ne se creuse pas.", "Plus facile : garde l'autre pied au sol, juste posé.", "mollet", 2),
    E("Fente, pied avant sur une marche", ["une marche"], "8 répétitions par jambe",
      "Un pied à plat sur une marche, l'autre loin derrière, sur la pointe. Descends droit jusqu'à approcher le genou arrière du sol, puis pousse sur le pied avant pour remonter.",
      "Tout le pied avant reste posé sur la marche.", "Le genou avant ne rentre pas vers l'intérieur.", "Plus facile : une main sur un mur, ou descends moins bas. Plus dur : une charge dans chaque main.", "genou", 2),
    E("Soulevé de terre sur une jambe, montée de genou", [], "8 répétitions par jambe",
      "Debout sur une jambe, genou souple. Bascule le buste vers l'avant pendant que l'autre jambe recule, puis remonte et amène ce genou devant toi, sans reposer le pied. Tiens 1 seconde.",
      "Le bassin reste face au sol, puis face à toi.", "Le dos ne s'arrondit pas.", "Plus facile : une main sur un mur, ou repose le pied entre deux répétitions.", "hanche", 3),
    E("Écart de hanche à l'élastique, sur un pied", ["un élastique"], "30 secondes par jambe",
      "Élastique juste au-dessus des genoux, buste un peu penché. Sur un pied, l'autre jambe pliée derrière, écarte les deux genoux et tiens sans bouger.",
      "Le bassin reste droit, le genou d'appui au-dessus du pied.", "On ne se penche pas du côté de la jambe levée.", "Plus facile : une main sur un mur. Plus dur : élastique plus fort.", "hanche", 2)
  ];
  if (window.KineBiblio && KineBiblio.extend) KineBiblio.extend(F);
  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Pied vers soi à l'élastique": U("Le muscle à l'avant du tibia devient plus endurant.", ["Courir", "Marcher vite", "Descendre une pente"]),
    "Chaise contre le mur, talons levés": U("Le muscle profond du mollet travaille genou plié, comme quand tu cours.", ["Courir", "Monter une côte", "Accélérer"]),
    "Pousser le mur sur la pointe d'un pied": U("Le mollet apprend à rester ferme quand le pied pousse au sol.", ["Courir", "Démarrer vite", "Monter les escaliers"]),
    "Fente, pied avant sur une marche": U("La cuisse et la fesse prennent leur part du choc à chaque foulée.", ["Courir en descente", "Monter les escaliers", "Se relever du sol"]),
    "Soulevé de terre sur une jambe, montée de genou": U("La hanche, la cuisse et le pied travaillent ensemble, dans le geste de la course.", ["Courir", "Garder l'équilibre", "Enjamber un obstacle"]),
    "Écart de hanche à l'élastique, sur un pied": U("Les muscles du côté de la hanche tiennent le bassin quand tu es sur un pied.", ["Courir droit", "Marcher longtemps", "Descendre les escaliers"])
  };
  document.addEventListener("DOMContentLoaded", function () { if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k]; });
  document.addEventListener("DOMContentLoaded", function () { ["Pied vers soi à l'élastique", "Écart de hanche à l'élastique, sur un pied"].forEach(function (n) { var e = window.KineBiblio && KineBiblio.find(n); if (e) e.gear = "elastique"; }); });
  // Sources, dites telles quelles : programme de kinés ou vidéo, pas des essais sur l'exercice seul
  var S = window.KineSources = window.KineSources || {}, E3 = { t: "Programme pour la périostite tibiale, kinésithérapeutes d'E3 Rehab (programme, pas un essai)", u: "https://e3rehab.com/shinsplints/" };
  S["Pied vers soi à l'élastique"] = S["Fente, pied avant sur une marche"] = S["Soulevé de terre sur une jambe, montée de genou"] = S["Écart de hanche à l'élastique, sur un pied"] = E3;
  S["Chaise contre le mur, talons levés"] = { t: "Exercice repéré dans une vidéo de Matt Choi (pas d'étude sur cet exercice)", u: "https://www.youtube.com/shorts/hnzTTsY4thU" };
  S["Pousser le mur sur la pointe d'un pied"] = { t: "Contraction tenue, vidéo de The Basketball Doctors (pas d'étude sur cet exercice)", u: "https://www.youtube.com/shorts/8UtPLi-mJ04" };
  window.KineTibiaEx = { names: F.map(function (f) { return f.name; }) };
})();
