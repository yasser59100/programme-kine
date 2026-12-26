/* ═══════════ KinéForce — lombalgie et sciatique : préférence directionnelle, bassin, enroulement du dos, port de charge ═══════════
   Mouvements repérés en vidéo, redessinés avec Yass. Zone orange : bas du dos. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, STAND = lib.STAND, SEAT = lib.SEAT, CROSS = lib.CROSS;
  function reg(n, d) { KineAvatar.register(n, merge({ noIso: true, zone: { dos: true } }, d)); }
  // Mains posées sur la vraie peau (« peau ») : elles suivent le corps, sans entrer dedans ni flotter
  function hanche(s) { return { hand: { at: [s * 0.26, 0.97, -0.02], pole: [s, -0.1, -0.7] }, touche: { peau: { x: s * 0.186, y: 0.085, z: 0.0 }, h: 0.004, f: [-s * 0.25, -0.1, 1], k: 0 }, fing: [6, 8, 6, -6, 6, 4, 0] }; }
  function reins(s) { return { hand: { at: [s * 0.12, 1.02, -0.2], pole: [s, -0.1, -0.9] }, touche: { peau: { x: s * 0.075, y: 0.06, z: -0.12 }, h: 0.004, f: [-s * 0.3, -1, 0], k: 0 }, fing: [6, 8, 6, -20, 8, 4, 0] }; }
  function cuisse(s) { return { hand: { at: [s * 0.17, 0.7, -0.06], pole: [s, -0.1, -0.3] }, touche: { peau: { j: s > 0 ? "L" : "R", u: 0.55, a: 0 }, h: 0.004, monde: 1, f: [0, 0, 1], k: 0 }, fing: [10, 12, 8, -20, 8, 4, 0] }; }
  function ventre(s, y, pole) { return { hand: { at: [s * 0.08, 1.1, 0.24], pole: pole || [s, 0.1, 0.6] }, touche: { peau: { x: s * 0.03, y: y, z: 0.14 }, h: 0.004, f: [-s, 0.1, 0], k: 0 }, fing: [6, 8, 6, -10, 6, 4, 0] }; }

  /* 1. Glissement du bassin vers le mur : le mur est du côté opposé à la douleur. L'épaule reste appuyée, seul le bassin glisse. */
  var AVB = { hand: { at: [-0.55, 1.6, 0.08], pole: [-0.5, -1, 0] }, touche: { at: [-0.595, 1.62, 0.07], n: [-1, 0, 0], f: [0, 1, 0], k: 0 }, fing: [4, 6, 4, -12, 4, 3, 0] };   // avant-bras à plat sur le mur, il ne bouge pas
  function glisse(px, rz, sp) { return merge(STAND(0.05, 0), { pelvis: { p: [px, "auto", 0], r: [0, 0, rz], dy: -0.014 }, spine: [2, sp, 0], head: 0, headZ: -(rz + sp) * 0.8,
    L: { foot: { at: [0.02, 0, 0.12], yaw: 0 } }, R: { foot: { at: [-0.13, 0, 0.12], yaw: 0 } }, RA: AVB, LA: hanche(1) }); }
  reg("Glissement du bassin vers le mur", {
    camFlip: true, sides: "blocks", sideWord: "côté", props: ["wallSide"], wallSideX: -0.62, camera: { yaw: 0.18, pitch: 0.08, dist: 4.1, ty: 0.92, tx: -0.12 }, start: "loin", thumb: "mur", cues: [{ type: "world", on: ["mur"], p: [0.22, 0.93, 0.05], dir: [-1, 0, 0], len: 0.13, color: "#2FD08A" }], rythme: "glisse en 2 s, reviens",
    poses: { loin: glisse(0.02, 4, 6), mur: glisse(-0.225, -7, -11) },
    steps: [step("mur", 2, "Le bassin va vers le mur", null, "up"), step("mur", 0.8, "Tiens", null, "hold"), step("loin", 1.5, "Reviens", null, "down")]
  });

  /* 2. Extension debout, mains sur les reins */
  function cambre(z, r, sp, h, c) { return merge(STAND(0.12, 6), { pelvis: { p: [0, "auto", z], r: [r, 0, 0], dy: -0.004 }, spine: [sp, 0, 0], head: h, curve: c, LA: reins(1), RA: reins(-1) }); }
  reg("Extension debout, mains sur les reins", {
    camera: { yaw: 2.1, pitch: 0.1, dist: 4.0, ty: 0.92 }, start: "droit", thumb: "arriere", rythme: "penche-toi en 2 s, reviens",
    poses: { droit: cambre(0, 0, 0, 0, 0), arriere: cambre(0.1, -10, -17, -6, -1) },
    steps: [step("arriere", 2, "Penche-toi en arrière", null, "up"), step("arriere", 0.8, "Tiens", null, "hold"), step("droit", 1.5, "Redresse-toi", null, "down")]
  });

  /* 3. Dos au repos, jambes posées sur une chaise */
  var RESP = KineAvatar._def("Respiration abdominale couché");
  if (RESP) reg("Jambes sur la chaise, dos au repos", {
    timed: { seconds: 120 }, props: ["chair"], chair: { z: 0.42, turn: true }, camera: { yaw: 1.2, pitch: 0.26, dist: 3.7, ty: 0.35, tz: 0.12 }, start: "out", thumb: "in", rythme: "respire lentement",
    poses: { out: merge(RESP.poses.out, { pelvis: { p: [0, 0.135, 0], r: [-90, 0, 0] }, ventre: 0, L: { ang: [61, 6, 0, 61, -6] }, R: { ang: [61, 6, 0, 61, -6] }, LA: ventre(1, 0.15), RA: ventre(-1, 0.27) }), "in": merge(RESP.poses["in"], { pelvis: { p: [0, 0.135, 0], r: [-90, 0, 0] }, ventre: 1, L: { ang: [61, 6, 0, 61, -6] }, R: { ang: [61, 6, 0, 61, -6] }, LA: ventre(1, 0.15), RA: ventre(-1, 0.27) }) },
    steps: [step("in", 4, "Inspire", null, "up"), step("out", 5, "Souffle lentement", null, "down")]
  });

  /* 4. S'affaisser puis se redresser */
  function assis(z, r, sp, h, c, o) { return merge(SEAT, { pelvis: { p: [0, 0.55, z], r: [r, 0, 0] }, spine: [sp, 0, 0], head: h, curve: c, LA: cuisse(1), RA: cuisse(-1) }, o || {}); }
  reg("S'affaisser puis se redresser, assis", {
    props: ["chair"], camera: { yaw: 1.35, pitch: 0.12, dist: 3.5, ty: 0.75, tz: -0.1 }, start: "mou", thumb: "grand", rythme: "en douceur, sans pause",
    poses: { mou: assis(-0.33, -16, 30, 16, 1), grand: assis(-0.34, 8, -6, -2, -0.7) },
    steps: [step("grand", 2, "Grandis-toi", null, "up"), step("grand", 0.6, "Dos creusé", null, "hold"), step("mou", 2, "Laisse-toi aller", null, "down")]
  });

  /* 5. Bascule du bassin, assis sur un gros ballon */
  var GZ = -0.36;
  function ballon(t, r, sp, c) { return merge(SEAT, { glide: true, roule: t, pelvis: { p: [0, 0.69 + (t < 0 ? 0.016 : 0), GZ - 0.3 * t], r: [r, 0, 0] }, spine: [sp, 0, 0], head: 0, curve: c, L: { foot: { at: [0.17, 0, 0.12], yaw: 8 } }, R: { foot: { at: [-0.17, 0, 0.12], yaw: -8 } }, LA: hanche(1), RA: hanche(-1) }); }
  reg("Bascule du bassin sur un gros ballon", {
    gymball: { z: GZ, s: 1.18, ecrase: 0.93 }, camera: { yaw: 2.15, pitch: 0.12, dist: 3.7, ty: 0.78, tz: -0.1 }, start: "avant", thumb: "arriere", rythme: "souple, sans à-coup",
    poses: { avant: ballon(0.16, 15, -13, -0.8), arriere: ballon(-0.18, -13, 15, 0.8) },
    steps: [step("arriere", 1.5, "Rentre le bassin", null, "up"), step("avant", 1.5, "Creuse le dos", null, "down")]
  });

  /* 6. Se pencher en avant, assis */
  function penche(r, sp, h, c, y, z) { return merge(SEAT, { pelvis: { p: [0, 0.542, -0.345], r: [r, 0, 0] }, spine: [sp, 0, 0], head: h, curve: c, L: { foot: { at: [0.32, 0, 0.12], yaw: 28 } }, R: { foot: { at: [-0.32, 0, 0.12], yaw: -28 } }, LA: { hand: { at: [0.09, y, z], pole: [1, 0, -0.3] } }, RA: { hand: { at: [-0.09, y, z], pole: [-1, 0, -0.3] } } }); }
  reg("Se pencher en avant, assis", {
    props: ["chair"], camera: { yaw: 1.5, pitch: 0.2, dist: 3.7, ty: 0.65, tz: 0 }, start: "droit", thumb: "bas", rythme: "descends en 3 s, remonte en 2 s",
    poses: { droit: penche(0, 4, 0, 0, 0.66, 0.02), mi: penche(14, 26, 12, 0.6, 0.47, 0.17), bas: penche(30, 46, 22, 1, 0.24, 0.19) },
    steps: [step("mi", 1.5, "La tête, puis le dos", null, "down"), step("bas", 1.5, "Enroule-toi", null, "down"), step("bas", 1, "Relâche la tête", null, "hold"), step("mi", 1, "Déroule-toi", null, "up"), step("droit", 1, "Déroule-toi", null, "up")]
  });

  /* 7. Enroulement du dos, debout, vertèbre après vertèbre : les bras pendent à la verticale sous les épaules, paumes vers les jambes */
  function roule(z, r, sp, h, c, x, y, hz) { var m = function (s) { return { hand: { at: [s * x, y, hz], pole: [s, 0, -0.5] } }; }; return merge(STAND(0.12, 5), { pelvis: { p: [0, "auto", z], r: [r, 0, 0], dy: -0.006 }, spine: [sp, 0, 0], head: h, curve: c, LA: m(1), RA: m(-1) }); }
  function jeff(d) { return { camera: { yaw: 1.72, pitch: 0.06, dist: 4.1, ty: 0.85, tz: 0.12 }, start: "haut", thumb: "bas", rythme: "descends en 4 s, remonte en 4 s",
    poses: { haut: roule(0, 0, 0, 0, 0, 0.305 + d * 0.6, 0.915 + d * 0.3, 0.045 + d), dos: roule(-0.02, 10, 40, 34, 1, 0.27 + d / 2, 0.795, 0.295), bas: roule(-0.1, 52, 54, 24, 1, 0.24 + d / 2, 0.397, 0.385) },
    steps: [step("dos", 2, "La tête, puis le dos", null, "down"), step("bas", 2, "Puis le bassin", null, "down"), step("bas", 0.8, "Relâche la tête", null, "hold"), step("dos", 2, "Le bassin d'abord", null, "up"), step("haut", 2, "Puis le dos, la tête", null, "up")] }; }
  reg("Enroulement du dos, debout", jeff(0));
  reg("Enroulement du dos avec une charge", merge(jeff(0.05), { load: "both", loadKind: "dumbbell" }));

  /* 8. Soulever une valise d'une main */
  function valise(b) { return b
    ? { pelvis: { p: [0, 0.76, -0.18], r: [50, 0, 0] }, spine: [2, 0, 0], head: -18, L: { foot: { at: [0.13, 0, 0.12], yaw: 6 } }, R: { foot: { at: [-0.13, 0, 0.12], yaw: -6 } }, LA: { hand: { at: [0.335, 0.56, 0.16], pole: [0.8, 0, -1] } }, RA: hanche(-1) }
    : merge(STAND(0.13, 6), { pelvis: { p: [0, "auto", 0], r: [0, 0, 0], dy: -0.012 }, LA: { hand: { at: [0.345, 0.925, 0.04], pole: [0.8, 0, -1] } }, RA: hanche(-1) }); }
  reg("Soulever une valise d'une main", {
    camFlip: true,
    sides: "blocks", sideWord: "main", load: "L", loadKind: "kettlebell", camera: { yaw: 1.9, pitch: 0.12, dist: 4.1, ty: 0.75 }, start: "bas", thumb: "bas", rythme: "monte en 2 s, repose en 3 s",
    poses: { haut: valise(0), bas: valise(1) },
    steps: [step("haut", 2, "Pousse les hanches", null, "up"), step("haut", 0.8, "Reste bien droit", null, "hold"), step("bas", 3, "Repose lentement", null, "down")]
  });

  /* Exercices déjà présents dans les parcours du dos : même teinte sur le bas du dos */
  ["Chat-vache", "Extension couché sur les coudes", "Superman quadrupédique en gainage",
   "Charnière de hanche, fesses au mur", "Ramasser un objet en charnière de hanche", "Soulevé de terre avec deux sacs", "Marche du fermier sur place", "Marche avec une charge d'un seul côté", "Livre ouvert couché sur le côté"].forEach(function (n) {
    var d = KineAvatar._def(n); if (d && !d.zone) d.zone = { dos: true };
  });
  // Caméra tournée vers le dos quand il est caché ; cadrage qui garde la tête à l'image
  var CAM = { "Soulevé de terre avec deux sacs": { yaw: 1.95, ty: 0.86, dist: 4.2 }, "Ramasser un objet en charnière de hanche": { yaw: 1.95, ty: 0.86, dist: 4.2 }, "Side plank sur genoux": { tx: 0.12 }, "Planche latérale complète": { dist: 4 }, "Marche du fermier sur place": { yaw: 2.2 }, "Marche avec une charge d'un seul côté": { yaw: 2.4 },
    "Bascule du bassin couché": { tz: -0.12 }, "Respiration abdominale couché": { tz: -0.12 }, "Curl-up de McGill": { tz: -0.12 }, "Dead bug": { tz: 0 } };
  for (var c in CAM) { var dc = KineAvatar._def(c); if (dc) dc.camera = merge(dc.camera || {}, CAM[c]); }

  /* ── Fiches ── */
  function E(name, group, color, kit, reps, desc, cue, err, tip, stop) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: stop }; }
  var ARRET = "Arrêt si la douleur descend plus bas dans la jambe ou augmente. Si elle remonte vers le dos, c'est bon signe. Jambe qui perd de la force, trouble pour uriner ou zone de la selle endormie : urgences.";
  var F = [
    E("Glissement du bassin vers le mur", "dos", 1, ["un mur"], "10 répétitions, du côté montré par ton kiné",
      "Debout de profil au mur, le côté qui ne fait pas mal vers le mur. Pose l'avant-bras à plat sur le mur, coude à hauteur d'épaule. Tes pieds sont joints, à distance du mur. Ton autre main pousse doucement le bassin vers le mur, puis reviens.",
      "Le bassin glisse, les épaules ne bougent pas.", "On ne plie pas les genoux et on ne tourne pas le buste.",
      "Ton kiné vérifie d'abord que ce sens te soulage. Plus facile : fais un mouvement plus petit.", ARRET),
    E("Extension debout, mains sur les reins", "dos", 1, [], "10 répétitions",
      "Debout, pieds écartés comme les hanches, mains posées sur le bas du dos. Penche-toi doucement en arrière en t'appuyant sur tes mains, genoux tendus, puis redresse-toi.",
      "Tes mains servent de point d'appui.", "On ne plie pas les genoux pour aller plus loin.",
      "Pratique au travail, après être resté longtemps assis. Si l'équilibre est fragile, mets-toi devant une table.", ARRET),
    E("Jambes sur la chaise, dos au repos", "dos", 1, ["un tapis", "une chaise"], "2 minutes",
      "Allongé sur le dos, les mollets posés sur l'assise d'une chaise, genoux pliés. Pose les mains sur ton ventre. Inspire par le nez : le ventre se gonfle. Souffle lentement par la bouche.",
      "Le dos s'étale au sol, tout se relâche.", "On ne garde pas les cuisses contractées.",
      "Une position pour souffler quand le dos fait mal, pas pour y passer la journée : bouger reste le plus utile.", ARRET),
    E("S'affaisser puis se redresser, assis", "dos", 1, ["une chaise"], "10 répétitions",
      "Assis au milieu de la chaise, mains sur les cuisses. Laisse ton dos s'arrondir, puis grandis-toi en basculant le bassin vers l'avant jusqu'à creuser le bas du dos. Passe de l'un à l'autre en douceur.",
      "Le mouvement part du bassin.", "On ne tire pas les épaules en arrière à la place du bassin.",
      "Aucune des deux positions n'est mauvaise : c'est de changer qui fait du bien.", ARRET),
    E("Bascule du bassin sur un gros ballon", "dos", 1, ["un gros ballon"], "15 répétitions",
      "Assis sur un gros ballon, pieds à plat, mains sur les hanches. Rentre le bassin : le ballon roule un peu vers l'avant. Puis creuse le dos : il roule un peu vers l'arrière.",
      "Les pieds et la tête restent en place.", "On ne se balance pas avec les épaules.",
      "Cale le ballon contre un mur si tu manques d'équilibre.", ARRET),
    E("Se pencher en avant, assis", "dos", 1, ["une chaise"], "10 répétitions",
      "Assis, pieds écartés. Laisse tomber la tête, enroule le dos et descends les mains vers le sol, entre les jambes. Relâche la tête un instant, puis déroule le dos pour revenir.",
      "La tête part en premier et revient en dernier.", "On ne donne pas d'à-coup pour descendre plus bas.",
      "Pour retrouver confiance quand se pencher fait peur. Plus facile : pose les mains sur les tibias.", ARRET),
    E("Enroulement du dos, debout", "dos", 2, [], "8 répétitions",
      "Debout, jambes presque tendues. Enroule la tête, puis le haut du dos, puis le bas, les mains glissent vers les pieds. Pour remonter, le bassin part en premier et la tête arrive en dernier.",
      "Une vertèbre après l'autre.", "On ne bloque pas la respiration.",
      "Plus facile : la version assise. Descends seulement jusqu'où c'est confortable.", ARRET),
    E("Enroulement du dos avec une charge", "dos", 3, ["deux petits haltères ou bouteilles d'eau"], "3 × 6",
      "Le même enroulement, une charge légère dans chaque main. Descends en 4 secondes, laisse la charge t'étirer doucement, puis remonte en 4 secondes en déroulant le dos.",
      "Lent à la descente, lent à la montée.", "On n'ajoute pas de poids si le mouvement devient saccadé.",
      "À faire quand la version sans charge est confortable. Commence très léger, 1 à 2 kg par main, et augmente peu à peu.", ARRET),
    E("Soulever une valise d'une main", "dos", 2, ["une valise, un sac ou un kettlebell"], "3 × 8 par côté",
      "La charge est posée à côté de ton pied. Recule les fesses, plie un peu les genoux et attrape-la d'une main. Pousse dans le sol pour te relever, bien droit, puis repose-la lentement.",
      "Les épaules restent à la même hauteur.", "On ne se penche pas du côté de la charge.",
      "Le geste des courses et des voyages. Plus facile : pose la charge sur une marche.", ARRET)
  ];
  if (window.KineBiblio && KineBiblio.extend) KineBiblio.extend(F);
  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Glissement du bassin vers le mur": U("Le dos bouge dans le sens qui soulage : la douleur peut remonter de la jambe vers le dos.", ["Se redresser", "Marcher plus droit", "Calmer la jambe"]),
    "Extension debout, mains sur les reins": U("Le dos part dans l'autre sens après un long moment assis ou penché.", ["Après la voiture", "Pause au bureau", "Après le jardinage"]),
    "Jambes sur la chaise, dos au repos": U("Le dos est soutenu par le sol et les muscles se relâchent.", ["Calmer une crise", "Se détendre", "Souffler après le travail"]),
    "S'affaisser puis se redresser, assis": U("Le bas du dos retrouve ses deux sens de mouvement, sans forcer.", ["Rester assis plus longtemps", "Conduire", "Travailler au bureau"]),
    "Bascule du bassin sur un gros ballon": U("Le bassin apprend à bouger librement sous le dos.", ["S'asseoir", "Marcher plus souple", "Danser"]),
    "Se pencher en avant, assis": U("Le dos réapprend à s'arrondir sans crainte.", ["Mettre ses chaussettes", "Lacer ses chaussures", "Ramasser un objet"]),
    "Enroulement du dos, debout": U("Chaque étage du dos participe quand tu te penches.", ["Ramasser un objet", "Jardiner", "Vider le lave-vaisselle"]),
    "Enroulement du dos avec une charge": U("Le dos devient plus solide, même quand il est rond.", ["Porter un enfant", "Déménager", "Reprendre le sport"]),
    "Soulever une valise d'une main": U("Le dos et les côtés du ventre t'empêchent de pencher vers la charge.", ["Porter les courses", "Soulever une valise", "Prendre un pack d'eau"])
  };
  document.addEventListener("DOMContentLoaded", function () { if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k]; });
  // Sources vérifiées : essai, fiche d'hôpital ou étude sur le geste, dit tel quel
  var S = window.KineSources = window.KineSources || {};
  S["Glissement du bassin vers le mur"] = { t: "Exercices dans le sens qui soulage (dont le glissement latéral), essai de Long et coll., Spine, 2004", u: "https://pubmed.ncbi.nlm.nih.gov/15564907/" };
  S["Extension debout, mains sur les reins"] = { t: "Extension du tronc debout, méthode McKenzie, étude chez des patients lombalgiques", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10977435/" };
  S["Jambes sur la chaise, dos au repos"] = { t: "Position de repos, fiche patient des hôpitaux East Lancashire (NHS)", u: "https://elht.nhs.uk/services/integrated-msk-pain-and-rheumatology-service/back-pain" };
  S["S'affaisser puis se redresser, assis"] = { t: "Exercice « slouch-overcorrect » de la méthode McKenzie, protocole d'essai, BMC Musculoskeletal Disorders, 2005", u: "https://bmcmusculoskeletdisord.biomedcentral.com/articles/10.1186/1471-2474-6-50/tables/1" };
  S["Bascule du bassin sur un gros ballon"] = { t: "Programme sur gros ballon et lombalgie chronique, petit essai (36 patients), J Phys Ther Sci, 2013", u: "https://pubmed.ncbi.nlm.nih.gov/24259892/" };
  S["Se pencher en avant, assis"] = { t: "Flexion assise, fiche patient des hôpitaux East Lancashire (NHS)", u: "https://elht.nhs.uk/services/integrated-msk-pain-and-rheumatology-service/back-pain-general-mobility-exercises" };
  S["Enroulement du dos, debout"] = { t: "Flexion du dos debout, fiche patient de l'hôpital d'Ipswich (NHS)", u: "https://www.esneft.nhs.uk/?p=15791" };
  S["Enroulement du dos avec une charge"] = { t: "Dos rond en soulevant et mal de dos : pas de lien retrouvé (preuves de faible qualité), Saraceni et coll., JOSPT, 2020", u: "https://www.curtin.edu.au/news/media-release/curtin-study-prompts-re-think-of-lifting-with-a-straight-back/" };
  S["Soulever une valise d'une main"] = { t: "Charge portée d'un seul côté et muscles du tronc, Int J Exerc Sci, 2024", u: "https://pubmed.ncbi.nlm.nih.gov/38665162/" };
  window.KineLombaireEx = { names: F.map(function (f) { return f.name; }) };
})();
