/* ═══════════ KinéForce — variantes lestées ou sur une marche (aine, ischios, épaule, coude) ═══════════
   Règle : une variante garde le même mouvement et les mêmes muscles que son exercice de base. Seule la difficulté change. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib || !KineAvatar.flux || !window.KineBiblio || !KineBiblio.extend) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, LISTE = [];
  function copie(o) { return typeof o === "function" ? o : Array.isArray(o) ? o.map(copie) : o && typeof o === "object" ? Object.keys(o).reduce(function (r, k) { r[k] = copie(o[k]); return r; }, {}) : o; }
  // Change une pose sans toucher au reste ; un membre passe d'un mode à l'autre (angles ou main posée) en étant remplacé
  function fond(a, b) { var r = copie(a || {}); Object.keys(b).forEach(function (k) { r[k] = r[k] && r[k].hand && b[k].hand ? merge(r[k], b[k]) : copie(b[k]); }); return r; }
  function deux(x, y, z, p, sp) { function f(s) { var h = { at: [s * x, y, z], pole: [s * p[0], p[1], p[2]] }; if (sp) h.sp = true; return { hand: h }; } return { LA: f(1), RA: f(-1) }; }
  // La main droite se referme sur la gauche, qui tient la charge : elle la suit exactement
  function saisie(o, f) { o.RA.fing = [30, 24, 14, -16, 22, 1, 0]; o.RA.hold = { p: [0, -0.056, -0.017], n: [0, 0, 1], f: f, gap: 0 }; o.RA.holdK = 1; return o; }
  var F1 = [-1, 0.6, 0], F2 = [-1, -0.45, 0], GOB = saisie(deux(0.12, 0.4, 0.31, [1, -0.7, -0.1], true), F1);   // charge tenue à deux mains devant la poitrine
  var KB = { load: "L", loadKind: "kettlebell" }, HA = { load: "L", loadKind: "dumbbell" }, HA2 = { load: "both", loadKind: "dumbbell" };
  /* v : nom, exercice de base, propriétés changées (def), poses, muscles et fiche. K : clés d'un mouvement continu */
  function va(n, base, o) {
    var B = KineAvatar._def(base), f = KineBiblio.find(base); if (!B || !f || KineAvatar.supports(n)) return;
    var d = copie(B); delete d.flux;
    for (var k in o.def || {}) { if (o.def[k] === null) delete d[k]; else d[k] = o.def[k]; }
    if (o.arc) { d.arc = o.arc(B.arc); d.poses = lib.arcs(d.arc, o.t); }
    if (o.poses) { var np = o.poses(d.poses); Object.keys(np).forEach(function (k) { d.poses[k] = fond(d.poses[k], np[k]); }); }
    if (o.bar) Object.keys(d.poses).forEach(function (k) { var h = d.poses[k].LA; h.tient = 13; h.out = 0.003; var q = d.poses[k].RA; if (q && q.hold) { q.hold.f = o.bar; if (o.paume) { q.hold.n = o.paume; q.hold.lift = 0.05; q.hold.p[2] -= 0.01; } } });   // les doigts se referment sur une barre fine
    if (o.neuf) d.poses = o.neuf;
    if (o.K) { d.poses = { x: o.K[0].p }; d.steps = [step("x", 1, "x", null, "up")]; d.start = "x"; }
    KineAvatar.register(n, d); if (o.K) KineAvatar.flux(n, o.K);
    LISTE.push({ n: n, base: base, o: o });
  }

  /* ═════ AINE ═════ */
  var MARCHE = { props: ["step"], stepAt: { x: -0.25, z: 0.05, along: "z" } };
  function monte(fl, ab, kn, an) { return { pelvis: { p: [-0.09, "auto", 0], r: [2, 0, 0] }, spine: [3, 0, 0], head: 0, R: { foot: { at: [-0.16, 0.18, 0.12], yaw: -2 } }, L: { ang: [fl, ab, 0, kn, an] }, LA: { ang: [4, 24, 0, 20] }, RA: { ang: [4, 24, 0, 20] } }; }
  va("Monter le genou sur une marche, cheville lestée", "Monter le genou contre l'élastique, debout", {
    def: Object.assign({ bands: null, lest: true, camera: { yaw: 0.95, pitch: 0.12, dist: 4.7, ty: 0.98 } }, MARCHE), poses: function () { return { bas: monte(-12, 7, 8, 0), haut: monte(88, 5, 94, 4) }; },
    g: "hanche", c: 3, kit: ["une marche solide", "un lest de cheville"], reps: "10 répétitions par jambe",
    desc: "Debout sur une marche, une jambe dans le vide, un lest à la cheville. Monte le genou à hauteur de hanche, tiens, puis redescends lentement, le pied sous le niveau de la marche.",
    cue: "Le dos reste droit et le bassin à plat.", err: "On ne se penche pas en arrière pour monter le genou.", tip: "Plus facile : sans lest, une main au mur. Plus dur : tiens 3 s en haut." });

  // Le bras du dessous reste posé au sol, sans le traverser (corrigé aussi sur l'exercice de base)
  var BRIQUE = { x: -0.2, z: 0.4 }, CAM_AC = { yaw: 0.05, pitch: 0.35, dist: 4.5, ty: 0.32, tx: 0.02 };
  var BRAS_SOL = ["down", "up"].reduce(function (r, k) { r[k] = { pelvis: { p: [0, 0.222, 0], r: [0, 0, -90] }, LA: { ang: [170, -15, 0, 6] }, R: { ang: [62, -11, 12, 90, 0] } }; return r; }, {}), AC = KineAvatar._def("Adduction couché sur le côté, jambe du dessous");
  if (AC) ["down", "up"].forEach(function (k) { AC.poses[k].pelvis = copie(BRAS_SOL[k].pelvis); AC.poses[k].LA = copie(BRAS_SOL[k].LA); AC.poses[k].R = copie(BRAS_SOL[k].R); });
  if (AC) { AC.props = ["brique"]; AC.brique = BRIQUE; AC.camera = Object.assign({}, CAM_AC); }
  va("Adduction couchée, cheville lestée", "Adduction couché sur le côté, jambe du dessous", {
    poses: function () { return BRAS_SOL; }, def: { lest: true }, g: "hanche", c: 3, kit: ["un tapis", "un lest de cheville", "une brique de yoga ou un coussin épais"], reps: "10 répétitions par jambe",
    desc: "Couché sur le côté, un lest à la cheville du dessous, la jambe du dessus pliée devant toi, le genou posé sur une brique. Monte la jambe du dessous tendue, tiens, puis redescends en 3 secondes.",
    cue: "La jambe reste tendue, le genou regarde devant.", err: "Le bassin ne roule pas en arrière.", tip: "Plus facile : sans lest. Plus dur : pose à peine le pied entre deux répétitions." });

  function cote(x, y, z, lean, fx, fy, yaw, B, lr) { return merge({ pelvis: { p: [x, y, z], r: [lean, 0, 0] }, spine: [lean * 0.5, 0, 0], head: -lean * 0.6, L: { foot: { at: [fx, fy, 0.12], yaw: yaw, sol: fy < 0.01, pole: [0.35, 0.05, 1] } }, R: { foot: { at: [-0.12, 0, 0.12], yaw: -5, lift: lr || 0, pole: [-0.12, 0.05, 1] } } }, B); }
  function br(l, r) { return { LA: { ang: [l, 30, 0, 40] }, RA: { ang: [r, 30, 0, 40] } }; }
  va("Grand pas de côté sur une marche", "Grand pas de côté, freine et repousse", {
    def: { props: ["step"], stepAt: { x: 0.74, z: 0.06, along: "z" }, camera: { yaw: 0.28, pitch: 0.14, dist: 5, ty: 0.7, tx: 0.32, keep: true } },
    K: [
      { p: cote(0, 0.86, -0.03, 10, 0.13, 0, 6, br(22, 22)), n: "pret", fin: "fin", d: 0.6, l: "Reviens au départ", k: "up" },
      { p: cote(0.1, 0.85, -0.05, 13, 0.34, 0.24, 9, br(10, 34)), d: 0.4 },
      { p: cote(0.26, 0.84, -0.08, 17, 0.62, 0.29, 13, br(24, 30)), d: 0.3 },
      { p: cote(0.38, 0.79, -0.12, 23, 0.72, 0.181, 14, br(38, 38)), d: 0.3 },
      { p: cote(0.45, 0.74, -0.17, 30, 0.72, 0.18, 14, br(48, 48)), n: "frein", d: 0.4, l: "Pose le pied, freine", k: "down" },
      { p: cote(0.45, 0.745, -0.165, 29, 0.72, 0.18, 14, br(47, 47)), n: "tenu", d: 0.6, l: "Stable une seconde", k: "hold" },
      { p: cote(0.3, 0.83, -0.1, 18, 0.64, 0.29, 12, br(20, 34)), d: 0.4, l: "Repousse", k: "up" },
      { p: cote(0.12, 0.85, -0.05, 12, 0.34, 0.24, 8, br(16, 30)), d: 0.3 }],
    g: "hanche", c: 3, kit: ["une marche solide et stable"], reps: "8 répétitions par jambe",
    desc: "Debout à côté d'une marche. Fais un grand pas sur le côté et pose tout le pied dessus, plie la jambe pour freiner, reste stable 1 s, puis repousse pour revenir.",
    cue: "Tout le pied est posé sur la marche.", err: "Le genou ne rentre pas vers l'intérieur.", tip: "Plus facile : une marche plus basse, ou au sol. Plus dur : plus vite, sans pause." });
  va("Grand pas de côté avec une kettlebell", "Grand pas de côté, freine et repousse", {
    def: KB, K: [
      { p: cote(0, 0.86, -0.03, 10, 0.13, 0, 6, GOB), n: "pret", fin: "fin", d: 0.65, l: "Reviens au départ", k: "up" },
      { p: cote(0.14, 0.82, -0.05, 14, 0.42, 0.1, 10, GOB), d: 0.4 },
      { p: cote(0.33, 0.77, -0.1, 19, 0.72, 0, 14, GOB), d: 0.36 },
      { p: cote(0.44, 0.69, -0.17, 27, 0.72, 0, 14, GOB), n: "frein", d: 0.45, l: "Grand pas, freine", k: "down" },
      { p: cote(0.44, 0.695, -0.165, 26, 0.72, 0, 14, GOB), n: "tenu", d: 0.7, l: "Stable une seconde", k: "hold" },
      { p: cote(0.3, 0.8, -0.09, 16, 0.6, 0.06, 10, GOB), d: 0.42, l: "Repousse", k: "up" },
      { p: cote(0.1, 0.85, -0.04, 11, 0.26, 0.08, 7, GOB), d: 0.3 }],
    g: "hanche", c: 3, kit: ["une kettlebell ou un haltère", "un espace dégagé"], reps: "8 répétitions par jambe", gear: "charge",
    desc: "Une kettlebell tenue à deux mains devant la poitrine. Fais un grand pas sur le côté, plie la jambe pour freiner, reste stable 1 s, puis repousse pour revenir.",
    cue: "La charge reste contre toi, le dos droit.", err: "Le buste ne part pas en avant avec la charge.", tip: "Plus facile : une charge légère, un pas plus court. Plus dur : une charge plus lourde." });

  va("Le squat du cosaque avec une kettlebell", "Le squat du cosaque", {
    def: Object.assign({ steps: [step("l", 2.5, "Assieds-toi sur une jambe", null, "down"), step("mid", 1.5, "Remonte au milieu", null, "up"), step("r", 2.5, "De l'autre côté", null, "down"), step("mid", 1.5, "Remonte au milieu", null, "up")] }, KB), poses: function () { return { mid: GOB, l: GOB, r: GOB }; }, g: "hanche", c: 3, kit: ["une kettlebell ou un haltère"], reps: "6 répétitions par côté", gear: "charge",
    desc: "Pieds très écartés, une kettlebell tenue devant la poitrine. Assieds-toi sur une jambe, l'autre reste tendue, pointe du pied vers le plafond. Remonte au milieu, puis change de côté.",
    cue: "Le talon de la jambe pliée reste au sol.", err: "On ne descend pas plus bas que ce que l'aine accepte.", tip: "Plus facile : descends moins bas, ou sans charge. La charge devant aide aussi à garder l'équilibre." });

  va("Genou au sol, le bassin glisse avec une kettlebell", "Genou au sol, le bassin glisse sur le côté", {
    def: KB, arc: function (A) { return function (x) { return merge(A(x), GOB); }; }, t: { droit: -0.02, cote: 0.3 },
    g: "mobilite", c: 3, kit: ["un tapis", "une kettlebell ou un haltère"], reps: "8 répétitions par jambe", gear: "charge",
    desc: "Un genou au sol, l'autre pied posé sur le côté, une kettlebell devant la poitrine. Glisse le bassin vers ce pied, buste droit, tiens 1 s, puis reviens.",
    cue: "Le poids t'aide à descendre, l'intérieur de la cuisse freine.", err: "Le buste ne penche pas sur le côté.", tip: "Plus facile : sans charge. Mets un coussin sous le genou." });

  function assis(t) { return merge({ pelvis: { p: [0, 0.13, -0.2], r: [-32, 0, 0] }, spine: [14, 0, t], head: 6, L: { foot: { at: [0.13, 0, 0.56], yaw: 4, pole: [0.05, 1, 0.3] } }, R: { foot: { at: [-0.13, 0, 0.56], yaw: -4, pole: [-0.05, 1, 0.3] } } }, saisie(deux(0.12, 0.45, 0.42, [1, -0.7, 0.2], true), F1)); }
  va("Tourner le buste assis, avec une kettlebell", "Tourner le buste contre l'élastique", {
    def: Object.assign({ bands: null, gripBand: null, sides: null, sideWord: null, labelSwap: null, arc: null, camera: { yaw: 0.5, pitch: 0.2, dist: 3.5, ty: 0.45 }, start: "face", thumb: "gauche",
      steps: [step("gauche", 1.3, "Tourne à gauche", null, "up"), step("gauche", 0.4, "Souffle", null, "hold"), step("droite", 2.2, "Puis à droite", null, "up"), step("droite", 0.4, "Souffle", null, "hold")] }, KB),
    neuf: { face: assis(0), gauche: assis(38), droite: assis(-38) },
    g: "gainage", c: 3, kit: ["un tapis", "une kettlebell ou une bouteille"], reps: "10 répétitions par côté", gear: "charge",
    desc: "Assis, genoux pliés, talons au sol, buste un peu en arrière, une kettlebell à deux mains devant toi. Tourne le buste d'un côté, puis de l'autre, sans te laisser tomber en arrière.",
    cue: "C'est le buste qui tourne, les bras suivent.", err: "Le dos ne s'arrondit pas.", tip: "Plus facile : sans charge. Plus dur : décolle les talons." });

  var POI = deux(0.2, 0.47, 0.25, [1, -0.9, 0], true);
  va("Abdos en diagonale avec deux haltères", "Abdos en diagonale, coude vers le genou", {
    def: HA2, poses: function () { return { pose: POI, croise: POI }; }, g: "gainage", c: 3, kit: ["un tapis", "deux haltères légers ou deux petites bouteilles"], reps: "10 répétitions par côté", gear: "charge",
    desc: "Allongé, genoux pliés, un haltère léger dans chaque main, contre la poitrine. Enroule le buste en diagonale vers le genou opposé, qui monte. Repose lentement, puis change de côté.",
    cue: "C'est le ventre qui tire, on souffle en montant.", err: "On ne donne pas d'élan avec les haltères.", tip: "Plus facile : sans haltères. Plus dur : tiens 3 s en haut." });
  va("Le couteau plié avec deux haltères", "Le couteau plié, ballon entre les genoux", {
    def: Object.assign({ tool: null, steps: [step("plie", 1.4, "Buste et genoux se rejoignent", null, "up"), step("plie", 0.6, "Souffle", null, "hold"), step("long", 2.4, "Allonge-toi lentement", null, "down")], camera: { yaw: 1.0, pitch: 0.28, dist: 4.5, ty: 0.36, tz: 0.02 }, zone: { leg: "both", m: ["flechisseurs_hanche"], ep: ["abdominaux"], cote: "both" } }, HA2), m: ["flechisseurs_hanche", "abdominaux"],
    poses: function () { return { plie: { LA: { ang: [68, 38, 0, 6] }, RA: { ang: [68, 38, 0, 6] } } }; },
    g: "gainage", c: 3, kit: ["un tapis", "deux haltères légers ou deux bouteilles"], reps: "8 répétitions", gear: "charge",
    desc: "Allongé, bras derrière la tête, un haltère léger dans chaque main. Rapproche en même temps le buste et les genoux, puis allonge-toi lentement.",
    cue: "On souffle en se pliant, on freine en s'allongeant.", err: "Le bas du dos ne se creuse pas quand tu t'allonges.", tip: "Plus facile : sans haltères, avec le ballon. Plus dur : freine le retour pendant 4 s." });

  function ski(h, x, y, z, lean, l, r, L) { return { pelvis: { p: [x, y + h, z], r: [lean, 0, 0] }, spine: [lean * 0.5, 0, 0], head: -lean * 0.7, R: { foot: { at: [h ? -0.16 : -0.09, h, 0.12], yaw: 0, pole: [0, 0.05, 1] } }, L: { ang: L }, LA: { ang: [l, h ? 30 : 38, 0, 34] }, RA: { ang: [r, h ? 30 : 38, 0, 34] } }; }
  function skiK(h, x, k) { return [
    { p: ski(h, x, 0.92, 0.02, 8, -30 * k, 48 * k, [50, 5, 0, h ? 24 : 50, 8]), n: "avant", fin: "fin", d: 0.85, l: "La jambe passe devant", k: "up" },
    { p: ski(h, x, 0.82, -0.04, 20, 14, 8, [12, 6, 0, h ? 34 : 62, 8]), d: 0.45 },
    { p: ski(h, x, 0.86, -0.02, 24, 62 * k, -36 * k, [-2, 6, 0, h ? 16 : 34, -10]), n: "arriere", d: 0.45, l: "Puis glisse derrière", k: "down" },
    { p: ski(h, x, 0.82, -0.04, 20, 14, 8, [12, 6, 0, h ? 34 : 62, 8]), d: 0.4 }]; }
  va("Ski de fond sur une marche", "Ski de fond sur une jambe", {
    def: Object.assign({ camera: { yaw: 0.95, pitch: 0.12, dist: 4.8, ty: 0.95 } }, MARCHE), K: skiK(0.18, -0.09, 1), g: "hanche", c: 3, kit: ["une marche solide et stable"], reps: "12 répétitions par jambe",
    desc: "Debout sur une jambe au bord d'une marche, l'autre jambe dans le vide. Elle balance d'avant en arrière, presque tendue, avec les bras, comme en ski de fond.",
    cue: "Le geste est plus grand, le genou d'appui reste au-dessus du pied.", err: "Le bassin ne tombe pas du côté de la jambe libre.", tip: "Plus facile : au sol, ou une main au mur. Reste près d'un appui." });
  va("Ski de fond avec deux haltères", "Ski de fond sur une jambe", {
    def: HA2, K: skiK(0, -0.05, 0.8), g: "hanche", c: 3, kit: ["deux haltères légers ou deux bouteilles"], reps: "12 répétitions par jambe", gear: "charge",
    desc: "Debout sur une jambe, un haltère léger dans chaque main. L'autre jambe balance d'avant en arrière avec les bras, comme en ski de fond.",
    cue: "Le buste reste solide pendant que les bras balancent.", err: "On ne se laisse pas entraîner par les haltères.", tip: "Plus facile : sans haltères. Plus dur : plus vite, en restant stable." });

  function passe(h, P, sp, tw, F, l, r) { return { pelvis: { p: [P[0], P[1] + h, P[2]], r: [P[3], 0, 0] }, spine: [sp, 0, tw], head: -sp * 0.6, R: { foot: { at: [-0.1, h, 0.12], yaw: -6, pole: [0, 0.05, 1] } }, L: { foot: { at: [F[0], F[1] + h, F[2]], yaw: F[3], lift: F[4], sol: false, pole: [0.45, 0.05, 1] } }, LA: { ang: [l, 38, 0, 24] }, RA: { ang: [r, 40, 0, 24] } }; }
  function passeK(h, v) { return [
    { p: passe(h, [-0.05, 0.89, 0.01, 2], 4, 0, [0.12, 0.07, 0.02, 20, 14], 4, 14), n: "pret", fin: "fin", d: 1.2 * v, l: "Reviens en équilibre", k: "down" },
    { p: passe(h, [-0.05, 0.875, 0.01, 6], 8, -9, [0.16, 0.24, -0.4, 44, 42], 34, -18), n: "arme", d: 0.85 * v, l: "Arme, pied ouvert", k: "down" },
    { p: passe(h, [-0.05, 0.868, 0.02, 3], 8, 3, [0.11, 0.075, 0.14, 58, 8], 4, 10), d: 0.42 * v },
    { p: passe(h, [-0.05, 0.89, 0.03, -3], 6, 12, [0.02, 0.24, 0.66, 56, -16], -20, 40), n: "passe", d: 0.42 * v, l: "Passe devant toi", k: "up" },
    { p: passe(h, [-0.05, 0.89, 0.03, -3], 6, 12, [0.022, 0.235, 0.65, 55, -15], -19, 39), n: "tenu", d: 0.7 * v, l: "Tiens l'équilibre", k: "hold" }]; }
  va("Passe de l'intérieur du pied, à l'élastique", "Passe de l'intérieur du pied, sans ballon", {
    def: { bands: [["LA", [0.3, 0.12, -1.45]]], camera: { yaw: 0.75, pitch: 0.14, dist: 4.7, ty: 0.86, tz: -0.12 } }, K: passeK(0, 1.4), g: "hanche", c: 3, kit: ["un élastique attaché derrière toi, au ras du sol"], reps: "10 répétitions par jambe", gear: "elastique",
    desc: "L'élastique autour de la cheville, attaché derrière toi. Arme la jambe, pied ouvert, puis passe-la devant toi contre l'élastique. Tiens l'équilibre, puis freine le retour.",
    cue: "On accélère vers l'avant, on freine vers l'arrière.", err: "Le genou d'appui ne rentre pas vers l'intérieur.", tip: "Plus facile : un élastique léger, une main sur une chaise. Plus dur : un élastique plus fort." });
  va("Passe de l'intérieur du pied, sur un coussin", "Passe de l'intérieur du pied, sans ballon", {
    def: { props: ["cushion"], cushion: { x: -0.1, z: 0.05 } }, K: passeK(0.08, 1.15), g: "hanche", c: 3, kit: ["un coussin ferme"], reps: "8 répétitions par jambe",
    desc: "Debout sur une jambe, sur un coussin ferme. Arme l'autre jambe en arrière, pied ouvert, puis passe-la devant toi. Tiens l'équilibre, puis reviens.",
    cue: "Regarde un point fixe devant toi.", err: "Le genou d'appui ne rentre pas vers l'intérieur.", tip: "Plus facile : au sol. Reste près d'un mur ou d'une chaise." });

  /* ═════ ARRIÈRE DE CUISSE ═════ */
  /* u : 0 en bas (charge entre les cuisses), 1 en haut (hauteur de poitrine). Les mains décrivent un arc autour des épaules : tout part des hanches */
  function swing(u) {
    var w = 1 - u, A = Math.PI / 180, le = 60 * w, y = 0.89 - 0.125 * w, z = 0.01 - 0.25 * w, sy = y + 0.53 * Math.cos(le * A), sz = z + 0.53 * Math.sin(le * A), f = (-16 + 94 * u) * A, m = saisie(deux(0.05, sy - 0.49 * Math.cos(f), sz + 0.49 * Math.sin(f), [1, 0, 0]), F2);
    return { pelvis: { p: [0, y, z], r: [le, 0, 0] }, spine: [2, 0, 0], head: -le * 0.45, L: { foot: { at: [0.25, 0, 0.12], yaw: 14, pole: [0.28, 0.05, 1] } }, R: { foot: { at: [-0.25, 0, 0.12], yaw: -14, pole: [-0.28, 0.05, 1] } }, LA: m.LA, RA: m.RA };
  }
  function swingK() {   // montée en 0,85 s, descente en 1,05 s, sans arrêt ni à-coup
    var K = [], N = 8, i, UP = 0.85, DN = 1.05;
    for (i = 0; i < N; i++) K.push({ p: swing((1 - Math.cos(Math.PI * i / N)) / 2), d: i ? UP / N : DN / N });
    for (i = 0; i < N; i++) K.push({ p: swing((1 + Math.cos(Math.PI * i / N)) / 2), d: i ? DN / N : UP / N });
    Object.assign(K[0], { n: "bas", fin: "fin", l: "Fesses en arrière", k: "down" }); Object.assign(K[N], { n: "haut", l: "Hanches en avant", k: "up" });
    return K;
  }
  va("Balancer une kettlebell à deux mains", "Soulevé de terre avec deux sacs", {
    def: Object.assign({ zone: { leg: "both", m: ["ischios", "fessiers"] }, noIso: true, thumb: "haut", camera: { yaw: 1.2, pitch: 0.12, dist: 4.4, ty: 0.86, tz: 0.12 } }, KB), m: ["ischios", "fessiers"],
    K: swingK(),
    g: "ischio", c: 3, kit: ["une kettlebell"], reps: "12 répétitions", gear: "charge",
    desc: "Debout, pieds écartés, la kettlebell tenue à deux mains. Recule les fesses, dos droit, la charge passe entre les cuisses. Puis pousse les hanches en avant d'un coup : elle monte à hauteur de poitrine.",
    cue: "Ce sont les hanches qui lancent, pas les bras.", err: "Le dos ne s'arrondit pas en bas.", tip: "Plus facile : commence par le soulevé de terre, lentement. À faire en fin de rééducation.",
    stop: "Arrêt si ça tire à l'arrière de la cuisse ou si le dos fait mal.",
    src: { t: "Balancé de kettlebell : activité musculaire de l'arrière de la cuisse mesurée, Zebis et coll., British Journal of Sports Medicine, 2013", u: "https://bjsm.bmj.com/content/bjsports/47/18/1192.full.pdf" }, use: { s: "L'arrière de la cuisse et les fessiers donnent de la vitesse aux hanches.", e: ["Sprinter", "Sauter", "Soulever une charge du sol"] } });
  va("Pont des ischios, talons sur une marche", "Pont des ischios, talons loin", {
    def: { props: ["step"], stepAt: { x: 0, z: 0.74 }, camera: { yaw: 1.3, pitch: 0.26, dist: 4.0, ty: 0.3, tz: 0.12, keep: true }, zone: { leg: "both", m: ["ischios", "fessiers"] } },
    poses: function () { var M = deux(0.34, 0.05, 0.06, [1, 0.4, 0]); function f(s) { return { foot: { at: [s * 0.13, 0.183, 0.68], yaw: 0, lift: -24, heelSlide: true, sol: false, pole: [s * 0.15, 1, 0] } }; } return { down: { L: f(1), R: f(-1), nuque: 34, LA: M.LA, RA: M.RA }, up: { L: f(1), R: f(-1), LA: M.LA, RA: M.RA, pelvis: { p: [0, 0.32, -0.045], r: [-116, 0, 0] }, nuque: 62, head: 26 } }; },
    g: "ischio", c: 2, kit: ["un tapis", "une marche solide"], reps: "10 répétitions",
    desc: "Allongé sur le dos, les talons posés sur une marche, genoux un peu pliés. Pousse dans les talons pour décoller les fesses, les épaules restent au sol. Tiens, puis redescends lentement.",
    cue: "On pousse dans les talons, pointes de pied levées.", err: "Le bas du dos ne se creuse pas en haut.", tip: "Plus facile : talons au sol. Plus dur : une seule jambe." });
  va("Glissé arrière avec une kettlebell", "Glissé arrière, poids sur le talon avant", {
    def: KB, poses: function () { return { haut: { LA: { ang: [6, 27, 0, 4] } }, loin: { LA: { ang: [22, 27, 0, 4] } } }; }, g: "ischio", c: 3, kit: ["une chaise", "une chaussette ou un disque de glisse", "une kettlebell ou un haltère"], reps: "6 répétitions par jambe", gear: "charge",
    desc: "Debout, une main sur une chaise, la charge dans l'autre main, tout le poids sur le talon avant. L'autre pied glisse lentement loin derrière. Arrête-toi juste avant la douleur, puis reviens.",
    cue: "Le genou avant reste à peine plié.", err: "On ne glisse pas plus loin que la limite de douleur.", tip: "Plus facile : sans charge. Augmente la charge avant d'aller plus vite." });
  function decale(y, z, lean, hy, hz) { return merge({ pelvis: { p: [0.03, y, z], r: [lean, 0, 0] }, spine: [lean ? 6 : 2, 0, 0], head: -lean * 0.35, L: { foot: { at: [0.11, 0, 0.14], yaw: 3, pole: [0.05, 0.05, 1] } }, R: { foot: { at: [-0.13, 0, -0.12], yaw: 0, lift: 34, pole: [-0.05, 0.05, 1] } } }, deux(0.39, hy, hz, [0.9, 0, -0.8])); }
  va("Soulevé de terre, un pied en appui derrière", "Soulevé de terre avec deux sacs", {
    def: Object.assign({ sides: "blocks", sideWord: "jambe", labelSwap: true, noIso: true, camera: { yaw: 1.25, dist: 4.3, ty: 0.86 }, zone: { leg: "work", m: ["ischios", "fessiers"] },
      steps: [step("down", 2.5, "Fesses en arrière", null, "down"), step("up", 1.8, "Remonte, pousse fort", null, "up")] }, HA2), m: ["ischios", "fessiers", "lombaires"],
    neuf: { up: decale(0.885, 0, 0, 0.9, 0.06), down: decale(0.79, -0.2, 54, 0.52, 0.17) },
    g: "ischio", c: 2, kit: ["deux haltères ou deux bouteilles"], reps: "8 répétitions par jambe", gear: "charge",
    desc: "Debout, un pied devant à plat, l'autre juste derrière sur la pointe pour l'équilibre. Une charge dans chaque main. Recule les fesses, dos droit, puis remonte en poussant dans le pied avant.",
    cue: "Presque tout le poids est sur la jambe avant.", err: "Le dos ne s'arrondit pas.", tip: "Plus facile : sans charge. C'est l'étape juste avant la version sur une jambe." });

  /* ═════ ÉPAULE ═════ */
  function penche(A) { return merge({ pelvis: { p: [0, 0.8, -0.16], r: [54, 0, 0] }, spine: [2, 0, 0], head: -14, L: { foot: { at: [0.14, 0, 0.12], yaw: 6 } }, R: { foot: { at: [-0.14, 0, 0.12], yaw: -6 } } }, A); }
  va("Haut les mains avec deux haltères", "Haut les mains à l'élastique", {
    def: Object.assign({ bands: null, gripBand: null, camera: { yaw: 0.8, pitch: 0.16, dist: 4.1, ty: 0.92, tz: 0.12 }, steps: [step("haut", 1.4, "Coudes pliés, mains hautes", null, "up"), step("haut", 1.2, "Omoplates serrées", null, "hold"), step("bas", 2.8, "Retour lent", null, "down")] }, HA2),
    neuf: { bas: penche(deux(0.38, 0.22, 0.46, [1, 0.1, 0.2], true)), haut: penche(deux(0.47, 0.56, 0.04, [0.6, -1, -0.35], true)) },
    g: "epaule", c: 3, kit: ["deux haltères légers ou deux petites bouteilles"], reps: "10 répétitions", gear: "charge",
    desc: "Penché en avant, dos plat, un haltère léger dans chaque main. Monte les coudes sur les côtés puis les mains à hauteur de tête, omoplates serrées. Reviens lentement.",
    cue: "Le dos reste plat, seuls les bras bougent.", err: "On ne hausse pas les épaules vers les oreilles.", tip: "Plus facile : sans charge. Commence léger : 0,5 à 1 kg suffit." });
  va("Diagonale vers le haut avec un haltère", "Diagonale vers le haut à l'élastique", {
    def: Object.assign({ bands: null }, HA), g: "epaule", c: 3, kit: ["un haltère léger ou une petite bouteille"], reps: "10 répétitions par bras", gear: "charge",
    desc: "La main part de la hanche opposée, un haltère léger dans la main. Monte-la en diagonale au-dessus de la tête, comme pour dégainer une épée. Reviens lentement.",
    cue: "Le geste est lent, sans élan.", err: "Le dos ne se cambre pas en haut.", tip: "Plus facile : sans charge, ou monte moins haut. Plus dur : freine le retour pendant 4 s." });
  va("La tondeuse avec une kettlebell", "Démarrer la tondeuse à l'élastique", {
    def: Object.assign({ bands: null, gripBand: null }, KB), poses: function () { return { bas: { LA: { hand: { at: [0.02, 0.63, 0.36] } } }, haut: { LA: { hand: { at: [0.39, 1.14, 0.14], pole: [0.6, -0.3, -1] } } } }; }, g: "epaule", c: 3, kit: ["une kettlebell ou un haltère"], reps: "10 répétitions par bras", gear: "charge",
    desc: "Penché, la charge dans la main, près du genou opposé. Tire comme pour démarrer une tondeuse : redresse-toi, tourne le buste et amène le coude en arrière. Reviens lentement.",
    cue: "Les jambes et le dos lancent, l'omoplate termine.", err: "On ne tire pas seulement avec le bras.", tip: "Plus facile : une charge légère. Plus dur : freine la descente pendant 4 s." });
  va("Lever le bras sur le côté, couché, avec un haltère", "Lever le bras sur le côté, couché", {
    def: { load: "R", loadKind: "dumbbell" }, g: "epaule", c: 3, kit: ["un tapis", "un haltère léger ou une petite bouteille"], reps: "8 répétitions par bras", gear: "charge",
    desc: "Allongé sur le côté, un haltère léger dans la main du dessus. Lève le coude plié, puis tends le bras vers le plafond. Reviens par le même chemin.",
    cue: "Le mouvement est lent, l'épaule reste loin de l'oreille.", err: "Le buste ne roule pas en arrière.", tip: "Plus facile : sans haltère. Commence léger : 0,5 à 1 kg suffit." });
  function pompe(y, z, r) { return { L: { foot: { at: [0.12, 0, 0.12], yaw: 0, lift: 70 } }, R: { foot: { at: [-0.12, 0, 0.12], yaw: 0, lift: 70 } }, pelvis: { p: [0, y, z], r: [r, 0, 0] }, spine: [0, 0, 0], head: 0, LA: { hand: { at: [0.24, 0.2, 1.4], pole: [0.6, 0.3, -0.7] } }, RA: { hand: { at: [-0.24, 0.2, 1.4], pole: [-0.6, 0.3, -0.7] } } }; }
  va("Pompes, mains sur une marche", "Pompes complètes", {
    def: { props: ["step"], stepAt: { x: 0, z: 1.44 } }, neuf: { up: pompe(0.52, 0.945, 64), down: pompe(0.355, 1.0, 75.5) },
    g: "poussee", c: 2, kit: ["une marche solide et stable"], reps: "10 répétitions",
    desc: "En planche, les mains sur une marche, un peu plus larges que les épaules. Descends la poitrine vers la marche, corps aligné, puis repousse.",
    cue: "Le corps reste droit, des talons à la tête.", err: "Le bassin ne tombe pas.", tip: "Plus facile : mains sur une table. Plus dur : mains au sol.",
    src: { t: "La pompe avec les omoplates poussées fait partie des 4 exercices de base pour les muscles de l'omoplate, Moseley et coll., 1992 (pas d'étude sur cette variante)", u: "https://pubmed.ncbi.nlm.nih.gov/1558238/" } });
  function genou(A) { return merge({ pelvis: { p: [0, 0.5, 0], r: [0, 0, 0] }, spine: [0, 0, 0], head: 0, L: { foot: { at: [0.13, 0, 0.42], yaw: 0 } }, R: { foot: { at: [-0.13, 0, -0.5], yaw: 0, lift: 75 } }, RA: { ang: [4, 18, 0, 14] } }, { LA: { hand: { at: A, pole: [0.8, -1, 0.1] } } }); }
  va("Pousser un haltère au plafond, un genou au sol", "Développé épaules assis", {
    def: Object.assign({ props: null, sides: "blocks", sideWord: "bras", camFlip: true, noIso: true, camera: { yaw: 0.6, pitch: 0.12, dist: 4.2, ty: 0.85 }, start: "bas", thumb: "haut", zone: { ep: ["deltoide_ant", "deltoide_moy", "triceps"], cote: "work" },
      steps: [step("haut", 1.6, "Pousse vers le plafond", null, "up"), step("haut", 0.8, "Tiens, ventre serré", null, "hold"), step("bas", 2.6, "Redescends lentement", null, "down")] }, HA),
    neuf: { bas: genou([0.42, 1.05, 0.14]), haut: genou([0.38, 1.52, 0.06]) }, m: ["deltoide_ant", "deltoide_moy", "triceps"],
    g: "epaule", c: 3, kit: ["un tapis", "un haltère ou une bouteille"], reps: "8 répétitions par bras", gear: "charge",
    desc: "Un genou au sol, un haltère à hauteur d'épaule. Pousse-le vers le plafond, tiens, puis redescends lentement. Le ventre reste serré.",
    cue: "Le bras finit à côté de l'oreille.", err: "Le dos ne se cambre pas pour finir le geste.", tip: "Plus facile : une charge légère, ou arrête-toi à hauteur des yeux.", src: { t: "Lever le bras avec une charge et pousser font partie des exercices de base pour l'omoplate, Moseley et coll., 1992 (pas d'étude sur cette variante)", u: "https://pubmed.ncbi.nlm.nih.gov/1558238/" } });

  /* ═════ COUDE ═════ */
  var COUDE = [-1, 0.15, 0.35], COUDE2 = [-1, -0.9, 0.4];
  // Le coude du bras qui aide s'écarte du buste au lieu d'y entrer, et la main au repos ne touche plus la cuisse (corrigé aussi sur les exercices de base)
  ["Excentrique du poignet avec une bouteille", "Excentrique du poignet paume vers le haut"].forEach(function (n) { var d = KineAvatar._def(n); if (d) Object.keys(d.poses).forEach(function (k) { var q = d.poses[k].RA; if (!q || !q.hand) return; q = d.poses[k].RA = copie(q); q.hand.pole = /haut/.test(n) ? COUDE2 : COUDE; if (!q.holdK) { q.hand.at[0] -= 0.06; q.hand.at[1] += 0.05; } }); });
  va("Excentrique du poignet avec un haltère", "Excentrique du poignet avec une bouteille", {
    def: { loadKind: "dumbbell", loadScale: [0.72, 0.72, 0.72] }, bar: [-0.8, -0.8, 0], g: "main", c: 3, kit: ["un haltère de 1 à 2 kg", "une chaise", "une table"], reps: "15 répétitions par poignet", gear: "charge",
    desc: "Assis, l'avant-bras sur la table, la main dans le vide, paume vers le bas. L'autre main aide à monter l'haltère. Lâche l'aide, puis laisse-le redescendre en 4 secondes.",
    cue: "C'est la descente lente qui soigne.", err: "L'avant-bras ne décolle pas de la table.", tip: "Plus facile : la bouteille à moitié pleine. Augmente de 0,5 kg quand 15 répétitions sont faciles." });
  va("Excentrique du poignet paume en haut, avec un haltère", "Excentrique du poignet paume vers le haut", {
    def: { loadKind: "dumbbell", loadScale: [0.72, 0.72, 0.72] }, bar: [1, -0.2, -0.45], paume: [0.45, 0, 1], g: "main", c: 3, kit: ["un haltère de 1 à 2 kg", "une chaise", "une table"], reps: "15 répétitions par poignet", gear: "charge",
    desc: "Assis, l'avant-bras sur la table, la main dans le vide, paume vers le plafond. L'autre main aide à monter l'haltère. Lâche l'aide, puis laisse-le redescendre en 4 secondes.",
    cue: "C'est la descente lente qui soigne.", err: "L'avant-bras ne décolle pas de la table.", tip: "Plus facile : la bouteille à moitié pleine. Augmente de 0,5 kg quand 15 répétitions sont faciles." });

  // Même prise à deux mains pour le goblet squat, déjà dans l'appli
  var GS = KineAvatar._def("Goblet squat");
  if (GS && GS.poses.up.LA.hand) ["up", "down"].forEach(function (k) { var p = GS.poses[k]; p.LA = copie(p.LA); p.LA.hand.at[0] = 0.12; p.RA = saisie({ RA: copie(p.RA) }, F1).RA; });

  /* ═════ FICHES, MUSCLES, SOURCES : reprises de l'exercice de base ═════ */
  KineBiblio.extend(LISTE.map(function (v) { var o = v.o, b = KineBiblio.find(v.base); return { name: v.n, group: o.g, color: o.c, kit: o.kit, repsLabel: o.reps, desc: o.desc, cue: o.cue, err: o.err, tip: o.tip, stop: o.stop || b.stop, gear: o.gear || undefined }; }));
  var S = window.KineSources = window.KineSources || {}, SUITE = "Renforcement progressif, avec une charge qui augmente : recommandation de l'American College of Sports Medicine (pas d'étude sur cette variante)";
  function finir() {
    LISTE.forEach(function (v) {
      var o = v.o, d = KineAvatar._def(v.n), b = KineAvatar._def(v.base), s = S[v.base];
      if (window.KineMuscles && KineMuscles.pose) KineMuscles.pose(v.n, o.m || KineMuscles.of(v.base) || []);
      if (d && !d.zone && b && b.zone) d.zone = copie(b.zone);
      if (!S[v.n]) S[v.n] = o.src || (s && { t: "Variante de « " + v.base + " ». " + s.t, u: s.u }) || { t: SUITE, u: "https://pubmed.ncbi.nlm.nih.gov/19204579/" };
      if (window.KineIdees && KineIdees.USAGE && !KineIdees.USAGE[v.n] && (o.use || KineIdees.USAGE[v.base])) KineIdees.USAGE[v.n] = o.use || KineIdees.USAGE[v.base];
    });
  }
  finir(); document.addEventListener("DOMContentLoaded", finir);
  window.KineVariantesEx = { names: LISTE.map(function (v) { return v.n; }), base: LISTE.reduce(function (r, v) { r[v.n] = v.base; return r; }, {}) };
})();
