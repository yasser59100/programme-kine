/* ═══════════ KinéForce — entorse de cheville et arthrose du genou : pompe jambes surélevées, pointes levées, planche inclinée, assis-debout décalé, extension à l'élastique ═══════════ */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, D = KineAvatar._def, copy = function (o) { return JSON.parse(JSON.stringify(o)); };
  function reg(n, d) { if (!KineAvatar.supports(n)) KineAvatar.register(n, d); }
  function hanche(s) { return { hand: { at: [s * 0.26, 0.97, -0.02], pole: [s, -0.1, -0.7] }, touche: { peau: { x: s * 0.186, y: 0.085, z: 0.0 }, h: 0.004, f: [-s * 0.25, -0.1, 1], k: 0 }, fing: [6, 8, 6, -6, 6, 4, 0] }; }
  var HANCHES = { LA: hanche(1), RA: hanche(-1) };

  /* 1. Allongé, talons sur une chaise : les pieds pompent */
  var P = D("Pompe de cheville couché");
  var CALE = [-42, 30.07, -30, 29.03, -20, 28.41, -10, 27.92, 0, 27.32, 5, 27.28, 20, 27.28];   // le talon reste juste posé sur l'assise, d'un bout à l'autre du geste
  function pompe(p, c) { return merge(copy(p), { L: { ang: [28, 4, 0, 0, c], cale: CALE.slice() }, R: { ang: [28, 4, 0, 0, c], cale: CALE.slice() } }); }
  if (P) reg("Pompe de cheville, jambes surélevées", {
    noIso: true, timed: { seconds: 45 }, props: ["chair"], chair: { z: 0.585, turn: true }, zone: { leg: "both", m: ["mollets", "releveurs"] }, start: "haut", thumb: "bas",
    camera: { yaw: 1.42, pitch: 0.16, dist: 1.8, ty: 0.5, tz: 0.66, keep: true }, inset: { yaw: 1.3, pitch: 0.24, dist: 4.2, ty: 0.35, tz: 0.05 },
    poses: { haut: pompe(P.poses.up, 15), bas: pompe(P.poses.down, -42) },
    steps: [step("haut", 1, "Pointes vers toi", null, "up"), step("bas", 1, "Pointes vers l'avant", null, "down")]
  });

  /* 2. Dos au mur, talons au sol : les pointes montent */
  function mur(l) { return { pelvis: { p: [0, "auto", -0.41], r: [0, 0, 0], dy: -0.004 }, spine: [0, 0, 0], head: 0, L: { foot: { at: [0.1, 0, -0.08], yaw: 5, lift: l } }, R: { foot: { at: [-0.1, 0, -0.08], yaw: -5, lift: l } }, LA: { ang: [4, 18, 0, 8] }, RA: { ang: [4, 18, 0, 8] } }; }
  reg("Pointes de pieds levées, dos au mur", {
    noIso: true, props: ["wallBack"], zone: { leg: "both", m: ["releveurs"] }, start: "bas", thumb: "haut",
    camera: { yaw: 0.95, pitch: 0.2, dist: 1.75, ty: 0.26, tz: -0.12, keep: true }, inset: { yaw: 1.1, pitch: 0.12, dist: 4.1, ty: 0.88, tz: -0.2 },
    poses: { bas: mur(0), haut: mur(-24) },
    steps: [step("haut", 1, "Lève les pointes de pieds", null, "up"), step("haut", 1, "Tiens", null, "hold"), step("bas", 2, "Repose lentement", null, "down")]
  });

  /* 3. Sur un pied, sur une planche penchée vers l'extérieur du pied */
  var A = 12, HB = 0.15 * Math.sin(A * Math.PI / 180) + 0.02;
  function pente(x, r) { return merge(HANCHES, { pelvis: { p: [x, "auto", -0.02], r: [5, 0, r], dy: -0.03 }, spine: [3, 0, -r], head: 0, L: { foot: { at: [0.09, HB, 0.12], yaw: 0, tilt: -A } }, R: { ang: [16, 5, 0, 62, 0] } }); }
  reg("Équilibre sur une planche inclinée", {
    sides: "blocks", sideWord: "pied", noIso: true, timed: { byWeek: [20, 30, 30, 45] }, props: ["pente"], pente: { x: 0.09, z: 0.1, a: A }, zone: { leg: "work", m: ["fibulaires"] }, start: "a", thumb: "a",
    camera: { yaw: 0.5, pitch: 0.2, dist: 1.7, tx: 0.06, ty: 0.26, tz: 0.08, keep: true }, inset: { yaw: 0.45, pitch: 0.12, dist: 4.2, ty: 0.92 },
    poses: { a: pente(0.03, 0), b: pente(0.038, 1.2) },
    steps: [step("b", 1.4, "Cheville solide", null, "hold"), step("a", 1.4, "Cheville solide", null, "hold")]
  });

  /* 4. Se lever de la chaise, le pied de la jambe qui travaille en arrière */
  var S = D("Assis-debout de chaise");
  if (S) {
    var decal = function (p) { return merge(copy(p), { L: { foot: { at: [0.12, 0, -0.02], yaw: 3 } }, R: { foot: { at: [-0.12, 0, 0.24], yaw: -3 } } }); };
    var debout = merge(decal(S.poses.up), { pelvis: { p: [0.01, "auto", 0.0], r: [0, 0, 0] } });
    reg("Assis-debout, un pied devant l'autre", {
      sides: "blocks", sideWord: "jambe", noIso: true, props: ["chair"], camera: { yaw: 1.2, dist: 4.0, ty: 0.78 }, zone: { leg: "work", m: ["quadriceps"] }, start: "assis", thumb: "penche",
      poses: { assis: decal(S.poses.sit), penche: decal(S.poses.lean), debout: debout },
      steps: [step("penche", 0.8, "Penche-toi en avant", null, "up"), step("debout", 1.3, "Lève-toi", null, "up"), step("penche", 2.2, "Redescends lentement", null, "down"), step("assis", 0.8, "Assis", null, "down")]
    });
  }

  /* 5. Assis, élastique accroché au pied de la chaise : la jambe se tend */
  var X = D("Extension de genou assis");
  if (X) reg("Extension de genou assis à l'élastique", {
    sides: "blocks", sideWord: "jambe", noIso: true, props: ["chair"], bands: [["LA", [0.205, 0.1, -0.53]]], zone: { leg: "work", m: ["quadriceps"] }, camera: { yaw: 1.2, pitch: 0.16, dist: 3.6, ty: 0.62 }, start: "plie", thumb: "tendu",
    poses: { plie: copy(X.poses.down), tendu: merge(copy(X.poses.up), { L: { ang: [90, 4, 0, 8, 5] } }) },
    steps: [step("tendu", 1.5, "Tends la jambe", null, "up"), step("tendu", 2, "Tiens, cuisse serrée", null, "hold"), step("plie", 2.5, "Freine le retour", null, "down")]
  });

  /* ── Fiches ── */
  function E(name, kit, reps, desc, cue, err, tip, group, color, stop) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: stop }; }
  var CHEV = "Arrêt si la douleur à la cheville dépasse 4 sur 10, ou si elle gonfle davantage après.", GEN = "Arrêt si la douleur au genou dépasse 5 sur 10, ou si elle reste plus forte le lendemain.";
  var F = [
    E("Pompe de cheville, jambes surélevées", ["un tapis", "une chaise"], "45 secondes",
      "Allongé sur le dos, les talons posés sur une chaise, les fesses et le dos au sol, jambes relâchées. Ramène les pointes vers toi, puis pousse-les vers l'avant, sans t'arrêter.",
      "Seuls les pieds bougent, aussi loin que possible.", "Les fesses ne se décollent pas : on n'appuie pas dans les talons.", "Plus facile : un petit mouvement, sans forcer. À refaire plusieurs fois par jour quand la cheville est gonflée.", "mollet", 1,
      "Mollet douloureux, gonflé ou chaud : avis médical rapide."),
    E("Pointes de pieds levées, dos au mur", ["un mur"], "15 répétitions",
      "Dos contre le mur, pieds un peu devant toi, jambes tendues. Lève les pointes de pieds, talons au sol, tiens 1 s, puis repose lentement.",
      "Les fesses et le dos restent contre le mur.", "Les genoux ne se plient pas pour aider.", "Plus facile : rapproche les pieds du mur. Plus dur : éloigne-les.", "mollet", 1, CHEV),
    E("Équilibre sur une planche inclinée", ["une planche inclinée stable", "un mur à portée de main"], "20 secondes par pied",
      "Sur un pied, sur une planche un peu inclinée : le bord extérieur du pied est plus bas. Tiens sans laisser la cheville partir. À faire en fin de rééducation, quand l'équilibre au sol est facile.",
      "La cheville reste solide, l'appui est réparti sous tout le pied.", "La cheville ne s'écroule pas vers l'extérieur.", "Plus facile : le bout des doigts sur un mur. Plus dur : une petite charge dans la main.", "equilibre", 3,
      "Arrêt si la cheville lâche ou si la douleur dépasse 3 sur 10."),
    E("Assis-debout, un pied devant l'autre", ["une chaise"], "10 répétitions par jambe",
      "Assis au bord de la chaise, un pied en arrière, l'autre plus en avant. Penche-toi, lève-toi, puis redescends lentement. C'est la jambe arrière qui travaille le plus.",
      "Le genou arrière reste au-dessus du pied.", "On ne se laisse pas tomber sur la chaise.", "Plus facile : aide-toi des mains, ou décale moins les pieds. Plus dur : chaise plus basse.", "genou", 2, GEN),
    E("Extension de genou assis à l'élastique", ["une chaise", "un élastique en boucle"], "12 répétitions par jambe",
      "Assis, l'élastique passe autour de ta cheville et du pied arrière de la chaise. Tends la jambe, tiens 2 s, puis freine le retour.",
      "La cuisse reste posée sur la chaise.", "Le buste ne part pas en arrière.", "Plus facile : sans élastique, ou plus souple. Plus dur : élastique plus fort.", "genou", 2, GEN)
  ];
  if (window.KineBiblio && KineBiblio.extend) KineBiblio.extend(F);
  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Pompe de cheville, jambes surélevées": U("Le mollet pompe et les jambes en hauteur aident la cheville à dégonfler.", ["Remettre sa chaussure", "Poser le pied le matin", "Marcher avec une cheville moins lourde"]),
    "Pointes de pieds levées, dos au mur": U("Le muscle devant le tibia relève le pied et freine sa pose au sol.", ["Ne pas accrocher le pied", "Marcher vite", "Descendre une pente"]),
    "Équilibre sur une planche inclinée": U("Les muscles sur le côté de la jambe apprennent à retenir la cheville dans la position où elle s'est tordue.", ["Marcher sur un sol irrégulier", "Courir en forêt", "Reprendre un sport avec des appuis"]),
    "Assis-debout, un pied devant l'autre": U("Une cuisse porte plus que l'autre : on rattrape la jambe la plus faible.", ["Se lever d'un canapé bas", "Monter les escaliers", "Sortir de la voiture"]),
    "Extension de genou assis à l'élastique": U("La cuisse se renforce sans porter le poids du corps.", ["Se lever d'une chaise", "Monter les escaliers", "Marcher plus longtemps"])
  };
  // Muscles qui travaillent, en rouge, sur les derniers exercices de jambe
  var ROUGE = {
    "Pied vers soi à l'élastique": ["work", "releveurs"], "Chaise contre le mur, talons levés": ["both", "mollets"], "Pousser le mur sur la pointe d'un pied": ["work", "mollets"],
    "Passer une bouteille d'une main à l'autre, sur un pied": ["other", "fibulaires"], "Ballon contre le mur, sur un pied": ["other", "fibulaires"], "Saut sur un pied, stabilise puis touche devant": ["work", "quadriceps", "mollets"],
    "Genoux tendus contre un ballon": ["both", "quadriceps"], "Équilibre sur un pied, élastique qui tire le genou": ["work", "quadriceps"], "Fente tenue, talon avant sur une planche": ["work", "quadriceps"]
  };
  for (var n in ROUGE) { var d = KineAvatar._def(n); if (d && !d.zone) d.zone = { leg: ROUGE[n][0], m: ROUGE[n].slice(1) }; }
  document.addEventListener("DOMContentLoaded", function () {
    if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k];
    var e = window.KineBiblio && KineBiblio.find("Extension de genou assis à l'élastique"); if (e) e.gear = "elastique";
  });
  var S0 = window.KineSources = window.KineSources || {}, TEO = { t: "Exercice d'une vidéo TikTok de TeoKine_, 1re semaine après une entorse (pas d'étude sur cet exercice seul)", u: "https://www.tiktok.com/@teokine_/video/7620020614065048854" };
  var NEMEX = { t: "Exercice du programme NEMEX, étudié dans l'arthrose sévère du genou et de la hanche (Ageberg et coll., 2010)", u: "https://www.fysio.dk/globalassets/epi6/nemex.pdf" };
  S0["Pompe de cheville, jambes surélevées"] = S0["Pointes de pieds levées, dos au mur"] = TEO;
  S0["Équilibre sur une planche inclinée"] = { t: "Adapté d'une vidéo TikTok de mouvtherapie sur l'entorse de cheville (pas d'étude sur cet exercice seul)", u: "https://www.tiktok.com/@mouvtherapie/video/7483945835143777558" };
  S0["Assis-debout, un pied devant l'autre"] = S0["Extension de genou assis à l'élastique"] = NEMEX;
  window.KineAppuisEx = { names: F.map(function (f) { return f.name; }) };
})();
