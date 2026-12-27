/* ═══════════ KinéForce — bas du dos : la progression du gainage, du plus facile au plus dur, muscles en rouge ═══════════ */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib || !KineAvatar.lib.arcs) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, QUAD = lib.QUAD, BR = lib.BRIDGE_DOWN, D = Math.PI / 180;
  function reg(n, d) { if (!KineAvatar.supports(n)) KineAvatar.register(n, d); }
  var DOS = { yaw: 1.05, pitch: 0.42, dist: 3.5, ty: 0.25, tz: 0.15 }, ABD = { ep: ["abdominaux"], cote: "both" }, OBL = { ep: ["abdominaux", "obliques"], cote: "both" }, LOMB = { ep: ["lombaires"], cote: "both" };

  /* 1. Couché, un genou s'ouvre sur le côté, le bassin ne bouge pas */
  function ouvre(a) { return merge(BR, { L: { foot: { at: [0.13 + 0.02 * a, 0, 0.74], yaw: 16 * a, pole: [0.15 + 0.95 * a, 1 - 0.25 * a, 0] } } }); }
  reg("Genou qui s'ouvre, couché", {
    sides: "blocks", sideWord: "jambe", noIso: true, camera: { yaw: 0.55, pitch: 0.55, dist: 3.4, ty: 0.25, tz: 0.15 }, zone: ABD, start: "ferme", thumb: "ouvert",
    poses: { ferme: ouvre(0), ouvert: ouvre(1) },
    steps: [step("ouvert", 2.5, "Ouvre le genou", null, "down"), step("ouvert", 0.6, "Le bassin reste à plat", null, "hold"), step("ferme", 2, "Ramène", null, "up")]
  });

  /* 2. Couché, on lève un pied puis l'autre */
  reg("Marche couchée sur le dos", {
    sides: "alternate", sideWord: "jambe", noIso: true, camera: DOS, zone: ABD, start: "pose", thumb: "leve",
    poses: { pose: BR, leve: merge(BR, { L: { ang: [90, 3, 0, 90, 0] } }) },
    steps: [step("leve", 1.5, "Lève un genou", null, "up"), step("leve", 0.5, "Le dos ne bouge pas", null, "hold"), step("pose", 1.8, "Repose doucement", null, "down")]
  });

  /* 3. À quatre pattes, une seule jambe */
  reg("À quatre pattes, une jambe s'allonge", {
    sides: "alternate", sideWord: "jambe", noIso: true, camera: { yaw: 1.05, pitch: 0.26, dist: 3.9, ty: 0.42, tz: 0.0 }, zone: LOMB, start: "pattes", thumb: "tendue",
    poses: { pattes: QUAD, tendue: merge(QUAD, { L: { ang: [-8, 0, 0, 0, -20] } }) },
    steps: [step("tendue", 1.8, "Allonge la jambe", null, "up"), step("tendue", 2, "Le dos reste plat", null, "hold"), step("pattes", 1.8, "Repose le genou", null, "down")]
  });

  /* 4. À quatre pattes, le coude va vers le genou puis tout s'allonge */
  reg("À quatre pattes, coude vers le genou", {
    sides: "blocks", sideWord: "jambe", noIso: true, camFlip: true, camera: { yaw: -1.65, pitch: 0.18, dist: 4.1, ty: 0.42, tz: 0.05 }, zone: { ep: ["lombaires", "abdominaux"], cote: "both" }, start: "long", thumb: "long",
    poses: {
      long: merge(QUAD, { RA: { hand: { at: [-0.205, 0.64, 1.03], pole: [0, 1, 0] } }, L: { ang: [-8, 0, 0, 0, -20] } }),
      court: merge(QUAD, { pelvis: { p: [0, 0.506, 0], r: [76, 0, 0] }, spine: [20, 0, 0], head: 16, RA: { hand: { at: [-0.12, 0.42, 0.56], pole: [-0.25, -0.6, -1] } }, L: { ang: [126, 0, 0, 122, -20] } })
    },
    steps: [step("court", 2, "Rapproche coude et genou", null, "down"), step("long", 2, "Allonge tout", null, "up"), step("long", 1.2, "Tiens, dos plat", null, "hold")]
  });

  /* 5. Planche sur les avant-bras, le bassin tourne d'un côté puis de l'autre */
  var AV = { LA: { hand: { at: [0.13, 0.047, 0.76], pole: [0.2, -1, -0.2] } }, RA: { hand: { at: [-0.13, 0.047, 0.76], pole: [-0.2, -1, -0.2] } } };
  function euler(a, b) { a *= D; b *= D; var sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b); return [Math.asin(sa * cb) / D, Math.atan2(sb, ca * cb) / D, Math.atan2(sa * sb, ca) / D]; }
  function tourne(b) {
    var h = 0.02 * Math.abs(b) / 24, s = b > 0 ? 1 : -1;
    return merge({ pelvis: { p: [0, 0.262 - h, 0.015], r: euler(80.5, b) }, spine: [0, 0, -b * 0.92], head: 0,
      L: { foot: { at: [0.1, 0, -0.925], yaw: 0, lift: 84, pole: [0.1 + 0.6 * Math.sin(b * D), -1, 0] } }, R: { foot: { at: [-0.1, 0, -0.925], yaw: 0, lift: 84, pole: [-0.1 + 0.6 * Math.sin(b * D), -1, 0] } } }, AV);
  }
  reg("Planche, le bassin tourne", {
    noIso: true, camera: { yaw: 1.15, pitch: 0.3, dist: 3.9, ty: 0.25, tz: -0.1 }, zone: OBL, start: "milieu", thumb: "gauche",
    arc: tourne, poses: lib.arcs(tourne, { milieu: 0, gauche: 24, droite: -24 }),
    steps: [step("gauche", 1.4, "Tourne le bassin d'un côté", null, "up"), step("droite", 2.4, "Puis de l'autre", null, "up"), step("milieu", 1.2, "Reviens au milieu", null, "down")]
  });

  /* 6. Planche, le corps avance et recule sur une serviette */
  function scie(t) { return merge({ pelvis: { p: [0, 0.25 - 0.004 * t, 0.045 - 0.15 * t], r: [81.3 + 0.9 * t, 0, 0] }, spine: [0, 0, 0], head: 0, L: { ang: [0, 4, 0, 0, -10] }, R: { ang: [0, 4, 0, 0, -10] } }, AV); }
  reg("Planche, le corps avance et recule", {
    noIso: true, slide: "pieds", props: ["slidingTowel"], camera: { yaw: 1.3, pitch: 0.22, dist: 4.1, ty: 0.25, tz: -0.15 }, zone: OBL, start: "avant", thumb: "arriere",
    poses: { avant: scie(0), arriere: scie(1) },
    steps: [step("arriere", 2, "Recule, le dos reste droit", null, "down"), step("avant", 1.6, "Reviens au-dessus des coudes", null, "up")]
  });

  /* 7. Avant-bras sur un gros ballon, petits cercles */
  var BY = 0.27, BZ = 0.5;
  function remue(t) {
    var x = 0.055 * Math.sin(t * D), z = 0.055 * Math.cos(t * D) - 0.055;
    function av(s) { return { hand: { at: [s * 0.055 + x, 0.555, BZ + 0.1 + z], pole: [s * 0.35, -1, -0.35] } }; }
    return { pelvis: { p: [x * 0.25, 0.585, 0.0 + z * 0.25], r: [57, 0, 0] }, spine: [0, 0, 0], head: -4, L: { foot: { at: [0.12, 0, -0.795], yaw: 0, lift: 58, pole: [0.12, -1, 0.4] } }, R: { foot: { at: [-0.12, 0, -0.795], yaw: 0, lift: 58, pole: [-0.12, -1, 0.4] } }, LA: av(1), RA: av(-1), balleAt: [x, BZ + z] };
  }
  reg("Planche sur un gros ballon, petits cercles", {
    noIso: true, gymball: { libre: true }, camera: { yaw: 1.0, pitch: 0.22, dist: 4.1, ty: 0.42, tz: 0.0 }, zone: OBL, start: "haut", thumb: "haut", rythme: "un cercle en 4 s, puis dans l'autre sens",
    arc: remue, arcLoop: [0, 360], poses: lib.arcs(remue, { haut: 0, bas: 180, tour: 360 }),
    steps: [step("bas", 2, "Fais rouler le ballon en rond", null, "up"), step("tour", 2, "Petit cercle, bassin immobile", null, "up")]
  });

  /* 8. Buste dans le vide, tenu */
  function vide(r, s) { return merge(lib.L3_PRONE, { pelvis: { p: [0, 0.885, 0.1], r: [90, 0, 0] }, spine: [r, 0, 0], head: s, L: { ang: [0, 5, 0, 0, -50] }, R: { ang: [0, 5, 0, 0, -50] } }, lib.CROSS); }
  reg("Buste dans le vide, tenu", {
    timed: { byWeek: [15, 20, 30, 40] }, noIso: true, props: ["table", "sangle"], tablePos: { z: -0.38 }, sangle: { y: 0.942, z: -0.62 }, camera: { yaw: 1.2, pitch: 0.18, dist: 4.1, ty: 0.75, tz: 0.0 }, zone: LOMB, start: "bas", thumb: "hold",
    poses: { bas: vide(42, 6), hold: vide(0, -4) }
  });

  /* 9. Pallof, un genou au sol */
  var PG = { pelvis: { p: [0, 0.5, 0], r: [2, 0, 0] }, spine: [2, 0, 0], head: 0, L: { foot: { at: [0.13, 0, 0.42], yaw: 0 } }, R: { foot: { at: [-0.13, 0, -0.5], yaw: 0, lift: 75 } } };
  function pal(z) { return merge(PG, { LA: { hand: { at: [0.03, 0.84, z], pole: [1, -0.6, 0] } }, RA: { hand: { at: [-0.03, 0.84, z], pole: [-1, -0.6, 0] } } }); }
  reg("Pallof press, un genou au sol", {
    sides: "blocks", noIso: true, camera: { yaw: 0.9, pitch: 0.14, dist: 3.9, ty: 0.66 }, zone: OBL, bands: [["LH", [0.95, 0.84, 0.42]]], start: "pres", thumb: "loin",
    poses: { pres: pal(0.3), loin: pal(0.54) },
    steps: [step("loin", 1.5, "Pousse droit devant", null, "up"), step("loin", 2, "Le buste ne tourne pas", null, "hold"), step("pres", 1.5, "Ramène", null, "down")]
  });
  /* ── Fiches ── */
  function E(name, kit, reps, desc, cue, err, tip, group, color, stop) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: stop || STOP }; }
  var STOP = "Arrêt si la douleur du dos dépasse 5 sur 10, si elle descend dans la jambe, ou si elle reste plus forte le lendemain.";
  var F = [
    E("Genou qui s'ouvre, couché", ["un tapis"], "10 répétitions par jambe",
      "Sur le dos, genoux pliés, pieds au sol. Laisse un genou s'ouvrir doucement sur le côté pendant que le bassin reste à plat, puis ramène-le.",
      "Le bassin reste immobile.", "Le dos ne se creuse pas quand le genou s'ouvre.", "Pose les mains sur les os du bassin pour sentir s'il bouge. Plus facile : ouvre moins loin.", "gainage", 1),
    E("Marche couchée sur le dos", ["un tapis"], "10 répétitions par jambe",
      "Sur le dos, genoux pliés, pieds au sol. Lève un genou au-dessus de la hanche sans bouger le bas du dos, repose doucement, puis change de jambe.",
      "Le bas du dos ne bouge pas.", "On ne bloque pas sa respiration.", "Plus facile : décolle juste le pied. Plus dur : garde l'autre pied en l'air, puis passe au dead bug.", "gainage", 1),
    E("À quatre pattes, une jambe s'allonge", ["un tapis"], "8 répétitions par jambe",
      "À quatre pattes, dos plat. Allonge une jambe derrière toi à hauteur du bassin, tiens 2 s, puis repose le genou et change de jambe.",
      "Le dos reste plat, comme une table.", "La jambe ne monte pas plus haut que le bassin.", "Plus facile : laisse la pointe du pied au sol. Plus dur : tends aussi le bras opposé.", "dos", 1),
    E("À quatre pattes, coude vers le genou", ["un tapis"], "8 répétitions par côté",
      "À quatre pattes, un bras et la jambe opposée allongés. Rapproche le coude et le genou sous le ventre, puis allonge tout et tiens 1 s, dos plat.",
      "Le bassin ne bascule pas d'un côté.", "On ne va pas vite : c'est le contrôle qui compte.", "Plus facile : seulement la jambe. Plus dur : tiens 5 s bras et jambe allongés.", "dos", 2),
    E("Planche, le bassin tourne", ["un tapis"], "10 répétitions",
      "En planche sur les avant-bras, corps droit. Tourne doucement le bassin d'un côté, puis de l'autre. Les épaules restent au-dessus des coudes.",
      "C'est le bassin qui tourne, pas les épaules.", "Le bas du dos ne se creuse pas.", "Plus facile : sur les genoux, ou tourne moins loin. Plus dur : va plus lentement.", "gainage", 3),
    E("Planche, le corps avance et recule", ["une serviette", "un sol lisse"], "8 répétitions",
      "En planche sur les avant-bras, une serviette sous les pieds. Recule le corps de quelques centimètres sans creuser le dos, puis reviens au-dessus des coudes.",
      "Le corps bouge d'un seul bloc.", "On ne recule pas trop loin : le dos ne doit pas se creuser.", "Plus facile : recule moins loin. Plus dur : recule un peu plus, toujours dos droit.", "gainage", 3),
    E("Planche sur un gros ballon, petits cercles", ["un gros ballon", "un sol qui ne glisse pas"], "6 cercles dans chaque sens",
      "En planche, les avant-bras sur un gros ballon. Fais rouler le ballon en petits cercles avec les bras, sans bouger le bassin.",
      "Seuls les bras bougent, le bassin reste immobile.", "Les fesses ne montent pas, le dos ne se creuse pas.", "Plus facile : à genoux, ou tiens sans bouger. Plus dur : des cercles plus grands.", "gainage", 3),
    E("Buste dans le vide, tenu", ["une table solide ou un lit haut", "une sangle, ou quelqu'un qui tient tes jambes"], "20 secondes",
      "À plat ventre, le bassin au bord de la table, les jambes bien tenues. Remonte le buste dans la ligne des jambes, bras croisés, et tiens.",
      "Le buste reste dans la ligne des jambes, pas plus haut.", "On ne cambre pas en haut.", "Demande à quelqu'un de tenir tes jambes. Plus facile : les mains sur une chaise devant toi. Plus dur : tiens plus longtemps.", "dos", 3, STOP + " Arrêt aussi si la tête tourne."),
    E("Pallof press, un genou au sol", ["un élastique attaché sur le côté", "un tapis"], "10 répétitions par côté",
      "Un genou au sol, l'élastique attaché sur le côté à hauteur du ventre. Pousse les mains droit devant toi, tiens 2 s sans te laisser tourner, puis ramène.",
      "Le buste reste de face, l'élastique ne le fait pas tourner.", "Les épaules restent basses.", "Plus facile : rapproche-toi de l'attache. Plus dur : éloigne-toi, ou tiens 5 s.", "gainage", 2)
  ];
  if (window.KineBiblio && KineBiblio.extend) KineBiblio.extend(F);
  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Genou qui s'ouvre, couché": U("Le ventre apprend à tenir le bassin pendant que la jambe bouge.", ["Sortir du lit", "Entrer dans la voiture", "Se retourner la nuit"]),
    "Marche couchée sur le dos": U("Le ventre tient le bas du dos pendant que les jambes travaillent.", ["Marcher", "Monter les escaliers", "Mettre ses chaussettes"]),
    "À quatre pattes, une jambe s'allonge": U("Le dos et les fesses tiennent le corps droit sans forcer sur le bas du dos.", ["Jardiner", "Faire le ménage au sol", "Se relever du sol"]),
    "À quatre pattes, coude vers le genou": U("Le dos et le ventre se relaient pour garder le corps stable.", ["Marcher longtemps", "Porter un enfant", "Jardiner"]),
    "Planche, le bassin tourne": U("Le ventre et les côtés contrôlent la rotation du tronc.", ["Passer l'aspirateur", "Pelleter", "Jouer au tennis ou au golf"]),
    "Planche, le corps avance et recule": U("Le ventre empêche le bas du dos de se creuser quand le bras de levier augmente.", ["Pousser un meuble", "Attraper un objet loin devant", "Tenir une posture au travail"]),
    "Planche sur un gros ballon, petits cercles": U("Tout le tronc travaille pour garder le bassin immobile.", ["Porter une charge qui bouge", "Reprendre un sport", "Bricoler bras tendus"]),
    "Buste dans le vide, tenu": U("Les muscles du bas du dos tiennent plus longtemps sans se fatiguer.", ["Rester penché à l'évier", "Jardiner", "Porter et soulever"]),
    "Pallof press, un genou au sol": U("Le ventre et les côtés résistent à la rotation.", ["Porter un sac d'un seul côté", "Ouvrir une porte lourde", "Promener un chien qui tire"])
  };
  // Muscles du tronc en rouge sur les exercices de dos et de gainage qui n'avaient pas encore de zone
  var ROUGE = [
    ["abdominaux", ["Crunch abdominal contrôlé", "Portefeuille (V-up)", "Dead bug", "Ciseaux et vélo", "Crunch inversé", "Curl-up de McGill", "Bascule du bassin couché", "Position banane genoux pliés", "Position banane", "Respiration abdominale couché", "Dead bug lesté"]],
    ["abdominaux obliques", ["Plank — gainage avant-bras", "Bear plank", "Gainage frontal sur genoux", "Mountain climber lent", "Roulette abdominale avec une serviette", "Planche sur les mains, levée de jambe", "Pallof press", "Pallof press à la poulie", "Le bûcheron avec ballon", "Rotation ballon assis"]],
    ["obliques", ["Side plank sur genoux", "Planche latérale complète", "Planche latérale avec levée de la jambe", "Planche latérale avec descentes du bassin", "Marche avec une charge d'un seul côté", "Marche du fermier sur place", "Soulever une valise d'une main"]],
    ["lombaires", ["Superman quadrupédique en gainage", "Extension lombaire couché sur le ventre", "Superman bras-jambe opposés", "Le nageur", "Extension lombaire au banc à 45°", "Extension lombaire lestée au sol", "Extension lombaire lestée au sol, bras le long du corps", "Soulevé de terre avec deux sacs, descente en 4 secondes"]]
  ];
  ROUGE.forEach(function (r) { r[1].forEach(function (n) { var d = KineAvatar._def(n); if (d && !d.zone) d.zone = { ep: r[0].split(" "), cote: "both" }; }); });
  document.addEventListener("DOMContentLoaded", function () {
    if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k];
    var e = window.KineBiblio && KineBiblio.find("Pallof press, un genou au sol"); if (e) e.gear = "elastique";
  });
  var S = window.KineSources = window.KineSources || {};
  var AIR = { t: "Étape d'une progression de gainage pour le bas du dos, vidéo YouTube d'Active Independent Rehab (pas d'étude sur cet exercice seul)", u: "https://www.youtube.com/shorts/fjN8XANLVNk" };
  var NMA = { t: "Pilates, gainage et renforcement : parmi les exercices les plus efficaces contre le mal de dos qui dure (118 essais, Fernández-Rodríguez et coll., 2022 ; pas d'étude sur cet exercice seul)", u: "https://pubmed.ncbi.nlm.nih.gov/35722759/" };
  ["Genou qui s'ouvre, couché", "Marche couchée sur le dos", "À quatre pattes, une jambe s'allonge", "À quatre pattes, coude vers le genou", "Planche, le bassin tourne"].forEach(function (n) { S[n] = AIR; });
  ["Planche, le corps avance et recule", "Planche sur un gros ballon, petits cercles", "Buste dans le vide, tenu", "Pallof press, un genou au sol"].forEach(function (n) { S[n] = NMA; });
  window.KineGainageEx = { names: F.map(function (f) { return f.name; }) };
})();
