/* ═══════════ KinéForce — douleur à l'avant du genou : genou tendu contre un ballon, équilibre tiré, fente tenue ═══════════ */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step;
  function reg(n, d) { if (!KineAvatar.supports(n)) KineAvatar.register(n, d); }
  function hanche(s) { return { hand: { at: [s * 0.26, 0.97, -0.02], pole: [s, -0.1, -0.7] }, touche: { peau: { x: s * 0.186, y: 0.085, z: 0.0 }, h: 0.004, f: [-s * 0.25, -0.1, 1], k: 0 }, fing: [6, 8, 6, -6, 6, 4, 0] }; }
  var HANCHES = { LA: hanche(1), RA: hanche(-1) };

  /* 1. Ballon coincé entre le mur et l'arrière des genoux */
  function tke(y, z, pr) { return merge(HANCHES, { presse: pr, pelvis: { p: [0, y, z], r: [3, 0, 0] }, spine: [1, 0, 0], head: 0, L: { foot: { at: [0.1, 0, 0.075], yaw: 3 } }, R: { foot: { at: [-0.1, 0, 0.075], yaw: -3 } } }); }
  reg("Genoux tendus contre un ballon", {
    noIso: true, camera: { yaw: 1.3, pitch: 0.12, dist: 4.1, ty: 0.8, tz: -0.1 }, props: ["wallBack"], gymball: { mur: -0.56, s: 1.1, y: 0.5 }, start: "plie", thumb: "tendu",
    poses: { plie: tke(0.92, -0.05, 0), tendu: tke("auto", -0.06, 1) },
    steps: [step("tendu", 1.2, "Pousse le ballon vers le mur", null, "up"), step("tendu", 3, "Tiens, cuisses serrées", null, "hold"), step("plie", 1.5, "Relâche doucement", null, "down")]
  });

  /* 2. Un élastique tire le genou d'appui vers l'intérieur : il ne bouge pas */
  function tire(k, a) { return merge(HANCHES, { pelvis: { p: [0.03, "auto", -0.03], r: [6, 0, a], dy: -0.035 }, spine: [3, 0, -a], head: 0, L: { foot: { at: [0.09, 0, 0.12], yaw: 3, pole: [k, 0.05, 1] } }, R: { ang: [12, 5, 0, 62, 0] } }); }
  reg("Équilibre sur un pied, élastique qui tire le genou", {
    sides: "blocks", sideWord: "jambe", labelSwap: false, noIso: true, timed: { byWeek: [30, 30, 45, 60] }, camera: { yaw: 0.35, dist: 4.1, ty: 0.85, tx: -0.1 }, start: "a", thumb: "a", bands: [["LK", [-1.0, 0.5, 0.62]]],
    poses: { a: tire(0.05, 0), b: tire(0.0, 0.8) },
    steps: [step("b", 1.6, "Genou immobile", null, "hold"), step("a", 1.6, "Genou immobile", null, "hold")]
  });

  /* 3. Fente basse, talon avant sur une planche, on tient */
  function fente(y) { return merge(HANCHES, { pelvis: { p: [0, y, 0.0], r: [3, 0, 0] }, spine: [2, 0, 0], head: 0, L: { foot: { at: [0.1, 0, 0.42], yaw: 2, lift: 17 } }, R: { foot: { at: [-0.1, 0, -0.42], yaw: 0, lift: 48 } } }); }
  reg("Fente tenue, talon avant sur une planche", {
    sides: "blocks", sideWord: "jambe", noIso: true, timed: { byWeek: [20, 30, 30, 45] }, camera: { yaw: 1.25, dist: 4.4, ty: 0.7 }, props: ["planche"], planche: { x: 0.1, z: 0.2, w: 0.2 }, start: "haut", thumb: "hold",
    holdSay: { L: "Tiens, le genou avance au-dessus des orteils", R: "Tiens, le genou avance au-dessus des orteils" },
    poses: { haut: fente(0.8), hold: fente(0.66) }
  });

  /* ── Fiches ── */
  var ARRET = "Arrêt si la douleur dépasse 4 sur 10, ou si elle reste plus forte le lendemain.";
  function E(name, kit, reps, desc, cue, err, tip, group, color) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: ARRET }; }
  var F = [
    E("Genoux tendus contre un ballon", ["un gros ballon", "un mur"], "12 répétitions",
      "Debout dos au mur, un gros ballon coincé entre le mur et l'arrière de tes genoux. Tends les genoux pour écraser le ballon, tiens 3 s, puis relâche doucement.",
      "Les cuisses se serrent, les talons restent au sol.", "Le bas du dos ne se creuse pas pour aider.", "Plus facile : pousse moins fort. Plus dur : mets plus de poids sur une jambe.", "genou", 1),
    E("Équilibre sur un pied, élastique qui tire le genou", ["un élastique"], "30 secondes par jambe",
      "L'élastique est fixé sur le côté, à hauteur de genou, et passe autour de ton genou d'appui. Sur un pied, genou un peu plié, empêche l'élastique de tirer ton genou vers l'intérieur.",
      "Le genou reste au-dessus du deuxième orteil.", "Le bassin ne penche pas pour compenser.", "Plus facile : l'autre pied touche le sol du bout des orteils. Plus dur : éloigne-toi du point fixe.", "genou", 2),
    E("Fente tenue, talon avant sur une planche", ["une planche ou un livre épais"], "20 secondes par jambe",
      "Une jambe devant, le talon posé sur une planche de 4 à 5 cm. Descends en fente et tiens, le buste droit, le genou avant au-dessus des orteils.",
      "Le poids reste surtout sur la jambe avant.", "Le genou avant ne rentre pas vers l'intérieur.", "Plus facile : descends moins bas, ou tiens-toi à un mur. Plus dur : une charge dans chaque main.", "genou", 3)
  ];
  if (window.KineBiblio && KineBiblio.extend) KineBiblio.extend(F);
  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Genoux tendus contre un ballon": U("La cuisse se réveille sans plier le genou sous la charge.", ["Se lever d'une chaise", "Marcher sans que le genou lâche", "Descendre un trottoir"]),
    "Équilibre sur un pied, élastique qui tire le genou": U("La hanche et la cuisse apprennent à garder le genou bien aligné.", ["Descendre les escaliers", "Courir", "Changer de direction"]),
    "Fente tenue, talon avant sur une planche": U("La cuisse porte la charge genou plié, sans à-coup.", ["Descendre les escaliers", "S'accroupir", "Descendre une pente"])
  };
  document.addEventListener("DOMContentLoaded", function () {
    if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k];
    var e = window.KineBiblio && KineBiblio.find("Équilibre sur un pied, élastique qui tire le genou"); if (e) e.gear = "elastique";
  });
  // Sources : vidéos de kinés, aucune étude sur chaque exercice seul
  var S = window.KineSources = window.KineSources || {}, HP = { t: "Progression pour la douleur fémoro-patellaire de harry.physio, sur TikTok (pas d'étude sur cet exercice seul)", u: "https://www.tiktok.com/@harry.physio/video/7692986246561533207" };
  S["Genoux tendus contre un ballon"] = S["Fente tenue, talon avant sur une planche"] = HP;
  S["Équilibre sur un pied, élastique qui tire le genou"] = { t: "Vidéo de SebKineSport sur TikTok, 5 exercices pour le syndrome fémoro-patellaire (pas d'étude sur cet exercice seul)", u: "https://www.tiktok.com/@sebkinesport/video/7471346352606203158" };
  window.KineRotuleEx = { names: F.map(function (f) { return f.name; }) };
})();
