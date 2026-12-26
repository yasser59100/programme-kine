/* ═══════════ KinéForce — lésion des ischio-jambiers : protocole d'Askling, ponts, élastique, gros ballon ═══════════
   Mouvements repérés en vidéo, redessinés avec Yass. Zone orange : arrière de la cuisse qui travaille. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, STAND = lib.STAND;
  var DOWN = lib.BRIDGE_DOWN, HANDS = lib.SUPINE_HANDS, ZONE = { leg: "work" }, VERT = "#2FD08A", BLEU = "#9FB4FF";
  var base = { sides: "blocks", sideWord: "jambe", camFlip: true, noIso: true, zone: ZONE };
  function reg(n, d) { KineAvatar.register(n, merge(base, d)); }
  function pied(x, z, o) { return { foot: merge({ at: [x, 0, z], yaw: 0, pole: [x, 1, 0] }, o || {}) }; }

  /* 1. Extender : cuisse tenue à la verticale, le genou se tend */
  var TIENT = { LA: { hand: { at: [0.2, 0.4, -0.1], pole: [1, -0.35, -0.2] }, prise: { u: 0.56, n: [0.95, 0, -0.3], f: [-0.35, 0, -0.95] } },
                RA: { hand: { at: [-0.05, 0.4, -0.1], pole: [-1, -0.35, -0.2] }, prise: { u: 0.56, n: [-0.95, 0, -0.3], f: [0.35, 0, -0.95] } } };
  function ext(k) { return merge(DOWN, TIENT, { head: 8, L: { ang: [98, 2, 0, k, 0] }, R: { ang: [-1, 4, 0, 1, 0] } }); }
  reg("Extension du genou, cuisse tenue", {
    rythme: "tends en 2 s, replie en 2 s",
    camera: { yaw: 1.2, pitch: 0.28, dist: 3.5, ty: 0.42, tz: 0.12 }, start: "plie", thumb: "tendu", poses: { plie: ext(95), tendu: ext(18) },
    steps: [step("tendu", 2.5, "Tends doucement", null, "up"), step("tendu", 0.6, "Juste avant la douleur", null, "hold"), step("plie", 2, "Replie", null, "down")]
  });

  /* 2. Balancé de jambe, main sur le dossier d'une chaise */
  var DOS = [-0.4365, 0.7885, 0.02, 0.0245, 0.1065, 0.25], APPUI = { hand: { at: [-0.4, 0.95, 0.03], pole: [-0.6, -0.5, -1] }, touche: { at: [-0.432, 0.8965, 0.03], n: [0, -1, 0], f: [-1, 0, 0.25], box: DOS } };
  function swing(h, k, tr) { return merge(STAND(0.1, 0), { spine: [tr, 0, 0], L: { ang: [h, 5, 0, k, 0] }, RA: APPUI, LA: { ang: [6 - h * 0.25, 9, 0, 14] } }); }
  reg("Balancé de jambe, main sur une chaise", {
    camera: { yaw: 1.8, pitch: 0.12, dist: 3.9, ty: 0.86 }, props: ["chair"], chair: { x: -0.99, z: 0.02, quart: 1 }, start: "arriere", thumb: "avant", rythme: "souple, sans à-coup",
    poses: { avant: swing(42, 6, 0), arriere: swing(-16, 14, 2) },
    steps: [step("avant", 0.9, "La jambe part devant", null, "up"), step("arriere", 0.9, "Puis derrière", null, "down")]
  });

  /* 3. Une jambe contre un montant de porte, l'autre descend tendue */
  function porte(h) { return merge(DOWN, { L: { ang: [80, 0, 0, 1, 0] }, R: { ang: [h, 2, 0, 1, 0] } }); }
  reg("Jambe au mur, l'autre descend tendue", {
    rythme: "descends en 3 s, remonte en 2 s",
    camera: { yaw: 1.3, pitch: 0.24, dist: 3.8, ty: 0.42, tz: 0.12 }, montant: [0.095, 0.294], start: "haut", thumb: "bas",
    poses: { haut: porte(80), bas: porte(8) },
    steps: [step("bas", 3, "L'autre descend", null, "down"), step("bas", 0.5, "Sans poser le talon", null, "hold"), step("haut", 2, "Remonte", null, "up")]
  });

  /* 4. Pont, les talons s'éloignent pas à pas */
  function pas(l, r, y, inc, t) { return merge(DOWN, { pelvis: { p: [0, y, -0.03], r: [-inc, 0, 0] }, head: t, L: pied(0.12, l, { lift: -22, pole: [0.15, 1, 0] }), R: pied(-0.12, r, { lift: -22, pole: [-0.15, 1, 0] }) }); }
  reg("Pont, les talons s'éloignent pas à pas", {
    sides: null, sideWord: null, zone: { leg: "both" }, camera: { yaw: 1.2, pitch: 0.3, dist: 3.7, ty: 0.25, tz: 0.2 }, start: "p0", thumb: "p2", rythme: "quatre petits pas, puis retour",
    poses: { p0: pas(0.74, 0.74, 0.3, 111, 21), g1: pas(0.82, 0.74, 0.3, 111, 21), p1: pas(0.82, 0.82, 0.298, 110.5, 20.5), g2: pas(0.9, 0.82, 0.294, 110, 20), p2: pas(0.9, 0.9, 0.29, 109, 19) },
    steps: [step("g1", 0.8, "Un petit pas", null, "up"), step("p1", 0.8, "Puis l'autre pied", null, "up"), step("g2", 0.8, "Encore un pas", null, "up"), step("p2", 0.8, "Puis l'autre pied", null, "up"), step("p2", 1, "Bassin haut", null, "hold"),
      step("g2", 0.8, "Reviens pas à pas", null, "down"), step("p1", 0.8, "Reviens pas à pas", null, "down"), step("g1", 0.8, "Reviens pas à pas", null, "down"), step("p0", 0.8, "Reviens pas à pas", null, "down")]
  });

  /* 5. Jambe tendue qui descend contre l'élastique */
  function tire(h) { return merge(DOWN, { L: { ang: [h, 3, 0, 3, 0] } }); }
  reg("Descente de jambe tendue à l'élastique", {
    rythme: "tire, puis retour en 3 s",
    bands: [["LA", [0.1, 0.62, -1.25]]], camera: { yaw: 1.2, pitch: 0.26, dist: 4.6, ty: 0.42, tz: -0.12 }, start: "haut", thumb: "bas",
    poses: { haut: tire(74), bas: tire(10) },
    steps: [step("bas", 1.6, "Tire vers le sol", null, "up"), step("bas", 0.8, "Tiens", null, "hold"), step("haut", 3, "Retour lent", null, "down")]
  });

  /* 6. Glider : le talon avant porte, le pied arrière glisse */
  var DOS2 = [-0.4065, 0.7885, -0.08, 0.0245, 0.1065, 0.25], TIEN2 = { hand: { at: [-0.37, 0.95, -0.08], pole: [-0.6, -0.5, -1] }, touche: { at: [-0.402, 0.8965, -0.08], n: [0, -1, 0], f: [-1, 0, 0.2], box: DOS2 } };
  function glisse(pz, py, inc, rz, lift) { return { glide: true, pelvis: { p: [0, py, pz], r: [inc, 0, 0] }, spine: [4, 0, 0], head: -4, L: { foot: { at: [0.1, 0, 0.12], yaw: 0, lift: -8 } }, R: { foot: { at: [-0.11, 0.009, rz], yaw: 0, lift: lift } }, RA: TIEN2, LA: { ang: [14 + inc, 10, 0, 18] } }; }
  reg("Glissé arrière, poids sur le talon avant", {
    rythme: "glisse en 4 s, reviens en 2 s",
    patin: true, camera: { yaw: 1.85, pitch: 0.14, dist: 3.7, ty: 0.78, tz: -0.18 }, props: ["chair"], chair: { x: -0.96, z: -0.08, quart: 1 }, start: "haut", thumb: "loin",
    poses: { haut: glisse(-0.03, 0.935, 3, 0.05, 6), loin: glisse(-0.25, 0.892, 17, -0.6, 42) },
    steps: [step("loin", 4, "Glisse loin derrière", null, "down"), step("loin", 0.5, "Juste avant la douleur", null, "hold"), step("haut", 2, "Reviens avec le bras", null, "up")]
  });

  /* 7. Leg curl couché, jambes alternées, à l'élastique */
  // Bras ouverts, posés au sol
  var SOUS = { LA: { hand: { at: [0.42, 0.06, 0.78], pole: [1, -0.3, -0.3] } }, RA: { hand: { at: [-0.42, 0.06, 0.78], pole: [-1, -0.3, -0.3] } } };
  function ventre(l, r) { return merge(lib.L3_PRONE, SOUS, { pelvis: { p: [0, 0.137, 0], r: [86.5, 0, 0] }, L: { ang: [0, 4, 0, l, -10] }, R: { ang: [0, 4, 0, r, -10] } }); }
  reg("Leg curl couché à l'élastique, jambes alternées", {
    sides: null, sideWord: null, zone: { leg: "both" }, bands: [["LA", [0.1, 0.12, -1.5]], ["RA", [-0.1, 0.12, -1.5]]], camera: { yaw: 1.25, pitch: 0.3, dist: 4.8, ty: 0.25, tz: -0.25 }, start: "g", thumb: "g", rythme: "rapide et léger",
    poses: { g: ventre(92, 24), d: ventre(24, 92) },
    steps: [step("d", 0.55, "Un talon vers la fesse", null, "up"), step("g", 0.55, "Puis l'autre", null, "up")]
  });

  // Bras allongés au sol, paumes vers le bas : les coudes ne passent pas sous le sol quand le bassin monte
  function auSol(x) { return { hand: { at: [x, 0.05, 0.05], pole: [x > 0 ? 1 : -1, 0.2, 0] }, touche: { at: [x, 0.001, 0.13], n: [0, -1, 0], f: [x * 0.6, 0, 1], box: [0, -0.05, 0, 3, 0.05, 3] } }; }
  var BRAS = { LA: auSol(0.33), RA: auSol(-0.33) };

  /* 8. Leg curl sur gros ballon, une jambe */
  function ballon(t, y, inc, tete, h, k) { return merge(BRAS, { glide: true, roule: t, pelvis: { p: [0, y, 0.09], r: [-inc, 0, 0] }, spine: [0, 0, 0], head: tete, L: { foot: { heelSlide: true, at: [0.1, 0.54, 1], yaw: 0, lift: t > 0.3 ? -30 : -72, pole: [0.1, 1, 0] } }, R: { ang: [h, 4, 0, k, 0] } }); }
  reg("Leg curl sur gros ballon, une jambe", {
    rythme: "ramène, puis repousse en 3 s",
    gymball: true, camFlip: "dos", camera: { yaw: 1.2, pitch: 0.24, dist: 3.8, ty: 0.38, tz: 0.28 }, start: "loin", thumb: "pres",
    poses: { loin: ballon(0, 0.345, 116, 26, 62, 70), pres: ballon(0.66, 0.375, 118, 28, 62, 70) },
    steps: [step("pres", 1.5, "Ramène le ballon", null, "up"), step("pres", 0.6, "Bassin haut", null, "hold"), step("loin", 3, "Repousse lentement", null, "down")]
  });

  /* 9. Pont, appuis alternés rapides */
  function alt(l, r) { return merge(DOWN, { glide: true, pelvis: { p: [0, 0.3, -0.03], r: [-111, 0, 0] }, head: 21, L: pied(0.12, 0.82, { at: [0.12, l, 0.82], lift: -18, pole: [0.15, 1, 0] }), R: pied(-0.12, 0.82, { at: [-0.12, r, 0.82], lift: -18, pole: [-0.15, 1, 0] }) }); }
  reg("Pont, appuis alternés rapides", {
    sides: null, sideWord: null, zone: { leg: "both" }, camera: { yaw: 1.2, pitch: 0.28, dist: 3.4, ty: 0.25, tz: 0.05 }, start: "g", thumb: "g", rythme: "rapide, bassin immobile",
    poses: { g: alt(0.17, 0), d: alt(0, 0.17) },
    steps: [step("d", 0.4, "Change d'appui, vite", null, "up"), step("g", 0.4, "Change d'appui, vite", null, "up")]
  });

  /* 10. Diver */
  reg("Plongeon sur une jambe", {
    rythme: "descends en 3 s, remonte en 2 s",
    camera: { yaw: 1.75, pitch: 0.1, dist: 4.7, ty: 0.85, tz: 0.08 }, start: "haut", thumb: "bas",
    poses: {
      haut: { pelvis: { p: [0.02, "auto", 0], r: [2, 0, 0], dy: -0.012 }, spine: [2, 0, 0], head: 0, L: { foot: { at: [0.09, 0, 0.12], yaw: 0 } }, R: { ang: [6, 2, 0, 40, 0] }, LA: { ang: [35, 6, 0, 30] }, RA: { ang: [35, 6, 0, 30] } },
      bas: { pelvis: { p: [0.03, "auto", -0.13], r: [74, 0, 0], dy: -0.018 }, spine: [2, 0, 0], head: -18, L: { foot: { at: [0.09, 0, 0.12], yaw: 0 } }, R: { ang: [-8, 2, 0, 85, 0] }, LA: { ang: [152, 6, 0, 8] }, RA: { ang: [152, 6, 0, 8] } } },
    steps: [step("bas", 3, "Plonge en avant", null, "down"), step("bas", 0.5, "Bassin à plat", null, "hold"), step("haut", 2, "Remonte", null, "up")]
  });

  /* 11. Pont sur une jambe, talon surélevé, montée rapide */
  // Les deux ponts déjà présents avec les talons sur une chaise : les coudes passaient sous le sol, les bras sont maintenant posés à plat
  ["Pont ischio-jambiers talons sur chaise", "Pont des ischios sur une jambe, talon sur la chaise", "Leg curl serviette au sol", "Leg curl serviette sur une jambe", "Leg curl serviette, retour en 5 secondes"].forEach(function (n) { var d = KineAvatar._def(n); if (d) for (var k in d.poses) d.poses[k] = merge(d.poses[k], BRAS); });
  var P1 = KineAvatar._def("Pont ischio-jambiers talons sur chaise");
  if (P1) reg("Pont sur une jambe, talon sur la chaise, montée rapide", {
    camFlip: "dos", camera: P1.camera, props: P1.props, chair: P1.chair, start: "down", thumb: "up", rythme: "monte vite, redescends en 3 s",
    poses: { down: merge(P1.poses.down, BRAS, { R: { ang: [70, 4, 0, 10, 0] } }), up: merge(P1.poses.up, BRAS, { R: { ang: [42, 4, 0, 0, 0] } }) },
    steps: [step("up", 0.45, "Monte vite", null, "up"), step("up", 0.4, "Tiens", null, "hold"), step("down", 3, "Descente lente", null, "down")]
  });

  /* 12. Nordic avec repoussée sur un banc */
  function banc(x, tk) { return { hand: { at: tk ? [x, 0.55, 0.72] : [x, 0.98, 0.3], pole: [x > 0 ? 1 : -1, tk ? 0.2 : -0.8, -0.6] }, touche: { tk: tk, at: [x, 0.452, 0.86], n: [0, -1, 0], f: [0, 0, 1], box: [0, 0.415, 0.93, 0.575, 0.035, 0.15] } }; }
  var N = KineAvatar._def("Nordic curl assisté");
  // Les Nordic déjà présents montrent eux aussi ce qui tient les chevilles
  ["Nordic curl assisté", "Nordic curl complet"].forEach(function (n) { var d = KineAvatar._def(n); if (d) d.cale = -0.36; });
  if (N) reg("Nordic curl avec repoussée sur un banc", {
    rythme: "freine en 3 s, repousse", cale: -0.36,
    sides: null, sideWord: null, zone: { leg: "both" }, camera: { yaw: 1.3, pitch: 0.12, dist: 3.9, ty: 0.55, tz: 0.35 }, props: ["bench"], bench: { x: 0, z: 0.93, along: "x" }, start: "up", thumb: "touche",
    poses: { up: merge(N.poses.up, { LA: banc(0.2, 0), RA: banc(-0.2, 0) }), touche: merge(N.poses.down, { pelvis: { p: [0, 0.384, 0.33], r: [48, 0, 0] }, LA: banc(0.2, 1), RA: banc(-0.2, 1) }) },
    steps: [step("touche", 3, "Descends en freinant", null, "down"), step("touche", 0.3, "Les mains touchent le banc", null, "hold"), step("up", 1, "Repousse et remonte", null, "up")]
  });

  /* ── Exercices déjà présents, repris dans le parcours « Lésion des ischios » : même teinte sur l'arrière de la cuisse, et la caméra du côté qui travaille ── */
  function teinte(leg, L, tour) {
    L.forEach(function (n) {
      var d = KineAvatar._def(n); if (!d) return;
      d.zone = { leg: leg };
      if (leg !== "both" && d.camera) { d.camFlip = tour || true; if (leg === "other") d.camera = merge(d.camera, { yaw: -d.camera.yaw }); }
    });
  }
  // Cadrage élargi : on voit la tête et le pied levé
  ["Leg curl serviette sur une jambe", "Leg curl serviette, retour en 5 secondes"].forEach(function (n) { var d = KineAvatar._def(n); if (d) d.camera = merge(d.camera, { dist: 4.7, ty: 0.42, tz: 0.02 }); });
  var GB = KineAvatar._def("Good morning au bâton"); if (GB) GB.camera = merge(GB.camera, { yaw: 1.2 });   // vu de côté, on voit la cuisse qui travaille
  teinte("both", ["Pont isométrique talons qui tirent", "Pont de hanche", "Charnière de hanche, fesses au mur", "Pont des ischios, talons loin", "Pont ischio-jambiers talons sur chaise", "Good morning debout", "Good morning au bâton", "Leg curl assis", "Leg curl assis, retour en 4 secondes", "Leg curl serviette au sol", "Soulevé de terre roumain avec charge", "Soulevé de terre roumain à la barre", "Nordic curl assisté", "Nordic curl complet"]);
  teinte("work", ["Talons-fesses debout", "Pont des ischios sur une jambe, talon sur la chaise"], "dos");
  teinte("work", ["Hip thrust sur une jambe", "Leg curl serviette sur une jambe", "Leg curl serviette, retour en 5 secondes"]);
  teinte("other", ["Contraction des ischios talon au sol", "Soulevé de terre roumain unipodal", "Soulevé de terre roumain unipodal lesté", "Pont fessier unilatéral"]);

  /* ── Fiches ── */
  function E(name, group, color, kit, reps, desc, cue, err, tip, stop) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: stop }; }
  var ARRET = "Arrêt si la douleur derrière la cuisse apparaît ou augmente : réduis l'amplitude, et parles-en à ton kiné si elle revient.";
  var F = [
    E("Extension du genou, cuisse tenue", "ischio", 1, ["un tapis"], "3 × 12 par jambe",
      "Allongé sur le dos, une jambe tendue au sol. Attrape l'autre cuisse à deux mains et garde-la à la verticale. Tends doucement le genou jusqu'à sentir une tension, juste avant la douleur, puis replie.",
      "La cuisse ne bouge pas, seul le genou se tend.", "On ne force pas pour tendre complètement.",
      "Un des premiers exercices après une lésion des ischios, quand ton kiné te donne le feu vert. Mouvement lent, sans à-coup.", ARRET),
    E("Balancé de jambe, main sur une chaise", "ischio", 1, ["une chaise"], "15 répétitions par jambe",
      "Debout, une main posée sur le dossier d'une chaise. Balance la jambe devant puis derrière, comme un pendule, sans forcer. Commence petit, puis agrandis peu à peu.",
      "Le buste reste droit et calme.", "On ne lance pas la jambe le plus haut possible.",
      "Redonne de la souplesse sans tirer. Plus facile : genou un peu plié.", ARRET),
    E("Jambe au mur, l'autre descend tendue", "ischio", 1, ["un tapis", "un encadrement de porte"], "10 répétitions par jambe",
      "Allongé sur le dos à côté d'un encadrement de porte, une jambe tendue posée contre le montant. L'autre jambe part de la même hauteur et descend lentement, tendue, dans l'ouverture. Arrête-toi avant de poser le talon, puis remonte.",
      "Les deux genoux restent tendus.", "Le bas du dos ne se creuse pas.",
      "Plus facile : éloigne un peu les fesses du mur.", ARRET),
    E("Pont, les talons s'éloignent pas à pas", "ischio", 2, ["un tapis"], "6 allers-retours",
      "Allongé sur le dos, genoux pliés, en appui sur les talons. Monte le bassin, puis avance les talons par petits pas, un pied après l'autre. Reviens de la même façon, bassin haut.",
      "Le bassin reste haut et ne bascule pas.", "On ne fait pas de grands pas.",
      "Plus tu vas loin, plus les ischios travaillent. Plus facile : deux pas seulement.", ARRET),
    E("Descente de jambe tendue à l'élastique", "ischio", 2, ["un tapis", "un élastique", "un point fixe"], "12 répétitions par jambe",
      "Allongé sur le dos, un élastique autour de la cheville, attaché derrière ta tête. Jambe levée et tendue, tire-la vers le sol contre l'élastique, tiens un instant, puis laisse-la remonter lentement en 3 secondes.",
      "Le genou reste tendu, le retour est lent.", "Le bas du dos ne décolle pas.",
      "Plus facile : élastique plus souple.", ARRET),
    E("Glissé arrière, poids sur le talon avant", "ischio", 3, ["une chaise", "une chaussette ou un disque de glisse"], "3 × 4 par jambe",
      "Debout, une main sur une chaise stable, tout le poids sur le talon de la jambe avant, genou à peine plié. L'autre pied glisse lentement loin derrière. Arrête-toi juste avant la douleur, puis reviens en tirant avec le bras.",
      "Le talon avant porte tout le poids.", "On ne remonte pas avec la jambe : c'est le bras qui aide.",
      "Exercice exigeant, à garder pour quand les deux premiers sont faciles. Plus facile : glisse moins loin.", ARRET),
    E("Leg curl couché à l'élastique, jambes alternées", "ischio", 2, ["un tapis", "un élastique", "un point fixe"], "3 × 20 secondes",
      "Allongé sur le ventre, un élastique autour de chaque cheville, attaché derrière tes pieds. Ramène un talon vers la fesse, puis l'autre, en rythme, sans à-coup.",
      "Le bassin reste posé au sol.", "On ne creuse pas le dos.",
      "Commence lentement, puis accélère. Plus facile : une jambe à la fois.", ARRET),
    E("Leg curl sur gros ballon, une jambe", "ischio", 3, ["un gros ballon", "un tapis"], "8 répétitions par jambe",
      "Allongé sur le dos, un talon posé sur un gros ballon, l'autre jambe levée, bassin haut. Ramène le ballon vers toi avec le talon, puis repousse-le lentement en 3 secondes.",
      "Le bassin reste haut tout du long.", "Le bassin ne descend pas quand le ballon revient.",
      "Plus facile : les deux talons sur le ballon.", ARRET),
    E("Pont, appuis alternés rapides", "ischio", 3, ["un tapis"], "3 × 15 secondes",
      "Allongé sur le dos, en appui sur les talons, bassin haut. Change de pied d'appui rapidement, comme de petits pas de course, sans que le bassin bouge.",
      "Pieds rapides, bassin immobile.", "On ne laisse pas tomber le bassin d'un côté.",
      "Prépare la reprise de la course. Plus facile : ralentis le rythme.", ARRET),
    E("Plongeon sur une jambe", "ischio", 2, [], "3 × 6 par jambe",
      "Debout sur une jambe, genou à peine plié. Penche le buste vers l'avant en tendant les bras loin devant, pendant que l'autre jambe, genou plié, monte derrière. Le bassin reste à plat. Remonte lentement.",
      "Le bassin reste bien à plat, comme une table.", "Le dos ne s'arrondit pas.",
      "Plus facile : descends moins bas, ou pose une main sur une chaise.", ARRET),
    E("Pont sur une jambe, talon sur la chaise, montée rapide", "ischio", 3, ["une chaise"], "3 × 8 par jambe",
      "Allongé sur le dos, un talon sur l'assise d'une chaise, l'autre jambe levée. Monte le bassin d'un coup, tiens un instant, puis redescends lentement en 3 secondes.",
      "On monte vite, on descend lentement.", "Le bassin ne tourne pas.",
      "À garder pour la fin, quand la version lente est facile et sans douleur.", ARRET),
    E("Nordic curl avec repoussée sur un banc", "ischio", 3, ["un coussin", "un banc", "un canapé pour bloquer les pieds"], "3 × 5",
      "À genoux sur un coussin, talons bloqués sous un canapé, un banc devant toi. Penche-toi vers l'avant en freinant avec l'arrière des cuisses. Quand tes mains touchent le banc, repousse-le pour remonter.",
      "Le corps reste droit des genoux aux épaules.", "On ne plie pas les hanches.",
      "Le banc rend le Nordic plus accessible. Plus dur : un banc plus bas.", ARRET)
  ];
  if (window.KineBiblio && KineBiblio.extend) KineBiblio.extend(F);
  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Extension du genou, cuisse tenue": U("L'arrière de la cuisse retrouve sa longueur en douceur, sans être étiré de force.", ["Marcher à grands pas", "Se pencher en avant", "Reprendre le sport"]),
    "Balancé de jambe, main sur une chaise": U("La hanche et la cuisse s'habituent de nouveau à bouger librement.", ["S'échauffer avant de courir", "Marcher plus à l'aise", "Taper dans un ballon"]),
    "Jambe au mur, l'autre descend tendue": U("Une jambe reste longue pendant que l'autre bouge : c'est ce qui se passe quand tu cours.", ["Allonger la foulée", "Monter les escaliers", "Se pencher sans tirer"]),
    "Pont, les talons s'éloignent pas à pas": U("Les ischios apprennent à tenir de plus en plus loin du corps.", ["Marcher vite", "Monter une côte", "Préparer la course"]),
    "Descente de jambe tendue à l'élastique": U("Les ischios ramènent la jambe vers l'arrière, comme à chaque foulée.", ["Courir", "Accélérer", "Sauter"]),
    "Glissé arrière, poids sur le talon avant": U("Les ischios freinent pendant qu'ils s'allongent : c'est là qu'ils doivent être solides.", ["Sprinter", "Freiner sa course", "Faire un grand pas"]),
    "Leg curl couché à l'élastique, jambes alternées": U("Les ischios plient le genou vite et légèrement, comme pendant la course.", ["Courir plus relâché", "Reprendre le sport", "Changer de rythme"]),
    "Leg curl sur gros ballon, une jambe": U("Les ischios plient le genou et tiennent le bassin en même temps.", ["Accélérer", "Monter une côte", "Sauter"]),
    "Pont, appuis alternés rapides": U("Les ischios apprennent à se contracter vite, un côté après l'autre.", ["Reprendre la course", "Partir vite", "Sports de ballon"]),
    "Plongeon sur une jambe": U("L'arrière de la cuisse freine le buste pendant que le bassin reste stable.", ["Ramasser un objet", "Courir", "Tenir sur une jambe"]),
    "Pont sur une jambe, talon sur la chaise, montée rapide": U("La hanche se tend vite et fort, comme au départ d'un sprint.", ["Démarrer vite", "Sauter", "Monter les escaliers deux par deux"]),
    "Nordic curl avec repoussée sur un banc": U("Les ischios freinent tout le poids du corps : ils deviennent plus résistants.", ["Sprinter", "Football, rugby, athlétisme", "Éviter une récidive"])
  };
  document.addEventListener("DOMContentLoaded", function () { if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k]; });
  var ASK = { t: "Protocole d'Askling, lésion aiguë des ischio-jambiers, Askling et coll., British Journal of Sports Medicine, 2013", u: "https://bjsm.bmj.com/content/47/15/953.long" };
  var S = window.KineSources = window.KineSources || {};
  S["Extension du genou, cuisse tenue"] = S["Plongeon sur une jambe"] = S["Glissé arrière, poids sur le talon avant"] = ASK;
  S["Nordic curl avec repoussée sur un banc"] = { t: "Études sur le Nordic curl classique, sans banc, van Dyk et coll., British Journal of Sports Medicine, 2019", u: "https://bjsm.bmj.com/content/53/21/1362.info" };
  // Sources vérifiées sur le texte des articles. Sans source directe : « Balancé de jambe » et « Pont, appuis alternés rapides »
  var SILD = "https://pmc.ncbi.nlm.nih.gov/articles/PMC3751188/";
  S["Pont, les talons s'éloignent pas à pas"] = { t: "Pont avec éloignement des talons, essai de Silder et coll., JOSPT, 2013", u: SILD };
  S["Pont sur une jambe, talon sur la chaise, montée rapide"] = { t: "Pont sur une jambe avec une chaise, de lent à rapide, essai de Silder et coll., JOSPT, 2013", u: SILD };
  S["Leg curl couché à l'élastique, jambes alternées"] = { t: "Leg curl à plat ventre avec élastique, une jambe à la fois, essai de Silder et coll., JOSPT, 2013", u: SILD };
  S["Leg curl sur gros ballon, une jambe"] = { t: "Leg curl sur gros ballon, programme de Schmitt et coll., Int J Sports Phys Ther, 2012", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3362981/" };
  S["Descente de jambe tendue à l'élastique"] = { t: "Tirage jambe tendue, guide de rééducation de Sanford Health, 2024 (protocole d'hôpital)", u: "https://www.sanfordhealth.org/-/media/org/files/medical-professionals/resources-and-education/proximal_mid-hamstring-strains-rehab-guideline.pdf" };
  S["Jambe au mur, l'autre descend tendue"] = { t: "Position de l'étirement dans une porte, fiche patient de MyHealth Alberta", u: "https://myhealth.alberta.ca/Health/aftercareinformation/pages/conditions.aspx?hwid=bo1577" };
  window.KineIschiosEx = { names: F.map(function (f) { return f.name; }) };
})();
