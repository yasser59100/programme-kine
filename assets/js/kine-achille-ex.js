/* ═══════════ KinéForce — tendon d'Achille : charge tenue, renfo lourd et lent, ressort, retour à la course ═══════════
   Base : programme de Silbernagel et recommandation américaine 2024. Mouvements repérés en vidéo, redessinés avec Yass, mollet en rouge. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib || !KineAvatar.flux || !window.KineBiblio || !KineBiblio.extend) return;
  var lib = KineAvatar.lib, merge = lib.merge, step = lib.step, MOL = ["mollets"], KB = { load: "L", loadKind: "kettlebell" };
  function copie(o) { return typeof o === "function" ? o : Array.isArray(o) ? o.map(copie) : o && typeof o === "object" ? Object.keys(o).reduce(function (r, k) { r[k] = copie(o[k]); return r; }, {}) : o; }
  function reg(n, d) { if (!KineAvatar.supports(n)) KineAvatar.register(n, d); }
  function dyn(n, d, K) { if (KineAvatar.supports(n)) return; d.poses = { x: K[0].p }; d.steps = [step("x", 1, "x", null, "up")]; d.start = "x"; reg(n, d); KineAvatar.flux(n, K); }
  function hanche(s) { return { hand: { at: [s * 0.26, 0.97, -0.02], pole: [s, -0.1, -0.7] }, touche: { peau: { x: s * 0.186, y: 0.085, z: 0.0 }, h: 0.004, f: [-s * 0.25, -0.1, 1], k: 0 }, fing: [6, 8, 6, -6, 6, 4, 0] }; }
  function cuisse(s) { return { hand: { at: [s * 0.17, 0.7, -0.06], pole: [s, -0.1, -0.3] }, touche: { peau: { j: s > 0 ? "L" : "R", u: 0.45, a: 0 }, h: 0.004, monde: 1, f: [0, 0, 1], k: 0 }, fing: [10, 12, 8, -20, 8, 4, 0] }; }
  var HANCHES = { LA: hanche(1), RA: hanche(-1) }, MUR = lib.WALL_HANDS, PLI = { foot: { at: [0.1, 0.25, -0.26], yaw: 0, lift: 62, sol: false, pole: [0, -0.2, 1] } }, PEND = { ang: [3, 15, 0, 6] };
  function pied(x, z, l, y) { return { foot: { at: [x, y || 0, z], yaw: 0, lift: l || 0 } }; }
  function debout(y, z, lean) { return { pelvis: { p: [0, y, z || 0], r: [lean || 0, 0, 0] }, spine: [2, 0, 0], head: 0 }; }
  function Z(q, l) { return { leg: q, m: MOL.concat(l || []) }; }

  /* ═════ CALMER, SANS BOUGER OU PRESQUE ═════ */
  /* 1. Assis au sol, l'élastique passe sous l'avant du pied : la pointe pousse */
  function elast(l) { return { pelvis: { p: [0, 0.13, -0.18], r: [-6, 0, 0] }, spine: [10, 0, 0], head: 4, L: { foot: { at: [0.1, 0.004, 0.73], yaw: 0, lift: l, heelSlide: true, sol: false, pole: [0, 1, 0.1] } }, R: { foot: { at: [-0.32, 0, 0.52], yaw: -24, pole: [-0.5, 1, 0.2] } }, LA: { hand: { at: [0.1, 0.42, 0.06], pole: [1, -0.6, -0.3] } }, RA: { hand: { at: [-0.02, 0.42, 0.06], pole: [-1, -0.6, -0.3] } } }; }
  reg("Pousser la pointe du pied dans l'élastique", {
    sides: "blocks", sideWord: "pied", noIso: true, gripBand: true, bands: [["LF", "LH"], ["LF", "RH"]], camera: { yaw: 1.35, pitch: 0.14, dist: 3.1, ty: 0.34, tz: 0.16 }, zone: Z("work"), start: "loin", thumb: "pointe",
    poses: { loin: elast(-86), pointe: elast(-44) },
    steps: [step("pointe", 1.5, "Pousse la pointe", null, "up"), step("pointe", 1, "Tiens", null, "hold"), step("loin", 3, "Retour lent, freine", null, "down")]
  });

  /* 2. Assis, une charge sur le genou, le talon reste en l'air */
  function assis(l, h) {
    var o = { pelvis: { p: [0, 0.53, -0.36], r: [0, 0, 0] }, spine: [8, 0, 0], head: -4, L: pied(0.13, 0.12, l), R: pied(-0.15, 0.14, 0), LA: { hand: { at: [0.21, h, 0.02], pole: [1, -0.4, -0.3] } }, RA: cuisse(-1) };
    return o;
  }
  reg("Talon tenu en l'air, une charge sur le genou", Object.assign({
    sides: "blocks", sideWord: "jambe", noIso: true, timed: { byWeek: [20, 30, 40, 45] }, props: ["chair"], camera: { yaw: 1.3, pitch: 0.1, dist: 3.4, ty: 0.7, tz: -0.04, keep: true }, zone: Z("work"), start: "pret", thumb: "hold",
    holdSay: { L: "Tiens le talon haut, sans trembler", R: "Tiens le talon haut" }, poses: { pret: assis(2, 0.8), hold: assis(32, 0.84) }
  }, KB));

  /* 3. Deux pieds pour monter, un seul pour descendre */
  function mur(L, R, y) { return merge({ pelvis: { p: [0, "auto", 0], r: [0, 0, 0] }, spine: [2, 0, 0], head: 0, L: L, R: R }, MUR); }
  reg("Monter à deux pieds, redescendre sur un", {
    sides: "blocks", sideWord: "jambe", labelSwap: true, noIso: true, props: ["wall"], camera: { yaw: -2.15, pitch: 0.12, dist: 2.7, ty: 0.48, keep: true }, zone: { leg: "other", m: MOL }, start: "bas", thumb: "un",
    poses: { bas: mur(pied(0.09, 0.12), pied(-0.09, 0.12)), haut: mur(pied(0.09, 0.12, 26), pied(-0.09, 0.12, 26)), un: mur(PLI, pied(-0.09, 0.12, 26)), seul: mur(PLI, pied(-0.09, 0.12, 0)) },
    steps: [step("haut", 1.4, "Monte à deux pieds", null, "up"), step("un", 0.8, "Lève un pied", null, "hold"), step("seul", 4, "Descends en 4 s", null, "down"), step("bas", 0.7, "Repose le pied", null, "down")]
  });

  /* 4. Cale sous les talons : le tendon n'est jamais étiré (douleur sur l'os du talon) */
  function cale(l) { return mur(pied(0.09, 0.12, l), pied(-0.09, 0.12, l)); }
  reg("Élévation des talons, une cale sous les talons", {
    noIso: true, props: ["wall", "planche"], planche: { x: 0, z: -0.075, w: 0.4, h: 0.028 }, camera: { yaw: 2.1, pitch: 0.14, dist: 2.5, ty: 0.44, keep: true }, zone: Z("both"), start: "bas", thumb: "haut",
    poses: { bas: cale(8), haut: cale(27) },
    steps: [step("haut", 2, "Monte sur la pointe", null, "up"), step("haut", 1, "Tiens", null, "hold"), step("bas", 3, "Pose les talons sur la cale", null, "down")]
  });

  /* 5. Ballon entre les chevilles : les talons montent bien droit */
  function balle(x, l) { return mur(pied(x, 0.12, l), pied(-x, 0.12, l)); }
  reg("Talons levés, ballon entre les chevilles", {
    noIso: true, tool: "ballAnkles", props: ["wall"], camera: { yaw: 2.45, pitch: 0.12, dist: 2.5, ty: 0.44, keep: true }, zone: Z("both"), start: "bas", thumb: "haut",
    poses: { bas: balle(0.155, 0), haut: balle(0.15, 26) },
    steps: [step("haut", 2, "Serre et monte", null, "up"), step("haut", 2, "Tiens, serre le ballon", null, "hold"), step("bas", 3, "Descends lentement", null, "down")]
  });

  /* ═════ RENFORCER ═════ */
  /* 6 et 7. Fente tenue, le talon avant décolle : le mollet profond travaille */
  function fente(y, l, B) { return merge({ pelvis: { p: [0, y, 0.06], r: [3, 0, 0] }, spine: [2, 0, 0], head: 0, L: { foot: { at: [0.1, 0, 0.44], yaw: 0, lift: l, pole: [0, 0.05, 1] } }, R: { foot: { at: [-0.1, 0, -0.42], yaw: 0, lift: 50, pole: [0, -0.4, 1] } } }, B); }
  function fenteT(B, x) { return Object.assign({ sides: "blocks", sideWord: "jambe", noIso: true, timed: { byWeek: [20, 30, 30, 45] }, camera: { yaw: 1.3, pitch: 0.08, dist: 4, ty: 0.86, tz: 0.02, keep: true }, zone: Z("work"), start: "pret", thumb: "hold", holdSay: { L: "Tiens, le talon avant reste décollé", R: "Tiens, le talon avant reste décollé" }, poses: { pret: fente(0.8, 0, B), hold: fente(0.67, 24, B) } }, x); }
  reg("Fente tenue, talon avant décollé", fenteT(HANCHES));
  reg("Fente tenue, talon décollé, avec deux haltères", fenteT({ LA: { ang: [3, 19, 0, 6] }, RA: { ang: [3, 19, 0, 6] } }, { load: "both", loadKind: "dumbbell" }));

  /* 8. Marche lente, genoux pliés, talons décollés */
  function pas(zl, yl, ll, zr, yr, lr, y, a) { return { pelvis: { p: [0, y, 0], r: [10, 0, 0] }, spine: [5, 0, 0], head: -8, L: { foot: { at: [0.1, yl, zl], yaw: 2, lift: ll, pole: [0.05, 0.05, 1] } }, R: { foot: { at: [-0.1, yr, zr], yaw: -2, lift: lr, pole: [-0.05, 0.05, 1] } }, LA: { ang: [12 - a, 16, 0, 40] }, RA: { ang: [12 + a, 16, 0, 40] } }; }
  dyn("Marche genoux pliés, talons décollés", { timed: { seconds: 40 }, camera: { yaw: 1.2, pitch: 0.12, dist: 4.4, ty: 0.75, tz: 0.08 }, zone: Z("both", ["quadriceps"]), thumb: "a" }, [
    { p: pas(0.36, 0, 22, -0.08, 0, 34, 0.75, 22), n: "a", fin: "fin", d: 0.55, l: "Avance l'autre pied", k: "down" },
    { p: pas(0.14, 0, 24, 0.12, 0.075, 26, 0.765, 0), d: 0.55 },
    { p: pas(-0.08, 0, 34, 0.36, 0, 22, 0.75, -22), n: "b", d: 0.55, l: "Un pied, talons hauts", k: "up" },
    { p: pas(0.12, 0.075, 26, 0.14, 0, 24, 0.765, 0), d: 0.55 }
  ]);

  /* 9 et 10. Variantes lestées, au sol : une main au mur, la charge dans l'autre */
  function charge(n, base, kind, cam) {
    var B = KineAvatar._def(base); if (!B || KineAvatar.supports(n)) return; var d = copie(B);
    Object.keys(d.poses).forEach(function (k) { d.poses[k].RA = copie(PEND); if (d.poses[k].R.foot.lift) d.poses[k].R.foot.lift = 26; if (typeof d.poses[k].pelvis.p[1] === "number" && d.poses[k].R.foot.lift) d.poses[k].pelvis.p[1] += 0.014; });
    delete d.support; d.load = "R"; d.loadKind = kind; d.zone = { leg: "other", m: MOL }; d.noIso = true; d.camera = Object.assign({}, d.camera, { yaw: -2.05, dist: 2.8, pitch: 0.12, ty: 0.52, tz: 0, keep: true }, cam || {});
    d.steps = [step("up", 3, "Monte en 3 s", null, "up"), step("up", 1, "Tiens en haut", null, "hold"), step("down", 3, "Descends en 3 s", null, "down")];
    KineAvatar.register(n, d);
  }
  charge("Élévation du talon sur une jambe, avec un haltère", "Élévation des talons unipodale", "dumbbell");
  charge("Élévation du talon genou plié, avec une kettlebell", "Élévation du talon sur une jambe, genou plié", "kettlebell");

  /* 11. Montée de marche terminée sur la pointe du pied */
  function marche(P, sp, l, R, a, b) { return { pelvis: { p: P.slice(0, 3), r: [P[3], 0, 0] }, spine: [sp, 0, 0], head: -sp * 1.2, L: { foot: { at: [0.1, 0.18, 0.44], yaw: 0, lift: l, stepToe: 0 } }, R: { foot: { at: [-0.1, R[0], R[1]], yaw: 0, lift: R[2], sol: false } }, LA: { ang: [a, 18, 0, 70] }, RA: { ang: [b, 18, 0, 70] } }; }
  dyn("Montée de marche, finis sur la pointe", { sides: "blocks", sideWord: "jambe", props: ["step"], stepAt: { z: 0.35 }, camera: { yaw: 1.2, dist: 4.7, ty: 0.98, tz: 0.12 }, zone: Z("work", ["quadriceps"]), thumb: "haut" }, [
    { p: marche([0, 0.905, 0.02, 14], 7, 0, [0, -0.06, 0], 26, -24), n: "bas", fin: "fin", d: 0.7, l: "Repose le pied", k: "down" },
    { p: marche([0.05, 1.08, 0.24, 6], 3, 4, [0.3, 0.24, 30], 4, 6), d: 0.55 },
    { p: marche([0.075, 1.195, 0.31, 1], 1, 30, [0.7, 0.58, 12], -24, 44), n: "haut", d: 0.5, l: "Monte sur la pointe", k: "up" },
    { p: marche([0.075, 1.193, 0.31, 1], 1, 29.5, [0.69, 0.58, 12], -22, 42), n: "tenu", d: 1, l: "Tiens en équilibre", k: "hold" },
    { p: marche([0.05, 1.08, 0.24, 6], 3, 2, [0.3, 0.24, 30], 4, 6), d: 0.7 }
  ]);

  /* ═════ RESSORT ET COURSE ═════ */
  /* 12 et 13. Rebonds rapides : les talons montent et redescendent vite, sans décoller du sol */
  function reb(y, l, un) { return merge({ pelvis: { p: [un ? -0.03 : 0, y, 0], r: [2, 0, 0] }, spine: [2, 0, 0], head: 0, L: un ? copie(PLI) : pied(0.09, 0.12, l), R: pied(-0.09, 0.12, l) }, MUR); }
  function rebonds(n, un, dn, up) {
    dyn(n, { sides: un ? "blocks" : undefined, sideWord: un ? "jambe" : undefined, labelSwap: un ? true : undefined, props: ["wall"], camera: { yaw: un ? -2.15 : 2.15, pitch: 0.12, dist: 2.7, ty: 0.48, keep: true }, zone: un ? { leg: "other", m: MOL } : Z("both"), thumb: "haut" }, [
      { p: reb(0.938, 2, un), n: "bas", fin: "fin", d: dn, l: "Frôle le sol", k: "down" },
      { p: reb(0.985, 30, un), n: "haut", d: up, l: "Remonte vite", k: "up" }]);
  }
  rebonds("Rebonds rapides sur la pointe des pieds", false, 0.42, 0.34);
  rebonds("Rebonds rapides sur la pointe d'un pied", true, 0.46, 0.38);

  /* 14. Pas sautés, genou haut */
  function saute(s, y, l, fl, a, lean) { var o = { pelvis: { p: [s * 0.03, y, 0], r: [lean, 0, 0] }, spine: [lean * 0.6, 0, 0], head: -lean * 0.6 }, S = s > 0 ? "L" : "R", W = s > 0 ? "R" : "L"; o[S] = pied(s * 0.09, 0.12, l); o[W] = pied(-s * 0.09, 0.12 + 0.3 * fl, 8 + 6 * fl, 0.02 + 0.44 * fl); o[W].foot.sol = false; o[W].foot.pole = [-s * 0.05, 0.05, 1]; o[S].foot.pole = [s * 0.05, 0.05, 1]; o[S + "A"] = { ang: [10 + a, 15, 0, 80] }; o[W + "A"] = { ang: [10 - a, 15, 0, 80] }; return o; }
  dyn("Pas sautés, genou haut", { timed: { seconds: 30 }, camera: { yaw: 1.15, dist: 4.5, ty: 0.95 }, zone: Z("both"), thumb: "airL" }, [
    { p: saute(1, 0.9, 6, 0.35, 10, 5), n: "a", fin: "fin", l: "Change de jambe", k: "down", d: 0.2 },
    { p: saute(1, 0.965, 42, 0.95, 30, 1), d: 0.23 },
    { p: saute(1, 0.95, 24, 0.85, 28, 2), vol: 0.045, air: { n: "airL", l: "Petit saut, genou haut" } },
    { p: saute(1, 0.905, 8, 0.3, 8, 4), d: 0.16 },
    { p: saute(-1, 0.9, 6, 0.35, 10, 5), n: "b", l: "Change de jambe", k: "down", d: 0.2 },
    { p: saute(-1, 0.965, 42, 0.95, 30, 1), d: 0.23 },
    { p: saute(-1, 0.95, 24, 0.85, 28, 2), vol: 0.045, air: { n: "airR", l: "Petit saut, genou haut" } },
    { p: saute(-1, 0.905, 8, 0.3, 8, 4), d: 0.16 }
  ]);

  /* 15. Petits pas rapides sur la marche */
  function touche(s, y, k) { var o = { pelvis: { p: [0, y, 0.02], r: [7, 0, 0] }, spine: [4, 0, 0], head: -6 }, S = s > 0 ? "L" : "R", W = s > 0 ? "R" : "L"; function f(q, u) { return { foot: { at: [q * 0.1, u ? 0.18 + 0.07 * k : 0 + 0.13 * k, u ? 0.34 - 0.08 * k : 0.06 + 0.1 * k], yaw: 0, lift: 16 + 10 * k, sol: false } }; } o[S] = f(s, true); o[W] = f(-s, false); o[S + "A"] = { ang: [13 - 15 * (1 - k), 15, 0, 78] }; o[W + "A"] = { ang: [13 + 15 * (1 - k), 15, 0, 78] }; return o; }
  dyn("Petits pas rapides sur la marche", { timed: { seconds: 20 }, props: ["step"], stepAt: { z: 0.44 }, camera: { yaw: 1.15, dist: 4.6, ty: 0.85, tz: 0.1 }, zone: Z("both"), thumb: "g" }, [
    { p: touche(1, 0.925, 0), n: "g", fin: "fin", d: 0.2, l: "Change vite de pied", k: "down" },
    { p: touche(1, 0.96, 1), d: 0.17 }, { p: touche(-1, 0.96, 1), d: 0.17 },
    { p: touche(-1, 0.925, 0), n: "d", d: 0.2, l: "Touche la marche", k: "up" },
    { p: touche(-1, 0.96, 1), d: 0.17 }, { p: touche(1, 0.96, 1), d: 0.17 }
  ]);

  /* ═════ FICHES ═════ */
  var STOP = "Une gêne jusqu'à 5 sur 10 est acceptée si elle est repartie le lendemain matin. Au-delà, arrête et allège la prochaine séance.", MURK = ["un mur"];
  function E(name, group, color, kit, reps, desc, cue, err, tip, stop, gear) { return { name: name, group: group, color: color, kit: kit, repsLabel: reps, desc: desc, cue: cue, err: err, tip: tip, stop: stop || STOP, gear: gear }; }
  var F = [
    E("Pousser la pointe du pied dans l'élastique", "mollet", 1, ["un élastique", "un tapis"], "15 répétitions par pied",
      "Assis, une jambe allongée devant toi, l'élastique sous l'avant du pied, les deux bouts dans les mains. Pousse la pointe vers l'avant, tiens 1 seconde, puis freine le retour pendant 3 secondes.",
      "Tout se passe à la cheville, le talon ne bouge pas.", "Les orteils ne se recroquevillent pas.", "Plus facile : un élastique plus léger. Plus dur : raccourcis l'élastique.", null, "elastique"),
    E("Talon tenu en l'air, une charge sur le genou", "mollet", 1, ["une chaise", "une kettlebell ou un sac lourd"], "30 secondes par jambe",
      "Assis, la charge posée sur la cuisse, près du genou. Monte le talon et tiens-le en l'air, l'avant du pied bien appuyé au sol.",
      "Le talon reste à la même hauteur jusqu'au bout.", "La cheville ne part ni vers l'intérieur ni vers l'extérieur.", "Plus facile : sans charge. Plus dur : une charge plus lourde, puis debout sur un pied.", null, "charge"),
    E("Monter à deux pieds, redescendre sur un", "mollet", 2, MURK, "10 répétitions par jambe",
      "Face au mur, monte sur la pointe des deux pieds. En haut, lève un pied, puis redescends sur l'autre en 4 secondes, jusqu'à poser le talon.",
      "La descente est lente et régulière jusqu'au sol.", "Le genou d'appui ne plie pas.", "Plus facile : garde le bout de l'autre pied au sol. Plus dur : monte et descends sur un seul pied."),
    E("Élévation des talons, une cale sous les talons", "mollet", 1, ["un mur", "une planche ou un livre de 2 à 3 cm"], "15 répétitions",
      "Les talons posés sur la cale, l'avant des pieds au sol. Monte sur la pointe en 2 secondes, tiens, puis repose les talons sur la cale en 3 secondes.",
      "La cale évite d'étirer le tendon là où il s'attache.", "Les talons ne tombent pas sur la cale.", "Utile quand la douleur est sur l'os du talon. Plus dur : sur un seul pied, puis une cale plus fine."),
    E("Talons levés, ballon entre les chevilles", "mollet", 1, ["un mur", "un petit ballon"], "12 répétitions",
      "Un petit ballon entre les chevilles, juste au-dessus des talons. Serre-le, monte sur la pointe des pieds, tiens 2 secondes, puis redescends en 3 secondes sans le lâcher.",
      "Le ballon garde les talons bien droits.", "Le poids ne part pas sur le petit orteil.", "Plus facile : monte moins haut. Plus dur : tiens 5 secondes en haut."),
    E("Fente tenue, talon avant décollé", "mollet", 2, [], "20 secondes par jambe",
      "En fente, le buste droit, mains sur les hanches. Décolle le talon de devant de quelques centimètres et tiens la position.",
      "Le poids est sur l'avant du pied de devant.", "Le genou avant ne rentre pas vers l'intérieur.", "Plus facile : une main au mur, fente moins basse. Plus dur : avec deux haltères."),
    E("Fente tenue, talon décollé, avec deux haltères", "mollet", 3, ["deux haltères"], "20 secondes par jambe",
      "En fente, un haltère dans chaque main, les bras le long du corps. Décolle le talon de devant et tiens la position, le buste droit.",
      "Les haltères pendent, les épaules restent basses.", "Le talon avant ne redescend pas pendant la tenue.", "Plus facile : sans haltères. Plus dur : augmente de 1 à 2 kg par main.", null, "charge"),
    E("Marche genoux pliés, talons décollés", "mollet", 2, ["un espace dégagé"], "40 secondes",
      "Plie un peu les genoux et décolle les talons. Avance lentement, à petits pas, sans remonter et sans poser les talons.",
      "La tête reste à la même hauteur.", "Les talons ne touchent pas le sol.", "Plus facile : genoux moins pliés. Plus dur : un haltère dans chaque main."),
    E("Élévation du talon sur une jambe, avec un haltère", "mollet", 3, ["un mur", "un haltère"], "8 répétitions par jambe",
      "Sur une jambe, une main au mur, l'haltère dans l'autre main. Monte sur la pointe en 3 secondes, tiens, puis redescends en 3 secondes jusqu'au sol.",
      "Lourd et lent : c'est ce qui renforce le tendon.", "Le corps ne bascule pas vers le mur.", "Plus facile : sans charge. Plus dur : augmente de 2 kg quand 8 répétitions sont faciles.", null, "charge"),
    E("Élévation du talon genou plié, avec une kettlebell", "mollet", 3, ["un mur", "une kettlebell"], "8 répétitions par jambe",
      "Sur une jambe, le genou un peu plié, une main au mur, la kettlebell dans l'autre. Monte sur la pointe en 3 secondes sans tendre le genou, tiens, puis redescends en 3 secondes.",
      "Genou plié, c'est le mollet profond qui travaille.", "Le genou ne se tend pas pour aider.", "Plus facile : sans charge. Plus dur : une kettlebell plus lourde.", null, "charge"),
    E("Montée de marche, finis sur la pointe", "mollet", 2, ["une marche"], "10 répétitions par jambe",
      "Un pied sur la marche, monte et finis sur la pointe du pied, l'autre genou levé devant toi. Tiens 1 seconde en équilibre, puis redescends doucement.",
      "Grandis-toi en haut, comme si on te tirait par la tête.", "On ne pousse pas avec le pied resté au sol.", "Plus facile : une main au mur. Plus dur : un haltère dans chaque main."),
    E("Rebonds rapides sur la pointe des pieds", "mollet", 2, MURK, "20 répétitions",
      "Face au mur, monte et descends vite sur la pointe des pieds. Les talons frôlent le sol et repartent aussitôt, sans décoller les pieds.",
      "Pense à un ressort : descente courte, remontée vive.", "Les talons ne s'écrasent pas au sol.", "Plus facile : moins vite. Plus dur : sur un seul pied. C'est l'étape avant les sauts."),
    E("Rebonds rapides sur la pointe d'un pied", "mollet", 3, MURK, "15 répétitions par jambe",
      "Face au mur, sur un pied. Monte et descends vite sur la pointe, le talon frôle le sol et repart aussitôt.",
      "Le rythme reste régulier du début à la fin.", "Le genou ne plie pas pour amortir.", "Plus facile : sur deux pieds. Plus dur : 20 répétitions, puis les sauts sur une jambe."),
    E("Pas sautés, genou haut", "mollet", 3, ["un espace dégagé"], "30 secondes",
      "Un petit saut sur un pied, l'autre genou monte devant toi. Repose, puis change de jambe, en rythme, avec les bras.",
      "Pousse dans la pointe du pied, la réception est silencieuse.", "On ne retombe pas sur le talon.", "Plus facile : sans décoller du sol. Plus dur : en avançant."),
    E("Petits pas rapides sur la marche", "mollet", 3, ["une marche basse"], "20 secondes",
      "Un pied touche le bord de la marche, l'autre reste au sol. Change de pied vite et en rythme, toujours sur l'avant des pieds.",
      "Des appuis légers et brefs, les bras suivent.", "On ne pose pas tout le pied sur la marche.", "Plus facile : plus lentement. Plus dur : 30 secondes, plus vite.")
  ];
  KineBiblio.extend(F);

  function U(s, e) { return { s: s, e: e }; }
  var USE = {
    "Pousser la pointe du pied dans l'élastique": U("Le mollet travaille sans porter ton poids : une première charge douce pour le tendon.", ["Appuyer sur une pédale", "Repartir après une période de repos", "Marcher sans raideur"]),
    "Talon tenu en l'air, une charge sur le genou": U("Le tendon porte une charge sans bouger, ce qui est souvent mieux supporté au début.", ["Rester debout", "Monter une côte", "Marcher longtemps"]),
    "Monter à deux pieds, redescendre sur un": U("Le tendon apprend à freiner ton poids, d'abord sur la descente.", ["Descendre un escalier", "Marcher en pente", "Préparer la course"]),
    "Élévation des talons, une cale sous les talons": U("Le mollet se renforce sans que le tendon soit comprimé contre l'os du talon.", ["Marcher avec moins de gêne au talon", "Rester debout", "Monter les escaliers"]),
    "Talons levés, ballon entre les chevilles": U("Le mollet pousse bien droit, la cheville reste dans l'axe.", ["Attraper un objet en hauteur", "Marcher sur un sol irrégulier", "Courir droit"]),
    "Fente tenue, talon avant décollé": U("Le mollet profond apprend à tenir longtemps, genou plié, comme à chaque foulée.", ["Courir", "Monter une côte", "Se relever d'une position basse"]),
    "Fente tenue, talon décollé, avec deux haltères": U("Le mollet profond et la cuisse supportent une charge plus lourde.", ["Courir plus longtemps", "Porter des courses dans l'escalier", "Randonner avec un sac"]),
    "Marche genoux pliés, talons décollés": U("Les mollets et les cuisses tiennent sans repos, pas après pas.", ["Courir en côte", "Se déplacer au tennis", "Randonner"]),
    "Élévation du talon sur une jambe, avec un haltère": U("Une charge lourde et lente rend le tendon et le mollet plus solides.", ["Courir", "Sauter", "Monter les escaliers deux à deux"]),
    "Élévation du talon genou plié, avec une kettlebell": U("Le mollet profond devient plus fort : c'est lui qui porte le plus en course.", ["Courir longtemps", "Monter une côte", "Pousser une charge"]),
    "Montée de marche, finis sur la pointe": U("La jambe pousse en entier, de la cuisse jusqu'à la pointe du pied.", ["Monter les escaliers", "Accélérer", "Sauter pour attraper un ballon"]),
    "Rebonds rapides sur la pointe des pieds": U("Le tendon retrouve son rôle de ressort, sans l'impact d'un saut.", ["Trottiner", "Sauter à la corde", "Danser"]),
    "Rebonds rapides sur la pointe d'un pied": U("Chaque tendon renvoie l'énergie tout seul, comme dans la foulée.", ["Courir", "Sauter sur un pied", "Changer d'appui vite"]),
    "Pas sautés, genou haut": U("Le mollet pousse vers le haut à chaque appui : c'est le lien entre les sauts et la course.", ["Reprendre la course", "Sprinter", "Sauter en course"]),
    "Petits pas rapides sur la marche": U("Le pied apprend à toucher et repartir très vite.", ["Accélérer", "Changer de direction", "Jouer au foot ou au tennis"])
  };

  var S = window.KineSources = window.KineSources || {}, SEUL = " (pas d'étude sur cet exercice seul)", P = "https://pmc.ncbi.nlm.nih.gov/articles/", TT = "https://www.tiktok.com/@";
  function src(l, t, u) { l.forEach(function (n) { S[n] = { t: t, u: u }; }); }
  src(["Monter à deux pieds, redescendre sur un", "Élévation du talon sur une jambe, avec un haltère", "Rebonds rapides sur la pointe des pieds", "Rebonds rapides sur la pointe d'un pied"],
    "Mouvement du programme de Silbernagel pour le tendon d'Achille (programme complet étudié, pas l'exercice seul)", P + "PMC7249277/");
  src(["Élévation des talons, une cale sous les talons"], "Une petite cale limite la compression du tendon quand la douleur est à l'insertion (programme de Silbernagel, pas l'exercice seul)", P + "PMC7249277/");
  src(["Talon tenu en l'air, une charge sur le genou"], "Exercice d'une vidéo TikTok d'E3 Rehab, kinésithérapeutes" + SEUL, TT + "e3rehab/video/7224504151244459310");
  src(["Marche genoux pliés, talons décollés"], "Exercice d'une vidéo TikTok de The Movement System" + SEUL, TT + "themovementsystem/video/7158502291111218478");
  src(["Fente tenue, talon avant décollé", "Fente tenue, talon décollé, avec deux haltères"], "Adapté d'une séance de coureurs, vidéo TikTok de blameytwins" + SEUL, TT + "blameytwins/video/7695724867051605270");
  src(["Pousser la pointe du pied dans l'élastique", "Talons levés, ballon entre les chevilles", "Élévation du talon genou plié, avec une kettlebell", "Montée de marche, finis sur la pointe", "Pas sautés, genou haut", "Petits pas rapides sur la marche"],
    "Charger le tendon progressivement est le premier traitement recommandé (JOSPT, 2024)" + SEUL, "https://doi.org/10.2519/jospt.2024.0302");

  /* Muscles en rouge, aussi sur les exercices du mollet déjà dans l'appli */
  var M = { "Marche genoux pliés, talons décollés": ["mollets", "quadriceps"], "Montée de marche, finis sur la pointe": ["mollets", "quadriceps", "fessiers"], "Fente tenue, talon avant décollé": ["mollets", "quadriceps"], "Fente tenue, talon décollé, avec deux haltères": ["mollets", "quadriceps"], "Talons levés, ballon entre les chevilles": ["mollets", "adducteurs"], "Rebonds rapides sur la pointe d'un pied": ["mollets", "pied"], "Petits pas rapides sur la marche": ["mollets", "pied"] };
  var DEJA = {
    both: ["Pointes de pieds tenues", "Talons levés assis", "Élévation des talons", "Mollet assis avec charge", "Élévation des talons genoux fléchis", "Élévation des talons sur une marche", "Marche sur la pointe des pieds", "Petits sauts sur place", "Sauts avant-arrière par-dessus une ligne", "Sauts latéraux par-dessus une ligne", "Le ninja", "Mollet assis lourd, descente en 3 secondes", "Marche sur la pointe des pieds lestée"],
    other: ["Élévation des talons unipodale", "Élévation du talon sur une jambe, genou plié", "Excentrique mollet sur marche", "Élévation du talon lestée sur une marche", "Pointe d'un pied tenue", "Sauts sur une jambe", "Sauts répétés sur une jambe (pogo)", "Fente de cheville au mur"],
    work: ["Sauts en croix sur une jambe", "Corde à sauter sur une jambe", "Sauts latéraux sur une jambe réactifs"]
  };
  // Cheville et équilibre (entorse, instabilité, Achille) : la jambe qui travaille ou qui porte
  var EQ = ["mollets", "fibulaires", "moyen_fessier"], PIED = [
    ["Marche sur les talons", "both", ["releveurs"]], ["Marche sur les talons lestée", "both", ["releveurs"]], ["Pompe de cheville couché", "both", ["mollets", "releveurs"]],
    ["Éversion à l'élastique", "other", ["fibulaires"], -0.75], ["Éversion à l'élastique, retour en 4 secondes", "other", ["fibulaires"], -0.75],
    ["Alphabet avec le pied", "work", ["mollets", "releveurs", "fibulaires"]], ["Pousser le bord du pied contre le mur", "work", ["fibulaires"]], ["Genou devant les orteils, un genou au sol", "work", MOL],
    ["Bascule d'un pied à l'autre", "both", ["mollets", "moyen_fessier"], 2.6], ["Le pingouin", "both", MOL],
    ["Équilibre unipodal", "other", EQ, -1.75], ["Unipodal yeux fermés", "other", EQ, -1.6], ["Unipodal sur coussin", "other", EQ, -1.6], ["Équilibre sur un pied, bras qui bougent", "other", EQ, -1.6], ["Toucher en étoile unipodal", "other", EQ, -1.2],
    ["Le flamant rose", "other", ["mollets", "moyen_fessier"], -1.3], ["La statue de la liberté", "other", ["mollets", "moyen_fessier"], -1.6], ["Écart de hanche à l'élastique, sur un pied", "other", ["moyen_fessier", "fessiers"], -1.0],
    ["Réception sur une jambe depuis la marche", "work", ["quadriceps", "fessiers", "mollets"]], ["Descente de marche sur le côté", "other", ["quadriceps", "fessiers", "moyen_fessier"]]
  ];
  function finir() {
    F.forEach(function (f) { if (window.KineMuscles && KineMuscles.pose) KineMuscles.pose(f.name, M[f.name] || MOL); });
    Object.keys(DEJA).forEach(function (c) { DEJA[c].forEach(function (n) { var d = KineAvatar._def(n); if (d && !d.zone) d.zone = { leg: c, m: MOL }; }); });
    PIED.forEach(function (x) { var d = KineAvatar._def(x[0]); if (!d || d.zone) return; d.zone = { leg: x[1], m: x[2] }; if (x[3]) d.camera = Object.assign({}, d.camera, { yaw: x[3] }); });   // caméra du côté de la jambe en rouge
    if (window.KineIdees && KineIdees.USAGE) for (var k in USE) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = USE[k];
  }
  finir(); document.addEventListener("DOMContentLoaded", finir);
  window.KineAchilleEx = { names: F.map(function (f) { return f.name; }) };
})();
