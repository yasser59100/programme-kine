/* ═══════════════════════════════════════════════════════════════
   KinéForce — Avatar 3D des exercices (v2)

   Ce fichier contient :
   1. la bibliothèque des exercices : tempo exact de chaque répétition
      (tiré des consignes), côtés, durées, et poses de l'avatar ;
   2. le squelette 3D (pieds et mains posés au sol ou sur un support
      grâce à la cinématique inverse) ;
   3. l'API utilisée par le guide de répétitions :

     KineAvatar.info(nom, repsLabel, semaine), puis { mode, reps, seconds, sides, perSide }
     KineAvatar.plan(nom, rep, info, semaine), puis { steps: [...], announce, side }
     KineAvatar.supports(nom)                , puis l'avatar sait faire l'exercice
     KineAvatar.show(conteneur, nom)         , puis affiche l'avatar (true / false)
     KineAvatar.step(étape)                  , puis joue une étape du tempo
     KineAvatar.hide()
═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  var THREE_URL = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";

  /* ════════════════ 1. BIBLIOTHÈQUE DES EXERCICES ════════════════
     Étape : { pose, dur (s), label (écran), say (voix), kind: up | down | hold }
     sides : "alternate" (G, D, G, D…) ou "blocks" (tout à gauche puis tout à droite)
     Poses (degrés et mètres ; le personnage regarde vers +z, sa gauche est +x) :
       pelvis : { p: [x, y | "auto", z], r: [bascule avant, rotation, inclinaison] }
       spine  : [flexion avant, inclinaison, rotation]        head : flexion
       L / R  : jambes — { foot: { at: [x,y,z] (avant-pied), yaw, lift, pole } }
                ou { ang: [flexion hanche, abduction, rotation, flexion genou, cheville] }
       LA / RA: bras — { hand: { at: [x,y,z], pole } }
                ou { ang: [flexion épaule, abduction, rotation, flexion coude] }        */

  function step(pose, dur, label, say, kind) { return { pose: pose, dur: dur, label: label, say: say, kind: kind }; }
  function merge() { var o = {}; for (var i = 0; i < arguments.length; i++) for (var k in arguments[i]) o[k] = arguments[i][k]; return o; }
  var ARMS_RELAXED = { LA: { ang: [4, 11, 0, 10] }, RA: { ang: [4, 11, 0, 10] } };
  function feet(x, z, yaw, y) { // pieds symétriques ; x, z = position de la cheville
    var r = yaw * Math.PI / 180, bx = 0.12 * Math.sin(r), bz = 0.12 * Math.cos(r);
    return { L: { foot: { at: [x + bx, y || 0, z + bz], yaw: yaw } }, R: { foot: { at: [-x - bx, y || 0, z + bz], yaw: -yaw } } };
  }
  // Main posée sur un bâton derrière la nuque, repérée sur le buste (elle suit les rotations et la bascule)
  function BACK_HAND(sg) { return { hand: { at: [sg * 0.4, 0.53, -0.11], pole: [sg * 0.7, -1, 0.15], sp: true } }; }
  function curlPose(flex, roll) {
    return merge(STAND(0.11, 6), {
      LA: { ang: [2, 7, 0, flex], roll: roll },
      RA: { ang: [2, 7, 0, flex], roll: roll }
    });
  }
  // Main à plat sur une table (dessus à 0,76 m, bord à z = 0,73)
  function SUR_TABLE(x) { return { hand: { at: [x, 0.8, 0.76], pole: [x > 0 ? 0.8 : -0.8, 0.15, -0.7] }, touche: { at: [x, 0.761, 0.81], n: [0, -1, 0], f: [-x * 0.6, 0, 1], box: [0, 0.74, 1.13, 0.55, 0.02, 0.4] } }; }
  function STAND(fx, yaw) { return merge({ pelvis: { p: [0, "auto", 0], r: [0, 0, 0] }, spine: [2, 0, 0], head: 0 }, feet(fx, 0, yaw), ARMS_RELAXED); }

  // Décubitus dorsal : tête vers -z, pieds vers +z
  var SUPINE_FEET = { L: { foot: { at: [0.13, 0, 0.74], yaw: 0, pole: [0.15, 1, 0] } }, R: { foot: { at: [-0.13, 0, 0.74], yaw: 0, pole: [-0.15, 1, 0] } } };
  var SUPINE_HANDS = { LA: { hand: { at: [0.29, 0.05, 0.02], pole: [1, 0.4, 0] } }, RA: { hand: { at: [-0.29, 0.05, 0.02], pole: [-1, 0.4, 0] } } };
  var BRIDGE_DOWN = merge({ pelvis: { p: [0, 0.12, 0], r: [-90, 0, 0] }, spine: [0, 0, 0], head: 0 }, SUPINE_FEET, SUPINE_HANDS);
  // Épaules, hanches et genoux alignés (pas de cambrure)
  // À quatre pattes : genoux sous les hanches, mains sous les épaules, dos plat
  var QUAD = { pelvis: { p: [0, 0.506, 0], r: [80, 0, 0] }, spine: [0, 0, 0], head: 0,
               L: { ang: [80, 3, 0, 90, -60] }, R: { ang: [80, 3, 0, 90, -60] },
               LA: { hand: { at: [0.2, 0.047, 0.5], pole: [0.3, 0, -1] } }, RA: { hand: { at: [-0.2, 0.047, 0.5], pole: [-0.3, 0, -1] } } };
  // Appui sur les avant-bras (coudes sous les épaules)
  var FOREARMS = { LA: { hand: { at: [0.13, 0.047, 0.76], pole: [0.2, -1, -0.2] } }, RA: { hand: { at: [-0.13, 0.047, 0.76], pole: [-0.2, -1, -0.2] } } };
  // Pieds en appui sur les orteils (planche haute)
  var PLANK_FEET = { L: { foot: { at: [0.12, 0, 0.12], yaw: 0, lift: 70 } }, R: { foot: { at: [-0.12, 0, 0.12], yaw: 0, lift: 70 } } };
  var BRIDGE_UP = merge(BRIDGE_DOWN, { pelvis: { p: [0, 0.288, -0.029], r: [-110, 0, 0] }, head: 20 });

  // ── Bibliothèque : position assise sur chaise, couché sur le côté ──
  var ARMS_FWD = { LA: { ang: [80, 6, 0, 0] }, RA: { ang: [80, 6, 0, 0] } };
  var SEAT = { pelvis: { p: [0, 0.53, -0.36], r: [0, 0, 0] }, spine: [6, 0, 0], head: 0,
    L: { foot: { at: [0.14, 0, 0.14], yaw: 6 } }, R: { foot: { at: [-0.14, 0, 0.14], yaw: -6 } } };
  var SIDE = { pelvis: { p: [0, 0.2, 0], r: [0, 0, -90] }, spine: [0, 0, 0], head: 0, LA: { ang: [168, -3, 0, 20] }, RA: { ang: [60, 0, 0, 60] } };

  // ── Bibliothèque, lot 2 : ischios et mollets ──
  // Bras croisés : chaque main se pose à plat sur le haut de la poitrine, du côté opposé (repère du buste)
  var CROSS = { LA: { hand: { at: [-0.05, 0.4, 0.25], sp: true, pole: [1, -1, 0.5] }, touche: { sp: true, at: [-0.085, 0.4, 0.142], n: [0.1, 0, -1], f: [-1, 0.55, -0.1], k: 0 }, fing: [6, 8, 6, -6, 6, 4, 0] },
                RA: { hand: { at: [0.05, 0.36, 0.28], sp: true, pole: [-1, -1, 0.5] }, touche: { sp: true, at: [0.085, 0.37, 0.172], n: [-0.1, 0, -1], f: [1, 0.55, -0.1], k: 0 }, fing: [6, 8, 6, -6, 6, 4, 0] } };
  // Mains à plat sur le mur (face avant à z = 0.56)
  function surMur(x, y, pole, tk) { var h = y || 1.32; return { hand: { at: [x, h - 0.05, 0.48], pole: pole || [x > 0 ? 0.5 : -0.5, -1, -0.3] }, touche: { tk: tk == null ? 1 : tk, at: [x, h, 0.559], n: [0, 0, 1], f: [0, 1, 0], box: [0, 1.05, 0.585, 0.6, 1.05, 0.025] } }; }
  // Main droite à plat sur le mur de côté
  function surMurCote(y, z, pole) { return { hand: { at: [-0.5, y - 0.05, z], pole: pole || [-0.3, -1, -0.5] }, touche: { at: [-0.594, y, z], n: [-1, 0, 0], f: [0, 1, 0.15], box: [-0.62, 1.05, 0.05, 0.025, 1.05, 0.6] } }; }
  var POMPE_MUR = { LA: surMur(0.27, 1.34, [0.7, -0.6, -0.5]), RA: surMur(-0.27, 1.34, [-0.7, -0.6, -0.5]) };
  var WALL_HANDS = { LA: surMur(0.2), RA: surMur(-0.2) };
  function lifted(p, lift) { var q = JSON.parse(JSON.stringify(p)); ["L","R"].forEach(function(s){ if (q[s] && q[s].foot) q[s].foot.lift = lift; }); return q; }
  var SOL_DOWN = merge(STAND(0.09, 0), { pelvis: { p: [0, 0.8, -0.06], r: [6, 0, 0] }, spine: [4, 0, 0] }, WALL_HANDS);
  var ONE = merge(STAND(0.09, 0), WALL_HANDS, { L: { ang: [10, 3, 0, 75, 0] } });
  var STEP_FEET = function (lift) { return { L: { foot: { at: [0.1, 0.18, 0.34], yaw: 0, lift: lift, stepToe: 0 } }, R: { foot: { at: [-0.1, 0.18, 0.34], yaw: 0, lift: lift, stepToe: 0 } } }; };
  var STEP_HANDS = { LA: surMur(0.2, 1.46), RA: surMur(-0.2, 1.46) };

  // ── Bibliothèque, lot 3 : dos, gainage, haut du corps ──
  var L3_PRONE = { pelvis: { p: [0, 0.12, 0], r: [90, 0, 0] }, spine: [0, 0, 0], head: -12, L: { ang: [0, 4, 0, 0, -60] }, R: { ang: [0, 4, 0, 0, -60] } };
  var L3_PRONE_W = { LA: { hand: { at: [0.42, 0.06, 0.78], pole: [1, -0.3, -0.3] } }, RA: { hand: { at: [-0.42, 0.06, 0.78], pole: [-1, -0.3, -0.3] } } };
  var L3_PRONE_Y = { LA: { hand: { at: [0.47, 0.06, 0.98], pole: [1, -0.2, 0] } }, RA: { hand: { at: [-0.47, 0.06, 0.98], pole: [-1, -0.2, 0] } } };
  var L3_BR_UP = merge(BRIDGE_DOWN, { pelvis: { p: [0, 0.288, -0.029], r: [-110, 0, 0] }, head: 20 });
  var L3_PLANK = { pelvis: { p: [0, 0.413, -0.043], r: [71.6, 0, 0] }, spine: [0, 0, 0], head: 0,
    L: { foot: { at: [0.12, 0, -0.9], yaw: 0, lift: 70 } }, R: { foot: { at: [-0.12, 0, -0.9], yaw: 0, lift: 70 } },
    LA: { hand: { at: [0.22, 0.0202, 0.42], pole: [0.6, 0.3, -0.7] } }, RA: { hand: { at: [-0.22, 0.0202, 0.42], pole: [-0.6, 0.3, -0.7] } } };
  var L3_SIDE = { pelvis: { p: [0, 0.2, 0], r: [0, 0, -90] }, spine: [0, 0, 0], head: 0, L: { ang: [45, 0, 0, 90, 0] }, R: { ang: [45, 0, 0, 90, 0] }, LA: { ang: [168, -3, 0, 20] } };
  var L3_DOWN_ARMS = { LA: { ang: [4, 7, 0, 10] }, RA: { ang: [4, 7, 0, 10] } };
  var L3_PF = { L: { foot: { at: [0.12, 0, 0.12], yaw: 0, lift: 70 } }, R: { foot: { at: [-0.12, 0, 0.12], yaw: 0, lift: 70 } } };

  // ── Bibliothèque, lot 4 : équilibre, mobilité, cardio ──
  var L4_ARMS_OUT = { LA: { ang: [10, 30, 0, 15] }, RA: { ang: [10, 30, 0, 15] } };
  var L4_CROSS = { LA: CROSS.LA, RA: CROSS.RA };
  function L4_one(extra) { return merge({ pelvis: { p: [0, "auto", 0], r: [0, 0, 0] }, spine: [2, 0, 0], head: 0, R: { foot: { at: [-0.1, 0, 0.12], yaw: 0 } }, L: { ang: [35, 3, 0, 70, 0] } }, extra || {}); }
  var L4_KNEEL = { pelvis: { p: [0, 0.5, 0.0], r: [0, 0, 0] }, spine: [0, 0, 0], head: 0,
    L: { foot: { at: [0.13, 0, 0.62], yaw: 0 } }, R: { foot: { at: [-0.13, 0, -0.42], yaw: 0, lift: 75 } }, LA: { ang: [4, 10, 0, 10] }, RA: { ang: [4, 10, 0, 10] } };

  // ── Bibliothèque, lot 5 : élastique et charge ──
  var L5_SEAT = { pelvis: { p: [0, 0.53, -0.36], r: [0, 0, 0] }, spine: [4, 0, 0], head: 0, L: { foot: { at: [0.14, 0, 0.14], yaw: 6 } }, R: { foot: { at: [-0.14, 0, 0.14], yaw: -6 } } };
  var L5_SQ_DOWN = { pelvis: { p: [0, 0.657, -0.222], r: [13, 0, 0] }, spine: [12, 0, 0], head: -14 };
  var L5_GOB = { LA: { hand: { at: [0.05, 1.18, 0.24], pole: [1, -0.6, 0] } }, RA: { hand: { at: [-0.05, 1.18, 0.24], pole: [-1, -0.6, 0] } } };

  var EX = {
    /* ═══ Bibliothèque, lot 1 : genou et hanche ═══ */
   "Assis-debout de chaise": {
     camera: { yaw: 1.2, dist: 4.0, ty: 0.75 }, props: ["chair"], start: "sit", thumb: "lean",
     poses: {
       sit: merge(SEAT, ARMS_FWD),
       lean: merge(SEAT, { LA: { ang: [133, 6, 0, 0] }, RA: { ang: [133, 6, 0, 0] } }, { pelvis: { p: [0, 0.55, -0.3], r: [35, 0, 0] }, spine: [8, 0, 0], head: -20 }),
       up: merge(STAND(0.14, 6), { pelvis: { p: [0, "auto", 0.02], r: [0, 0, 0] } }, ARMS_FWD)
     },
     steps: [step("lean", 0.8, "Buste en avant", "Buste en avant", "up"), step("up", 1.2, "On se lève", "On pousse dans les talons", "up"),
             step("lean", 2, "On se rassoit lentement", "On se rassoit lentement", "down"), step("sit", 1, "Assis", null, "down")]
   },
   "Extension de genou assis": {
     sides: "blocks", camera: { yaw: 1.3, dist: 3.6, ty: 0.65 }, props: ["chair"], start: "down", thumb: "up",
     poses: {
       down: merge(SEAT, { LA: { hand: { at: [0.27, 0.47, -0.2], pole: [1, 0, -0.3] } }, RA: { hand: { at: [-0.27, 0.47, -0.2], pole: [-1, 0, -0.3] } } }),
       up: merge(SEAT, { LA: { hand: { at: [0.27, 0.47, -0.2], pole: [1, 0, -0.3] } }, RA: { hand: { at: [-0.27, 0.47, -0.2], pole: [-1, 0, -0.3] } },
         L: { ang: [90, 4, 0, 4, -15] } })
     },
     steps: [step("up", 1.5, "On tend la jambe", "On tend", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 2.5, "Descente lente", "On redescend", "down")]
   },
   "Fente arrière": {
     sides: "blocks", sideWord: "jambe", labelSwap: true, camera: { yaw: 1.15, dist: 4.4, tz: -0.3 }, start: "up", thumb: "down",
     poses: {
       up: STAND(0.1, 0),
       down: merge(STAND(0.1, 0), { pelvis: { p: [0, 0.55, -0.4], r: [0, 0, 0] }, spine: [4, 0, 0],
         L: { foot: { at: [0.1, 0, -0.82], yaw: 0, lift: 40 } }, R: { foot: { at: [-0.1, 0, 0.12], yaw: 0 } } })
     },
     steps: [step("down", 2, "On recule et on descend", "On recule, on descend", "down"), step("up", 1, "On revient", "On pousse, on revient", "up")]
   },
   "Squat bulgare": {
     sides: "blocks", sideWord: "jambe", labelSwap: true, camera: { yaw: 1.25, dist: 4.4, ty: 0.7, tz: 0 }, props: ["chair"], chair: { z: -0.204 }, start: "up", thumb: "down",
     poses: {
       up: merge(STAND(0.1, 0), { pelvis: { p: [0, 0.88, 0.2], r: [6, 0, 0] }, spine: [4, 0, 0],
         L: { foot: { at: [0.1, 0.535, -0.5], yaw: 0, lift: 75, pole: [0, -1, 0.45] } }, R: { foot: { at: [-0.1, 0, 0.36], yaw: 0 } } }),
       down: merge(STAND(0.1, 0), { pelvis: { p: [0, 0.6, -0.02], r: [12, 0, 0] }, spine: [8, 0, 0],
         L: { foot: { at: [0.1, 0.535, -0.5], yaw: 0, lift: 75, pole: [0, -1, 0.45] } }, R: { foot: { at: [-0.1, 0, 0.36], yaw: 0 } } })
     },
     steps: [step("down", 2, "On descend", "On descend", "down"), step("up", 1, "On remonte", "On pousse dans le talon avant", "up")]
   },
   "Fire hydrant": {
     sides: "blocks", camera: { yaw: 3.0, pitch: 0.22, dist: 3.4, ty: 0.45, tz: 0.1 }, start: "down", thumb: "up",
     poses: { down: QUAD, up: merge(QUAD, { L: { foot: { at: [0.38, 0.22, -0.45], yaw: 180, pole: [1, -0.9, 0] } } }) },   // genou écarté à 45° (norme de l'abduction)
     steps: [step("up", 1, "On ouvre", "On ouvre", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 2, "Descente lente", "On redescend", "down")]
   },
   "Abduction couché sur le côté": {
     sides: "blocks", snapSideChange: true, camera: { yaw: 0.05, pitch: 0.35, dist: 3.4, ty: 0.3 }, start: "down", thumb: "up",
     poses: {
       down: merge(SIDE, { L: { ang: [20, 0, 0, 40, 0] }, R: { ang: [0, 0, 0, 0, 0] } }),
       up: merge(SIDE, { L: { ang: [20, 0, 0, 40, 0] }, R: { ang: [-5, 35, 0, 0, 0] } })
     },
     steps: [step("up", 1, "On monte", "On monte", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 2, "Descente lente", "On redescend", "down")]
   },
   "Hip thrust épaules sur canapé": {
     camera: { yaw: 1.3, pitch: 0.2, dist: 4.0, ty: 0.4, tz: -0.08 }, props: ["bench"], bench: { x: 0, z: -0.6, along: "x" }, start: "down", thumb: "up",
     poses: {
       down: { pelvis: { p: [0, 0.27, -0.02], r: [-62, 0, 0] }, spine: [0, 0, 0], head: 25,
         L: { foot: { at: [0.15, 0, 0.5], yaw: 5 } }, R: { foot: { at: [-0.15, 0, 0.5], yaw: -5 } },
         LA: CROSS.LA, RA: CROSS.RA },
       up: { pelvis: { p: [0, 0.55, 0.0], r: [-88, 0, 0] }, spine: [0, 0, 0], head: 30,
         L: { foot: { at: [0.15, 0, 0.5], yaw: 5 } }, R: { foot: { at: [-0.15, 0, 0.5], yaw: -5 } },
         LA: CROSS.LA, RA: CROSS.RA }
     },
     steps: [step("up", 1.5, "On monte", "On pousse dans les talons", "up"), step("up", 1.5, "On serre", "On serre les fessiers", "hold"), step("down", 2.5, "Descente lente", "On redescend", "down")]
   },

    /* ═══ Bibliothèque, lot 2 : ischio-jambiers et mollets ═══ */
   "Good morning debout": {
     camera: { yaw: 1.35, dist: 4.1 }, start: "up", thumb: "down",
     poses: {
       up: merge(STAND(0.12, 6), CROSS, { pelvis: { p: [0, "auto", 0], r: [0, 0, 0], dy: -0.02 } }),
       down: merge(STAND(0.12, 6), CROSS, { pelvis: { p: [0, "auto", -0.14], r: [55, 0, 0], dy: -0.02 }, spine: [0, 0, 0], head: -15 })
     },
     steps: [step("down", 2.5, "On bascule en avant", "Dos droit, on bascule", "down"), step("up", 1.5, "On se redresse", "On serre les fessiers, on remonte", "up")]
   },
   "Soulevé de terre roumain unipodal": {
     sides: "blocks", sideWord: "jambe", labelSwap: true, camera: { yaw: 1.4, dist: 4.4 }, start: "up", thumb: "down",
     poses: {
       up: { pelvis: { p: [0, "auto", 0], r: [0, 0, 0] }, spine: [2, 0, 0], head: 0, R: { foot: { at: [-0.1, 0, 0.12], yaw: 0 } }, L: { ang: [0, 3, 0, 15, 0] }, LA: { ang: [4, 7, 0, 10] }, RA: { ang: [4, 7, 0, 10] } },
       down: { pelvis: { p: [0, "auto", -0.12], r: [72, 0, 0] }, spine: [0, 0, 0], head: -10, R: { foot: { at: [-0.1, 0, 0.12], yaw: 0 } }, L: { ang: [-2, 3, 0, 5, 20] }, LA: { ang: [72, 6, 0, 5] }, RA: { ang: [72, 6, 0, 5] } }
     },
     steps: [step("down", 2.5, "On bascule", "On bascule, la jambe recule", "down"), step("up", 1.5, "On remonte", "On pousse dans le talon", "up")]
   },
   "Leg curl serviette au sol": {
     camera: { yaw: 1.3, pitch: 0.35, dist: 3.8, ty: 0.25, tz: 0.25 }, start: "out", thumb: "in", slide: "heels", props: ["slidingTowel"],
     poses: {
       out: merge({ glide: true, pelvis: { p: [0, 0.3, 0.02], r: [-107, 0, 0] }, spine: [0, 0, 0], head: 30,
         L: { foot: { heelSlide: true, at: [0.12, 0.005, 0.86], yaw: 0, lift: -70, pole: [0.1, 1, 0] } }, R: { foot: { heelSlide: true, at: [-0.12, 0.005, 0.86], yaw: 0, lift: -70, pole: [-0.1, 1, 0] } } }, SUPINE_HANDS),
       in: merge({ glide: true, pelvis: { p: [0, 0.3, -0.03], r: [-107, 0, 0] }, spine: [0, 0, 0], head: 32,
         L: { foot: { heelSlide: true, at: [0.12, 0.005, 0.49], yaw: 0, lift: -25, pole: [0.1, 1, 0] } }, R: { foot: { heelSlide: true, at: [-0.12, 0.005, 0.49], yaw: 0, lift: -25, pole: [-0.1, 1, 0] } } }, SUPINE_HANDS)
     },
     steps: [step("in", 1.5, "On ramène les talons", "On ramène les talons", "up"), step("out", 3, "On repousse lentement", "On repousse lentement, bassin haut", "down")]
   },
   "Nordic curl assisté": {
     camera: { yaw: 1.45, dist: 4.0, ty: 0.5, tz: 0.25 }, start: "up", thumb: "down", noIso: true,
     poses: {
       up: { pelvis: { p: [0, 0.512, 0], r: [0, 0, 0] }, spine: [0, 0, 0], head: 0,
         L: { ang: [0, 3, 0, 90, 30] }, R: { ang: [0, 3, 0, 90, 30] }, LA: { ang: [30, 10, 0, 60] }, RA: { ang: [30, 10, 0, 60] } },
       down: { pelvis: { p: [0, 0.362, 0.33], r: [48, 0, 0] }, spine: [0, 0, 0], head: -10,
         L: { ang: [0, 3, 0, 42, 30] }, R: { ang: [0, 3, 0, 42, 30] }, LA: { ang: [80, 12, 0, 30] }, RA: { ang: [80, 12, 0, 30] } }
     },
     steps: [step("down", 4, "Descente très lente", "On freine la descente", "down"), step("up", 2, "On revient", "On revient en s'aidant des mains", "up")]
   },
   "Marche sur les talons": {
     timed: { seconds: 30 }, noIso: true, camera: { yaw: 1.2 }, start: "a", thumb: "a",
     poses: {
       a: lifted(merge(STAND(0.1, 4), { LA: { ang: [10, 12, 0, 30] }, RA: { ang: [10, 12, 0, 30] } }), -28),
       b: merge(lifted(merge(STAND(0.1, 4), { LA: { ang: [10, 12, 0, 30] }, RA: { ang: [10, 12, 0, 30] } }), -28), { L: { foot: { at: [0.11, 0.05, 0.3], yaw: 4, lift: -28 } } }),
       c: merge(lifted(merge(STAND(0.1, 4), { LA: { ang: [10, 12, 0, 30] }, RA: { ang: [10, 12, 0, 30] } }), -28), { R: { foot: { at: [-0.11, 0.05, 0.3], yaw: -4, lift: -28 } } })
     },
     steps: [step("b", 0.6, "Sur les talons", null, "up"), step("a", 0.5, "Sur les talons", null, "down"), step("c", 0.6, "Sur les talons", null, "up"), step("a", 0.5, "Sur les talons", null, "down")]
   },
   "Élévation des talons genoux fléchis": {
     support: "wall", camera: { yaw: 1.3 }, props: ["wall"], start: "down", thumb: "up",
     poses: { down: SOL_DOWN, up: merge(lifted(SOL_DOWN, 20), { pelvis: { p: [0, 0.837, -0.04], r: [6, 0, 0] } }) },
     steps: [step("up", 2, "On monte", "On monte, genoux pliés", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 3, "Descente lente", "On descend lentement", "down")]
   },
   "Élévation des talons unipodale": {
     sides: "blocks", sideWord: "jambe", labelSwap: true, support: "wall", camera: { yaw: 1.3 }, props: ["wall"], start: "down", thumb: "up",
     poses: { down: ONE, up: lifted(ONE, 20) },
     steps: [step("up", 2, "On monte", "On monte", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 3, "Descente lente", "On descend lentement", "down")]
   },
   "Excentrique mollet sur marche": {
     sides: "blocks", sideWord: "jambe", labelSwap: true, noIso: true, stepAt: { z: 0.51 }, camera: { yaw: 1.5, dist: 4.5, ty: 0.98 }, props: ["step", "wall"], start: "top2", thumb: "low",
     poses: {
       top2: merge(STAND(0.1, 0), { pelvis: { p: [0, "auto", 0.24], r: [0, 0, 0] } }, STEP_FEET(20), STEP_HANDS),
       top1: merge(STAND(0.1, 0), { pelvis: { p: [0, "auto", 0.24], r: [0, 0, 0] } }, STEP_FEET(20), STEP_HANDS, { L: { ang: [10, 3, 0, 70, 0] } }),
       low: merge(STAND(0.1, 0), { pelvis: { p: [0, "auto", 0.22], r: [0, 0, 0] } }, STEP_FEET(-22), STEP_HANDS, { L: { ang: [10, 3, 0, 70, 0] } })
     },
     steps: [step("top2", 1.5, "On monte sur deux pieds", "On monte sur deux pieds", "up"), step("top1", 0.8, "On lève un pied", "On lève un pied", "hold"),
             step("low", 3.5, "Descente lente sur une jambe", "On descend lentement, sur une jambe", "down")]
   },

    /* ═══ Bibliothèque, lot 3 : dos, gainage, haut du corps ═══ */
   "Extension lombaire couché sur le ventre": {
     camera: { yaw: 0.95, pitch: 0.45, dist: 3.4, ty: 0.15, tz: 0.25 }, start: "down", thumb: "up",
     poses: { down: merge(L3_PRONE, L3_PRONE_W), up: merge(L3_PRONE, {
       pelvis: { p: [0, 0.12, 0], r: [83, 0, 0] }, spine: [-30, 0, 0], head: 21,
       L: { ang: [-7, 4, 0, 0, -60] }, R: { ang: [-7, 4, 0, 0, -60] },
       LA: { hand: { at: [0.42, 0.22, 0.72], pole: [1, -0.3, -0.3] } }, RA: { hand: { at: [-0.42, 0.22, 0.72], pole: [-1, -0.3, -0.3] } } }) },
     steps: [step("up", 1.5, "On décolle le buste", "On décolle le buste", "up"), step("up", 2, "On tient", "On tient", "hold"), step("down", 2, "On repose", "On repose", "down")]
   },
   "Superman bras-jambe opposés": {
     sides: "alternate", camera: { yaw: 0.95, pitch: 0.5, dist: 3.4, ty: 0.15, tz: 0.25 }, start: "down", thumb: "up",
     poses: { down: merge(L3_PRONE, L3_PRONE_Y), up: merge(L3_PRONE, L3_PRONE_Y, { spine: [-5, 0, 0], head: -16,
       LA: { hand: { at: [0.47, 0.34, 1.0], pole: [1, 0.2, 0] } }, R: { ang: [-16, 4, 0, 0, -60] } }) },
     steps: [step("up", 1, "On lève", "Bras et jambe opposés", "up"), step("up", 2, "On tient", "On tient", "hold"), step("down", 1.5, "On repose", "On repose", "down")]
   },
   "Pont en marche": {
     sides: "alternate", camera: { yaw: 1.2, pitch: 0.38, dist: 3.4, ty: 0.25 }, start: "down", thumb: "march", noIso: true,
     poses: { down: BRIDGE_DOWN, up: L3_BR_UP, march: merge(L3_BR_UP, { L: { ang: [60, 4, 0, 90, 0] } }) },
     steps: [step("up", 1.2, "On monte", "On monte", "up"), step("march", 1, "On lève un pied", "Un pied", "hold"), step("up", 1, "On repose", null, "hold"), step("down", 2, "On redescend", "On redescend", "down")]
   },
   "Bear plank": {
     timed: { seconds: 30 }, noIso: true, camera: { yaw: 1.25, pitch: 0.25, dist: 3.8, ty: 0.45, tz: 0.15 }, start: "rest", thumb: "hold",
     poses: { rest: QUAD, hold: merge(QUAD, { pelvis: { p: [0, 0.545, -0.02], r: [84, 0, 0] },
       L: { foot: { at: [0.13, 0, -0.4], yaw: 0, lift: 75, pole: [0.1, 0, 1] } }, R: { foot: { at: [-0.13, 0, -0.4], yaw: 0, lift: 75, pole: [-0.1, 0, 1] } } }) }
   },
   "Planche latérale complète": {
     sides: "blocks", snapSideChange: true, timed: { byWeek: [20, 20, 30, 30] }, noIso: true, camera: { yaw: 0.05, pitch: 0.25, dist: 3.6, ty: 0.32 }, start: "rest", thumb: "hold",
     poses: {
       rest: { pelvis: { p: [0, 0.225, 0], r: [0, 0, -84] }, spine: [0, 0, 0], head: 0, L: { ang: [0, 0, 0, 0, 0] }, R: { ang: [0, 0, 0, 0, 0] },
               LA: { hand: { at: [0.56, 0.047, 0.28], pole: [5, 2.5, 0.4] } }, RA: { ang: [0, 15, 0, 22] } },
       hold: { pelvis: { p: [0, 0.37, 0], r: [0, 0, -74] }, spine: [0, 0, 0], head: 0, L: { ang: [0, 0, 0, 0, 0] }, R: { ang: [0, 0, 0, 0, 0] },
               LA: { hand: { at: [0.535, 0.047, 0.262], pole: [0.2, -1, -0.3] } }, RA: { ang: [0, 15, 0, 22] } }
     }
   },
   "Mountain climber lent": {
     timed: { seconds: 30 }, noIso: true, camera: { yaw: 1.3, pitch: 0.22, dist: 4.4, ty: 0.4, tz: -0.2 }, start: "plank", thumb: "inL",
     poses: { plank: L3_PLANK, inL: merge(L3_PLANK, { L: { ang: [115, 4, 0, 125, 0] } }), inR: merge(L3_PLANK, { R: { ang: [115, 4, 0, 125, 0] } }) },
     steps: [step("inL", 1.2, "Genou vers la poitrine", null, "up"), step("plank", 1, "On repose", null, "down"), step("inR", 1.2, "Genou vers la poitrine", null, "up"), step("plank", 1, "On repose", null, "down")]
   },
   "Rotation externe couché sur le côté": {
     sides: "blocks", snapSideChange: true, load: "R", labelSwap: true, sideWord: "épaule", camera: { yaw: 0.05, pitch: 0.3, dist: 3.1, ty: 0.28 }, start: "down", thumb: "up",
     poses: { down: merge(L3_SIDE, { RA: { ang: [0, 14, -48, 90] } }), up: merge(L3_SIDE, { RA: { ang: [0, 10, 30, 90] } }) },
     steps: [step("up", 1.5, "On ouvre", "Coude collé, on ouvre", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 2.5, "Retour lent", "On revient lentement", "down")]
   },
   "Élévation latérale": {
     load: "both", camera: { yaw: 0.2, dist: 4.0 }, start: "down", thumb: "up",
     poses: { down: STAND(0.11, 6), up: merge(STAND(0.11, 6), { LA: { ang: [8, 85, 0, 12] }, RA: { ang: [8, 85, 0, 12] } }) },
     steps: [step("up", 1.5, "On monte", "On monte", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 2.5, "Descente lente", "On redescend", "down")]
   },
   "Wall slides": {
     noIso: true, camera: { yaw: 0.35, dist: 4.0, ty: 1.15 }, props: ["wallBack"], start: "w", thumb: "y",
     poses: {
       w: merge(STAND(0.11, 6), { pelvis: { p: [0, "auto", -0.46], r: [0, 0, 0] }, spine: [0, 0, 0],
         LA: { hand: { at: [0.4, 1.38, -0.5], pole: [1, -0.6, 0] } }, RA: { hand: { at: [-0.4, 1.38, -0.5], pole: [-1, -0.6, 0] } } }),
       y: merge(STAND(0.11, 6), { pelvis: { p: [0, "auto", -0.46], r: [0, 0, 0] }, spine: [0, 0, 0],
         LA: { hand: { at: [0.42, 1.95, -0.5], pole: [1, 0, 0] } }, RA: { hand: { at: [-0.42, 1.95, -0.5], pole: [-1, 0, 0] } } })
     },
     steps: [step("y", 2, "On glisse vers le haut", "On glisse vers le haut", "up"), step("w", 2, "On redescend", "On redescend, coudes au mur", "down")]
   },
   "Élévation en Y": {
     load: "both", camera: { yaw: 0.7, dist: 4.1 }, start: "down", thumb: "up",
     poses: { down: STAND(0.11, 6), up: merge(STAND(0.11, 6), { LA: { ang: [150, 28, 0, 6] }, RA: { ang: [150, 28, 0, 6] } }) },
     steps: [step("up", 2, "On monte en Y", "On monte en Y", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 2.5, "Descente lente", "On redescend", "down")]
   },
   "Pompes contre le mur": {
     camera: { yaw: 1.3, dist: 4.2, ty: 0.95, tz: 0.1 }, props: ["wall"], start: "up", thumb: "down",
     poses: {
       up: merge(STAND(0.12, 4), { pelvis: { p: [0, 0.88, -0.15], r: [14, 0, 0] }, spine: [0, 0, 0], head: 0,
         L: { foot: { at: [0.12, 0, -0.32], yaw: 4, lift: 10 } }, R: { foot: { at: [-0.12, 0, -0.32], yaw: -4, lift: 10 } },
         LA: POMPE_MUR.LA, RA: POMPE_MUR.RA }),
       down: merge(STAND(0.12, 4), { pelvis: { p: [0, 0.84, -0.03], r: [24, 0, 0] }, spine: [0, 0, 0], head: 0,
         L: { foot: { at: [0.12, 0, -0.32], yaw: 4, lift: 30 } }, R: { foot: { at: [-0.12, 0, -0.32], yaw: -4, lift: 30 } },
         LA: POMPE_MUR.LA, RA: POMPE_MUR.RA })
     },
     steps: [step("down", 2, "On descend", "On descend vers le mur", "down"), step("up", 1, "On pousse", "On pousse", "up")]
   },
   // Mains à plat sur le bord d'une table, corps droit des chevilles à la tête
   "Pompes inclinées": {
     camera: { yaw: 1.3, pitch: 0.16, dist: 4.7, ty: 0.72, tz: 0.4 }, props: ["table"], tablePos: { z: 0.75, turn: true }, start: "up", thumb: "down",
     poses: {
       up: { pelvis: { p: [0, 0.79, 0.085], r: [41, 0, 0] }, spine: [0, 0, 0], head: -6,
         L: { foot: { at: [0.11, 0, -0.49], yaw: 0, lift: 48 } }, R: { foot: { at: [-0.11, 0, -0.49], yaw: 0, lift: 48 } }, LA: SUR_TABLE(0.25), RA: SUR_TABLE(-0.25) },
       down: { pelvis: { p: [0, 0.655, 0.215], r: [54, 0, 0] }, spine: [0, 0, 0], head: -8,
         L: { foot: { at: [0.11, 0, -0.49], yaw: 0, lift: 58 } }, R: { foot: { at: [-0.11, 0, -0.49], yaw: 0, lift: 58 } }, LA: SUR_TABLE(0.25), RA: SUR_TABLE(-0.25) }
     },
     steps: [step("down", 2, "Descente lente", "On descend", "down"), step("up", 1, "On pousse", "On pousse", "up")]
   },
   "Pompes complètes": {
     camera: { yaw: 1.4, pitch: 0.2, dist: 4.2, ty: 0.35, tz: 0.75 }, start: "up", thumb: "down",
     poses: {
       up: merge(L3_PF, { pelvis: { p: [0, 0.413, 0.976], r: [71.6, 0, 0] }, spine: [0, 0, 0], head: 0,
         LA: { hand: { at: [0.24, 0.0202, 1.44], pole: [0.6, 0.3, -0.7] } }, RA: { hand: { at: [-0.24, 0.0202, 1.44], pole: [-0.6, 0.3, -0.7] } } }),
       down: merge(L3_PF, { pelvis: { p: [0, 0.243, 1.018], r: [83.3, 0, 0] }, spine: [0, 0, 0], head: 0,
         LA: { hand: { at: [0.24, 0.0202, 1.44], pole: [0.6, 0.3, -0.7] } }, RA: { hand: { at: [-0.24, 0.0202, 1.44], pole: [-0.6, 0.3, -0.7] } } })
     },
     steps: [step("down", 2, "Descente lente", "On descend", "down"), step("up", 1, "On pousse", "On pousse", "up")]
   },
   "T au sol": {
     camera: { yaw: 0.6, pitch: 0.55, dist: 3.4, ty: 0.15, tz: 0.25 }, start: "down", thumb: "up",
     poses: {
       down: merge(L3_PRONE, { LA: { hand: { at: [0.78, 0.06, 0.48], pole: [0, -1, 0.3] } }, RA: { hand: { at: [-0.78, 0.06, 0.48], pole: [0, -1, 0.3] } } }),
       up: merge(L3_PRONE, { head: -14, LA: { hand: { at: [0.76, 0.26, 0.48], pole: [0, -1, 0.3] } }, RA: { hand: { at: [-0.76, 0.26, 0.48], pole: [0, -1, 0.3] } } })
     },
     steps: [step("up", 1, "On lève les bras", "Omoplates serrées", "up"), step("up", 2, "On tient", "On tient", "hold"), step("down", 1.5, "On repose", "On repose", "down")]
   },
   "Rowing un bras appui chaise": {
     sides: "blocks", load: "R", labelSwap: true, sideWord: "bras", camera: { yaw: 1.5, dist: 4.0, ty: 0.7, tz: 0.3 }, props: ["chair"], chair: { z: 0.45, turn: true }, start: "down", thumb: "up",
     poses: {
       down: merge(STAND(0.14, 4), { pelvis: { p: [0, 0.8, -0.02], r: [73, 0, 0] }, spine: [0, 0, 0], head: -22,
         L: { foot: { at: [0.16, 0, 0.3], yaw: 4 } }, R: { foot: { at: [-0.16, 0, -0.15], yaw: -4 } },
         LA: { hand: { at: [0.16, 0.49, 0.64], pole: [0.5, 0, -1] }, touche: { at: [0.16, 0.451, 0.69], n: [0, -1, 0], f: [0, 0, 1], box: [0, 0.425, 0.81, 0.25, 0.025, 0.21] } }, RA: { hand: { at: [-0.2, 0.42, 0.42], pole: [-0.3, -0.2, -1] } } }),
       up: merge(STAND(0.14, 4), { pelvis: { p: [0, 0.8, -0.02], r: [73, 0, 0] }, spine: [0, 0, 0], head: -22,
         L: { foot: { at: [0.16, 0, 0.3], yaw: 4 } }, R: { foot: { at: [-0.16, 0, -0.15], yaw: -4 } },
         LA: { hand: { at: [0.16, 0.49, 0.64], pole: [0.5, 0, -1] }, touche: { at: [0.16, 0.451, 0.69], n: [0, -1, 0], f: [0, 0, 1], box: [0, 0.425, 0.81, 0.25, 0.025, 0.21] } }, RA: { hand: { at: [-0.22, 0.86, 0.2], pole: [-0.3, 1, -0.6] } } })
     },
     steps: [step("up", 1.5, "On tire", "Coude vers le plafond", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 2.5, "Descente lente", "On redescend", "down")]
   },
   "Rowing deux bras penché": {
     load: "both", camera: { yaw: 1.45, dist: 4.0, ty: 0.75 }, start: "down", thumb: "up",
     poses: {
       down: merge(STAND(0.13, 6), { pelvis: { p: [0, "auto", -0.12], r: [48, 0, 0] }, spine: [0, 0, 0], head: -12,
         LA: { hand: { at: [0.2, 0.5, 0.42], pole: [0.3, -0.2, -1] } }, RA: { hand: { at: [-0.2, 0.5, 0.42], pole: [-0.3, -0.2, -1] } } }),
       up: merge(STAND(0.13, 6), { pelvis: { p: [0, "auto", -0.12], r: [48, 0, 0] }, spine: [0, 0, 0], head: -12,
         LA: { hand: { at: [0.22, 0.86, 0.2], pole: [0.3, 1, -0.6] } }, RA: { hand: { at: [-0.22, 0.86, 0.2], pole: [-0.3, 1, -0.6] } } })
     },
     steps: [step("up", 1.5, "On tire", "Coudes vers l'arrière", "up"), step("up", 1, "On serre", "On serre les omoplates", "hold"), step("down", 2.5, "Descente lente", "On redescend", "down")]
   },
   "Tirage inversé sous une table": {
     support: "table", camera: { yaw: 1.45, pitch: 0.15, dist: 4.4, ty: 0.45, tz: 0.4 }, props: ["table"], start: "down", thumb: "up", noIso: false,
     poses: {
       down: { pelvis: { p: [0, 0.15, 0.48], r: [-84, 0, 0] }, spine: [0, 0, 0], head: 10,
         L: { foot: { at: [0.13, 0.03, 1.38], yaw: 0, lift: -70, pole: [0.1, 1, 0] } }, R: { foot: { at: [-0.13, 0.03, 1.38], yaw: 0, lift: -70, pole: [-0.1, 1, 0] } },
         LA: { hand: { at: [0.27, 0.72, 0.0], pole: [1, -0.2, 0] } }, RA: { hand: { at: [-0.27, 0.72, 0.0], pole: [-1, -0.2, 0] } } },
       up: { pelvis: { p: [0, 0.31, 0.52], r: [-70, 0, 0] }, spine: [0, 0, 0], head: 10,
         L: { foot: { at: [0.13, 0.03, 1.38], yaw: 0, lift: -70, pole: [0.1, 1, 0] } }, R: { foot: { at: [-0.13, 0.03, 1.38], yaw: 0, lift: -70, pole: [-0.1, 1, 0] } },
         LA: { hand: { at: [0.27, 0.72, 0.0], pole: [1, -0.4, 0.4] } }, RA: { hand: { at: [-0.27, 0.72, 0.0], pole: [-1, -0.4, 0.4] } } }
     },
     steps: [step("up", 1.5, "On tire", "Poitrine vers la table", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 2.5, "Descente lente", "On redescend", "down")]
   },
   // Le bras reste fixe pendant la flexion du coude et la rotation de l’avant-bras.
   "Curl biceps": {
     uprightBottle: true, load: "both", camera: { yaw: 1.0, dist: 3.8 }, start: "down", thumb: "up",
     poses: { down: curlPose(0, -90), up: curlPose(135, 0) },
     steps: [step("up", 1.5, "On plie", "On plie", "up"), step("down", 2.5, "Descente lente", "On redescend", "down")]
   },
   "Extension triceps au-dessus de la tête": {
     load: "both", camera: { yaw: 1.1, dist: 4.0, ty: 1.1 }, start: "down", thumb: "up",
     poses: { down: merge(STAND(0.11, 6), { LA: { ang: [165, 12, 0, 140] }, RA: { ang: [165, 12, 0, 140] } }),
              up: merge(STAND(0.11, 6), { LA: { ang: [170, 12, 0, 8] }, RA: { ang: [170, 12, 0, 8] } }) },
     steps: [step("up", 1.5, "On tend", "On tend les bras", "up"), step("down", 2.5, "On replie", "On replie lentement", "down")]
   },
   "Curl marteau tempo lent": {
     uprightBottle: true, load: "both", camera: { yaw: 1.0, dist: 3.8 }, start: "down", thumb: "up",
     poses: { down: curlPose(0, -90), up: curlPose(130, -90) },
     steps: [step("up", 3, "On monte en 3 s", "On monte, trois secondes", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 3, "On descend en 3 s", "On descend, trois secondes", "down")]
   },

    /* ═══ Bibliothèque, lot 4 : équilibre, mobilité, cardio ═══ */
   "Tandem talon-pointe": {
     timed: { seconds: 30 }, noIso: true, camera: { yaw: 1.1 }, start: "up", thumb: "hold",
     poses: {
       up: STAND(0.1, 0),
       hold: merge(STAND(0.1, 0), { L: { foot: { at: [0.0, 0, 0.4], yaw: 0 } }, R: { foot: { at: [-0.0, 0, 0.12], yaw: 0 } }, pelvis: { p: [0, "auto", 0.14], r: [0, 0, 0] } }, L4_ARMS_OUT),
       hold2: merge(STAND(0.1, 0), { L: { foot: { at: [0.0, 0, 0.4], yaw: 0 } }, R: { foot: { at: [-0.0, 0, 0.12], yaw: 0 } }, pelvis: { p: [0, "auto", 0.14], r: [0, 0, 2] } }, L4_ARMS_OUT)
     },
     steps: [step("hold", 1.5, "Pied devant pied", null, "hold"), step("hold2", 1.5, "On tient", null, "hold")]
   },
   "Unipodal yeux fermés": {
     timed: { seconds: 30 }, sides: "blocks", sideWord: "pied", noIso: true, camera: { yaw: 1.0 }, start: "up", thumb: "hold",
     poses: { up: merge(L4_one({ L: { ang: [0, 3, 0, 0, 0] } }), L4_CROSS), hold: merge(L4_one(), L4_CROSS), hold2: merge(L4_one({ pelvis: { p: [0, "auto", 0], r: [0, 0, 2] } }), L4_CROSS) },
     steps: [step("hold", 1.5, "Yeux fermés", null, "hold"), step("hold2", 1.5, "On tient", null, "hold")]
   },
   "Unipodal sur coussin": {
     timed: { seconds: 30 }, sides: "blocks", sideWord: "pied", noIso: true, camera: { yaw: 1.0 }, props: ["cushion"], start: "up", thumb: "hold",
     poses: {
       up: merge(L4_one({ R: { foot: { at: [-0.1, 0.08, 0.12], yaw: 0 } }, L: { ang: [0, 3, 0, 0, 0] } }), L4_ARMS_OUT),
       hold: merge(L4_one({ R: { foot: { at: [-0.1, 0.08, 0.12], yaw: 0 } } }), L4_ARMS_OUT),
       hold2: merge(L4_one({ R: { foot: { at: [-0.1, 0.08, 0.12], yaw: 0 } }, pelvis: { p: [0, "auto", 0], r: [0, 0, 3] } }), L4_ARMS_OUT)
     },
     steps: [step("hold", 1.5, "Sur le coussin", null, "hold"), step("hold2", 1.5, "On tient", null, "hold")]
   },
   "Toucher en étoile unipodal": {
     sides: "blocks", sideWord: "pied", labelSwap: true, noIso: true, camera: { yaw: 0.8, dist: 4.2 }, start: "up", thumb: "side",
     poses: {
       up: L4_one({ L: { ang: [0, 3, 0, 10, 0] } }),
       front: merge(L4_one(), { pelvis: { p: [0, 0.749, -0.05], r: [12, 0, 0] }, spine: [8, 0, 0], L: { foot: { at: [0.02, 0, 0.62], yaw: 0, lift: 10 } } }, L4_ARMS_OUT),
       side: merge(L4_one(), { pelvis: { p: [-0.05, 0.78, -0.06], r: [14, 0, -4] }, spine: [8, 0, 0], L: { foot: { at: [0.55, 0, 0.22], yaw: 30, lift: 10 } } }, L4_ARMS_OUT),
       back: merge(L4_one(), { pelvis: { p: [0, 0.774, 0.04], r: [30, 0, 0] }, spine: [12, 0, 0], L: { foot: { at: [0.3, 0, -0.45], yaw: 20, lift: 30 } } }, L4_ARMS_OUT)
     },
     steps: [step("front", 1.5, "Devant", "Devant", "down"), step("up", 1, "Retour", null, "up"), step("side", 1.5, "Sur le côté", "Côté", "down"), step("up", 1, "Retour", null, "up"),
             step("back", 1.5, "Derrière", "Derrière", "down"), step("up", 1, "Retour", null, "up")]
   },
   "Chat-vache": {
     noIso: true, camera: { yaw: 1.35, pitch: 0.2, dist: 3.6, ty: 0.45, tz: 0.15 }, start: "flat", thumb: "cat",
     poses: { flat: QUAD, cat: merge(QUAD, { spine: [26, 0, 0], head: 25, curve: 1.1, pelvis: { p: [0, 0.506, 0], r: [62, 0, 0] }, L: { ang: [62, 3, 0, 90, -60] }, R: { ang: [62, 3, 0, 90, -60] } }), cow: merge(QUAD, { spine: [-20, 0, 0], head: -25, curve: -0.9, pelvis: { p: [0, 0.506, 0], r: [94, 0, 0] }, L: { ang: [94, 3, 0, 90, -60] }, R: { ang: [94, 3, 0, 90, -60] } }) },
     steps: [step("cat", 2.5, "Dos rond", "On arrondit, on souffle", "up"), step("cow", 2.5, "Dos creux", "On creuse, on inspire", "down")]
   },
   "Rotation thoracique à quatre pattes": {
     sides: "blocks", noIso: true, camera: { yaw: 0.15, pitch: 0.25, dist: 3.9, ty: 0.6, tz: 0.2 }, start: "down", thumb: "up",
     poses: {
       down: merge(QUAD, { LA: { hand: { at: [0.05, 0.2, 0.42], pole: [1, 0, 0] } } }),
       up: merge(QUAD, { spine: [0, 0, 40], head: 0, LA: { hand: { at: [0.62, 0.95, 0.4], pole: [0, -0.2, -1] } } })
     },
     steps: [step("up", 2, "On ouvre", "On ouvre vers le plafond", "up"), step("up", 1, "On regarde la main", null, "hold"), step("down", 2, "On revient", "On revient", "down")]
   },
   "Fente psoas dynamique": {
     sides: "blocks", noIso: true, labelSwap: true, sideWord: "hanche", camera: { yaw: 1.45, dist: 4.0, ty: 0.55, tz: 0.1 }, start: "back", thumb: "fwd",
     poses: {
       back: L4_KNEEL,
       fwd: merge(L4_KNEEL, { pelvis: { p: [0, 0.47, 0.16], r: [-4, 0, 0] }, spine: [-4, 0, 0], RA: { ang: [170, 8, 0, 8] } })
     },
     steps: [step("fwd", 2, "Bassin vers l'avant", "On avance le bassin", "up"), step("fwd", 2, "On tient", "On tient", "hold"), step("back", 2, "On revient", "On revient", "down")]
   },
   // Le bassin roule autour de l'axe du corps (x : -90 à plat, -50 à gauche, -130 à droite), le buste reste à plat
   "Essuie-glace genoux pliés": (function () {
     var P = function (d) { return merge(BRIDGE_DOWN, { pathKind: "contact", pelvis: { p: [0, 0.135 + Math.abs(d) * 0.045, 0], r: [-90 + 40 * d, 90, -90] }, spine: [0, 0, -40 * d],
       L: { foot: { at: [0.13 + 0.06 * d, 0, 0.72], yaw: 25 * d, pole: [0.15 + d, 1 - 0.55 * Math.abs(d), 0] } }, R: { foot: { at: [-0.13 + 0.06 * d, 0, 0.72], yaw: 25 * d, pole: [-0.15 + d, 1 - 0.55 * Math.abs(d), 0] } },
       LA: { hand: { at: [0.62, 0.042, -0.2], pole: [0.3, 0.2, -1] } }, RA: { hand: { at: [-0.62, 0.042, -0.2], pole: [-0.3, 0.2, -1] } } }); };
     return { noIso: true, camera: { yaw: 0.35, pitch: 0.55, dist: 3.3, ty: 0.2, tz: 0.2 }, start: "mid", thumb: "left", poses: { mid: P(0), left: P(1), right: P(-1) },
       steps: [step("left", 2, "Les genoux tombent d'un côté", "Les genoux tombent d'un côté, épaules au sol", "up"), step("mid", 1.5, "Retour au milieu", "Retour au milieu", "down"), step("right", 2, "Puis de l'autre côté", null, "up"), step("mid", 1.5, "Retour au milieu", null, "down")] };
   })(),

   "Montées de genoux": {
     timed: { seconds: 30 }, noIso: true, camera: { yaw: 1.2 }, start: "up", thumb: "kL",
     poses: { up: STAND(0.1, 4),
       kL: merge(STAND(0.1, 4), { L: { ang: [85, 3, 0, 90, 0] }, LA: { ang: [-20, 7, 0, 80] }, RA: { ang: [40, 7, 0, 80] } }),
       kR: merge(STAND(0.1, 4), { R: { ang: [85, 3, 0, 90, 0] }, RA: { ang: [-20, 7, 0, 80] }, LA: { ang: [40, 7, 0, 80] } }) },
     steps: [step("kL", 0.6, "Genou haut", null, "up"), step("up", 0.4, "Genou haut", null, "down"), step("kR", 0.6, "Genou haut", null, "up"), step("up", 0.4, "Genou haut", null, "down")]
   },
   "Jumping jack sans saut": {
     timed: { seconds: 30 }, noIso: true, camera: { yaw: 0.25, dist: 4.3 }, start: "up", thumb: "oL",
     poses: { up: STAND(0.1, 4),
       oL: merge(STAND(0.1, 4), { L: { foot: { at: [0.5, 0, 0.12], yaw: 10 } }, pelvis: { p: [0.05, "auto", 0], r: [0, 0, 0] }, LA: { ang: [0, 155, 0, 10] }, RA: { ang: [0, 155, 0, 10] } }),
       oR: merge(STAND(0.1, 4), { R: { foot: { at: [-0.5, 0, 0.12], yaw: -10 } }, pelvis: { p: [-0.05, "auto", 0], r: [0, 0, 0] }, LA: { ang: [0, 155, 0, 10] }, RA: { ang: [0, 155, 0, 10] } }) },
     steps: [step("oL", 0.7, "Pied et bras", null, "up"), step("up", 0.6, "On revient", null, "down"), step("oR", 0.7, "Pied et bras", null, "up"), step("up", 0.6, "On revient", null, "down")]
   },
   "Skater latéral sans saut": {
     timed: { seconds: 30 }, noIso: true, camera: { yaw: 0.4, dist: 4.3 }, start: "up", thumb: "sL",
     poses: { up: STAND(0.12, 4),
       sL: merge(STAND(0.12, 4), { pelvis: { p: [0.12, 0.8, 0.02], r: [20, 0, 0] }, spine: [10, 0, 0], L: { foot: { at: [0.22, 0, 0.14], yaw: 6 } }, R: { foot: { at: [0.05, 0, -0.3], yaw: 20, lift: 50 } },
         LA: { ang: [-20, 10, 0, 20] }, RA: { ang: [60, -20, 0, 20] } }),
       sR: merge(STAND(0.12, 4), { pelvis: { p: [-0.12, 0.8, 0.02], r: [20, 0, 0] }, spine: [10, 0, 0], R: { foot: { at: [-0.22, 0, 0.14], yaw: -6 } }, L: { foot: { at: [-0.05, 0, -0.3], yaw: -20, lift: 50 } },
         RA: { ang: [-20, 10, 0, 20] }, LA: { ang: [60, -20, 0, 20] } }) },
     steps: [step("sL", 1, "On croise derrière", null, "down"), step("up", 0.7, "On revient", null, "up"), step("sR", 1, "On croise derrière", null, "down"), step("up", 0.7, "On revient", null, "up")]
   },

    /* ═══ Bibliothèque, lot 5 : élastique et charge ═══ */
   "Rotation externe à l'élastique": {
     sides: "blocks", sideWord: "épaule", labelSwap: true, camera: { yaw: 0.25, dist: 3.6, ty: 1.0 }, start: "in", thumb: "out",
     bands: [["RH", [0.5, 1.02, 0.25]]],
     poses: { in: merge(STAND(0.11, 6), { RA: { ang: [0, 6, -40, 90] } }), out: merge(STAND(0.11, 6), { RA: { ang: [0, 6, 40, 90] } }) },
     steps: [step("out", 1.5, "On ouvre", "Coude collé, on ouvre", "up"), step("out", 1, "On tient", "On tient", "hold"), step("in", 2.5, "Retour lent", "On revient lentement", "down")]
   },
   "Pull-apart à l'élastique": {
     camera: { yaw: 0.45, dist: 3.7, ty: 1.1 }, start: "in", thumb: "out", bands: [["LH", "RH"]],
     poses: {
       in: merge(STAND(0.11, 6), { LA: { hand: { at: [0.16, 1.36, 0.55], pole: [1, -0.3, 0] } }, RA: { hand: { at: [-0.16, 1.36, 0.55], pole: [-1, -0.3, 0] } } }),
       out: merge(STAND(0.11, 6), { LA: { hand: { at: [0.66, 1.36, 0.16], pole: [0.3, -1, 0] } }, RA: { hand: { at: [-0.66, 1.36, 0.16], pole: [-0.3, -1, 0] } } })
     },
     steps: [step("out", 1.5, "On écarte", "On écarte, omoplates serrées", "up"), step("out", 1, "On tient", "On tient", "hold"), step("in", 2, "Retour lent", "On revient", "down")]
   },
   "Tirage horizontal à l'élastique": {
     gripBand: true, camera: { yaw: 1.2, dist: 4.0, ty: 1.0, tz: 0.2 }, start: "out", thumb: "in", bands: [["LH", [0, 1.05, 0.95]], ["RH", [0, 1.05, 0.95]]],
     poses: {
       out: merge(STAND(0.12, 6), { pelvis: { p: [0, "auto", 0], r: [4, 0, 0] }, LA: { hand: { at: [0.16, 1.18, 0.54], pole: [1, -0.4, 0] } }, RA: { hand: { at: [-0.16, 1.18, 0.54], pole: [-1, -0.4, 0] } } }),
       in: merge(STAND(0.12, 6), { pelvis: { p: [0, "auto", 0], r: [0, 0, 0] }, LA: { hand: { at: [0.22, 1.09, 0.16], pole: [0.25, -0.3, -1] } }, RA: { hand: { at: [-0.22, 1.09, 0.16], pole: [-0.25, -0.3, -1] } } })
     },
     steps: [step("in", 1.5, "On tire", "Coudes vers l'arrière", "up"), step("in", 1, "On serre", "On serre les omoplates", "hold"), step("out", 2, "Retour lent", "On revient", "down")]
   },
   "Face pull à l'élastique": {
     gripBand: true, camera: { yaw: 1.2, dist: 4.0, ty: 1.15, tz: 0.2 }, start: "out", thumb: "in", bands: [["LH", [0, 1.62, 0.95]], ["RH", [0, 1.62, 0.95]]],
     poses: {
       out: merge(STAND(0.12, 6), { LA: { hand: { at: [0.12, 1.5, 0.58], pole: [1, 0, 0] } }, RA: { hand: { at: [-0.12, 1.5, 0.58], pole: [-1, 0, 0] } } }),
       in: merge(STAND(0.12, 6), { LA: { hand: { at: [0.26, 1.64, 0.14], pole: [1, 0.4, -0.4] } }, RA: { hand: { at: [-0.26, 1.64, 0.14], pole: [-1, 0.4, -0.4] } } })
     },
     steps: [step("in", 1.5, "On tire vers le visage", "Mains vers les oreilles", "up"), step("in", 1, "On tient", "On tient", "hold"), step("out", 2, "Retour lent", "On revient", "down")]
   },
   "Rotation interne à l'élastique": {
     sides: "blocks", sideWord: "épaule", labelSwap: true, camera: { yaw: 0.25, dist: 3.6, ty: 1.0 }, start: "out", thumb: "in",
     bands: [["RH", [-0.75, 1.02, 0.25]]],
     poses: { out: merge(STAND(0.11, 6), { RA: { ang: [0, 6, 35, 90] } }), in: merge(STAND(0.11, 6), { RA: { ang: [0, 6, -55, 90] } }) },
     steps: [step("in", 1.5, "On ramène", "Coude collé, on ramène vers le ventre", "up"), step("in", 1, "On tient", "On tient", "hold"), step("out", 2.5, "Retour lent", "On revient lentement", "down")]
   },
   "Pallof press": {
     sides: "blocks", camera: { yaw: 0.9, dist: 4.0, ty: 1.0 }, start: "in", thumb: "out", bands: [["LH", [0.85, 1.12, 0.42]]],
     poses: {
       in: merge(STAND(0.15, 8), { pelvis: { p: [0, 0.88, 0], r: [4, 0, 0] }, LA: { hand: { at: [0.03, 1.14, 0.31], pole: [1, -0.8, 0] } }, RA: { hand: { at: [-0.03, 1.14, 0.31], pole: [-1, -0.8, 0] } } }),
       out: merge(STAND(0.15, 8), { pelvis: { p: [0, 0.88, 0], r: [4, 0, 0] }, LA: { hand: { at: [0.03, 1.13, 0.6], pole: [1, -0.5, 0] } }, RA: { hand: { at: [-0.03, 1.13, 0.6], pole: [-1, -0.5, 0] } } })
     },
     steps: [step("out", 1.5, "On pousse devant", "On pousse, le buste ne tourne pas", "up"), step("out", 2, "On résiste", "On résiste", "hold"), step("in", 1.5, "On ramène", "On ramène", "down")]
   },
   "Squat élastique aux genoux": {
     camera: { yaw: 0.45, dist: 4.0 }, start: "up", thumb: "down", bands: [["LK", "RK"]],
     poses: { up: merge(STAND(0.15, 12), { LA: { ang: [80, 6, 0, 0] }, RA: { ang: [80, 6, 0, 0] } }),
              down: merge(STAND(0.15, 12), L5_SQ_DOWN, { LA: { ang: [80, 6, 0, 0] }, RA: { ang: [80, 6, 0, 0] } }) },
     steps: [step("down", 2, "On descend", "Genoux qui poussent l'élastique", "down"), step("up", 1, "On monte", "On monte", "up")]
   },
   "Extension terminale du genou": {
     sides: "blocks", sideWord: "jambe", camera: { yaw: 1.25, dist: 3.8, ty: 0.7 }, start: "bent", thumb: "bent", bands: [["LK", [0.1, 0.45, 0.85]]],
     poses: {
       bent: merge(STAND(0.1, 0), { pelvis: { p: [0, 0.85, -0.03], r: [6, 0, 0] }, L: { foot: { at: [0.1, 0, 0.18], yaw: 0 } }, R: { foot: { at: [-0.1, 0, -0.2], yaw: 0, lift: 30 } } }),
       straight: merge(STAND(0.1, 0), { pelvis: { p: [0, "auto", -0.02], r: [2, 0, 0] }, L: { foot: { at: [0.1, 0, 0.18], yaw: 0 } }, R: { foot: { at: [-0.1, 0, -0.2], yaw: 0, lift: 30 } } })
     },
     steps: [step("straight", 1.2, "On tend le genou", "On verrouille le genou", "up"), step("straight", 2, "On tient", "On serre la cuisse", "hold"), step("bent", 1.5, "On relâche", "On relâche", "down")]
   },
   "Marche latérale élastique": {
     camera: { yaw: 0.2, dist: 4.2 }, start: "base", thumb: "wide", bands: [["LA", "RA"]], noIso: true,
     poses: {
       base: merge(STAND(0.13, 6), { L: { foot: { at: [0.1425434, 0, 0.1193426], yaw: 6, pole: [0.105, 0.05, 0.995] } }, R: { foot: { at: [-0.1425434, 0, 0.1193426], yaw: -6, pole: [-0.105, 0.05, 0.995] } }, pelvis: { p: [0, 0.82, -0.08], r: [14, 0, 0] }, spine: [8, 0, 0], LA: { ang: [30, 10, 0, 60] }, RA: { ang: [30, 10, 0, 60] } }),
       wide: merge(STAND(0.13, 6), { pelvis: { p: [0.12, 0.817, -0.08], r: [14, 0, 0] }, spine: [8, 0, 0], L: { foot: { at: [0.38, 0, 0.12], yaw: 6, pole: [0.46, 0.05, 1] } }, R: { foot: { at: [-0.1425434, 0, 0.1193426], yaw: -6, pole: [-0.46, 0.05, 1] } }, LA: { ang: [30, 10, 0, 60] }, RA: { ang: [30, 10, 0, 60] } })
     },
     steps: [step("wide", 1, "Un pas sur le côté", "Pas sur le côté", "up"), step("base", 1, "L'autre pied suit", "L'autre suit", "down")]
   },
   "Goblet squat": {
     load: "L", camera: { yaw: 0.65, dist: 4.0 }, start: "up", thumb: "down",
     poses: { up: merge(STAND(0.15, 14), L5_GOB), down: merge(STAND(0.15, 14), L5_SQ_DOWN, { spine: [8, 0, 0] }, { LA: { hand: { at: [0.05, 0.99, 0.21], pole: [1, -0.6, 0] } }, RA: { hand: { at: [-0.05, 0.99, 0.21], pole: [-1, -0.6, 0] } } }) },
     steps: [step("down", 2, "On descend", "On descend, buste droit", "down"), step("up", 1, "On monte", "On pousse dans les talons", "up")]
   },
   "Soulevé de terre roumain avec charge": {
     load: "both", camera: { yaw: 1.4, dist: 4.1 }, start: "up", thumb: "down",
     poses: { up: STAND(0.12, 4),
       down: merge(STAND(0.12, 4), { pelvis: { p: [0, "auto", -0.16], r: [62, 0, 0] }, head: -12, LA: { ang: [62, 6, 0, 5] }, RA: { ang: [62, 6, 0, 5] } }) },
     steps: [step("down", 2.5, "On bascule", "Fesses en arrière, dos plat", "down"), step("up", 1.5, "On remonte", "On serre les fessiers", "up")]
   },
   "Développé épaules assis": {
     load: "both", camera: { yaw: 0.5, dist: 3.8, ty: 1.05 }, props: ["chair"], start: "down", thumb: "up",
     poses: {
       down: merge(L5_SEAT, { LA: { hand: { at: [0.39, 1.12, -0.2], pole: [0, -1, 0] }, roll: 180 }, RA: { hand: { at: [-0.39, 1.12, -0.2], pole: [0, -1, 0] }, roll: 180 } }),
       up: merge(L5_SEAT, { LA: { hand: { at: [0.31, 1.58, -0.27], pole: [1, -1, 0] }, roll: 180 }, RA: { hand: { at: [-0.31, 1.58, -0.27], pole: [-1, -1, 0] }, roll: 180 } })
     },
     steps: [step("up", 1.5, "On pousse", "On pousse vers le plafond", "up"), step("down", 2.5, "Descente lente", "On redescend", "down")]
   },
   "Fente avec charge": {
     load: "both", sides: "blocks", firstSide: "R", sideWord: "jambe", camera: { yaw: 1.15, dist: 4.4, tz: 0.45 }, start: "up", thumb: "down",
     poses: { up: STAND(0.1, 0),
       down: merge(STAND(0.1, 0), { pelvis: { p: [0, 0.55, 0.54], r: [0, 0, 0] }, spine: [0, 0, 0], L: { foot: { at: [0.1, 0, 1.06], yaw: 0 } }, R: { foot: { at: [-0.1, 0, 0.12], yaw: 0, lift: 40 } } }) },
     steps: [step("down", 2, "On descend", "On descend", "down"), step("up", 1, "On revient", "On pousse, on revient", "up")]
   },
   "Hip thrust lesté": {
     load: "both", camera: { yaw: 1.3, pitch: 0.2, dist: 4.0, ty: 0.4, tz: -0.08 }, props: ["bench"], bench: { x: 0, z: -0.6, along: "x" }, start: "down", thumb: "up",
     poses: {
       down: { pelvis: { p: [0, 0.27, -0.02], r: [-62, 0, 0] }, spine: [0, 0, 0], head: 25, L: { foot: { at: [0.15, 0, 0.5], yaw: 5 } }, R: { foot: { at: [-0.15, 0, 0.5], yaw: -5 } },
               LA: { ang: [5, 22, 0, 10] }, RA: { ang: [5, 22, 0, 10] } },
       up: { pelvis: { p: [0, 0.55, 0.0], r: [-88, 0, 0] }, spine: [0, 0, 0], head: 30, L: { foot: { at: [0.15, 0, 0.5], yaw: 5 } }, R: { foot: { at: [-0.15, 0, 0.5], yaw: -5 } },
             LA: { ang: [5, 22, 0, 10] }, RA: { ang: [5, 22, 0, 10] } }
     },
     steps: [step("up", 1.5, "On monte", "On pousse dans les talons", "up"), step("up", 1.5, "On serre", "On serre les fessiers", "hold"), step("down", 2.5, "Descente lente", "On redescend", "down")]
   },

   // ── Bibliothèque, lot 6 : matériel de la maison (bâton, ballon, serviette, bouteilles) et poids du corps ──
   "Élévation du bâton bras tendus": {
     tool: "stick", noIso: true, camera: { yaw: 0.55, dist: 4.1, ty: 1.1 }, start: "down", thumb: "up",
     poses: { down: merge(STAND(0.11, 6), { LA: { hand: { at: [0.3, 0.88, 0.26], pole: [1, -0.3, 0] } }, RA: { hand: { at: [-0.3, 0.88, 0.26], pole: [-1, -0.3, 0] } } }),
              up: merge(STAND(0.11, 6), { LA: { hand: { at: [0.3, 1.98, 0.06], pole: [1, 0, 0] } }, RA: { hand: { at: [-0.3, 1.98, 0.06], pole: [-1, 0, 0] } } }) },
     steps: [step("up", 2, "On monte le bâton", "On monte, bras tendus", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 2, "On redescend", "On redescend", "down")]
   },
   "Rotation du buste bâton sur les épaules": {
     tool: "stickBack", sides: "alternate", noIso: true, camera: { yaw: 0.35, pitch: 0.55, dist: 3.9, ty: 1.2 }, start: "mid", thumb: "turn",
     poses: { mid: merge(STAND(0.15, 8), { LA: BACK_HAND(1), RA: BACK_HAND(-1) }),
              turn: merge(STAND(0.15, 8), { spine: [2, 0, 38], head: 0, LA: BACK_HAND(1), RA: BACK_HAND(-1) }) },
     steps: [step("turn", 2, "On tourne le buste", "On tourne, le bassin reste face", "up"), step("mid", 2, "Retour au centre", "Retour au centre", "down")]
   },
   "Good morning au bâton": {
     tool: "stickBack", camera: { yaw: 0.85, pitch: 0.18, dist: 4.0, ty: 0.95 }, start: "up", thumb: "down",
     poses: { up: merge(STAND(0.12, 6), { pelvis: { p: [0, "auto", 0], r: [0, 0, 0], dy: -0.02 }, LA: BACK_HAND(1), RA: BACK_HAND(-1) }),
              down: merge(STAND(0.12, 6), { pelvis: { p: [0, "auto", -0.14], r: [55, 0, 0], dy: -0.02 }, spine: [8, 0, 0], head: -20, LA: BACK_HAND(1), RA: BACK_HAND(-1) }) },
     steps: [step("down", 2.5, "On bascule en avant", "Dos droit, on bascule", "down"), step("up", 1.5, "On se redresse", "On serre les fessiers, on remonte", "up")]
   },
   "Serrage de ballon entre les genoux": {
     tool: "ballKnees", camera: { yaw: 0.45, dist: 3.6, ty: 0.7 }, props: ["chair"], start: "rest", thumb: "sq",
     poses: { rest: merge(SEAT, { L: { foot: { at: [0.13, 0, 0.16], yaw: 4 } }, R: { foot: { at: [-0.13, 0, 0.16], yaw: -4 } }, LA: { ang: [4, 12, 0, 40] }, RA: { ang: [4, 12, 0, 40] } }),
              sq: merge(SEAT, { L: { foot: { at: [0.11, 0, 0.16], yaw: 2 } }, R: { foot: { at: [-0.11, 0, 0.16], yaw: -2 } }, LA: { ang: [4, 12, 0, 40] }, RA: { ang: [4, 12, 0, 40] } }) },
     steps: [step("sq", 1, "On serre", "On serre le ballon", "up"), step("sq", 4, "On tient", "On tient", "hold"), step("rest", 2, "On relâche", "On relâche", "down")]
   },
   "Pont avec ballon entre les genoux": {
     tool: "ballKnees", camera: { yaw: 1.2, pitch: 0.38, dist: 3.4, ty: 0.25, tz: 0 }, start: "down", thumb: "up",
     poses: { down: merge(BRIDGE_DOWN, { L: { foot: { at: [0.11, 0, 0.74], yaw: 0, pole: [0.05, 1, 0] } }, R: { foot: { at: [-0.11, 0, 0.74], yaw: 0, pole: [-0.05, 1, 0] } } }),
              up: merge(BRIDGE_UP, { L: { foot: { at: [0.11, 0, 0.74], yaw: 0, pole: [0.05, 1, 0] } }, R: { foot: { at: [-0.11, 0, 0.74], yaw: 0, pole: [-0.05, 1, 0] } } }) },
     steps: [step("up", 1.5, "On monte", "On monte en serrant le ballon", "up"), step("up", 2, "On tient", "On tient", "hold"), step("down", 3, "Descente lente", "On descend lentement", "down")]
   },
   "Squat ballon bras tendus": {
     tool: "ball", camera: { yaw: 0.75, dist: 4.1 }, start: "up", thumb: "down",
     poses: { up: merge(STAND(0.15, 12), { LA: { hand: { at: [0.12, 1.2, 0.3], pole: [1, -0.6, 0] } }, RA: { hand: { at: [-0.12, 1.2, 0.3], pole: [-1, -0.6, 0] } } }),
              down: merge(STAND(0.15, 12), L5_SQ_DOWN, { LA: { hand: { at: [0.12, 1.08, 0.58], pole: [1, 0, 0] } }, RA: { hand: { at: [-0.12, 1.08, 0.58], pole: [-1, 0, 0] } } }) },
     steps: [step("down", 2, "On descend, bras devant", "On descend, on tend les bras", "down"), step("up", 1, "On remonte", "On pousse dans les talons", "up")]
   },
   "Tirage serviette au-dessus de la tête": {
     gripTowel: true, tool: "towel", camera: { yaw: 0.35, dist: 4.0, ty: 1.2 }, start: "up", thumb: "down",
     poses: { up: merge(STAND(0.12, 6), { LA: { hand: { at: [0.42, 1.96, -0.17], pole: [1, 0, 0] } }, RA: { hand: { at: [-0.42, 1.96, -0.17], pole: [-1, 0, 0] } } }),
              down: merge(STAND(0.12, 6), { LA: { hand: { at: [0.46, 1.49, -0.26], pole: [1, -1, -0.3] } }, RA: { hand: { at: [-0.46, 1.49, -0.26], pole: [-1, -1, -0.3] } } }) },
     steps: [step("down", 1.5, "On tire vers le bas", "On tire, coudes vers les côtes", "down"), step("down", 1, "On serre", "On serre les omoplates", "hold"), step("up", 2, "On remonte", "On remonte", "up")]
   },
   "Écartement de serviette bras tendus": {
     gripTowel: true, tool: "towel", camera: { yaw: 0.55, dist: 3.9, ty: 1.15 }, start: "rest", thumb: "pull",
     poses: { rest: merge(STAND(0.12, 6), { sag: .085, LA: { hand: { at: [0.22, 1.45, 0.56], pole: [1, -0.5, 0] } }, RA: { hand: { at: [-0.22, 1.45, 0.56], pole: [-1, -0.5, 0] } } }),
              pull: merge(STAND(0.12, 6), { sag: .006, LA: { hand: { at: [0.27, 1.45, 0.56], pole: [1, -0.5, 0] } }, RA: { hand: { at: [-0.27, 1.45, 0.56], pole: [-1, -0.5, 0] } } }) },
     steps: [step("pull", 1, "On tire", "On tire sur la serviette", "up"), step("pull", 5, "On tient", "On tient, les omoplates se serrent", "hold"), step("rest", 2, "On relâche", "On relâche", "down")]
   },
   "Élévation frontale avec bouteilles": {
     load: "both", camera: { yaw: 1.0, dist: 4.0 }, start: "down", thumb: "up",
     poses: { down: STAND(0.11, 6), up: merge(STAND(0.11, 6), { LA: { ang: [88, 8, 0, 6] }, RA: { ang: [88, 8, 0, 6] } }) },
     steps: [step("up", 1.5, "On monte devant", "On monte devant soi", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 2.5, "Descente lente", "On redescend", "down")]
   },
   "Squat et développé avec bouteilles": {
     load: "both", camera: { yaw: 0.7, dist: 4.2, ty: 1.0 }, start: "down", thumb: "up",
     poses: { down: merge(STAND(0.15, 12), L5_SQ_DOWN, { LA: { ang: [30, 30, 0, 135] }, RA: { ang: [30, 30, 0, 135] } }),
              up: merge(STAND(0.15, 12), { LA: { ang: [172, 14, 0, 6] }, RA: { ang: [172, 14, 0, 6] } }) },
     steps: [step("up", 1.5, "On pousse vers le haut", "On remonte et on pousse", "up"), step("down", 2, "On redescend en squat", "On redescend", "down")]
   },
   "Marche du fermier sur place": {
     load: "both", timed: { seconds: 40 }, noIso: true, camera: { yaw: 1.1, dist: 4.1 }, start: "up", thumb: "kL",
     poses: { up: merge(STAND(0.11, 4), { LA: { ang: [2, 15, 0, 4] }, RA: { ang: [2, 15, 0, 4] } }),
       kL: merge(STAND(0.11, 4), { L: { ang: [40, 3, 0, 50, 0] }, LA: { ang: [2, 15, 0, 4] }, RA: { ang: [2, 15, 0, 4] } }),
       kR: merge(STAND(0.11, 4), { R: { ang: [40, 3, 0, 50, 0] }, LA: { ang: [2, 15, 0, 4] }, RA: { ang: [2, 15, 0, 4] } }) },
     steps: [step("kL", 0.6, "On marche, buste droit", null, "up"), step("up", 0.4, "On marche, buste droit", null, "down"), step("kR", 0.6, "On marche, buste droit", null, "up"), step("up", 0.4, "On marche, buste droit", null, "down")]
   },
   "Relevé de jambe tendue couché": {
     sides: "blocks", sideWord: "jambe", camera: { yaw: 1.25, pitch: 0.35, dist: 3.5, ty: 0.25, tz: 0.1 }, start: "down", thumb: "up",
     poses: { down: merge(BRIDGE_DOWN, { L: { ang: [-2, 4, 0, 0, 0] } }),
              up: merge(BRIDGE_DOWN, { L: { ang: [42, 4, 0, 0, -10] } }) },
     steps: [step("up", 1.5, "On monte la jambe tendue", "On monte, genou tendu", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 2.5, "Descente lente", "On redescend", "down")]
   },
   "Talons-fesses debout": {
     sides: "blocks", sideWord: "jambe", camera: { yaw: 1.4, dist: 4.0, ty: 0.85 }, props: ["wall"], start: "down", thumb: "up",
     poses: { down: merge(STAND(0.1, 0), WALL_HANDS, { pelvis: { p: [0, "auto", 0.06], r: [6, 0, 0] }, L: { ang: [4.5, 0, 0, 5.1, 6.6] } }),   // même posture qu'avec le pied posé, sans saccade quand il décolle
             
              up: merge(STAND(0.1, 0), WALL_HANDS, { pelvis: { p: [0, "auto", 0.06], r: [6, 0, 0] }, L: { ang: [-4, 3, 0, 105, -10] } }) },
     steps: [step("up", 1.5, "Le talon monte vers la fesse", "Le talon monte vers la fesse", "up"), step("down", 2.5, "Descente lente", "On redescend", "down")]
   },
   "Toucher d'épaule en planche": {
     timed: { seconds: 30 }, sides: "alternate", noIso: true, camera: { yaw: 1.0, pitch: 0.3, dist: 3.9, ty: 0.35, tz: 0 }, start: "hold", thumb: "tap",
     poses: { hold: L3_PLANK,
              tap: merge(L3_PLANK, { LA: { hand: { at: [-0.12, 0.62, 0.3], pole: [0.6, 0.3, -0.7] } } }) },
     steps: [step("tap", 1, "On touche l'épaule opposée", "Main sur l'épaule, le bassin ne bouge pas", "up"), step("hold", 1, "Main au sol", null, "down")]
   },
   "Crunch inversé": {
     camera: { yaw: 1.2, pitch: 0.35, dist: 3.5, ty: 0.3, tz: 0 }, start: "down", thumb: "up",
     poses: { down: { pelvis: { p: [0, 0.12, 0], r: [-90, 0, 0] }, spine: [0, 0, 0], head: 0, L: { ang: [90, 3, 0, 90, 0] }, R: { ang: [90, 3, 0, 90, 0] }, LA: { hand: { at: [0.3, 0.0, 0.25], pole: [1, 0.4, 0] } }, RA: { hand: { at: [-0.3, 0.0, 0.25], pole: [-1, 0.4, 0] } } },
              up: { pelvis: { p: [0, 0.17, -0.04], r: [-118, 0, 0] }, spine: [-10, 0, 0], head: 0, L: { ang: [100, 3, 0, 105, 0] }, R: { ang: [100, 3, 0, 105, 0] }, LA: { hand: { at: [0.3, 0.07, 0.25], pole: [1, 0.4, 0] } }, RA: { hand: { at: [-0.3, 0.07, 0.25], pole: [-1, 0.4, 0] } } } },
     steps: [step("up", 1.5, "Les genoux vers la poitrine", "Le bassin s'enroule", "up"), step("down", 2.5, "Descente lente", "On redescend lentement", "down")]
   },
   "Fente arrière et montée de genou": {
     sides: "blocks", sideWord: "jambe", labelSwap: true, camera: { yaw: 1.15, dist: 4.4, tz: -0.2 }, start: "up", thumb: "knee",
     poses: { up: STAND(0.1, 0),
       down: merge(STAND(0.1, 0), { pelvis: { p: [0, 0.55, -0.4], r: [0, 0, 0] }, spine: [4, 0, 0], L: { foot: { at: [0.1, 0, -0.82], yaw: 0, lift: 40 } }, R: { foot: { at: [-0.1, 0, 0.12], yaw: 0 } },
         LA: { ang: [40, 7, 0, 80] }, RA: { ang: [-20, 7, 0, 80] } }),
       knee: merge(STAND(0.1, 0), { L: { ang: [88, 3, 0, 90, 0] }, LA: { ang: [-20, 7, 0, 80] }, RA: { ang: [40, 7, 0, 80] } }) },
     steps: [step("down", 2, "On recule et on descend", "On recule, on descend", "down"), step("knee", 1, "Genou vers le haut", "On remonte, genou haut", "up"), step("up", 1, "On repose le pied", null, "down")]
   },

   // ── Bibliothèque, lot 7 : exercices ludiques et créatifs ──
   "Squat ballon dans le dos contre le mur": {
     tool: "ballBack", camera: { yaw: 1.35, dist: 4.1 }, props: ["wallBack"], start: "up", thumb: "down",
     poses: { up: merge(STAND(0.12, 6), { pelvis: { p: [0, "auto", -0.3], r: [0, 0, 0] }, spine: [0, 0, 0] }, ARMS_FWD),
              down: merge(STAND(0.12, 6), { pelvis: { p: [0, 0.58, -0.3], r: [0, 0, 0] }, spine: [0, 0, 0], head: 0, L: { foot: { at: [0.12, 0, 0.16], yaw: 6 } }, R: { foot: { at: [-0.12, 0, 0.16], yaw: -6 } } }, ARMS_FWD) },
     steps: [step("down", 2, "On descend, le ballon roule", "On descend, le ballon roule dans le dos", "down"), step("up", 1.5, "On remonte", "On pousse dans les talons", "up")]
   },
   "Marche talon-pointe livre sur la tête": {
     tool: "book", timed: { seconds: 30 }, noIso: true, camera: { yaw: 1.1 }, start: "up", thumb: "hold",
     poses: { up: STAND(0.1, 0),
       hold: merge(STAND(0.1, 0), { L: { foot: { at: [0.0, 0, 0.4], yaw: 0 } }, R: { foot: { at: [-0.0, 0, 0.12], yaw: 0 } }, pelvis: { p: [0, "auto", 0.14], r: [0, 0, 0] } }, L4_ARMS_OUT),
       hold2: merge(STAND(0.1, 0), { R: { foot: { at: [-0.0, 0, 0.4], yaw: 0 } }, L: { foot: { at: [0.0, 0, 0.12], yaw: 0 } }, pelvis: { p: [0, "auto", 0.14], r: [0, 0, -2] } }, L4_ARMS_OUT) },
     steps: [step("hold", 1.2, "Un pied devant l'autre", null, "hold"), step("hold2", 1.2, "Le livre ne tombe pas", null, "hold")]
   },
   "Le bûcheron avec ballon": {
     tool: "ball", sides: "blocks", sideWord: "côté", noIso: true, camera: { yaw: 0.3, dist: 4.3, ty: 1.0 }, start: "high", thumb: "low",
     poses: { high: merge(STAND(0.17, 10), { spine: [-4, 0, 18], LA: { hand: { at: [0.42, 1.78, 0.26], pole: [1, 0, 0] } }, RA: { hand: { at: [0.22, 1.82, 0.26], pole: [-1, 0, 0] } } }),
              low: merge(STAND(0.17, 10), { pelvis: { p: [0, 0.74, -0.1], r: [12, 0, 0] }, spine: [22, 0, -28], head: -10,
                LA: { hand: { at: [-0.12, 0.52, 0.42], pole: [1, -0.5, 0] } }, RA: { hand: { at: [-0.33, 0.5, 0.36], pole: [-1, -0.5, 0] } } }) },
     steps: [step("low", 1.5, "On descend en diagonale", "On descend en diagonale vers le genou", "down"), step("high", 1.5, "On remonte en haut", "On remonte, bras tendus", "up")]
   },
   "Le boxeur": {
     timed: { seconds: 30 }, noIso: true, camera: { yaw: 0.9, dist: 4.0, ty: 1.05 }, start: "guard", thumb: "pL",
     poses: { guard: merge(STAND(0.16, 12), { pelvis: { p: [0, 0.9, 0], r: [4, 0, 0] }, LA: { hand: { at: [0.13, 1.42, 0.22], pole: [1, -1, 0] } }, RA: { hand: { at: [-0.13, 1.42, 0.22], pole: [-1, -1, 0] } } }),
              pL: merge(STAND(0.16, 12), { pelvis: { p: [0, 0.9, 0], r: [4, 0, 0] }, spine: [2, 0, -12], LA: { hand: { at: [0.06, 1.42, 0.66], pole: [1, -0.4, 0] } }, RA: { hand: { at: [-0.13, 1.42, 0.22], pole: [-1, -1, 0] } } }),
              pR: merge(STAND(0.16, 12), { pelvis: { p: [0, 0.9, 0], r: [4, 0, 0] }, spine: [2, 0, 12], RA: { hand: { at: [-0.06, 1.42, 0.66], pole: [-1, -0.4, 0] } }, LA: { hand: { at: [0.13, 1.42, 0.22], pole: [1, -1, 0] } } }) },
     steps: [step("pL", 0.35, "On frappe", null, "up"), step("guard", 0.3, "Garde haute", null, "down"), step("pR", 0.35, "On frappe", null, "up"), step("guard", 0.3, "Garde haute", null, "down")]
   },
   "Le nageur": {
     timed: { seconds: 30 }, noIso: true, camera: { yaw: 0.95, pitch: 0.5, dist: 3.4, ty: 0.15, tz: 0.25 }, start: "a", thumb: "a",
     poses: { a: merge(L3_PRONE, { spine: [-8, 0, 0], head: -18, L: { ang: [-12, 4, 0, 0, -60] }, R: { ang: [-2, 4, 0, 0, -60] },
                LA: { hand: { at: [0.42, 0.34, 1.0], pole: [1, 0.2, 0] } }, RA: { hand: { at: [-0.3, 0.3, -0.12], pole: [-1, 0.3, 0] } } }),
              b: merge(L3_PRONE, { spine: [-8, 0, 0], head: -18, R: { ang: [-12, 4, 0, 0, -60] }, L: { ang: [-2, 4, 0, 0, -60] },
                RA: { hand: { at: [-0.42, 0.34, 1.0], pole: [-1, 0.2, 0] } }, LA: { hand: { at: [0.3, 0.3, -0.12], pole: [1, 0.3, 0] } } }) },
     steps: [step("b", 0.8, "On nage, bras tendus", null, "up"), step("a", 0.8, "On nage, bras tendus", null, "up")]
   },
   "Le grimpeur debout": {
     timed: { seconds: 30 }, noIso: true, camera: { yaw: 1.0, dist: 4.2, ty: 1.05 }, start: "a", thumb: "a",
     poses: { a: merge(STAND(0.11, 4), { R: { ang: [70, 3, 0, 80, 0] }, LA: { hand: { at: [0.2, 2.02, 0.12], pole: [1, 0, 0] } }, RA: { hand: { at: [-0.22, 1.3, 0.18], pole: [-1, -1, 0] } } }),
              b: merge(STAND(0.11, 4), { L: { ang: [70, 3, 0, 80, 0] }, RA: { hand: { at: [-0.2, 2.02, 0.12], pole: [-1, 0, 0] } }, LA: { hand: { at: [0.22, 1.3, 0.18], pole: [1, -1, 0] } } }) },
     steps: [step("b", 0.6, "On grimpe", null, "up"), step("a", 0.6, "On grimpe", null, "up")]
   },
   "Position du skieur": {
     timed: { seconds: 30 }, camera: { yaw: 1.3, dist: 4.1 }, start: "up", thumb: "hold",
     poses: { up: STAND(0.13, 8),
              hold: merge(STAND(0.13, 8), { pelvis: { p: [0, 0.74, -0.22], r: [32, 0, 0] }, spine: [8, 0, 0], head: -18, LA: { ang: [55, 10, 0, 35] }, RA: { ang: [55, 10, 0, 35] } }) }
   },
   "Passage genou au sol": {
     sides: "blocks", sideWord: "genou", labelSwap: true, noIso: true, camera: { yaw: 1.4, dist: 4.2, ty: 0.7 }, start: "up", thumb: "kneel",
     poses: { up: STAND(0.13, 0), kneel: merge(L4_KNEEL, { LA: { ang: [20, 10, 0, 30] }, RA: { ang: [20, 10, 0, 30] } }) },
     steps: [step("kneel", 2.5, "On pose un genou au sol", "On pose doucement un genou au sol", "down"), step("kneel", 1, "On s'installe", null, "hold"), step("up", 2, "On se relève", "On se relève en poussant sur la jambe avant", "up")]
   },
   "Le chef d'orchestre": {
     timed: { seconds: 30 }, sides: "blocks", sideWord: "pied", noIso: true, camera: { yaw: 0.6, dist: 4.1, ty: 1.0 }, start: "a", thumb: "a",
     poses: { a: { pelvis: { p: [0, "auto", 0], r: [0, 0, 0] }, spine: [2, 0, 0], head: 0, R: { foot: { at: [-0.1, 0, 0.12], yaw: 0 } }, L: { ang: [35, 3, 0, 70, 0] }, LA: { ang: [150, 30, 0, 12] }, RA: { ang: [40, 70, 0, 12] } },
              b: { pelvis: { p: [0, "auto", 0], r: [0, 0, 0] }, spine: [2, 0, 0], head: 0, R: { foot: { at: [-0.1, 0, 0.12], yaw: 0 } }, L: { ang: [35, 3, 0, 70, 0] }, RA: { ang: [150, 30, 0, 12] }, LA: { ang: [40, 70, 0, 12] } } },
     steps: [step("b", 1.2, "Les bras dirigent, la jambe tient", null, "up"), step("a", 1.2, "Les bras dirigent, la jambe tient", null, "up")]
   },
   "Superman serviette": {
     gripTowel: true, tool: "towel", camera: { yaw: 0.95, pitch: 0.5, dist: 3.4, ty: 0.15, tz: 0.25 }, start: "up", thumb: "pull",
     poses: { up: merge(L3_PRONE, { spine: [-8, 0, 0], head: -18, LA: { hand: { at: [0.42, 0.49, 1.0], pole: [1, 0.2, 0] } }, RA: { hand: { at: [-0.42, 0.49, 1.0], pole: [-1, 0.2, 0] } } }),
              pull: merge(L3_PRONE, { spine: [-10, 0, 0], head: -18, LA: { hand: { at: [0.44, 0.54, 0.46], pole: [1, 0.3, -1] } }, RA: { hand: { at: [-0.44, 0.54, 0.46], pole: [-1, 0.3, -1] } } }) },
     steps: [step("pull", 1.5, "On tire vers les épaules", "On tire la serviette, coudes vers les côtes", "down"), step("up", 1.5, "On retend les bras", "On retend les bras", "up")]
   },
   "Squat sumo ballon au sol": {
     tool: "ball", camera: { yaw: 0.45, dist: 4.0 }, start: "up", thumb: "down",
     poses: { up: merge(STAND(0.26, 42), { LA: { hand: { at: [0.11, 1.16, 0.3], pole: [1, -0.6, 0] } }, RA: { hand: { at: [-0.11, 1.16, 0.3], pole: [-1, -0.6, 0] } } }),
              down: merge(STAND(0.26, 42), { pelvis: { p: [0, 0.56, -0.08], r: [8, 0, 0] }, spine: [28, 0, 0], head: -14, LA: { hand: { at: [0.11, 0.16, 0.26], pole: [1, 0, 0] } }, RA: { hand: { at: [-0.11, 0.16, 0.26], pole: [-1, 0, 0] } } }) },
     steps: [step("down", 2, "Le ballon touche le sol", "On descend, le ballon touche le sol", "down"), step("up", 1, "On remonte", "On remonte, fessiers serrés", "up")]
   },
   "Rotation ballon assis": {
     tool: "ball", sides: "alternate", noIso: true, camera: { yaw: 0.3, pitch: 0.2, dist: 3.7, ty: 0.85 }, props: ["chair"], start: "mid", thumb: "turn",
     poses: { mid: merge(SEAT, { LA: { hand: { at: [0.11, 0.98, 0.0], pole: [1, -0.6, 0] } }, RA: { hand: { at: [-0.11, 0.98, 0.0], pole: [-1, -0.6, 0] } } }),
              turn: merge(SEAT, { spine: [6, 0, 40], LA: { hand: { at: [0.316, 0.98, -0.155], pole: [1, -0.6, 0] } }, RA: { hand: { at: [0.147, 0.98, -0.014], pole: [-1, -0.6, 0] } } }) },
     steps: [step("turn", 1.5, "On tourne le buste", "On tourne, le bassin reste face", "up"), step("mid", 1.5, "Retour au centre", "Retour au centre", "down")]
   },
   "Élévation des talons bras au plafond": {
     camera: { yaw: 1.2, dist: 4.1, ty: 1.1 }, start: "down", thumb: "up",
     poses: { down: merge(STAND(0.09, 0), { LA: { ang: [170, 10, 0, 5] }, RA: { ang: [170, 10, 0, 5] } }),
              up: lifted(merge(STAND(0.09, 0), { LA: { ang: [172, 10, 0, 5] }, RA: { ang: [172, 10, 0, 5] } }), 20) },
     steps: [step("up", 1.5, "On se grandit", "On monte sur la pointe des pieds", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 2, "Descente lente", "On redescend", "down")]
   },
   "Fente avant et rotation ballon": {
     tool: "ball", sides: "blocks", sideWord: "jambe", noIso: true, camera: { yaw: 0.9, dist: 4.5, tz: 0.45 }, start: "up", thumb: "down",
     poses: { up: merge(STAND(0.1, 0), { LA: { hand: { at: [0.11, 1.16, 0.3], pole: [1, -0.6, 0] } }, RA: { hand: { at: [-0.11, 1.16, 0.3], pole: [-1, -0.6, 0] } } }),
              down: merge(STAND(0.1, 0), { pelvis: { p: [0, 0.55, 0.54], r: [0, 0, 0] }, spine: [0, 0, 30], L: { foot: { at: [0.1, 0, 1.06], yaw: 0 } }, R: { foot: { at: [-0.1, 0, 0.12], yaw: 0, lift: 40 } },
                LA: { hand: { at: [0.25, 0.98, 0.753], pole: [1, -0.6, 0] } }, RA: { hand: { at: [0.06, 0.98, 0.863], pole: [-1, -0.6, 0] } } }) },
     steps: [step("down", 2, "On descend et on tourne", "On descend en fente, on tourne vers la jambe avant", "down"), step("up", 1.5, "On revient", "On revient au centre", "up")]
   },

    "Squat bilatéral": {
      camera: { yaw: 0.65 }, start: "up", thumb: "down",
      poses: {
        up: STAND(0.13, 12),
        // Flexion de genou ≈ 90°, talons au sol, rachis neutre, genoux dans l'axe des pieds
        // 90° de flexion de hanche (cuisse / tronc) et 90° de flexion de genou, talons au sol, genoux dans l'axe des pieds
        down: merge(STAND(0.13, 12), { pelvis: { p: [0, 0.657, -0.222], r: [13, 0, 0] }, spine: [12, 0, 0], head: -14,
                                        LA: { ang: [115, 6, 0, 0] }, RA: { ang: [115, 6, 0, 0] } })
      },
      steps: [step("down", 2, "On descend", "On descend", "down"),
              step("up", 1, "On monte", "On monte, on expire", "up")],
      stepsS4: [step("down", 2, "On descend", "On descend", "down"),   // variante S4 : pause 2 s en bas
                step("down", 2, "Pause en bas", "Pause", "hold"),
                step("up", 1, "On monte", "On monte, on expire", "up")]
    },

    "Fentes avant unilatérales": {
      sides: "blocks", firstSide: "R", sideWord: "jambe", camera: { yaw: 1.15, dist: 4.4, tz: 0.45 }, start: "up", thumb: "down",
      poses: {
        up: STAND(0.1, 0),
        // Grand pas avant : 90° de flexion aux deux genoux, genou avant au-dessus du pied, genou arrière proche du sol, buste droit
        down: merge(STAND(0.1, 0), { pelvis: { p: [0, 0.55, 0.54], r: [0, 0, 0] }, spine: [0, 0, 0],
          L: { foot: { at: [0.1, 0, 1.06], yaw: 0 } },
          R: { foot: { at: [-0.1, 0, 0.12], yaw: 0, lift: 40 } } })
      },
      steps: [step("down", 2, "On descend", "On descend", "down"),
              step("up", 1, "On revient", "On pousse, on revient", "up")]
    },

    "Pont de hanche": {
      camera: { yaw: 1.2, pitch: 0.38, dist: 3.4, ty: 0.25, tz: 0 }, start: "down", thumb: "up",
      poses: { down: BRIDGE_DOWN, up: BRIDGE_UP },
      steps: [step("up", 1.5, "On monte", "On monte", "up"),
              step("up", 2, "On tient", "On tient", "hold"),
              step("down", 3, "Descente lente", "On descend lentement", "down")]
    },

    "Pont ischio-jambiers talons sur chaise": {
      // Talons sur l'assise d'une chaise, genoux légèrement fléchis ; on décolle le bassin jusqu'à l'alignement
      camera: { yaw: 1.25, pitch: 0.35, dist: 3.7, ty: 0.35, tz: 0.3 }, props: ["chair"], chair: { z: 0.78, turn: true },
      start: "down", thumb: "up",
      poses: {
        down: merge({ pelvis: { p: [0, 0.12, 0.2], r: [-90, 0, 0] }, spine: [0, 0, 0], head: 0,
                      L: { foot: { at: [0.12, 0.643, 1.048], yaw: 0, lift: -70, pole: [0.1, 1, 0] } },
                      R: { foot: { at: [-0.12, 0.643, 1.048], yaw: 0, lift: -70, pole: [-0.1, 1, 0] } } }, SUPINE_HANDS),
        up:   merge({ pelvis: { p: [0, 0.376, 0.128], r: [-121.5, 0, 0] }, spine: [0, 0, 0], head: 31,
                      L: { foot: { at: [0.12, 0.643, 1.048], yaw: 0, lift: -70, pole: [0.1, 1, 0] } },
                      R: { foot: { at: [-0.12, 0.643, 1.048], yaw: 0, lift: -70, pole: [-0.1, 1, 0] } } }, SUPINE_HANDS)
      },
      steps: [step("up", 1.5, "On monte", "On pousse dans les talons", "up"),
              step("up", 2, "On tient", "On tient", "hold"),
              step("down", 3, "Descente lente", "On descend lentement", "down")]
    },

    "Élévation des talons": {
      support: "wall", camera: { yaw: 1.3 }, props: ["wall"], start: "down", thumb: "up",
      poses: {
        down: merge(STAND(0.09, 0), { LA: { hand: { at: [0.2, 1.32, 0.5], pole: [0.5, -1, -0.3] } },
                                      RA: { hand: { at: [-0.2, 1.32, 0.5], pole: [-0.5, -1, -0.3] } } })
      },
      steps: [step("up", 2, "On monte", "On monte", "up"),
              step("up", 1, "On tient", "On tient", "hold"),
              step("down", 3, "Descente lente", "On descend lentement", "down")]
    },

    "Step-up sur marche": {
      isoAfter: 1, // isométrique en haut, en appui sur la jambe posée sur la marche
      sides: "alternate", camera: { yaw: 1.0 }, props: ["step"], start: "floor", thumb: "place",
      poses: {
        floor: merge(STAND(0.1, 0), { pathKind: "stair", pelvis: { p: [0, "auto", -0.02], r: [0, 0, 0] } }),
        place: merge(STAND(0.1, 0), { pathKind: "stair", pelvis: { p: [0, "auto", 0.02], r: [4, 0, 0] }, spine: [6, 0, 0],
          L: { foot: { at: [0.1, 0.18, 0.50], yaw: 0 } } }),
        top: merge(STAND(0.1, 0), { pathKind: "stair", pelvis: { p: [0, "auto", 0.38], r: [0, 0, 0] },
          L: { foot: { at: [0.1, 0.18, 0.50], yaw: 0 } }, R: { foot: { at: [-0.1, 0.18, 0.50], yaw: 0 } } })
      },
      steps: [step("place", 1, "Pied sur la marche", "Pied sur la marche", "up"),
              step("top", 2, "On monte", "On pousse sur la jambe", "up"),
              step("place", 3, "Descente contrôlée", "On redescend doucement", "down"),
              step("floor", 1, "Pied au sol", null, "down")]
    },

    "Chaise contre le mur": {
      camera: { yaw: 1.35 }, props: ["wallBack"], start: "up", thumb: "hold",
      timed: { byWeek: [30, 45, 60, 60] },
      poses: {
        up: merge(STAND(0.1, 0), { pelvis: { p: [0, "auto", -0.44], r: [0, 0, 0] }, spine: [0, 0, 0] }),
        // 90° de flexion de hanches et de genoux, dos plaqué au mur, genoux au-dessus des chevilles
        hold: merge(STAND(0.1, 0), { pelvis: { p: [0, 0.51, -0.44], r: [0, 0, 0] }, spine: [0, 0, 0], head: 0,
          LA: { hand: { at: [0.13, 0.6, -0.18], pole: [1, -0.3, -0.5] } }, RA: { hand: { at: [-0.13, 0.6, -0.18], pole: [-1, -0.3, -0.5] } } })
      }
    },

    "Squat sumo": {
      camera: { yaw: 0.45 }, start: "up", thumb: "down",
      poses: {
        up: merge(STAND(0.26, 42), { LA: { ang: [30, 12, 0, 100] }, RA: { ang: [30, 12, 0, 100] } }),
        // Genoux dans l'axe des orteils, bassin en légère rétroversion
        down: merge(STAND(0.26, 42), { pelvis: { p: [0, 0.62, -0.06], r: [2, 0, 0] }, spine: [12, 0, 0], head: -8,
                                        LA: { ang: [40, 12, 0, 100] }, RA: { ang: [40, 12, 0, 100] } })
      },
      steps: [step("down", 2, "On descend", "On descend", "down"),
              step("up", 1, "On monte", "On monte, fessiers serrés", "up")]
    },

    /* ── J2 — Membres supérieurs ── */
    "Rotation externe d'épaule": {
      // Allongé sur le côté gauche, bras du dessus (droit) : coude fléchi à 90° collé au flanc, charge dans la main
      // Les deux épaules : 15 épaule droite (allongé sur le côté gauche), puis 15 épaule gauche
      sides: "blocks", snapSideChange: true, load: "R", sideWord: "épaule", labelSwap: true, camera: { yaw: 0.05, pitch: 0.3, dist: 3.1, ty: 0.28 }, start: "down", thumb: "up",
      poses: {
        down: { pelvis: { p: [0, 0.2, 0], r: [0, 0, -90] }, spine: [0, 0, 0], head: 0,
                L: { ang: [30, 0, 0, 60, 0] }, R: { ang: [30, 0, 0, 60, 0] },
                LA: { ang: [168, -3, 0, 20] }, RA: { ang: [0, 14, -48, 90] } },
        up:   { pelvis: { p: [0, 0.2, 0], r: [0, 0, -90] }, spine: [0, 0, 0], head: 0,
                L: { ang: [30, 0, 0, 60, 0] }, R: { ang: [30, 0, 0, 60, 0] },
                LA: { ang: [168, -3, 0, 20] }, RA: { ang: [0, 10, 60, 90] } }
      },
      steps: [step("up", 1.5, "On ouvre", "On ouvre", "up"), step("down", 3, "Descente lente", "On redescend lentement", "down")]
    },

    "Pompes sur genoux": {
      // Corps aligné tête-hanches-genoux, mains un peu plus larges que les épaules, coudes à 45° du tronc
      camera: { yaw: 1.25, pitch: 0.25, dist: 3.5, ty: 0.3, tz: 0.45 }, start: "up", thumb: "down",
      poses: {
        up:   { pelvis: { p: [0, 0.309, 0.367], r: [56.4, 0, 0] }, spine: [0, 0, 0], head: 0,
                L: { ang: [0, 5, 0, 100, -30] }, R: { ang: [0, 5, 0, 100, -30] },
                LA: { hand: { at: [0.27, 0.047, 0.84], pole: [0.7, 0.3, -0.7] } }, RA: { hand: { at: [-0.27, 0.047, 0.84], pole: [-0.7, 0.3, -0.7] } } },
        down: { pelvis: { p: [0, 0.167, 0.428], r: [76.7, 0, 0] }, spine: [0, 0, 0], head: 0,
                L: { ang: [0, 5, 0, 100, -30] }, R: { ang: [0, 5, 0, 100, -30] },
                LA: { hand: { at: [0.27, 0.047, 0.84], pole: [0.7, 0.3, -0.7] } }, RA: { hand: { at: [-0.27, 0.047, 0.84], pole: [-0.7, 0.3, -0.7] } } }
      },
      steps: [step("down", 3, "Descente lente", "On descend", "down"), step("up", 1, "On pousse", "On pousse", "up")]
    },

    "Dips sur chaise": {
      // Mains sur le bord de la chaise, dos proche du siège, coudes fléchis jusqu'à 90° maximum
      camera: { yaw: 1.3, pitch: 0.18, dist: 3.9, ty: 0.55, tz: 0.1 }, props: ["chair"], start: "up", thumb: "down",
      poses: {
        up:   { pelvis: { p: [0, 0.51, 0.0], r: [0, 0, 0] }, spine: [0, 0, 0], head: 0,
                L: { foot: { at: [0.12, 0, 0.62], yaw: 0 } }, R: { foot: { at: [-0.12, 0, 0.62], yaw: 0 } },
                LA: { hand: { at: [0.2, 0.49, -0.17], pole: [0.25, 0, -1] } }, RA: { hand: { at: [-0.2, 0.49, -0.17], pole: [-0.25, 0, -1] } } },
        down: { pelvis: { p: [0, 0.27, 0.1], r: [0, 0, 0] }, spine: [0, 0, 0], head: 0,
                L: { foot: { at: [0.12, 0, 0.62], yaw: 0 } }, R: { foot: { at: [-0.12, 0, 0.62], yaw: 0 } },
                LA: { hand: { at: [0.2, 0.49, -0.17], pole: [0.25, 0, -1] } }, RA: { hand: { at: [-0.2, 0.49, -0.17], pole: [-0.25, 0, -1] } } }
      },
      steps: [step("down", 2, "On descend", "On descend", "down"), step("up", 1, "On pousse", "On pousse", "up")]
    },

    "Pike push-up": {
      // V inversé, fessiers en l'air ; les coudes fléchissent pour amener le crâne entre les mains
      // S1–S2 : sur les genoux (hanches au-dessus des genoux) ; à partir de S3 : sur les pieds
      easyUntil: 2, camera: { yaw: 1.4, pitch: 0.2, dist: 3.7, ty: 0.45, tz: 0.1 }, start: "up", thumb: "down",
      poses: {
        upK:   { pelvis: { p: [0, 0.506, -0.1], r: [105, 0, 0] }, spine: [0, 0, 0], head: 0,
                 L: { ang: [105, 3, 0, 90, -60] }, R: { ang: [105, 3, 0, 90, -60] },
                 LA: { hand: { at: [0.24, 0.047, 0.8], pole: [0.6, 0.4, -0.7] } }, RA: { hand: { at: [-0.24, 0.047, 0.8], pole: [-0.6, 0.4, -0.7] } } },
        downK: { pelvis: { p: [0, 0.46, 0.1], r: [116, 0, 0] }, spine: [0, 0, 0], head: 0,
                 L: { ang: [90, 3, 0, 60, -60] }, R: { ang: [90, 3, 0, 60, -60] },
                 LA: { hand: { at: [0.24, 0.047, 0.8], pole: [0.6, 0.4, -0.7] } }, RA: { hand: { at: [-0.24, 0.047, 0.8], pole: [-0.6, 0.4, -0.7] } } },
        up:   { pelvis: { p: [0, 0.86, -0.03], r: [140, 0, 0] }, spine: [0, 0, 0], head: 0,
                L: { foot: { at: [0.12, 0, -0.46], yaw: 0, lift: 35 } }, R: { foot: { at: [-0.12, 0, -0.46], yaw: 0, lift: 35 } },
                LA: { hand: { at: [0.24, 0.047, 0.6], pole: [0.6, 0.4, -0.7] } }, RA: { hand: { at: [-0.24, 0.047, 0.6], pole: [-0.6, 0.4, -0.7] } } },
        down: { pelvis: { p: [0, 0.81, 0.04], r: [147, 0, 0] }, spine: [0, 0, 0], head: 0,
                L: { foot: { at: [0.12, 0, -0.46], yaw: 0, lift: 35 } }, R: { foot: { at: [-0.12, 0, -0.46], yaw: 0, lift: 35 } },
                LA: { hand: { at: [0.24, 0.047, 0.6], pole: [0.6, 0.4, -0.7] } }, RA: { hand: { at: [-0.24, 0.047, 0.6], pole: [-0.6, 0.4, -0.7] } } }
      },
      steps: [step("down", 2, "On descend", "On descend", "down"), step("up", 1, "On pousse", "On pousse", "up")]
    },

    "Superman en Y et en W": {
      // Décubitus ventral. Série A : bras en Y, on élève bras et jambes. Série B : bras en W, omoplates rapprochées
      variants: ["Y", "W"], variantBy: "serie", camera: { yaw: 0.95, pitch: 0.5, dist: 3.4, ty: 0.15, tz: 0.25 }, start: "down", thumb: "up",
      poses: {
        down:  { pelvis: { p: [0, 0.12, 0], r: [90, 0, 0] }, spine: [0, 0, 0], head: -12,
                 L: { ang: [0, 4, 0, 0, -60] }, R: { ang: [0, 4, 0, 0, -60] },
                 LA: { hand: { at: [0.47, 0.06, 0.98], pole: [1, -0.2, 0] } }, RA: { hand: { at: [-0.47, 0.06, 0.98], pole: [-1, -0.2, 0] } } },
        up:    { pelvis: { p: [0, 0.12, 0], r: [90, 0, 0] }, spine: [-8, 0, 0], head: -18,
                 L: { ang: [-14, 4, 0, 0, -60] }, R: { ang: [-14, 4, 0, 0, -60] },
                 LA: { hand: { at: [0.47, 0.36, 1.0], pole: [1, 0.2, 0] } }, RA: { hand: { at: [-0.47, 0.36, 1.0], pole: [-1, 0.2, 0] } } },
        downW: { pelvis: { p: [0, 0.12, 0], r: [90, 0, 0] }, spine: [0, 0, 0], head: -12,
                 L: { ang: [0, 4, 0, 0, -60] }, R: { ang: [0, 4, 0, 0, -60] },
                 LA: { hand: { at: [0.42, 0.06, 0.78], pole: [1, -0.3, -0.3] } }, RA: { hand: { at: [-0.42, 0.06, 0.78], pole: [-1, -0.3, -0.3] } } },
        upW:   { pelvis: { p: [0, 0.12, 0], r: [90, 0, 0] }, spine: [-6, 0, 0], head: -16,
                 L: { ang: [0, 4, 0, 0, -60] }, R: { ang: [0, 4, 0, 0, -60] },
                 LA: { hand: { at: [0.42, 0.24, 0.74], pole: [0.8, 0.6, -0.4] } }, RA: { hand: { at: [-0.42, 0.24, 0.74], pole: [-0.8, 0.6, -0.4] } } }
      },
      steps: [step("up", 1, "On lève", "On lève", "up"), step("up", 2, "On tient", "On tient", "hold"), step("down", 1.5, "On repose", "On repose", "down")]
    },

    /* ── J3 — Gainage rachidien ── */
    "Plank — gainage avant-bras": {
      // Appui avant-bras et orteils, corps aligné, pas de cambrure ni de fessiers relevés
      timed: { byWeek: [30, 30, 35, 40] }, camera: { yaw: 1.3, pitch: 0.22, dist: 3.9, ty: 0.25, tz: -0.1 }, start: "rest", thumb: "hold",
      poses: {
        rest: merge({ pelvis: { p: [0, 0.12, 0.055], r: [65.4, 0, 0] }, spine: [0, 0, 0], head: 0,
                      L: { ang: [-24.6, 4, 0, 0, -60] }, R: { ang: [-24.6, 4, 0, 0, -60] } }, FOREARMS),
        hold: merge({ pelvis: { p: [0, 0.25, 0.015], r: [81.3, 0, 0] }, spine: [0, 0, 0], head: 0,
                      L: { ang: [0, 4, 0, 0, -10] }, R: { ang: [0, 4, 0, 0, -10] } }, FOREARMS)
      }
    },

    "Gainage frontal sur genoux": {
      // Version facile de la planche : appui avant-bras et genoux, corps aligné des épaules aux genoux
      timed: { byWeek: [20, 20, 25, 30] }, camera: { yaw: 1.3, pitch: 0.22, dist: 3.7, ty: 0.25, tz: -0.1 }, start: "rest", thumb: "hold",
      poses: {
        rest: merge({ pelvis: { p: [0, 0.13, 0.03], r: [62, 0, 0] }, spine: [0, 0, 0], head: 0,
                      L: { ang: [-20, 4, 0, 40, -50] }, R: { ang: [-20, 4, 0, 40, -50] } }, FOREARMS),
        hold: merge({ pelvis: { p: [0, 0.215, 0.04], r: [69, 0, 0] }, spine: [0, 0, 0], head: 0,
                      L: { ang: [0, 4, 0, 21, -45] }, R: { ang: [0, 4, 0, 21, -45] } }, FOREARMS)
      }
    },

    "Dead bug": {
      // Dos au sol, bras tendus au plafond, hanches et genoux à 90° ; on abaisse bras droit et jambe gauche
      sides: "alternate", sideWord: "jambe", camera: { yaw: 1.15, pitch: 0.4, dist: 3.4, ty: 0.3, tz: 0 }, start: "up", thumb: "down",
      poses: {
        up:   { pelvis: { p: [0, 0.12, 0], r: [-90, 0, 0] }, spine: [0, 0, 0], head: 0,
                L: { ang: [90, 3, 0, 90, 0] }, R: { ang: [90, 3, 0, 90, 0] }, LA: { ang: [90, 6, 0, 0] }, RA: { ang: [90, 6, 0, 0] } },
        down: { pelvis: { p: [0, 0.12, 0], r: [-90, 0, 0] }, spine: [0, 0, 0], head: 0,
                L: { ang: [12, 3, 0, 4, 0] }, R: { ang: [90, 3, 0, 90, 0] }, LA: { ang: [90, 6, 0, 0] }, RA: { ang: [168, 6, 0, 0] } }
      },
      steps: [step("down", 2, "On allonge", "On allonge", "down"), step("up", 2, "On revient", "On revient", "up")]
    },

    "Side plank sur genoux": {
      // Sur le côté, appui avant-bras et genou du dessous ; hanches levées jusqu'à l'alignement épaule-hanche-genou
      sides: "blocks", snapSideChange: true, timed: { byWeek: [20, 20, 30, 30] },
      camera: { yaw: 0.05, pitch: 0.25, dist: 3.4, ty: 0.3 }, start: "rest", thumb: "hold",
      poses: {
        rest: { pelvis: { p: [0, 0.225, 0], r: [0, 0, -82] }, spine: [0, 0, 0], head: 0,
                L: { ang: [0, 0, 0, 90, 0] }, R: { ang: [0, 0, 0, 90, 0] },
                LA: { hand: { at: [0.56, 0.047, 0.28], pole: [5, 2.5, 0.4] } }, RA: { ang: [0, 15, 0, 22] } },
        hold: { pelvis: { p: [0, 0.324, 0], r: [0, 0, -67.2] }, spine: [0, 0, 0], head: 0,
                L: { ang: [0, 0, 0, 90, 0] }, R: { ang: [0, 0, 0, 90, 0] },
                LA: { hand: { at: [0.528, 0.047, 0.26], pole: [0.2, -1, -0.3] } }, RA: { ang: [0, 15, 0, 22] } }
      }
    },

    "Crunch abdominal contrôlé": {
      // Dos au sol, genoux fléchis, mains croisées sur la poitrine ; épaules décollées à 30° maximum
      camera: { yaw: 1.3, pitch: 0.3, dist: 3.3, ty: 0.3, tz: -0.1 }, start: "down", thumb: "up",
      poses: {
        down: merge({ pelvis: { p: [0, 0.12, 0], r: [-90, 0, 0] }, spine: [0, 0, 0], head: 0,
                      LA: { ang: [22, -42, 0, 138] }, RA: { ang: [22, -42, 0, 138] } }, SUPINE_FEET),
        up:   merge({ pelvis: { p: [0, 0.12, 0], r: [-90, 0, 0] }, spine: [30, 0, 0], head: 10,
                      LA: { ang: [22, -42, 0, 138] }, RA: { ang: [22, -42, 0, 138] } }, SUPINE_FEET)
      },
      steps: [step("up", 1, "On monte", "On monte, on expire", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 3, "Descente lente", "On descend", "down")]
    },

    "Portefeuille (V-up)": {
      // Allongé sur le dos, bras tendus derrière la tête ; jambes tendues et buste se lèvent ensemble, les mains rejoignent les pieds
      camera: { yaw: 1.4, pitch: 0.25, dist: 3.6, ty: 0.3, tz: 0.1 }, start: "down", thumb: "up",
      poses: {
        down: { pelvis: { p: [0, 0.12, 0], r: [-90, 0, 0] }, spine: [0, 0, 0], head: 0,
                L: { ang: [12, 3, 0, 0, -20] }, R: { ang: [12, 3, 0, 0, -20] },
                LA: { ang: [170, 8, 0, 0] }, RA: { ang: [170, 8, 0, 0] } },
        up:   { pelvis: { p: [0, 0.12, 0], r: [-90, 0, 0] }, spine: [50, 0, 0], head: 12,
                L: { ang: [62, 3, 0, 0, -20] }, R: { ang: [62, 3, 0, 0, -20] },
                LA: { ang: [62, 8, 0, 0] }, RA: { ang: [62, 8, 0, 0] } }
      },
      steps: [step("up", 1.5, "On monte", "On monte, on expire", "up"), step("down", 2, "Descente lente", "On descend lentement", "down")]
    },

    "Superman quadrupédique en gainage": {
      // À quatre pattes, dos plat : main droite et jambe gauche tendues, tenues ; puis main gauche et jambe droite
      timed: { byWeek: [30, 45, 60, 60] }, sides: "blocks", snapSideChange: false,
      holdSay: { L: "Main droite et jambe gauche", R: "Main gauche et jambe droite" },
      camera: { yaw: 0.85, pitch: 0.3, dist: 3.8, ty: 0.45, tz: 0.15 }, start: "rest", thumb: "hold",
      poses: {
        rest: QUAD,
        hold: merge(QUAD, { RA: { hand: { at: [-0.205, 0.64, 1.03], pole: [0, 1, 0] } }, L: { ang: [-10, 0, 0, 0, -20] } })
      }
    },

    "Ciseaux et vélo": {
      // Allongé sur le dos, jambes levées : ciseaux (battements haut-bas jambes tendues) puis vélo (pédalage), en alternance toutes les 5 s
      timed: { byWeek: [30, 45, 60, 60] },
      cues: (function () { var c = []; for (var t = 0; t < 60; t += 5) c.push(t % 10 === 0 ? { at: t, label: "Ciseaux", say: "Ciseaux" } : { at: t, label: "Vélo", say: "Vélo" }); return c; })(),
      camera: { yaw: 1.35, pitch: 0.25, dist: 3.6, ty: 0.3, tz: 0.15 }, start: "sA", thumb: "bA",
      poses: (function () {
        var base = merge({ pelvis: { p: [0, 0.12, 0], r: [-90, 0, 0] }, spine: [0, 0, 0], head: 8 }, SUPINE_HANDS);
        function legs(l, r) { return merge(base, { L: { ang: l }, R: { ang: r } }); }
        return {
          sA: legs([60, 3, 0, 0, -25], [30, 3, 0, 0, -25]), sB: legs([30, 3, 0, 0, -25], [60, 3, 0, 0, -25]),
          bA: legs([95, 3, 0, 100, -10], [45, 3, 0, 15, -20]), bB: legs([70, 3, 0, 45, -15], [70, 3, 0, 60, -15]),
          bC: legs([45, 3, 0, 15, -20], [95, 3, 0, 100, -10]), bD: legs([70, 3, 0, 60, -15], [70, 3, 0, 45, -15])
        };
      })(),
      steps: (function () {
        var a = [];
        for (var i = 0; i < 4; i++) { a.push(step("sA", 0.625, "Ciseaux", null, "up")); a.push(step("sB", 0.625, "Ciseaux", null, "down")); }
        for (var j = 0; j < 2; j++) ["bA", "bB", "bC", "bD"].forEach(function (k) { a.push(step(k, 0.625, "Vélo", null, "up")); });
        return a;
      })()
    },

    "Bird-dog": {
      // À quatre pattes, dos plat ; on étend le bras gauche et la jambe droite, bassin horizontal
      sides: "alternate", camera: { yaw: 0.85, pitch: 0.3, dist: 3.8, ty: 0.45, tz: 0.15 }, start: "down", thumb: "up",
      poses: {
        down: QUAD,
        up: merge(QUAD, { LA: { hand: { at: [0.205, 0.64, 1.03], pole: [0, 1, 0] } }, R: { ang: [-10, 0, 0, 0, -20] } })
      },
      steps: [step("up", 2, "On allonge", "On allonge", "up"), step("up", 3, "On tient", "On tient", "hold"), step("down", 2, "On revient", "On revient", "down")]
    },

    /* ── J4 — Fessiers et bassin ── */
    "Donkey kick": {
      // À quatre pattes ; la cuisse monte vers le plafond, genou à 90°, sans rotation du bassin
      sides: "blocks", camera: { yaw: 1.3, pitch: 0.25, dist: 3.8, ty: 0.45, tz: 0.1 }, start: "down", thumb: "up",
      poses: { down: QUAD, up: merge(QUAD, { L: { ang: [-18, 3, 0, 90, 0] } }) },
      steps: [step("up", 1, "On monte", "On monte", "up"), step("up", 1, "On serre", "On serre", "hold"), step("down", 2, "Descente lente", "On redescend", "down")]
    },

    "Clamshell": {
      // Sur le côté, hanches à 45° et genoux à 90° ; le genou du dessus s'ouvre, pieds joints, bassin immobile
      sides: "blocks", snapSideChange: true, camera: { yaw: 0.05, pitch: 0.35, dist: 3.1, ty: 0.28 }, start: "down", thumb: "up",
      poses: {
        down: { pelvis: { p: [0, 0.2, 0], r: [0, 0, -90] }, spine: [0, 0, 0], head: 0,
                L: { ang: [45, 0, 0, 90, 0] }, R: { ang: [45, 0, 0, 90, 0] }, LA: { ang: [168, -3, 0, 20] }, RA: { ang: [60, 0, 0, 60] } },
        up:   { pelvis: { p: [0, 0.2, 0], r: [0, 0, -90] }, spine: [0, 0, 0], head: 0,
                L: { ang: [45, 0, 0, 90, 0] }, R: { ang: [45, 30, 33, 90, 0] }, LA: { ang: [168, -3, 0, 20] }, RA: { ang: [60, 0, 0, 60] } }
      },
      steps: [step("up", 1, "On ouvre", "On ouvre", "up"), step("up", 1, "On tient", "On tient", "hold"), step("down", 2, "On referme", "On referme", "down")]
    },

    "Abduction hanche debout": {
      // Debout, main sur le mur ; la jambe tendue s'écarte à 30-40° sans incliner le tronc
      sides: "blocks", camera: { yaw: 0.12, pitch: 0.12, dist: 4.1, ty: 0.85 }, props: ["wallSide"], start: "down", thumb: "up",
      poses: {
        down: { pelvis: { p: [0, "auto", 0], r: [0, 0, 0] }, spine: [0, 0, 0], head: 0,
                R: { foot: { at: [-0.1, 0, 0.12], yaw: 0 } }, L: { ang: [0, 3, 0, 0, 0] },
                RA: surMurCote(1.18, 0.1), LA: { ang: [4, 7, 0, 10] } },
        up:   { pelvis: { p: [0, "auto", 0], r: [0, 0, 0] }, spine: [0, 0, 0], head: 0,
                R: { foot: { at: [-0.1, 0, 0.12], yaw: 0 } }, L: { ang: [0, 35, 0, 0, 0] },
                RA: surMurCote(1.18, 0.1), LA: { ang: [4, 7, 0, 10] } }
      },
      steps: [step("up", 1.5, "On monte", "On monte", "up"), step("down", 3, "Descente lente", "On redescend", "down")]
    },

    "Pont fessier unilatéral": {
      // Pont de hanche sur une jambe, l'autre tendue légèrement relevée, bassin horizontal
      sides: "blocks", sideWord: "jambe", labelSwap: true,   // on annonce la jambe au sol, celle qui pousse
      camera: { yaw: 1.2, pitch: 0.38, dist: 3.4, ty: 0.25, tz: 0 }, start: "down", thumb: "up",
      poses: {
        down: merge(BRIDGE_DOWN, { L: { ang: [18, 0, 0, 0, 0] } }),
        up:   merge(BRIDGE_UP, { spine: [4, 0, 0], head: 28, L: { ang: [-8, 0, 0, 0, 0] } })
      },
      steps: [step("up", 1.5, "On monte", "On monte", "up"), step("up", 2, "On tient", "On tient", "hold"), step("down", 3, "Descente lente", "On descend", "down")]
    },

    /* ── J5 — Global fonctionnel ── */
    "Squat + élévation bras": {
      // Descente en squat, remontée avec les deux bras jusqu'à la verticale
      timed: { seconds: 40 }, camera: { yaw: 0.65 }, start: "rest", thumb: "up",
      poses: {
        rest: STAND(0.13, 12),
        down: merge(STAND(0.13, 12), { pelvis: { p: [0, 0.657, -0.222], r: [13, 0, 0] }, spine: [12, 0, 0], head: -14,
                                        LA: { ang: [30, 8, 0, 20] }, RA: { ang: [30, 8, 0, 20] } }),
        up: merge(STAND(0.13, 12), { LA: { ang: [176, 8, 0, 0] }, RA: { ang: [176, 8, 0, 0] } })
      },
      steps: [step("down", 2, "On descend", "On descend", "down"), step("up", 2, "On monte, bras en haut", "On monte", "up")]
    },

    "Inchworm et pompes": {
      // Mains au sol, on avance jusqu'en planche, 2 pompes, on revient en marchant, redressement lent
      timed: { seconds: 40 }, camera: { yaw: 1.4, pitch: 0.2, dist: 4.8, ty: 0.55, tz: 0.7 }, start: "stand", thumb: "plank",
      poses: {
        stand: merge(STAND(0.12, 0), { LA: { hand: { at: [0.23, 0.9, 0.03], pole: [0.3, 0, -1] } }, RA: { hand: { at: [-0.23, 0.9, 0.03], pole: [-0.3, 0, -1] } } }),
        fold:  merge(STAND(0.12, 0), { pelvis: { p: [0, 0.87, -0.1], r: [95, 0, 0] }, spine: [55, 0, 0], head: 20,
                 LA: { hand: { at: [0.22, 0.047, 0.38], pole: [0.3, 0.5, -1] } }, RA: { hand: { at: [-0.22, 0.047, 0.38], pole: [-0.3, 0.5, -1] } } }),
        plank: merge(PLANK_FEET, { pelvis: { p: [0, 0.426, 0.976], r: [70.8, 0, 0] }, spine: [0, 0, 0], head: 0,
                 LA: { hand: { at: [0.24, 0.047, 1.44], pole: [0.6, 0.3, -0.7] } }, RA: { hand: { at: [-0.24, 0.047, 1.44], pole: [-0.6, 0.3, -0.7] } } }),
        push:  merge(PLANK_FEET, { pelvis: { p: [0, 0.243, 1.018], r: [83.3, 0, 0] }, spine: [0, 0, 0], head: 0,
                 LA: { hand: { at: [0.24, 0.047, 1.44], pole: [0.6, 0.3, -0.7] } }, RA: { hand: { at: [-0.24, 0.047, 1.44], pole: [-0.6, 0.3, -0.7] } } })
      },
      steps: [step("fold", 2, "Mains au sol", "Mains au sol", "down"), step("plank", 3, "On avance les mains", "On avance les mains", "down"),
              step("push", 2, "Pompe", "Une", "down"), step("plank", 1, "On pousse", null, "up"),
              step("push", 2, "Pompe", "Deux", "down"), step("plank", 1, "On pousse", null, "up"),
              step("fold", 3, "On revient", "On revient", "up"), step("stand", 2, "On se redresse", "On se redresse lentement", "up")]
    },

    "Fente latérale avec toucher sol": {
      // Grand pas latéral, genou porteur fléchi, la main opposée vient toucher le sol
      timed: { seconds: 40 }, sides: "alternate", sideWord: "jambe", camera: { yaw: 0.2, pitch: 0.15, dist: 4.4, ty: 0.7 }, start: "up", thumb: "down",
      poses: {
        up:   merge(STAND(0.1, 0), { RA: { hand: { at: [-0.23, 0.9, 0.03], pole: [-0.3, 0, -1] } }, LA: { ang: [4, 7, 0, 10] } }),
        down: merge(STAND(0.1, 0), { pelvis: { p: [0.46, 0.48, -0.15], r: [54, 0, 0] }, spine: [40, 0, 12], head: -10,
                L: { foot: { at: [0.85, 0, 0.14], yaw: 15 } }, R: { foot: { at: [-0.1, 0, 0.12], yaw: 0 } },
                RA: { hand: { at: [0.58, 0.06, 0.4], pole: [-0.3, 0.4, -1] } }, LA: { ang: [30, 25, 0, 20] } })
      },
      steps: [step("down", 2, "On descend", "On descend", "down"), step("up", 1.5, "On revient", "On revient", "up")]
    },

    "Burpee modifié sans saut": {
      // Mains au sol, on recule en planche, 2 s de gainage, on ramène les pieds, remontée lente
      timed: { seconds: 40 }, camera: { yaw: 1.35, pitch: 0.2, dist: 4.6, ty: 0.55, tz: -0.15 }, start: "stand", thumb: "plank",
      poses: {
        stand: merge(STAND(0.13, 8), { LA: { hand: { at: [0.23, 0.9, 0.03], pole: [0.3, 0, -1] } }, RA: { hand: { at: [-0.23, 0.9, 0.03], pole: [-0.3, 0, -1] } } }),
        squat: merge(STAND(0.13, 8), { pelvis: { p: [0, 0.44, -0.12], r: [50, 0, 0] }, spine: [36, 0, 0], head: -26,
                 LA: { hand: { at: [0.22, 0.047, 0.42], pole: [0.3, 0.3, -1] } }, RA: { hand: { at: [-0.22, 0.047, 0.42], pole: [-0.3, 0.3, -1] } } }),
        plank: { pelvis: { p: [0, 0.426, -0.043], r: [70.8, 0, 0] }, spine: [0, 0, 0], head: 0,
                 L: { foot: { at: [0.12, 0, -0.9], yaw: 0, lift: 70 } }, R: { foot: { at: [-0.12, 0, -0.9], yaw: 0, lift: 70 } },
                 LA: { hand: { at: [0.22, 0.047, 0.42], pole: [0.6, 0.3, -0.7] } }, RA: { hand: { at: [-0.22, 0.047, 0.42], pole: [-0.6, 0.3, -0.7] } } }
      },
      steps: [step("squat", 2, "Mains au sol", "Mains au sol", "down"), step("plank", 1.5, "Pieds en arrière", "Pieds en arrière", "down"),
              step("plank", 2, "Gainage", "On tient", "hold"), step("squat", 1.5, "Pieds vers les mains", "Pieds vers les mains", "up"),
              step("stand", 2, "On se relève", "On se relève lentement", "up")]
    },

    "Équilibre unipodal": {
      // Sur un pied, yeux ouverts 20 s puis yeux fermés 20 s, bras légèrement écartés
      timed: { seconds: 40 }, sides: "blocks", sideWord: "pied", camera: { yaw: 1.0 }, start: "up", thumb: "hold",
      cues: [{ at: 0, label: "Yeux ouverts", say: "Yeux ouverts" }, { at: 20, label: "Yeux fermés", say: "Ferme les yeux" }],
      poses: {
        up:   { pelvis: { p: [0, "auto", 0], r: [0, 0, 0] }, spine: [2, 0, 0], head: 0,
                R: { foot: { at: [-0.1, 0, 0.12], yaw: 0 } }, L: { ang: [0, 3, 0, 0, 0] }, LA: { ang: [4, 7, 0, 10] }, RA: { ang: [4, 7, 0, 10] } },
        hold: { pelvis: { p: [0, "auto", 0], r: [0, 0, 0] }, spine: [2, 0, 0], head: 0,
                R: { foot: { at: [-0.1, 0, 0.12], yaw: 0 } }, L: { ang: [35, 3, 0, 70, 0] }, LA: { ang: [10, 35, 0, 15] }, RA: { ang: [10, 35, 0, 15] } }
      }
    }
  };
  EX["Rotation externe épaule"] = EX["Rotation externe d'épaule"];
  EX["Fentes avant alternées"] = EX["Fentes avant unilatérales"];
  (function () { // talons levés : avant-pied fixe, talons décollés
    var t = EX["Élévation des talons"].poses;
    t.up = JSON.parse(JSON.stringify(t.down));
    t.up.L.foot.lift = 20; t.up.R.foot.lift = 20;
  })();

  /* ════════════════ 2. RYTHME : répétitions, côtés, durées ════════════════ */
  function info(name, repsLabel, week) {
    var def = EX[name] || {}, label = String(repsLabel || "").replace(/^\s*\d+\s*(?:×|fois|séries? de)\s*(?=\d)/i, "");   // « 3 séries de 10 » : 10 par tour
    var n = parseInt((label.match(/\d+/) || ["12"])[0], 10);
    if (/^\d+ minutes?\b/i.test(label)) { n *= 60; label = label.replace(/^\d+ minutes?/i, n + " secondes"); }
    var perSide = /par (jambe|côté|bras|pied|main)/i.test(label);
    var fixe = window.KineDoseJour && KineDoseJour[name] && /seconde/i.test(label);   // durée choisie par le kiné
    if (fixe) return { mode: "timed", seconds: n, fromDef: false, cues: def.cues || null, sides: perSide || def.sides === "blocks" ? "blocks" : def.sides === "alternate" ? "alternate" : null };
    if (def.timed || /seconde/i.test(label)) {
      var s = def.timed && def.timed.byWeek ? def.timed.byWeek[Math.min(3, Math.max(0, (week || 1) - 1))]
            : def.timed && def.timed.seconds ? def.timed.seconds : n;
      var fromDef = !!(def.timed && (def.timed.byWeek || def.timed.seconds));
      if (fromDef && window.KineLevel) s = KineLevel.adjSec(name, s);   // palier propre au patient
      return { mode: "timed", seconds: s, fromDef: fromDef, cues: def.cues || null,
               sides: perSide || def.sides === "blocks" ? "blocks" : def.sides === "alternate" ? "alternate" : null };
    }
    var sides = perSide ? (def.sides || "alternate") : null;
    return { mode: "reps", reps: perSide ? n * 2 : n, perSide: perSide ? n : 0, sides: sides };
  }

  /* Phases isométriques (consigne du kiné) :
     · exercice bilatéral : 2 par série, à la moitié (arrondie en dessous) et à la dernière répétition,
       on tient autant de secondes que le numéro de la répétition (12 rép. : 6 s à la 6e, 12 s à la 12e) ;
     · exercice d'un côté puis de l'autre : 1 par côté, à la dernière répétition (8 par jambe : 8 s).
     Pas sur les exercices en durée (chaise, planche, circuit J5). Maintien dans la position la plus difficile. */
  function isoFor(name, rep, inf) {
    var def = EX[name];
    if (!def || def.noIso || def.timed || !inf || inf.mode !== "reps") return 0;
    if (inf.perSide) {
      var k = inf.perSide;
      if (inf.sides === "blocks") return rep === k || rep === 2 * k ? k : 0;
      return rep === 2 * k - 1 || rep === 2 * k ? k : 0;
    }
    var n = inf.reps, h = Math.floor(n / 2);
    if (rep === n) return n;
    return h >= 1 && rep === h ? h : 0;
  }
  function isoText(name, repsLabel, week) {
    var inf = info(name, repsLabel, week);
    if (!EX[name] || EX[name].noIso || inf.mode !== "reps") return "";
    if (inf.perSide) return "isométrique de " + inf.perSide + " s à la dernière répétition de chaque côté";
    var n = inf.reps, h = Math.floor(n / 2);
    return "isométrique de " + h + " s à la " + h + "e répétition et de " + n + " s à la " + n + "e";
  }
  function isoTotal(name, repsLabel, week) {
    var inf = info(name, repsLabel, week);
    if (!EX[name] || EX[name].noIso || inf.mode !== "reps") return 0;
    return inf.perSide ? 2 * inf.perSide : inf.reps + Math.floor(inf.reps / 2);
  }

  function plan(name, rep, inf, week) {
    var def = EX[name];
    var base = def && def.steps ? (week >= 4 && def.stepsS4 ? def.stepsS4 : def.steps)
      : [step(0, 2, "On descend", "On descend", "down"), step(0, 1, "On monte", "On monte", "up")];
    var side = "L", announce = null;
    if (inf && inf.sides === "alternate") side = rep % 2 === 1 ? "L" : "R";
    var first = def && def.firstSide === "R" ? "R" : "L", other = first === "R" ? "L" : "R";
    var word = def && def.sideWord ? def.sideWord + " " : "";
    // « pied droit », « côté droit », mais « jambe droite »
    var DROIT = /^(pied|côté|bras) $/.test(word) ? "droit" : "droite", DROIT_C = !word ? "droit" : DROIT;
    if (inf && inf.sides === "blocks" && inf.perSide) {
      side = rep <= inf.perSide ? first : other;
      if (rep === inf.perSide + 1) announce = "Change de côté. " + (word ? word.charAt(0).toUpperCase() + word.slice(1) : "Côté ") + (side === "L" ? "gauche" : DROIT_C);
    }
    var shown = def && def.labelSwap ? (side === "L" ? "R" : "L") : side; // côté qui travaille
    if (announce && def && def.labelSwap) announce = "Change de côté. " + (word ? word.charAt(0).toUpperCase() + word.slice(1) : "Côté ") + (shown === "L" ? "gauche" : DROIT_C);
    var sideTxt = inf && inf.sides ? ", " + word + (shown === "L" ? "gauche" : DROIT) : "";
    var sideSay = inf && inf.sides === "blocks" && rep === 1 ? (word ? word.charAt(0).toUpperCase() + word.slice(1) : "Côté ") + (shown === "L" ? "gauche" : DROIT_C) + ". " : "";
    var vIdx = def && def.variantBy === "serie" ? ((inf && inf.serie) || 1) - 1 : rep - 1;
    var variant = def && def.variants ? def.variants[vIdx % def.variants.length] : null;
    var steps = base.map(function (s, i) {
      var pose = variant && def.poses && def.poses[s.pose + variant] ? s.pose + variant : s.pose;
      if (def && def.easyUntil && (week || 1) <= def.easyUntil && def.poses[pose + "K"]) pose = pose + "K";
      return { pose: pose, dur: s.dur, kind: s.kind, say: i === 0 && sideSay ? sideSay + (s.say || "") : s.say, side: side,
               label: s.label + (variant ? ", " + variant : "") + sideTxt };
    });
    var iso = isoFor(name, rep, inf);
    // Plafond atteint : tempo lent, pause de 2 s dans la position la plus difficile
    if (!iso && steps.length && inf && inf.mode === "reps" && window.KineLevel && KineLevel.tempo(name)) {
      var at0 = def && def.isoAfter != null ? def.isoAfter : 0, r0 = steps[at0], nx0 = steps[at0 + 1];
      var pause = { pose: r0.pose, dur: 2, kind: "hold", side: side, say: rep === 1 ? "Pause 2 secondes" : null, label: "Pause" };
      if (nx0 && nx0.kind === "hold" && nx0.pose === r0.pose) nx0.dur = Math.max(nx0.dur, 2);
      else steps.splice(at0 + 1, 0, pause);
    }
    if (iso && steps.length) {
      var at = def && def.isoAfter != null ? def.isoAfter : 0, ref = steps[at];
      var hold = { pose: ref.pose, dur: iso, kind: "hold", iso: iso, side: side,
                   say: "Isométrique, on tient " + iso + " secondes", label: "Tiens" };
      var nx = steps[at + 1];
      if (nx && nx.kind === "hold" && nx.pose === ref.pose) steps[at + 1] = hold; // remplace le maintien habituel
      else steps.splice(at + 1, 0, hold);
    }
    return { announce: announce, side: side, iso: iso, steps: steps };
  }

  /* ════════════════ 3. RENDU 3D ════════════════ */
  var AVATAR = {
    name: ["COACH", "YASS"], title: "KinéForce",
    skin: "#B07A52", hair: "#2E1F16", fade: "#6E4F3C", shirt: "#F6F6F3", print: "#2A6FC4",
    pants: "#2F3238", shoes: "#FAFAFA", sole: "#B8BEC2", lips: "#B0645A", eyes: "#1B1410"
  };
  /* T-shirt : neutre (« Coach Yass ») par défaut ; avec le nom du kiné quand il l'a choisi (ou quand le patient est relié à lui) */
  var teePaint = null;
  function teeApply(v) {
    if (v && v.length && String(v[0] || v[1] || "").trim()) { AVATAR.name = [String(v[0] || "").toUpperCase().slice(0, 14), String(v[1] || "").toUpperCase().slice(0, 14)]; AVATAR.title = "Kinésithérapeute"; }
    else { AVATAR.name = ["COACH", "YASS"]; AVATAR.title = "KinéForce"; }
    if (teePaint) teePaint();
  }
  try { var tee0 = JSON.parse(localStorage.getItem("kf-tee") || "null"); if (tee0) teeApply(tee0); } catch (e) {}
  var LEN = { thigh: 0.44, shank: 0.42, upper: 0.28, fore: 0.26, hipX: 0.095, shX: 0.205, shY: 0.49 };

  // Le lecteur vérifie la scène toutes les 150 ms, y compris hors connexion.
  var loading = null, retryThree = 0, retryRenderer = 0;
  window.addEventListener("online", function () { retryThree = 0; });
  function loadThree() {
    if (window.THREE) return Promise.resolve();
    if (loading) return loading;
    if (Date.now() < retryThree) return Promise.resolve(false);
    loading = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = THREE_URL; s.crossOrigin = "anonymous"; s.async = true;
      s.onload = resolve; s.onerror = function () { loading = null; retryThree = Date.now() + 15000; s.remove(); reject(); };
      document.head.appendChild(s);
    });
    return loading;
  }
  window.addEventListener("load", function () {
    var go = function () { loadThree().catch(function () {}); };
    if ("requestIdleCallback" in window) requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 1500);
  });

  var R = null, API = null, lostGL = false, curName = null, lastSigns = null;
  function rebuild() {
    lostGL = false;
    var c = host, n = curName, sg = lastSigns;
    if (raf) cancelAnimationFrame(raf); raf = 0; host = null;
    if (R) { try { if (R.canvas.parentNode) R.canvas.parentNode.removeChild(R.canvas); R.renderer.dispose(); } catch (e) {} }
    R = null; SIGN_TEX = {};
    if (c && n && c.isConnected) { API.show(c, n); if (sg) API.signs(sg); }
  }
  function build() {
    if (Date.now() < retryRenderer) return null;
    if (ANAT.state === 2) { ANAT.state = 0; ANAT.root = null; }   // nouvelle scène (contexte 3D perdu) : l'anatomie sera rechargée
    var T = window.THREE;
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-label", "Démonstration animée de l'exercice");
    canvas.style.cssText = "display:block;width:min(320px,82vw);aspect-ratio:1/1;touch-action:pan-y;cursor:grab;";
    var renderer;
    try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true }); } catch (e) { retryRenderer = Date.now() + 15000; return null; }
    // Le téléphone peut couper la 3D (mémoire pleine, appli en arrière-plan) : on reconstruit l'avatar au lieu de laisser une image figée
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); lostGL = true; }, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, navigator.deviceMemory && navigator.deviceMemory <= 3 ? 1.5 : 2));   // petits téléphones : image un peu moins fine, beaucoup moins de mémoire
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;

    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(32, 1, 0.1, 50);
    var sky = new T.HemisphereLight(0xffffff, 0x9fb3b0, 0.8); scene.add(sky);
    var sun = new T.DirectionalLight(0xffffff, 0.8);
    sun.position.set(1.5, 3.2, 2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 4; sun.shadow.bias = -0.0004;
    sun.shadow.camera.left = -1.4; sun.shadow.camera.right = 1.4; sun.shadow.camera.top = 1.4; sun.shadow.camera.bottom = -1.4;
    scene.add(sun);
    var fill = new T.DirectionalLight(0xffffff, 0.35); fill.position.set(-2, 1.5, -1); scene.add(fill);
    // lumière de contour bleutée, derrière : la silhouette se détache du fond sombre
    var rim = new T.DirectionalLight(0x9fdcff, 0.55); rim.position.set(-0.8, 2.2, -2.6); scene.add(rim);
    var ground = new T.Mesh(new T.CircleGeometry(1.4, 48), new T.ShadowMaterial({ opacity: 0.28 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    var ring = new T.Mesh(new T.RingGeometry(0.62, 0.64, 64), new T.MeshBasicMaterial({ color: 0x3d8ef0, transparent: true, opacity: 0.25 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.001; scene.add(ring);
    // Sol de studio : un disque clair qui s'estompe sur les bords, et une ombre de contact douce sous Yass (il « pèse » sur le sol)
    function radial(stops, size) {
      var c = document.createElement("canvas"); c.width = c.height = size || 256; var g = c.getContext("2d"), r = c.width / 2, gr = g.createRadialGradient(r, r, 0, r, r, r);
      stops.forEach(function (st) { gr.addColorStop(st[0], st[1]); }); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.width);
      var t = new T.CanvasTexture(c); return t;
    }
    var podium = new T.Mesh(new T.CircleGeometry(1.05, 64), new T.MeshBasicMaterial({ map: radial([[0, "rgba(255,255,255,0.55)"], [0.55, "rgba(236,241,255,0.35)"], [1, "rgba(236,241,255,0)"]]), transparent: true, depthWrite: false }));
    podium.rotation.x = -Math.PI / 2; podium.position.y = -0.002; podium.renderOrder = -2; scene.add(podium);
    var contact = new T.Mesh(new T.CircleGeometry(0.5, 48), new T.MeshBasicMaterial({ map: radial([[0, "rgba(20,28,48,0.42)"], [0.45, "rgba(20,28,48,0.18)"], [1, "rgba(20,28,48,0)"]]), transparent: true, depthWrite: false }));
    contact.rotation.x = -Math.PI / 2; contact.position.y = 0.0015; contact.renderOrder = -1; scene.add(contact);

    // Éclairage limité à la scène d’exercice. Deux disques partagent la texture du sol.
    var studioStage = null, blue = false, anklePos = new T.Vector3(), toePos = new T.Vector3();
    var pads = ["L", "R"].map(function () {
      var pad = contact.clone();
      pad.material = contact.material.clone();
      pad.rotation.order = "YXZ";
      pad.scale.set(0.29, 0.52, 1);
      pad.visible = false;
      scene.add(pad);
      return pad;
    });
    function studio(stage) {
      if (studioStage !== stage) {
        if (studioStage) studioStage.classList.remove("ka-studio");
        studioStage = stage;
        if (stage) stage.classList.add("ka-studio");
      }
      var on = !!stage;
      if (blue !== on) {
        blue = on;
        renderer.shadowMap.enabled = !on;
        ground.visible = !on;
        renderer.toneMappingExposure = on ? 1.06 : 1.12;
        sky.color.set(on ? 0xe8f4ff : 0xffffff);
        sky.groundColor.set(on ? 0x8fa9d1 : 0x9fb3b0);
        sky.intensity = on ? 0.68 : 0.8;
        sun.color.set(on ? 0xfff8f1 : 0xffffff);
        sun.position.set(on ? 2.4 : 1.5, on ? 4.6 : 3.2, on ? 2.6 : 2);
        sun.intensity = on ? 1.18 : 0.8;
        fill.color.set(on ? 0xc3e8ff : 0xffffff);
        fill.position.set(-2, on ? 1.3 : 1.5, on ? 1 : -1);
        fill.intensity = on ? 0.31 : 0.35;
        rim.color.set(on ? 0xadf1ff : 0x9fdcff);
        rim.intensity = on ? 1.02 : 0.55;
        ring.material.color.set(on ? 0xe3fbff : 0x3d8ef0);
        ring.scale.setScalar(on ? 1.36 : 1);
        podium.material.color.set(on ? 0x779abd : 0xffffff);
        if (!on) pads[0].visible = pads[1].visible = false;
      }
      if (!on) return;
      for (var j = 0; j < 2; j++) {
        var leg = R.legs[j ? "R" : "L"], pad = pads[j];
        leg.ankle.getWorldPosition(anklePos);
        leg.toe.getWorldPosition(toePos);
        var h = Math.min(anklePos.y, toePos.y);
        pad.visible = h < 0.15;
        if (!pad.visible) continue;
        pad.position.set((anklePos.x + toePos.x) / 2, 0.003, (anklePos.z + toePos.z) / 2);
        pad.rotation.y = Math.atan2(toePos.x - anklePos.x, toePos.z - anklePos.z);
        pad.material.opacity = Math.min(1, (0.15 - h) * 11);
      }
    }

    var lin = function (c) { return new T.Color(c).convertSRGBToLinear(); };
    var mat = function (c, r) { return new T.MeshStandardMaterial({ color: lin(c), roughness: r || 0.85, side: T.DoubleSide }); };
    var M = { skin: mat(AVATAR.skin, 0.62), hair: mat(AVATAR.hair, 0.9), fade: mat(AVATAR.fade), pants: mat(AVATAR.pants, 0.92),
              shirt: mat(AVATAR.shirt, 0.8), shoes: mat(AVATAR.shoes, 0.55), sole: mat(AVATAR.sole, 0.7), lips: mat(AVATAR.lips, 0.6),
              eyes: mat(AVATAR.eyes, 0.3), mouth: mat("#5E1B1B", 0.9), white: mat("#F4F1EC", 0.4), prop: mat("#8FA3B8", 0.7), wall: mat("#C9D4DF", 0.95),
              load: new T.MeshStandardMaterial({ color: lin("#7cc4ff"), roughness: 0.2, transparent: true, opacity: 0.75 }),
              cap: mat("#2b6bd1"), wood: mat("#9a6b43", 0.75), trim: mat(AVATAR.print, 0.8),
              iron: mat("#2A2E35", 0.5), steel: mat("#B9C2CC", 0.3), pad: mat("#353B45", 0.75) };
    var XB = new T.MeshBasicMaterial({ color: 0xF2FBFF }), XBONES = [];
    var XSKIN = new T.MeshBasicMaterial({ color: 0x6FD3FF, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
    function xbone(geo, parent, x, y, z) { var o = new T.Mesh(geo, XB); o.position.set(x || 0, y || 0, z || 0); o.visible = false; parent.add(o); XBONES.push(o); return o; }
    function mesh(geo, m, parent) { var o = new T.Mesh(geo, m); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; }
    function ball(r, m, parent) { return mesh(new T.SphereGeometry(r, 24, 16), m, parent); }
    function bone(r, len, m, parent) { var o = mesh(new T.CylinderGeometry(r, r, len, 20), m, parent); o.position.y = -len / 2; return o; }
    // Membre fuselé (plus large en haut, galbe du muscle) au lieu d'un tube droit
    function limb(r0, r1, len, m, parent, bulgeAt, bulge) {
      var pts = [], n = 10;
      for (var i = 0; i <= n; i++) {
        var t = i / n, r = r0 + (r1 - r0) * t;
        r *= 1 + (bulge || 0) * Math.exp(-Math.pow((t - (bulgeAt || 0.35)) / 0.22, 2));
        pts.push(new T.Vector2(r, -t * len));
      }
      // os du membre (radio) : caché, visible seulement en mode « rayons X »
      var rb = Math.min(r0, r1) * 0.36, bn = new T.Mesh(new T.CylinderGeometry(rb, rb * 0.9, len * 0.9, 12), XB);
      bn.position.y = -len / 2; bn.visible = false; parent.add(bn); XBONES.push(bn);
      [0.06, 0.94].forEach(function (f) { var e = new T.Mesh(new T.SphereGeometry(rb * 1.7, 14, 10), XB); e.position.y = -len * f; e.visible = false; parent.add(e); XBONES.push(e); });
      return mesh(new T.LatheGeometry(pts, 24), m, parent);
    }
    // Accessoires : unités en mètres. Les supports gardent leurs boîtes de référence.
    var graphite = mat("#28364B", .55), ardoise = mat("#536A83", .72),
        indigo = mat("#4056C8", .68), menthe = mat("#42C6B3", .48),
        chene = mat("#C99360", .76), gomme = mat("#182332", .91);
    function piece(parent, geo, surface, x, y, z) {
      var m = mesh(geo, surface, parent);
      m.position.set(x || 0, y || 0, z || 0);
      return m;
    }
    function bloc(parent, surface, w, h, d, x, y, z) {
      return piece(parent, new T.BoxGeometry(w,h,d), surface,x,y,z);
    }
    // Trois segments par axe, normales radiales sur les congés uniquement.
    function arrondir(m, rayon) {
      var p=m.geometry.parameters, a=[p.width,p.height,p.depth];
      var geo=new T.BoxGeometry(a[0],a[1],a[2],3,3,3), pos=geo.attributes.position, norm=geo.attributes.normal;
      var v=new T.Vector3(), centre=new T.Vector3();
      for(var i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i);
        for(var j=0;j<3;j++){
          var u=v.getComponent(j), signe=Math.sign(u), demi=a[j]/2;
          centre.setComponent(j,signe*(demi-rayon));
          v.setComponent(j,Math.abs(u)>demi*.7?signe:0);
        }
        v.normalize(); norm.setXYZ(i,v.x,v.y,v.z);
        centre.addScaledVector(v,rayon); pos.setXYZ(i,centre.x,centre.y,centre.z);
      }
      m.geometry.dispose(); m.geometry=geo;
      return m;
    }
    function disque(parent, surface, r, h, y, n) {
      return piece(parent,new T.CylinderGeometry(r,r,h,n||12),surface,0,y,0);
    }
    function profil(parent, surface, xy, n) {
      return mesh(new T.LatheGeometry(xy.map(function(p){return new T.Vector2(p[0],p[1]);}),n||16),surface,parent);
    }
    function construireBouteille(g) {
      var b=group(g); b.rotation.z=-Math.PI/2;
      profil(b,M.load,[[0,-.095],[.031,-.095],[.036,-.089],[.036,-.05],[.033,-.044],[.033,.035],[.036,.041],[.036,.066],[.032,.076],[.015,.09],[.015,.099],[0,.099]]);
      disque(b,M.cap,.017,.024,.11,16);
      disque(b,menthe,.0175,.004,.096);
      disque(b,indigo,.034,.045,-.004,16);
      disque(b,M.white,.0345,.005,.012,16);
    }
    function construireHaltere(g) {
      var b=group(g); b.rotation.z=Math.PI/2;
      disque(b,M.steel,.015,.16,0);
      disque(b,gomme,.016,.105,0);
      [-1,1].forEach(function(k){
        var p=group(b);p.rotation.x=k<0?Math.PI:0;
        profil(p,graphite,[[0,.074],[.046,.074],[.055,.082],[.055,.119],[.046,.127],[0,.127]],8);
        disque(p,menthe,.041,.003,.128,8);
        disque(p,gomme,.035,.005,.13,8);
        disque(p,M.steel,.012,.007,.133);
      });
    }
    function construireKettlebell(g) {
      profil(g,graphite,[[0,-.184],[.048,-.184],[.069,-.16],[.082,-.117],[.079,-.086],[.06,-.05],[.04,-.04],[0,-.04]]);
      var pts=[[-.043,-.063],[-.055,-.016],[-.043,0],[.043,0],[.055,-.016],[.043,-.063]];
      mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(function(p){return new T.Vector3(p[0],p[1],0);}),false,'catmullrom',.28),20,.011,7,false),gomme,g);
      var badge=disque(g,menthe,.025,.006,-.113);badge.position.z=.080;badge.rotation.x=Math.PI/2;
    }
    function construireChaise(g) {
      arrondir(bloc(g,indigo,.5,.05,.42,0,.425,-.36),.018);
      [-1,1].forEach(function(k){
        [-.17,-.55].forEach(function(z){
          bloc(g,chene,.035,.39,.035,k*.22,.205,z);
          bloc(g,gomme,.037,.018,.037,k*.22,.009,z);
        });
        bloc(g,chene,.036,.419,.03,k*.22,.61,-.56);
        bloc(g,M.wood,.03,.046,.38,k*.22,.38,-.36);
      });
      bloc(g,chene,.44,.04,.025,0,.38,-.18);
      arrondir(bloc(g,chene,.50,.213,.035,0,.7885,-.56),.016);
      arrondir(bloc(g,indigo,.444,.157,.021,0,.787,-.539),.01);
    }
    function construireBanc(g) {
      arrondir(bloc(g,graphite,.3,.07,1.15,0,.415,0),.014);
      arrondir(bloc(g,menthe,.293,.012,1.13,0,.378,0),.005);
      bloc(g,ardoise,.075,.05,1,0,.34,0);
      [-.45,.45].forEach(function(z){
        bloc(g,ardoise,.26,.04,.05,0,.354,z);
        bloc(g,graphite,.055,.32,.055,0,.18,z);
        bloc(g,ardoise,.34,.03,.06,0,.019,z);
        [-1,1].forEach(function(k){bloc(g,gomme,.05,.042,.065,k*.15,.021,z);});
      });
    }
    function construireTable(g) {
      arrondir(bloc(g,chene,1.1,.04,.8,0,.74,-.38),.012);
      [-1,1].forEach(function(k){
        [-.04,-.74].forEach(function(z){
          bloc(g,graphite,.05,.71,.05,.5*k,.365,z);
          bloc(g,gomme,.054,.018,.054,.5*k,.009,z);
        });
        bloc(g,M.wood,.04,.055,.70,.5*k,.692,-.38);
        bloc(g,M.wood,1,.055,.04,0,.692,-.38+.35*k);
      });
    }
    function construireMarche(m) {
      arrondir(m,.016);m.material=graphite;
      bloc(m,menthe,.701,.012,.341,0,.053,0);
      for(var i=-3;i<=3;i++)bloc(m,ardoise,.56,.0004,.012,0,.09,i*.034);
      [-1,1].forEach(function(k){bloc(m,gomme,.085,.035,.336,k*.29,-.072,0);});
    }
    function construireMur(m, lateral) {
      var base=group(m);if(lateral)base.rotation.y=Math.PI/2;
      bloc(base,ardoise,1.2,.085,.052,0,-1.007,0);
      bloc(base,M.white,1.2,.009,.052,0,-.96,0);
      [-1,1].forEach(function(k){bloc(base,M.white,.009,2,.051,k*.55,.05,0);});
    }
    function construireBrique(g) { arrondir(bloc(g,indigo,.15,.15,.23,0,.075,0),.014); arrondir(bloc(g,menthe,.153,.012,.233,0,.075,0),.005); }
    function construireCoussin(m) {
      arrondir(m,.038);m.material=indigo;
      arrondir(bloc(m,menthe,.415,.009,.358,0,0,0),.004);
    }
    function construireRouleau(g) {
      var b=group(g);b.rotation.z=Math.PI/2;g.userData.spin=b;
      disque(b,indigo,.075,.9,0,24);
      for(var j=-3;j<=3;j++)disque(b,ardoise,.077,.016,j*.12,24);
      [-1,1].forEach(function(k){
        disque(b,menthe,.068,.008,k*.448,24);
        disque(b,gomme,.045,.009,k*.449,20);
      });
    }
    function construirePoulie(g) {
      bloc(g,graphite,.14,2.2,.14,0,1.1,0);
      arrondir(bloc(g,gomme,.5,.04,.5,0,.02,0),.012);
      [-1,1].forEach(function(k){
        bloc(g,M.steel,.014,2.1,.014,k*.055,1.1,.071);
        for(var i=1;i<11;i++)bloc(g,ardoise,.104,.009,.008,0,.18*i,.071);
      });
      for(var i=1;i<11;i++)bloc(g,ardoise,.142,.009,.06,0,.18*i,-.028);
      var w=g.userData.wheel=disque(g,graphite,.05,.04,0,16);
      w.position.set(0,1,.09);w.rotation.z=Math.PI/2;
      disque(w,menthe,.032,.044,0,16);
      disque(w,M.steel,.012,.048,0);
    }
    function construireBallon(m) {
      for(var i=0;i<3;i++){
        var j=mesh(new T.TorusGeometry(.110,.0022,5,40),M.white,m);
        j.rotation.y=i*Math.PI/3;
      }
    }
    function construireBaton(m) {
      [-1,1].forEach(function(k){
        disque(m,gomme,.015,.128,k*.434);
        disque(m,menthe,.0155,.01,k*.375);
      });
    }
    function construireElastique() {
      var geo=new T.CylinderGeometry(.014,.014,1,12);
      geo.scale(1.25,1,.56);return geo;
    }
    function group(parent, x, y, z) { var g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); parent.add(g); return g; }
    // os d'un segment, visibles seulement en mode « rayons X »
    function xlimb(r0, r1, len, parent) {
      var rb = Math.min(r0, r1) * 0.36, bn = new T.Mesh(new T.CylinderGeometry(rb, rb * 0.9, len * 0.9, 12), XB);
      bn.position.y = -len / 2; bn.visible = false; parent.add(bn); XBONES.push(bn);
      [0.06, 0.94].forEach(function (f) { var e = new T.Mesh(new T.SphereGeometry(rb * 1.7, 14, 10), XB); e.position.y = -len * f; e.visible = false; parent.add(e); XBONES.push(e); });
    }
    /* Peau continue d'un bras ou d'une jambe : un seul volume de l'épaule au poignet (de la hanche à la cheville),
       qui se plie au coude et au genou et se raccorde au buste ou au bassin, au lieu de tubes et de boules emboîtés.
       top : point haut en position de repos (bras et jambes tendus vers le bas) ; prof(y) : rayon à la hauteur y
       (y relatif au point haut, négatif vers le bas) ; wts(y) : poids des trois os [parent, segment haut, segment bas]. */
    var SKINS = [], SEG = 28, RINGS = 64, ARMSK = {}, LEGSK = {};
    function skinTube(top, len, prof, wts, bones, material, colorAt) {
      var n = (SEG + 1) * (RINGS + 1), P = new Float32Array(n * 3), UV = new Float32Array(n * 2), SI = new Float32Array(n * 4), SW = new Float32Array(n * 4), C = colorAt ? new Float32Array(n * 3) : null, idx = [];
      for (var j = 0; j <= RINGS; j++) {
        var y = -len * j / RINGS, r = prof(y), w = wts(y), col = colorAt ? colorAt(y) : null;
        for (var i = 0; i <= SEG; i++) {
          var k = j * (SEG + 1) + i, ph = i / SEG * Math.PI * 2;
          P[k * 3] = top.x + r * Math.sin(ph); P[k * 3 + 1] = top.y + y; P[k * 3 + 2] = top.z + r * Math.cos(ph);
          UV[k * 2] = i / SEG; UV[k * 2 + 1] = 1 - j / RINGS;
          SI[k * 4] = 0; SI[k * 4 + 1] = 1; SI[k * 4 + 2] = 2; SI[k * 4 + 3] = 0;
          SW[k * 4] = w[0]; SW[k * 4 + 1] = w[1]; SW[k * 4 + 2] = w[2]; SW[k * 4 + 3] = 0;
          if (C) { C[k * 3] = col.r; C[k * 3 + 1] = col.g; C[k * 3 + 2] = col.b; }
          if (j < RINGS && i < SEG) { var a = k, b = k + 1, c2 = k + SEG + 1, d = k + SEG + 2; idx.push(a, c2, b, b, c2, d); }
        }
      }
      var geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(P, 3)); geo.setAttribute("uv", new T.BufferAttribute(UV, 2));
      geo.setAttribute("skinIndex", new T.BufferAttribute(SI, 4)); geo.setAttribute("skinWeight", new T.BufferAttribute(SW, 4));
      if (C) geo.setAttribute("color", new T.BufferAttribute(C, 3));
      geo.setIndex(idx); geo.computeVertexNormals();
      var N = geo.attributes.normal;   // couture : même normale de part et d'autre
      for (var jj = 0; jj <= RINGS; jj++) { var k0 = jj * (SEG + 1), k1 = k0 + SEG, nx = N.getX(k0) + N.getX(k1), ny = N.getY(k0) + N.getY(k1), nz = N.getZ(k0) + N.getZ(k1), l = Math.hypot(nx, ny, nz) || 1; N.setXYZ(k0, nx / l, ny / l, nz / l); N.setXYZ(k1, nx / l, ny / l, nz / l); }
      var sm = new T.SkinnedMesh(geo, material); sm.castShadow = true; sm.receiveShadow = true; sm.frustumCulled = false;
      SKINS.push({ mesh: sm, bones: bones });
      return sm;
    }
    // Morceau de chaussure dont l'avant suit les orteils (peau à deux os : cheville et orteils)
    function shoePart(geo, sc, pos, m, ankle, toe) {
      var P = geo.attributes.position, n = P.count, SI = new Float32Array(n * 4), SW = new Float32Array(n * 4);
      for (var i = 0; i < n; i++) {
        var x = P.getX(i) * sc[0] + pos[0], y = P.getY(i) * sc[1] + pos[1], z = P.getZ(i) * sc[2] + pos[2];
        P.setXYZ(i, x, y, z);
        var wt = Math.max(0, Math.min(1, (z - (TOE_P[2] - 0.02)) / 0.04)); wt = wt * wt * (3 - 2 * wt);
        SI[i * 4] = 0; SI[i * 4 + 1] = 1; SW[i * 4] = 1 - wt; SW[i * 4 + 1] = wt;
      }
      geo.setAttribute("skinIndex", new T.BufferAttribute(SI, 4)); geo.setAttribute("skinWeight", new T.BufferAttribute(SW, 4));
      geo.computeVertexNormals();
      var mm = m.clone(); mm.skinning = true;
      var sm = new T.SkinnedMesh(geo, mm); sm.castShadow = true; sm.receiveShadow = true; sm.frustumCulled = false; ankle.add(sm);
      SKINS.push({ mesh: sm, bones: [ankle, toe] });
      return sm;
    }
    // Basket articulée (GPT, yass-gpt/basket.js), 2190 triangles : coordonnées en mm dans le repère de la cheville
    function construireBasketYass(T, ankle, toe, side, M) {
      // Profils transversaux en mm : z, demi-largeur, haut de la tige, bas de semelle.
      var sections = [
        [-87,0,-42,-81],[-84,21,-20,-87],[-74,37,0,-90],[-56,47,8,-90],
        [-33,49,5,-90],[-10,47,1,-87],[15,45,2,-84],[35,45,3,-84],
        [55,48,-4,-87],[75,52,-15,-90],[95,55,-27,-90],[105,56,-32,-90],
        [115,56,-36,-90],[125,56,-39,-90],[135,55,-41,-90],[153,52,-43,-89],
        [172,44,-46,-86],[185,32,-49,-82],[193,19,-54,-77],[197,0,-61,-70]
      ];
      var layers = [M.sole,M.shoes,M.trim].map(function(){return {p:[],f:[]};});
      function loft(layer,rows) {
        var n=rows[0].length, base=layer.p.length/3;
        rows.forEach(function(row,i){
          row.forEach(function(v,j){
            layer.p.push(v[0]*.001,v[1]*.001,v[2]*.001);
            if(!i)return;
            var a=base+(i-1)*n+j,b=base+(i-1)*n+(j+1)%n;
            layer.f.push(a,b,a+n,b,b+n,a+n);
          });
        });
      }
      function surface(layer,fn) {
        loft(layers[layer],sections.map(function(s){
          var z=s[0], w=s[1], h=s[2], y=s[3];
          var shift=-side*Math.max(0,z-125)*.12;
          return fn(w,h,y,z).map(function(p){return [shift+p[0],p[1],z];});
        }));
      }
      surface(0,function(w,h,y,z){
        var top=Math.max(-65,y+14);
        return [[w,top-4],[w*.94,top],[-w*.94,top],[-w,top-4],[-w*.98,y+4],
                [-w*.86,y],[w*.86,y],[w*.98,y+4]];
      });
      surface(1,function(w,h,y){
        var b=Math.max(-67,y+12), ring=[];
        for(var j=0;j<=12;j++){
          var a=Math.PI*j/12;
          ring.push([.94*w*Math.cos(a),b+(h-b)*Math.pow(Math.sin(a),.72)]);
        }
        return ring;
      });
      surface(2,function(w,h,y){
        return [[w*.984,y+4],[-w*.984,y+4],[-w*.88,y-.05],[w*.88,y-.05]];
      });
      // Languette rembourrée et lacets croisés.
      loft(layers[1],[[16,0,14],[24,7,17],[36,10,23],[55,0,24],[75,-11,24],[95,-23,22],[105,-30,17]].map(function(s){
        var z=s[0],h=s[1],w=s[2];
        return [[w,h-6,z],[0,h,z],[-w,h-6,z],[-w,h-16,z],[w,h-16,z]];
      }));
      function cord(layer,p,q,r){
        var a=new T.Vector3().fromArray(p),b=new T.Vector3().fromArray(q);
        var d=b.clone().sub(a).normalize(),u=new T.Vector3(0,1,0);
        if(Math.abs(d.y)>.9)u.set(1,0,0);
        u.cross(d).normalize();
        var v=d.clone().cross(u);
        loft(layers[layer],[a,a,b,b].map(function(c,i){
          var row=[];
          for(var j=0;j<6;j++){
            var angle=j*Math.PI/3,k=i===0||i===3?0:r;
            row.push(c.clone().addScaledVector(u,k*Math.cos(angle)).addScaledVector(v,k*Math.sin(angle)).toArray());
          }
          return row;
        }));
      }
      [-1,1].forEach(function(s){
        for(var j=0;j<4;j++){
          var z=39+13*j,h=10-(z-36)*.55;
          var mid=[0,h-1+s, z+6];
          cord(2,[s*26,h-9,z],mid,2.05);
          cord(2,mid,[-s*26,h-16,z+12],2.05);
        }
        // Bande latérale, du talon à la base du laçage.
        loft(layers[2],[[-76,32,-29],[-55,43,-38],[-32,46,-45],[0,44,-50],[35,43,-54],[58,45,-50],[85,48,-42],[95,49,-40]].map(function(p){
          var z=p[0],x=p[1],y=p[2],w=z===95?1:5;
          var row=[[x+1,y+w],[x-7,y+w],[x-7,y-w],[x+2,y-w]].map(function(v){return [v[0]*s,v[1],z];}); return s<0?row.reverse():row;
        }));
      });
      // Bourrelet de cheville autour du bas de jambe.
      var collar=[];
      for(var k=0;k<=24;k++){
        var a=k*Math.PI/12,row=[];
        for(var b=0;b<8;b++){
          var angle=b*Math.PI/4;
          row.push([(37+5*Math.cos(angle))*Math.cos(a),
                    3+6*Math.sin(angle)-3*Math.sin(a),(41+5*Math.cos(angle))*Math.sin(a)-17]);
        }
        collar.push(row);
      }
      loft(layers[0],collar);
      var stem=25+6*side, tip=25-6*side;
      var center=[46*side,-51,stem];
      cord(1,[46*side,-61,stem],[46*side,-41,stem],2);
      cord(1,center,[46*side,-42,tip],2);
      cord(1,center,[46*side,-60,tip],2);
      return layers.map(function(l,i){
        var g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(l.p,3));
        g.setIndex(l.f);
        return shoePart(g,[1,1,1],[0,0,0],[M.sole,M.shoes,M.trim][i],ankle,toe);
      });
    }
    function sstep(e0, e1, x) { var t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }
    function bump(y, c, w) { return Math.exp(-Math.pow((y - c) / w, 2)); }

    // Logo KinéForce : K penché (même dessin que sur le t-shirt du Yass réaliste), tracé en vectoriel
    var K_PTS = [[0, 1], [0.28, 0], [0.5, 0], [0.4, 0.36], [0.86, 0], [1.12, 0], [0.56, 0.5], [0.92, 1], [0.66, 1], [0.42, 0.62], [0.32, 0.72], [0.24, 1]];
    function drawK(g, x, y, h, color, sx) {   // x, y : coin haut gauche ; h : hauteur ; sx : étirement horizontal
      var w = h * (sx || 1); g.fillStyle = color; g.beginPath();
      K_PTS.forEach(function (pt, i) { var px = x + pt[0] * w, py = y + pt[1] * h; if (i) g.lineTo(px, py); else g.moveTo(px, py); });
      g.closePath(); g.fill();
    }
    // T-shirt imprimé
    var sc = document.createElement("canvas"); sc.width = 1024; sc.height = 512;
    var shirtTex = new T.CanvasTexture(sc); shirtTex.encoding = T.sRGBEncoding; shirtTex.anisotropy = 4;
    function paintShirt() {
      var g = sc.getContext("2d"), font = "Outfit, system-ui, sans-serif";
      g.fillStyle = AVATAR.shirt; g.fillRect(0, 0, 1024, 512);
      g.fillStyle = AVATAR.print; g.textAlign = "center";
      // devant : logo sur la poitrine, côté cœur (gauche de Yass)
      drawK(g, 818, 92, 50, AVATAR.print);
      g.font = "800 13px " + font; g.fillText("KINÉFORCE", 849, 160);
      // dos : grand logo ; avec le nom du kiné quand il l'a choisi
      if (AVATAR.title === "Kinésithérapeute") {
        g.font = "700 34px " + font; g.fillText(AVATAR.name[0], 256, 112);
        g.font = "700 56px " + font; g.fillText(AVATAR.name[1], 256, 172);
        g.font = "400 20px " + font; g.fillText(AVATAR.title, 256, 204);
      } else {
        drawK(g, 210, 70, 90, AVATAR.print);
        g.font = "800 24px " + font; g.fillText("KINÉFORCE", 262, 196);
      }
      shirtTex.needsUpdate = true;
    }
    teePaint = paintShirt; paintShirt(); if (document.fonts) document.fonts.ready.then(paintShirt);

    /* Squelette : bassin, puis colonne, puis tête / épaules, puis coudes ; bassin, puis hanches, puis genoux, puis chevilles */
    var pelvis = group(scene); pelvis.rotation.order = "YXZ";
    // Bassin : un seul volume lisse, un peu plus étroit que le bas du t-shirt pour que celui-ci le recouvre entièrement
    var oldTrunk = [];   // anciennes pièces du tronc (tube du t-shirt, bassin, fessiers) : remplacées par une peau continue, gardées cachées
    var pm = mesh(new T.CylinderGeometry(0.14, 0.15, 0.15, 32), M.pants, pelvis); pm.scale.z = 0.64; pm.position.y = 0.0; oldTrunk.push(pm);
    var seat = mesh(new T.SphereGeometry(1, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.pants, pelvis);   // dessous arrondi, entre les cuisses
    seat.scale.set(0.15, 0.06, 0.099); seat.position.y = -0.075; oldTrunk.push(seat);
    var spine = group(pelvis); spine.rotation.order = "YXZ";
    var lumb = group(pelvis);   // os des lombaires : sans enfant, il ne sert qu'à la peau du bas du dos (colonne en segments)
    var shirtGeo = new T.CylinderGeometry(0.2, 0.184, 0.55, 40, 18, false, Math.PI / 2);
    // Buste galbé (au lieu d'un tube droit) : taille un peu plus fine, poitrine et dos qui s'élargissent vers les épaules,
    // poitrine légèrement bombée devant, dos plus plat ; mêmes coordonnées de texture, donc l'impression du t-shirt ne bouge pas
    (function () {
      var pa = shirtGeo.attributes.position;
      var W = [[-0.275, 0.198], [-0.2, 0.19], [-0.1, 0.182], [0.0, 0.188], [0.1, 0.2], [0.18, 0.21], [0.275, 0.212]];
      var F = [[-0.275, 0.136], [-0.1, 0.126], [0.05, 0.136], [0.14, 0.152], [0.21, 0.148], [0.275, 0.134]];
      var B = [[-0.275, 0.14], [-0.1, 0.128], [0.05, 0.126], [0.16, 0.134], [0.275, 0.13]];
      var at = function (tab, y) { for (var j = 1; j < tab.length; j++) if (y <= tab[j][0]) { var a = tab[j - 1], b = tab[j], u = (y - a[0]) / (b[0] - a[0]); u = u * u * (3 - 2 * u); return a[1] + (b[1] - a[1]) * u; } return tab[tab.length - 1][1]; };
      for (var i = 0; i < pa.count; i++) {
        var x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), r = Math.hypot(x, z) || 1, cx = x / r, cz = z / r;
        var dep = cz >= 0 ? at(F, y) : at(B, y);
        pa.setXYZ(i, cx * at(W, y), y, cz * dep);
      }
      shirtGeo.computeVertexNormals();
    })();
    var shirt = mesh(shirtGeo, new T.MeshStandardMaterial({ map: shirtTex, roughness: 0.85, side: T.DoubleSide }), spine);
    shirt.userData.base = shirt.geometry.attributes.position.array.slice();
    shirt.scale.z = 1; shirt.position.y = 0.245; oldTrunk.push(shirt);
    var chestTop = mesh(new T.SphereGeometry(0.2, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.shirt, spine);
    chestTop.scale.set(1.06, 0.24, 0.66); chestTop.position.y = 0.52; oldTrunk.push(chestTop);
    var neckM = mesh(new T.CylinderGeometry(0.056, 0.066, 0.12, 40, 14), M.skin.clone(), spine); neckM.material.vertexColors = true; neckM.geometry.setAttribute("color", new T.BufferAttribute(new Float32Array(neckM.geometry.attributes.position.count * 3).fill(1), 3)); neckM.position.set(0, 0.585, 0.004); neckM.rotation.x = 0.06;
    // dessous du t-shirt : fond sombre, on ne voit plus l'intérieur blanc du tube (pont, gainage, vue d'en bas)

    var hem = mesh(new T.TorusGeometry(0.185, 0.012, 8, 40), M.shirt, spine); // ourlet : le bas du t-shirt est net
    hem.rotation.x = Math.PI / 2; hem.scale.set(1, 0.72, 1); hem.position.y = -0.03; hem.name = "hem"; oldTrunk.push(hem);
    var collar = mesh(new T.TorusGeometry(0.058, 0.011, 10, 36), mat("#E4E7EC", 0.9), spine); // col côtelé
    collar.rotation.x = Math.PI / 2; collar.scale.set(1.1, 0.86, 1); collar.position.y = 0.566;

    var head = group(spine, 0, 0.72, 0);
    ball(0.12, M.skin, head).scale.set(0.92, 1.08, 1);
    // Visage vivant : yeux qui clignent, sourcils qui bougent, bouche qui suit la voix et qui sourit (animés dans frame())
    var FACE = { eyes: [], brows: [], open: 0, smile: 0.35, brow: 0, frown: 0, goal: { smile: 0.35, brow: 0, frown: 0 }, until: 0, blinkAt: 0, blink: 0 };
    [-1, 1].forEach(function (side) {
      var ear = ball(0.03, M.skin, head); ear.position.set(side * 0.112, 0, -0.005); ear.scale.set(0.45, 1, 0.8);
      var eye = ball(0.013, M.eyes, head); eye.position.set(side * 0.04, 0.018, 0.108); FACE.eyes.push(eye);
      var brow = mesh(new T.BoxGeometry(0.042, 0.009, 0.012), M.hair, head);
      brow.position.set(side * 0.041, 0.047, 0.11); brow.rotation.z = side * -0.12; brow.userData.side = side; FACE.brows.push(brow);
      mesh(new T.BoxGeometry(0.01, 0.06, 0.03), M.hair, head).position.set(side * 0.104, -0.002, 0.03);
    });
    var nose = ball(0.019, M.skin, head); nose.position.set(0, -0.008, 0.12); nose.scale.set(0.8, 1, 1.1);
    // Tête de Yass (reprise du dernier travail de GPT) : une seule surface pour la peau du crâne, la coupe dégradée et la barbe
    // (dégradé dessiné dans la texture), plus des mèches en relief coiffées vers l'arrière, en un seul maillage
    (function () {
      var PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, seed = 127;
      function sm(a, b, t) { var x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); }
      function rnd() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
      function scalp(a, h) {
        var az = abs(a), front = cos(a), x = sin(a) * cos(h), z = front * cos(h), y = sin(h);
        var line = 0.615 - 0.068 * sm(0.25, 0.91, az) - 0.57 * sm(0.93, 1.08, az) + 0.012 * sin(a * 8);
        var temple = 1 - sm(1.34, 1.88, az), nape = sm(2.04, 2.88, az), ear = 0.22 * Math.exp(-Math.pow(az - 1.6, 2) / 0.085);
        var bottom = -0.025 + ear - 0.37 * sm(1.7, 2.22, az) - 0.29 * nape;
        var fade = sm(bottom, bottom + 0.14 + 0.26 * temple + 0.47 * nape, h);
        var hair = sm(line - 0.035 - 0.84 * sm(1.61, 2.2, az), line + 0.018 - 0.84 * sm(1.61, 2.2, az), h) * fade;
        var cheek = -0.253 - 0.042 * sm(0.08, 0.38, az) + 0.114 * sm(0.38, 1.05, az) + 0.225 * sm(1.05, 1.28, az);
        var jaw = 1.38 - 0.12 * sm(-0.15, -0.65, h) + 0.4 * sm(-0.75, -1.34, h);
        var beard = sm(cheek + 0.023, cheek - 0.036, h) * sm(jaw + 0.045, jaw - 0.05, az) * sm(0.013, -0.367 - 0.17 * sm(0.63, 1.28, az), h) * (0.98 - 0.29 * sm(0.62, 1.4, az));
        var density = Math.max(hair, beard);
        var wave = x + 0.21 * z + 0.038 * sin(9 * z + 2 * x) + 0.024 * sin(17 * x - 5 * z);
        var flow = 0.62 * sin(wave * 38 + 3 * z) + 0.27 * sin(wave * 83) + 0.18 * sin(wave * 127);
        var crest = sm(0.39, 0.91, y) * sm(0.34, 0.89, h) * (0.98 + 0.08 * z - 0.16 * x);
        var r = 0.00017 + (0.0038 + 0.010 * crest) * hair + 0.0014 * crest * flow + 0.0045 * beard;
        var chin = sm(-0.21, -0.74, h) * sm(0.36, 0.86, front) * sm(-1.57, -1.23, h), crown = sm(0.04, 0.81, y), rear = sm(0.26, -0.77, z), sides = sm(0.07, 0.55, y);
        var width = 0.1104 + r + 0.012 * sm(-0.04, 0.46, y) + 0.011 * crown, depth = 0.12 + r + rear * (0.006 + 0.012 * sm(-0.58, 0.42, y)) + 0.004 * crown;
        var backSweep = 0.014 * sm(-0.12, 1, y) + 0.003 * rear * sm(-0.52, 0.38, y);
        return { p: [width * x - 0.003 * crest, (0.1296 + r) * y + crest * 0.010 + 0.003 * sides * rear, depth * z + 0.006 * crest + 0.011 * chin - backSweep], density: density, crest: crest, flow: flow, wave: wave };
      }
      // mèches effilées qui suivent la courbure du crâne
      var strands = [], tones = [], tris = [];
      function lock(lon, start, length, width, height, tone, drift, phase) {
        var root = strands.length / 3, steps = 11;
        for (var l = 0; l <= steps; l++) {
          var t = l / steps, p = start + t * length, bell = sin(PI * t), mid = lon + drift * t + 0.044 * sin(PI * t + phase) + 0.095 * sin(2.6 * p + 0.34);
          for (var k = 0; k <= 4; k++) {
            var u = (k - 2) * 0.5, b = mid + u * width * (0.03 + 0.97 * Math.pow(bell, 0.55));
            var x = sin(b), y = cos(p) * cos(b), z = sin(p) * cos(b), smp = scalp(Math.atan2(x, z), Math.asin(y));
            var off = (height * (1 - u * u) * Math.pow(bell, 0.65) + 0.00065 * bell) * sm(0.56, 0.97, smp.density) - 0.00044;
            strands.push(smp.p[0] + x * off, smp.p[1] + y * off, smp.p[2] + z * off);
            var shade = tone * (0.72 + 0.35 * bell + 0.17 * (1 - u * u)); tones.push(0.034 * shade, 0.016 * shade, 0.009 * shade);
            var m = root + l * 5 + k; if (l && k) tris.push(m - 6, m - 1, m, m - 6, m, m - 5);
          }
        }
      }
      for (var j = 0; j < 4; j++) for (var i = 0; i < 18; i++) {
        var lon = (i - 8.5) * 0.117 + (rnd() - 0.5) * 0.056, start = -1.52 + 0.55 * j + 0.16 * rnd();
        var length = Math.min(0.74 + 0.24 * rnd(), 0.99 - start - 0.075 * rnd()), drift = -0.08 - 0.11 * rnd(), phase = rnd() * 2.2;
        lock(lon, start, length, 0.078 + 0.025 * rnd(), 0.0025 + 0.0038 * rnd(), 0.8 + 0.65 * rnd(), drift, phase);
        for (var kk = 0; kk < 4; kk++) lock(lon + 0.036 * (kk - 1.5), start + 0.035, length * 0.96, 0.011 + 0.009 * rnd(), 0.004 + 0.0028 * rnd(), 0.72 + 1.35 * rnd(), drift, phase);
      }
      var lg = new T.BufferGeometry();
      lg.setAttribute("position", new T.Float32BufferAttribute(strands, 3)); lg.setAttribute("color", new T.Float32BufferAttribute(tones, 3));
      lg.setIndex(tris); lg.computeVertexNormals();
      mesh(lg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, side: T.DoubleSide }), head);
      // texture : peau, cheveux de plus en plus ras vers la nuque, barbe. Calculée une fois pour toutes (même fonction
      // scalp, 1024 × 512) et livrée en image, pour ne pas ralentir l'ouverture de l'appli ; couleur de peau en attendant
      var ang = function (u) { return (2 * u - 1) * PI; }, elev = function (v) { return PI * (v - 0.5); };
      var hairMat = new T.MeshStandardMaterial({ color: lin(AVATAR.skin), roughness: 0.89 });
      new T.TextureLoader().load("assets/lumiere/yass-cheveux.webp", function (tex) {
        tex.encoding = T.sRGBEncoding; tex.anisotropy = 4; tex.wrapS = T.RepeatWrapping;
        hairMat.map = tex; hairMat.color.set(0xffffff); hairMat.needsUpdate = true;
      });
      var nx = 140, ny = 84, geo = new T.PlaneGeometry(1, 1, nx, ny), pos = geo.attributes.position;
      for (var gy = 0; gy <= ny; gy++) for (var gx = 0; gx <= nx; gx++) { var pp = scalp(ang(gx / nx), elev(1 - gy / ny)).p; pos.setXYZ(gy * (nx + 1) + gx, pp[0], pp[1], pp[2]); }
      geo.computeVertexNormals();
      var no = geo.attributes.normal, t1 = new T.Vector3(), t2 = new T.Vector3();
      for (var jn = 0; jn <= ny; jn++) { var kn = jn * (nx + 1); t1.fromBufferAttribute(no, kn).add(t2.fromBufferAttribute(no, kn + nx)).normalize(); no.setXYZ(kn, t1.x, t1.y, t1.z); no.setXYZ(kn + nx, t1.x, t1.y, t1.z); }
      geo.setAttribute("color", new T.BufferAttribute(new Float32Array(pos.count * 3).fill(1), 3)); hairMat.vertexColors = true;
      head.userData.peau = mesh(geo, hairMat, head);
    })();
    mesh(new T.BoxGeometry(0.05, 0.012, 0.012), M.hair, head).position.set(0, -0.036, 0.121);
    // bouche : intérieur sombre qui s'ouvre, lèvre du bas qui descend, coins qui remontent quand Yass sourit
    var mouth = group(head, 0, -0.054, 0.121);
    var inner = ball(0.012, M.mouth, mouth); inner.scale.set(1.25, 0.05, 0.4); inner.position.set(0, -0.003, 0.0015);
    var teeth = mesh(new T.BoxGeometry(0.015, 0.0035, 0.004), M.white, mouth); teeth.position.set(0, -0.0012, 0.004); teeth.visible = false;
    var lipU = mesh(new T.BoxGeometry(0.021, 0.0062, 0.011), M.lips, mouth); lipU.position.z = 0.003;
    var lipD = mesh(new T.BoxGeometry(0.019, 0.0058, 0.011), M.lips, mouth); lipD.position.set(0, -0.002, 0.003);
    var corners = [-1, 1].map(function (side) { var c = mesh(new T.BoxGeometry(0.009, 0.0055, 0.011), M.lips, mouth); c.position.set(side * 0.0135, 0, 0.0025); c.userData.side = side; return c; });
    FACE.teeth = teeth;
    FACE.inner = inner; FACE.lipU = lipU; FACE.lipD = lipD; FACE.corners = corners;
    // Visage affiné (repris du travail de GPT) : sourcils ovales, moustache, nez plus fin, intérieur des oreilles
    function oval(parent, m, x, y, z, a, b2, c2, r) { var o = ball(1, m, parent); o.position.set(x, y, z); o.scale.set(a, b2, c2); o.rotation.z = r || 0; return o; }
    head.children.filter(function (o) { return o.material === M.hair && o.geometry.type === "BoxGeometry" && FACE.brows.indexOf(o) < 0; }).forEach(function (o) { o.visible = false; });
    FACE.brows.forEach(function (b3) { b3.geometry = new T.SphereGeometry(1, 24, 12); b3.scale.set(0.023, 0.005, 0.006); });
    nose.scale.set(0.68, 0.76, 0.76); mouth.scale.set(1.55, 1.22, 1); mouth.position.z = 0.113;
    var earIn = mat("#914933");
    [-1, 1].forEach(function (k) {
      var mc = new T.CatmullRomCurve3([[0, -0.033, 0.119], [0.011, -0.033, 0.119], [0.022, -0.035, 0.117], [0.03, -0.038, 0.114], [0.036, -0.041, 0.111]].map(function (q) { return new T.Vector3(k * q[0], q[1], q[2]); }));
      mesh(new T.TubeGeometry(mc, 24, 0.0058, 12, false), M.hair, head);   // moustache
      oval(head, earIn, k * 0.118, 0, 0.009, 0.005, 0.016, 0.007);
    });

    var armSkins = [], legSkins = [], trunkRef = null;
  // Main articulée (GPT, yass-gpt/main.js) : poses ouverte, appui, poing, haltere ; prise = point où se tient la charge
  function construireMainYass(T, hand, side, skin) {
    function joint(parent,x,y,z) {
      var g=new T.Group();
      g.position.set(x,y,z);
      g.rotation.order='ZXY';
      parent.add(g);
      return g;
    }
    // Sections en mm, le long de -Y. Paume vers +Z.
    function forme(parent,n,rings) {
      var v=[],f=[];
      rings.forEach(function(r,i){
        for(var j=0;j<n;j++){
          var a=2*Math.PI*j/n, b=i*n+j, c=i*n+(j+1)%n;
          v.push(((r[3]||0)+r[1]*Math.cos(a))*.001,-r[0]*.001,
                 ((r[4]||0)+r[2]*Math.sin(a))*.001);
          if(i) f.push(b-n,c-n,b,b,c-n,c);
        }
      });
      var g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(v,3));
      g.setIndex(f);
      g.computeVertexNormals();
      parent.add(new T.Mesh(g,skin));
    }
    forme(hand,20,[[-13,0,0],[-8,24,17],[3,27,18],[21,33,17],[40,36,14],[55,36,12],[63,33,10],[68,24,7],[70,0,0]]);
    var doigts=[], pouce;
    function chaine(x,y,z,lengths,r) {
      var parent=joint(hand,x*side*.001,-y*.001,z*.001), joints=[];
      lengths.forEach(function(l,i){
        joints.push(parent);
        var d=r*(1-.09*i), h=i===2?l-d*.78:l;
        forme(parent,10,[[-d*.8,0,0],[-d*.48,d*.83,d*.81],[0,d,d],
          [h*.48,d*.94,d*.92],[h,d*.91,d*.95],[h+d*.54,d*.7,d*.65],[h+d*.83,0,0]]);
        parent=joint(parent,0,-l*.001,0);
      });
      return joints;
    }
    doigts.push(chaine(-26,61,0,[31,20,16],9.2),chaine(-8,63,0,[34,22,17],9.4),
                chaine(10,62,0,[31,21,16],8.9),chaine(26,56,1,[25,16,14],7.8));
    pouce=chaine(-15,8,7,[31,22,18],13);
    function pose(nom) {
      var angles={
        ouverte:[5,9,5,-45,-18,8],appui:[6,0,0,-51,0,9],
        poing:[84,101,68,-7,46,0],haltere:[45,80,74,-12,46,0]
      }[nom];
      regler(angles, nom);
    }
    // angles : [base, milieu, bout des doigts, pouce (écart), pouce (flexion), écart des doigts, fermeture du pouce 0..1]
    function regler(angles, nom) {
      if(!angles) throw Error('Pose de main inconnue');
      var deg=Math.PI/180;
      doigts.forEach(function(d,i){
        d.forEach(function(g,j){
          g.rotation.set(-(nom==="appui"&&j===0?[9.8,9.4,10.3,13][i]:angles[j])*deg,0,j?0:side*(i-1.5)*angles[5]*deg);
        });
      });
      pouce[0].position.z=nom === "appui" ? 0.0048 : 0.007;
      var fk=angles[6]!=null?angles[6]:angles[5]===0?1:0;
      pouce[0].rotation.set(-Math.abs(angles[4])*deg,0,side*angles[3]*deg);
      pouce[1].rotation.set(0,0,side*(15+27*fk)*deg);
      pouce[2].rotation.set((-5+29*fk)*deg,0,side*(8+12*fk)*deg);
    }
    pose('ouverte');
    return {doigts:doigts,pouce:pouce,pose:pose,regler:regler,prise:new T.Vector3(0,-.055,.026)};
  }
    function makeArm(side) {
      // Ceinture scapulaire (clavicule + omoplate) : pivote à l'articulation sterno-claviculaire et porte l'épaule.
      // Elle monte, avance ou recule et bascule avec le bras (rythme scapulo-huméral) ; l'épaule (sh) est l'articulation gléno-humérale.
      var gird = group(spine, side * SC_P[0], SC_P[1], SC_P[2]);
      var sh = group(gird, side * (LEN.shX - SC_P[0]), LEN.shY - SC_P[1], -SC_P[2]); sh.rotation.order = "XZY";
      var el = group(sh, 0, -LEN.upper, 0);
      xlimb(0.058, 0.043, LEN.upper, sh); xlimb(0.048, 0.032, LEN.fore, el);
      ball(0.04, M.skin, el);   // remplit le pli du coude quand le bras se plie
      var watch = [];
      if (side === 1) {   // montre au poignet gauche (reprise du travail de GPT)
        var wst = mesh(new T.CylinderGeometry(0.036, 0.036, 0.031, 32), M.pants, el); wst.position.y = -0.209;
        var wf = ball(1, M.trim, el); wf.position.set(0.032, -0.209, 0); wf.scale.set(0.01, 0.021, 0.022);
        var wg = ball(1, M.eyes, el); wg.position.set(0.036, -0.209, 0); wg.scale.set(0.009, 0.018, 0.019);
        watch.push(wst, wf, wg);
      }
      armSkins.push({ side: side, sh: sh, el: el });
      // main : paume aplatie et pouce, à la place d'une boule
      var hand = group(el, 0, -LEN.fore, 0); hand.scale.setScalar(1.12);
      var cuff = new T.Mesh(wristGeo(T), M.skin); cuff.castShadow = cuff.receiveShadow = true; cuff.frustumCulled = false; el.add(cuff);   // peau continue du poignet
      // Paume locale vers +Z : le pouce est côté +X à gauche et -X à droite.
      var doigts = construireMainYass(T, hand, -side, M.skin);   // main de GPT : paume, 4 doigts et pouce articulés
      // la charge est tenue dans la main (point de prise), et suit donc le poignet
      var load = new T.Group(); load.position.copy(doigts.prise); load.scale.setScalar(1 / 1.12); hand.add(load); load.visible = false;
      // charge tenue : bouteille d'eau (par défaut), haltère ou kettlebell, selon l'exercice (loadKind)
      var kinds = { bottle: group(load), dumbbell: group(load), kettlebell: group(load) };
      construireBouteille(kinds.bottle);
      construireHaltere(kinds.dumbbell);
      construireKettlebell(kinds.kettlebell);
      kinds.ball = group(load); mesh(new T.SphereGeometry(0.034, 18, 12), new T.MeshStandardMaterial({ color: 0xD8E64A, roughness: 0.7 }), kinds.ball).position.set(0, -0.03, 0.03);   // balle de tennis tenue dans la main
      kinds.softball = group(load); mesh(new T.SphereGeometry(0.034, 28, 20), new T.MeshStandardMaterial({ color: new T.Color("#F2784B").convertSRGBToLinear(), roughness: 0.75 }), kinds.softball);   // balle souple qui s'écrase
      // marteau : le manche dans la paume, la tête du côté du pouce
      kinds.hammer = group(load); var hm = group(kinds.hammer); hm.rotation.z = -side * Math.PI / 2;
      mesh(new T.CylinderGeometry(0.0125, 0.0145, 0.24, 14), new T.MeshStandardMaterial({ color: 0xC98F4E, roughness: 0.6 }), hm).position.y = 0.055;
      var hd = mesh(new T.CylinderGeometry(0.017, 0.017, 0.085, 16), M.steel, hm); hd.rotation.x = Math.PI / 2; hd.position.y = 0.175;
      var hc = mesh(new T.CylinderGeometry(0.021, 0.021, 0.018, 16), M.steel, hm); hc.rotation.x = Math.PI / 2; hc.position.set(0, 0.175, 0.045);
      load.userData.kinds = kinds;
      // pancarte (vrai/faux) : un manche tenu dans la main, le panneau au-dessus ; cachée par défaut
      var sign = new T.Group(); sign.position.y = -0.03; hand.add(sign); sign.visible = false;
      var stick = mesh(new T.CylinderGeometry(0.0085, 0.0085, 0.14, 10), new T.MeshStandardMaterial({ color: 0xB78650, roughness: 0.8 }), sign); stick.position.y = 0.03;
      var board = new T.Mesh(new T.PlaneGeometry(0.30, 0.2), new T.MeshBasicMaterial({ transparent: true, side: T.DoubleSide, toneMapped: false })); board.position.y = 0.4; sign.add(board);
      var handle = mesh(new T.CylinderGeometry(0.013, 0.013, 0.115, 12), M.pad, hand);
      handle.rotation.z = Math.PI / 2; handle.position.copy(doigts.prise); handle.visible = false;
      return { side: side, cuff: cuff, watch: watch, handle: handle, gird: gird, sh: sh, el: el, hand: hand, doigts: doigts, grip: "ouverte", load: load, sign: sign, board: board };
    }
    // Jogging : bande claire sur le côté extérieur de chaque jambe
    function pantsTex(u, logo) {
      // u : côté extérieur de la jambe ; le petit K blanc est sur l'avant de la cuisse gauche, près de la hanche
      var c = document.createElement("canvas"); c.width = 512; c.height = 512; var g = c.getContext("2d");
      g.fillStyle = AVATAR.pants; g.fillRect(0, 0, 512, 512);
      if (logo) drawK(g, Math.round((u - 0.11) * 512), 82, 30, "#F2F4F7", 1.75);   // la texture est plus étirée en hauteur : K élargi pour rester droit
      var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = T.RepeatWrapping; t.anisotropy = 4; return t;
    }
    var pantsSide = { "1": new T.MeshStandardMaterial({ map: pantsTex(0.25, true), roughness: 0.92, side: T.DoubleSide }),
                      "-1": new T.MeshStandardMaterial({ map: pantsTex(0.75, false), roughness: 0.92, side: T.DoubleSide }) };
    var waist = mesh(new T.TorusGeometry(0.15, 0.016, 8, 40), mat("#2C2F35", 0.9), pelvis); // ceinture élastique
    waist.rotation.x = Math.PI / 2; waist.scale.set(0.95, 0.66, 1); waist.position.y = 0.04; waist.visible = false;   // caché sous le t-shirt
    function makeLeg(side) {
      var hip = group(pelvis, side * LEN.hipX, 0, 0); hip.rotation.order = "XZY";
      var knee = group(hip, 0, -LEN.thigh, 0);
      xlimb(0.088, 0.062, LEN.thigh, hip); xlimb(0.063, 0.047, LEN.shank, knee);
      ball(0.056, M.pants, knee);   // remplit le pli du genou
      var ankle = group(knee, 0, -LEN.shank, 0);
      legSkins.push({ side: side, hip: hip, knee: knee });
      ball(0.05, M.pants, ankle);
      var cuff = mesh(new T.CylinderGeometry(0.049, 0.05, 0.035, 24), mat("#2A2C31", 0.95), knee); cuff.position.y = -LEN.shank + 0.03;   // revers côtelé du jogging
      // basket : semelle arrondie, dessus bombé, bande bleue au talon
      // Articulation des orteils (métatarso-phalangienne) : l'avant de la chaussure plie à la hauteur de l'avant-pied,
      // comme une vraie basket quand on monte sur la pointe des pieds ou en appui sur les orteils (planche, fente arrière)
      var toe = group(ankle, 0, TOE_P[1], TOE_P[2]);
      var basket = construireBasketYass(T, ankle, toe, side, M);   // basket de GPT : semelle, tige, bandes, lacets ; l'avant plie avec les orteils
      return { side: side, hip: hip, knee: knee, ankle: ankle, toe: toe, basket: basket };
    }
    var legs = { L: makeLeg(1), R: makeLeg(-1) };
    var arms = { L: makeArm(1), R: makeArm(-1) };
    (function () {
      scene.updateMatrixWorld(true);
      var wp = function (g) { var v = new T.Vector3(); g.getWorldPosition(v); return v; };
      var cSkin = new T.Color(AVATAR.skin).convertSRGBToLinear(), cShirt = new T.Color(AVATAR.shirt).convertSRGBToLinear(), cTrim = new T.Color("#E4E7EC").convertSRGBToLinear();
      var armMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.66, side: T.DoubleSide, skinning: true });
      var UA = LEN.upper, FA = LEN.fore, TOPA = 0.035;
      // bras : épaule arrondie (dans la manche), manche, bord bleu, biceps, coude, avant-bras, poignet
      var armProf = function (y) {
        var yr = y + TOPA;   // hauteur par rapport à l'articulation de l'épaule
        if (yr > -0.02) return 0.066 * Math.sqrt(Math.max(0.0, 1 - Math.pow((yr + 0.02) / 0.055, 2))) + 0.003 * Math.min(1, Math.max(0, (TOPA - yr) / 0.008));   // manche fermée en haut
        if (yr > -0.112) return 0.069 - 0.004 * (yr + 0.02) / -0.092;
        if (yr > -0.124) return 0.065 - 0.009 * sstep(-0.112, -0.124, yr);
        if (yr > -UA) return 0.047 + 0.011 * bump(yr, -0.17, 0.07) + 0.004 * sstep(-UA + 0.06, -0.13, yr);
        return (0.031 + 0.013 * sstep(-UA - FA, -UA - 0.03, yr) + 0.007 * bump(yr, -UA - 0.06, 0.05)) * (1 - 0.75 * sstep(-UA - FA + 0.046, -UA - FA + 0.018, yr));   // l'extrémité rentre sous le manchon du poignet
      };
      var armW = function (y) {
        var yr = y + TOPA, wEl = sstep(-UA + 0.045, -UA - 0.045, yr), wPar = 1 - sstep(0.03, -0.075, yr);
        wPar = Math.min(wPar, 1 - wEl); return [wPar, Math.max(0, 1 - wPar - wEl), wEl];
      };
      var armCol = function (y) { var yr = y + TOPA; return yr > -0.104 ? cShirt : yr > -0.119 ? cTrim : cSkin; };
      armSkins.forEach(function (a) {
        var t = wp(a.sh); t.y += TOPA;
        var m = skinTube(t, TOPA + UA + FA - 0.005, armProf, armW, [spine, a.sh, a.el], armMat, armCol); scene.add(m); ARMSK[a.side === 1 ? "L" : "R"] = { mesh: m, base: m.geometry.attributes.color.array.slice(), k: 0 };
      });
      // jambes : haut de cuisse (sous le t-shirt), cuisse, genou, mollet, cheville
      var TH = LEN.thigh, SH2 = LEN.shank, TOPL = 0.035;
      var legProf = function (y) {
        var yr = y + TOPL;
        if (yr > -0.04) return 0.088 * Math.sqrt(Math.max(0, 1 - Math.pow((yr + 0.04) / 0.078, 2))) * 0.85 + 0.088 * 0.15;   // haut de cuisse arrondi, qui reste dans le bassin
        if (yr > -TH) return 0.064 + 0.026 * sstep(-TH + 0.02, 0.0, yr) + 0.006 * bump(yr, -0.16, 0.08);
        return 0.048 + 0.016 * sstep(-TH - SH2 + 0.04, -TH - 0.02, yr) + 0.009 * bump(yr, -TH - 0.13, 0.07);
      };
      var legW = function (y) {
        var yr = y + TOPL, wKn = sstep(-TH + 0.05, -TH - 0.05, yr), wPar = 1 - sstep(0.0, -0.1, yr);
        wPar = Math.min(wPar, 1 - wKn); return [wPar, Math.max(0, 1 - wPar - wKn), wKn];
      };
      // Relief du tissu (cartes de normales de GPT) : chargées après coup, partagées entre les matériaux ; l'impression ne change pas
      var FAB = {};
      function fabric(mt, url) {
        if (!FAB[url]) { FAB[url] = { tex: null, mats: [] }; new T.TextureLoader().load(url, function (tx) {
          tx.wrapS = T.RepeatWrapping; tx.anisotropy = 4; FAB[url].tex = tx;
          FAB[url].mats.forEach(function (m) { m.normalMap = tx; m.normalScale.set(0.85, 0.85); m.needsUpdate = true; });
        }); }
        FAB[url].mats.push(mt);
        if (FAB[url].tex) { mt.normalMap = FAB[url].tex; mt.normalScale.set(0.85, 0.85); mt.needsUpdate = true; }
      }
      legSkins.forEach(function (l) {
        var t = wp(l.hip); t.y += TOPL;
        var lm = new T.MeshStandardMaterial({ map: pantsSide[l.side].map, roughness: 0.92, side: T.DoubleSide, skinning: true });
        fabric(lm, "assets/lumiere/jogging-normal.webp");   // maille du jogging (GPT), même image pour les deux jambes
        var m = skinTube(t, TOPL + TH + SH2 - 0.02, legProf, legW, [pelvis, l.hip, l.knee], lm, function () { return { r: 1, g: 1, b: 1 }; }); lm.vertexColors = true; scene.add(m); LEGSK[l.side === 1 ? "L" : "R"] = { mesh: m, k: 0 };
      });
      // Tronc d'un seul tenant : bassin et fessiers (jogging), taille, poitrine, épaules et départ du cou (t-shirt).
      // Une seule peau qui se plie entre le bassin et le dos ; les cuisses en sortent directement (plus de boule sous le t-shirt).
      var tab = function (tb, y) { if (y <= tb[0][0]) return tb[0][1]; for (var j = 1; j < tb.length; j++) if (y <= tb[j][0]) { var a = tb[j - 1], b = tb[j], u = (y - a[0]) / (b[0] - a[0]); u = u * u * (3 - 2 * u); return a[1] + (b[1] - a[1]) * u; } return tb[tb.length - 1][1]; };
      var TW = [[-0.085, 0.168], [-0.03, 0.186], [0.05, 0.183], [0.15, 0.19], [0.3, 0.204], [0.42, 0.212], [0.47, 0.212], [0.51, 0.19], [0.545, 0.12], [0.57, 0.075], [0.59, 0.062]];
      var TF = [[-0.085, 0.098], [-0.03, 0.124], [0.05, 0.127], [0.15, 0.13], [0.3, 0.15], [0.42, 0.148], [0.47, 0.13], [0.52, 0.1], [0.56, 0.066], [0.59, 0.056]];
      var TB = [[-0.085, 0.112], [-0.055, 0.13], [0.0, 0.13], [0.08, 0.12], [0.2, 0.125], [0.35, 0.135], [0.45, 0.128], [0.5, 0.11], [0.56, 0.066], [0.59, 0.056]];
      var Y0 = -0.13, Y1 = 0.59, HEM = -0.062, RT = 96, n = (SEG + 1) * (RT + 1);
      var P = new Float32Array(n * 3), UV = new Float32Array(n * 2), SI = new Float32Array(n * 4), SW = new Float32Array(n * 4), idxS = [], idxP = [];
      for (var j = 0; j <= RT; j++) {
        var y = Y0 + (Y1 - Y0) * j / RT, cap = y < -0.085 ? Math.sqrt(Math.max(0, 1 - Math.pow((-0.085 - y) / 0.05, 2))) : 1;
        var lip = 0.005 * bump(y, HEM + 0.008, 0.008), w = tab(TW, y) * cap + lip, f = tab(TF, y) * cap + lip, b = tab(TB, y) * cap + lip;
        var ws = sstep(0.02, 0.17, y);
        for (var i = 0; i <= SEG; i++) {
          var k = j * (SEG + 1) + i, th = Math.PI / 2 + i / SEG * Math.PI * 2, c = Math.cos(th), d = f * (1 + c) / 2 + b * (1 - c) / 2;
          P[k * 3] = w * Math.sin(th); P[k * 3 + 1] = y; P[k * 3 + 2] = d * c;
          UV[k * 2] = i / SEG; UV[k * 2 + 1] = Math.max(0, Math.min(1, (y + 0.03) / 0.55));
          // fessiers et haut des hanches attachés aussi à la cuisse de leur côté (comme le grand fessier, du bassin au fémur) :
          // quand la hanche se plie, la fesse s'étire et suit la cuisse au lieu de rester en boule
          var xs = w * Math.sin(th), wh = 0.5 * sstep(HEM + 0.07, -0.12, y) * (0.45 + 0.55 * (1 - c) / 2), sx = Math.max(-1, Math.min(1, xs / 0.1));
          SI[k * 4] = 0; SI[k * 4 + 1] = 1; SI[k * 4 + 2] = 2; SI[k * 4 + 3] = 3;   // au centre, les deux cuisses à parts égales
          SW[k * 4] = 1 - ws - wh; SW[k * 4 + 1] = ws; SW[k * 4 + 2] = wh * (0.5 + 0.5 * sx); SW[k * 4 + 3] = wh * (0.5 - 0.5 * sx);
          // haut des épaules attaché aussi à la ceinture scapulaire de son côté : il monte avec la clavicule et suit la manche
          var wg = 0.85 * sstep(0.36, 0.5, y) * sstep(0.05, 0.15, Math.abs(xs));
          if (wg > 0) { SI[k * 4 + 2] = xs > 0 ? 4 : 5; SI[k * 4 + 3] = 0; SW[k * 4 + 1] = ws - wg; SW[k * 4 + 2] = wg; SW[k * 4 + 3] = 0; }
          // bas du dos : il suit les lombaires (rotation partielle à la base) avant que le thorax prenne le relais
          var wt = sstep(0.17, 0.32, y);
          if (wg <= 0 && wh <= 0 && ws * (1 - wt) > 0) { SI[k * 4 + 3] = 6; SW[k * 4 + 3] = ws * (1 - wt); SW[k * 4 + 1] = ws * wt; }
          if (j < RT && i < SEG) { var dst = y + (Y1 - Y0) / RT / 2 < HEM ? idxP : idxS; dst.push(k, k + SEG + 1, k + 1, k + 1, k + SEG + 1, k + SEG + 2); }
        }
      }
      var tg = new T.BufferGeometry();
      tg.setAttribute("position", new T.BufferAttribute(P, 3)); tg.setAttribute("uv", new T.BufferAttribute(UV, 2));
      tg.setAttribute("skinIndex", new T.BufferAttribute(SI, 4)); tg.setAttribute("skinWeight", new T.BufferAttribute(SW, 4));
      tg.setIndex(idxS.concat(idxP)); tg.addGroup(0, idxS.length, 0); tg.addGroup(idxS.length, idxP.length, 1);
      tg.computeVertexNormals();
      var trunk = new T.SkinnedMesh(tg, [new T.MeshStandardMaterial({ map: shirtTex, roughness: 0.85, side: T.DoubleSide, skinning: true }),
                                         new T.MeshStandardMaterial({ color: lin(AVATAR.pants), roughness: 0.92, side: T.DoubleSide, skinning: true })]);
      trunk.castShadow = true; trunk.receiveShadow = true; trunk.frustumCulled = false; scene.add(trunk);
      fabric(trunk.material[0], "assets/lumiere/tshirt-normal.webp");   // maille, coutures et plis du t-shirt (GPT)
      trunk.userData.base = P.slice();
      SKINS.push({ mesh: trunk, bones: [pelvis, spine, legs.L.hip, legs.R.hip, arms.L.gird, arms.R.gird, lumb] });
      trunkRef = trunk;
      oldTrunk.forEach(function (o) { o.visible = false; o.castShadow = false; });
      SKINS.forEach(function (o) { o.mesh.bind(new T.Skeleton(o.bones), o.mesh.matrixWorld); });
    })();
    // Squelette du tronc et du crâne (mode « rayons X »)
    for (var vi = 0; vi < 10; vi++) xbone(new T.BoxGeometry(0.036, 0.034, 0.03), spine, 0, 0.03 + vi * 0.057, -0.05);
    [0.47, 0.41, 0.35, 0.29, 0.23].forEach(function (ry, ri) { var rib = xbone(new T.TorusGeometry(0.13 - ri * 0.004, 0.009, 6, 32, Math.PI * 1.6), spine, 0, ry, 0); rib.rotation.set(Math.PI / 2, 0, Math.PI * 0.7); rib.scale.set(1, 0.68, 1); });
    var clav = xbone(new T.CylinderGeometry(0.012, 0.012, 0.32, 8), spine, 0, 0.53, 0.01); clav.rotation.z = Math.PI / 2;
    var pb = xbone(new T.TorusGeometry(0.105, 0.024, 8, 28), pelvis, 0, -0.02, 0); pb.rotation.x = Math.PI / 2 - 0.3; pb.scale.set(1, 0.62, 1);
    xbone(new T.SphereGeometry(0.098, 20, 14), head, 0, 0.014, -0.004).scale.set(0.9, 1.05, 1);
    xbone(new T.BoxGeometry(0.08, 0.03, 0.06), head, 0, -0.07, 0.04);
    var XBODY = []; pelvis.traverse(function (o) { if (o.isMesh && XBONES.indexOf(o) < 0 && o.visible) XBODY.push(o); });
    // peaux articulées : leur propre matériau « rayons X » (qui suit les os), distinct de celui des pièces fixes
    var XSKIN_SK = XSKIN.clone(); XSKIN_SK.skinning = true;
    SKINS.forEach(function (o) { o.mesh.userData.xskin = XSKIN_SK; if (XBODY.indexOf(o.mesh) < 0) XBODY.push(o.mesh); });

    var props = {
      step: mesh(new T.BoxGeometry(0.7, 0.18, 0.34), M.prop, scene),
      wall: mesh(new T.BoxGeometry(1.2, 2.1, 0.05), M.wall, scene),
      wallBack: mesh(new T.BoxGeometry(1.2, 2.1, 0.05), M.wall, scene),
      chair: new T.Group(),
      wallSide: mesh(new T.BoxGeometry(0.05, 2.1, 1.2), M.wall, scene),
      table: new T.Group(),
      cushion: mesh(new T.BoxGeometry(0.42, 0.08, 0.36), M.prop, scene),
      roller: new T.Group(),
      brique: new T.Group(),   // brique de yoga posée debout, sous un genou
      bench: new T.Group(),
      floorTowel: null   // serviette posée au sol (créée plus bas, avec la texture éponge)
    };
    scene.add(props.bench,props.roller,props.table,props.chair);
    construireChaise(props.chair);
    construireBanc(props.bench);
    construireTable(props.table);
    construireMarche(props.step);
    construireRouleau(props.roller);
    construireCoussin(props.cushion);
    scene.add(props.brique); construireBrique(props.brique);
    construireMur(props.wall,false);
    construireMur(props.wallBack,false);
    construireMur(props.wallSide,true);
    props.cushion.position.set(-0.1, 0.04, 0.05);
    props.wallSide.position.set(-0.62, 1.05, 0.05);
    // Téléphone posé pour la caméra (tutoriel d'installation) : sur un tabouret à hauteur de taille, ou au sol calé contre un livre,
    // avec le champ de vision de la caméra (pyramide transparente) dirigé vers Yass
    // Presse à cuisses inclinée : assise, dossier incliné et rails (le plateau suit les pieds)
    // Planche sous le talon : def.planche { x, z, w }
    props.planche = new T.Group(); scene.add(props.planche); mesh(new T.BoxGeometry(1, 0.045, 0.14), M.prop, props.planche).position.y = 0.0225;
    // Sangle qui tient les jambes sur une table : def.sangle { y, z }
    props.sangle = new T.Group(); scene.add(props.sangle); mesh(new T.BoxGeometry(0.512, 0.012, 0.07), M.iron, props.sangle);
    [-1, 1].forEach(function (k) { var b = mesh(new T.BoxGeometry(0.012, 0.19, 0.07), M.iron, props.sangle); b.position.set(k * 0.25, -0.094, 0); });
    // Planche inclinée sur le côté, posée sur une cale : def.pente { x, z, a }
    props.pente = new T.Group(); scene.add(props.pente);
    props.pente.userData.plan = new T.Group(); props.pente.add(props.pente.userData.plan);
    mesh(new T.BoxGeometry(0.3, 0.02, 0.42), M.prop, props.pente.userData.plan).position.y = -0.01;
    for (var gi = -2; gi <= 2; gi++) mesh(new T.BoxGeometry(0.26, 0.0012, 0.01), M.wall, props.pente.userData.plan).position.set(0, 0.0004, gi * 0.08);
    props.pente.userData.cale = mesh(new T.BoxGeometry(0.05, 1, 0.36), M.prop, props.pente);
    props.legPress = new T.Group(); scene.add(props.legPress);
    mesh(new T.BoxGeometry(0.5, 0.08, 0.42), M.pad, props.legPress).position.set(0, 0.36, -0.22);
    var lpBack = mesh(new T.BoxGeometry(0.5, 0.8, 0.08), M.pad, props.legPress); lpBack.position.set(0, 0.47, -0.62); lpBack.rotation.x = -1.08;
    mesh(new T.BoxGeometry(0.62, 0.3, 1.0), M.iron, props.legPress).position.set(0, 0.15, -0.35);
    [-0.36, 0.36].forEach(function (x) {   // rails à 40° le long desquels glisse le plateau
      var rl = mesh(new T.BoxGeometry(0.05, 0.05, 1.05), M.steel, props.legPress); rl.position.set(x, 0.7, 0.38); rl.rotation.x = -0.62;
      mesh(new T.BoxGeometry(0.05, 0.32, 0.05), M.iron, props.legPress).position.set(x, 0.16, 0.0);
      mesh(new T.CylinderGeometry(0.025, 0.025, 0.3, 10), M.steel, props.legPress).position.set(x * 0.85, 0.42, -0.2);
    });
    // Machine à cuisses (leg extension, leg curl) : siège et dossier rembourrés, poignées, colonne de charges sur le côté
    props.legMachine = new T.Group(); scene.add(props.legMachine);
    mesh(new T.BoxGeometry(0.5, 0.1, 0.46), M.pad, props.legMachine).position.set(0, 0.42, -0.34);
    var lmB = mesh(new T.BoxGeometry(0.5, 0.62, 0.1), M.pad, props.legMachine); lmB.position.set(0, 0.82, -0.56); lmB.rotation.x = -0.1;
    var lmT = new T.Group(); props.legMachine.add(lmT); props.legMachine.userData.thigh = lmT;   // boudin qui bloque les cuisses (leg curl)
    var lmTr = mesh(new T.CylinderGeometry(0.05, 0.05, 0.5, 16), M.pad, lmT); lmTr.position.set(0, 0.67, -0.06); lmTr.rotation.z = Math.PI / 2;
    mesh(new T.BoxGeometry(0.04, 0.3, 0.04), M.steel, lmT).position.set(0.3, 0.55, -0.06);
    mesh(new T.BoxGeometry(0.08, 0.38, 0.08), M.iron, props.legMachine).position.set(0, 0.19, -0.36);
    mesh(new T.BoxGeometry(0.08, 0.7, 0.08), M.iron, props.legMachine).position.set(0, 0.55, -0.64);
    mesh(new T.BoxGeometry(0.62, 0.04, 0.7), M.iron, props.legMachine).position.set(0, 0.02, -0.4);
    mesh(new T.BoxGeometry(0.16, 1.25, 0.3), M.iron, props.legMachine).position.set(-0.52, 0.63, -0.5);
    [-0.3, 0.3].forEach(function (x) { var hd = mesh(new T.CylinderGeometry(0.018, 0.018, 0.22, 10), M.steel, props.legMachine); hd.position.set(x, 0.47, -0.27); hd.rotation.x = Math.PI / 2; });
    // Poste de tirage vertical : siège, boudins sur les cuisses, montant et potence avec la poulie haute
    props.latTower = new T.Group(); scene.add(props.latTower);
    mesh(new T.BoxGeometry(0.46, 0.1, 0.42), M.pad, props.latTower).position.set(0, 0.42, -0.34);
    mesh(new T.BoxGeometry(0.08, 0.38, 0.08), M.iron, props.latTower).position.set(0, 0.19, -0.34);
    mesh(new T.BoxGeometry(0.16, 2.55, 0.16), M.iron, props.latTower).position.set(0, 1.27, -0.78);
    mesh(new T.BoxGeometry(0.12, 0.1, 0.55), M.iron, props.latTower).position.set(0, 2.5, -0.53);
    mesh(new T.BoxGeometry(0.7, 0.04, 0.9), M.iron, props.latTower).position.set(0, 0.02, -0.5);
    var ltw = mesh(new T.CylinderGeometry(0.06, 0.06, 0.04, 16), M.steel, props.latTower); ltw.position.set(0, 2.42, -0.3); ltw.rotation.z = Math.PI / 2;
    mesh(new T.BoxGeometry(0.05, 0.62, 0.05), M.iron, props.latTower).position.set(0, 0.33, 0.1);
    var ltk = mesh(new T.CylinderGeometry(0.05, 0.05, 0.5, 16), M.pad, props.latTower); ltk.position.set(0, 0.66, 0.06); ltk.rotation.z = Math.PI / 2;
    // Colonne de poulie : montant, poulie réglable en hauteur (d.pulley = { x, z, h })
    props.pulley = new T.Group(); scene.add(props.pulley);
    construirePoulie(props.pulley);
    // Banc à lombaires à 45° : appui sous les hanches, cale-pieds et boudin sur les talons
    props.hyperBench = new T.Group(); scene.add(props.hyperBench);
    var hbPad = mesh(new T.BoxGeometry(0.46, 0.09, 0.34), M.pad, props.hyperBench); hbPad.position.set(0, 0.6, 0.15); hbPad.rotation.x = -Math.PI / 4;
    var hbFoot = mesh(new T.BoxGeometry(0.42, 0.04, 0.3), M.iron, props.hyperBench); hbFoot.position.set(0, 0.07, -0.5); hbFoot.rotation.x = Math.PI / 4;
    var hbRoll = mesh(new T.CylinderGeometry(0.045, 0.045, 0.42, 14), M.pad, props.hyperBench); hbRoll.position.set(0, 0.2, -0.47); hbRoll.rotation.z = Math.PI / 2;
    [-0.27, 0.27].forEach(function (x) {
      var rl = mesh(new T.BoxGeometry(0.05, 0.05, 1.12), M.steel, props.hyperBench); rl.position.set(x, 0.32, -0.16); rl.rotation.x = -Math.PI / 4;
      mesh(new T.BoxGeometry(0.05, 0.36, 0.05), M.iron, props.hyperBench).position.set(x, 0.18, 0.2);
    });
    mesh(new T.BoxGeometry(0.62, 0.04, 1.0), M.iron, props.hyperBench).position.set(0, 0.02, -0.15);
    // Vélo d'appartement : selle à 88 cm, guidon devant, volant d'inertie, manivelle et pédales (axe du pédalier en z = 0.12)
    props.bike = new T.Group(); scene.add(props.bike);
    (function () {
      var B = props.bike, blk = mat("#1F2A3D", 0.6), red = mat("#3341E0", 0.5);
      mesh(new T.BoxGeometry(0.5, 0.04, 0.08), M.iron, B).position.set(0, 0.02, -0.42);
      mesh(new T.BoxGeometry(0.5, 0.04, 0.08), M.iron, B).position.set(0, 0.02, 0.5);
      mesh(new T.BoxGeometry(0.07, 0.07, 0.95), blk, B).position.set(0, 0.1, 0.04);
      var post = mesh(new T.BoxGeometry(0.06, 0.82, 0.06), blk, B); post.position.set(0, 0.44, -0.24); post.rotation.x = -0.25;
      mesh(new T.BoxGeometry(0.2, 0.05, 0.28), M.pad, B).position.set(0, 0.86, -0.32);
      var col = mesh(new T.BoxGeometry(0.06, 0.95, 0.06), blk, B); col.position.set(0, 0.55, 0.4); col.rotation.x = 0.22;
      var gdn = mesh(new T.CylinderGeometry(0.0175, 0.0175, 0.46, 20), M.steel, B); gdn.position.set(0, 1.03, 0.52); gdn.rotation.z = Math.PI / 2;
      var fly = mesh(new T.CylinderGeometry(0.22, 0.22, 0.05, 28), red, B); fly.position.set(0, 0.3, 0.42); fly.rotation.z = Math.PI / 2;
      var hub = mesh(new T.CylinderGeometry(0.05, 0.05, 0.14, 14), M.steel, B); hub.position.set(0, 0.34, 0.12); hub.rotation.z = Math.PI / 2;
      B.userData.pedals = [-1, 1].map(function (sg) {
        var crank = new T.Group(); crank.position.set(sg * 0.09, 0.34, 0.12); B.add(crank);
        mesh(new T.BoxGeometry(0.02, 0.17, 0.03), M.steel, crank).position.y = 0.085;
        var pedal = mesh(new T.BoxGeometry(0.12, 0.02, 0.09), blk, crank);
        pedal.position.set(sg * 0.045, 0.17, 0);
        return { crank: crank, pedal: pedal };
      });
    })();
    // Traîneau : patins, plateau chargé de disques, deux montants pour pousser
    props.sled = new T.Group(); scene.add(props.sled);
    [-0.26, 0.26].forEach(function (x) {
      var sk = mesh(new T.BoxGeometry(0.06, 0.04, 0.8), M.steel, props.sled); sk.position.set(x, 0.02, 0.12);
      var po = mesh(new T.CylinderGeometry(0.022, 0.022, 1.05, 12), M.steel, props.sled); po.position.set(x, 0.56, -0.2); po.rotation.x = -0.18;
    });
    mesh(new T.BoxGeometry(0.62, 0.05, 0.62), M.iron, props.sled).position.set(0, 0.07, 0.15);
    [0.12, 0.17].forEach(function (y2, k) { var pl = mesh(new T.CylinderGeometry(0.22 - k * 0.04, 0.22 - k * 0.04, 0.04, 26), M.iron, props.sled); pl.position.set(0, y2, 0.15); });
    mesh(new T.CylinderGeometry(0.025, 0.025, 0.3, 10), M.steel, props.sled).position.set(0, 0.3, 0.15);
    props.camStand = new T.Group(); scene.add(props.camStand);
    var csStool = new T.Group(); props.camStand.add(csStool);
    mesh(new T.BoxGeometry(0.34, 0.04, 0.34), M.wood, csStool).position.set(0, 0.8, 0);
    [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]].forEach(function (c) { mesh(new T.BoxGeometry(0.035, 0.8, 0.035), M.wood, csStool).position.set(c[0], 0.4, c[1]); });
    var csBook = mesh(new T.BoxGeometry(0.16, 0.035, 0.22), new T.MeshStandardMaterial({ color: lin("#3D8EF0"), roughness: 0.7 }), props.camStand);
    var csPhone = new T.Group(); props.camStand.add(csPhone);
    mesh(new T.BoxGeometry(0.075, 0.15, 0.009), M.iron, csPhone);
    mesh(new T.PlaneGeometry(0.066, 0.138), new T.MeshBasicMaterial({ color: lin("#4B5BFF") }), csPhone).position.set(0, 0, 0.0047);
    var csCam = mesh(new T.SphereGeometry(0.006, 10, 8), new T.MeshBasicMaterial({ color: lin("#111111") }), csPhone); csCam.position.set(0, 0.06, 0.0055);
    var csCone = mesh(new T.ConeGeometry(1, 1, 4, 1, true), new T.MeshBasicMaterial({ color: lin("#19C3A0"), transparent: true, opacity: 0.06, side: T.DoubleSide, depthWrite: false }), props.camStand);
    csCone.geometry.translate(0, -0.5, 0); csCone.geometry.rotateX(-Math.PI / 2); csCone.geometry.rotateZ(Math.PI / 4); csCone.rotation.order = "YXZ";   // sommet au téléphone, base vers +z
    csCone.castShadow = false; csCone.receiveShadow = false;
    csCone.add(new T.LineSegments(new T.EdgesGeometry(csCone.geometry), new T.LineBasicMaterial({ color: lin("#19C3A0"), transparent: true, opacity: 0.75 })));
    props.camStand.userData = { stool: csStool, book: csBook, phone: csPhone, cone: csCone };
    props.wallBack.position.set(0, 1.05, -0.585);
    props.step.position.set(0, 0.09, 0.42);
    props.wall.position.set(0, 1.05, 0.585);
    for (var k in props) if (props[k]) props[k].visible = false;

    // Faire tourner Yass (un doigt) et zoomer (deux doigts qui s'écartent, molette, ou boutons + et −)
    var view = { yaw: 0.6, yawGoal: 0.6, zoom: 1, zoomGoal: 1 }, drag = null, touches = {}, pinch0 = null;
    var pinchD = function () { var k = Object.keys(touches); if (k.length < 2) return 0; var a = touches[k[0]], b = touches[k[1]]; return Math.hypot(a.x - b.x, a.y - b.y); };
    canvas.style.touchAction = "pan-y";
    canvas.addEventListener("pointerdown", function (e) {
      touches[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(touches).length === 2) { pinch0 = { d: pinchD(), z: view.zoomGoal }; drag = null; } else drag = e.clientX;
    });
    window.addEventListener("pointermove", function (e) {
      if (touches[e.pointerId]) touches[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (pinch0 && Object.keys(touches).length >= 2) { var dd = pinchD(); if (pinch0.d > 10) view.zoomGoal = clampZ(pinch0.z * dd / pinch0.d); return; }
      if (drag === null) return; view.yawGoal -= (e.clientX - drag) * 0.012; drag = e.clientX;
    });
    var up = function (e) { delete touches[e.pointerId]; if (Object.keys(touches).length < 2) pinch0 = null; drag = null; };
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    canvas.addEventListener("wheel", function (e) { e.preventDefault(); view.zoomGoal = clampZ(view.zoomGoal * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });

    var bandMat = new T.MeshStandardMaterial({ color: lin("#F47A1C"), roughness: 0.42 }), bands = [], bandKnots = [];
    var cableMat = new T.MeshStandardMaterial({ color: lin("#9AA3AD"), roughness: 0.35, metalness: 0.5 });
    for (var bi = 0; bi < 2; bi++) {
      var bm = mesh(construireElastique(), bandMat, scene); bm.visible = false; bands.push(bm);
      bm.userData.ruban = mesh(new T.BufferGeometry(), bandMat, scene); bm.userData.ruban.visible = false; bm.userData.ruban.frustumCulled = false;
      var kn = mesh(new T.SphereGeometry(0.03, 12, 10), M.prop, scene); kn.visible = false; bandKnots.push(kn);
    }
    // Serviette : tissu éponge (petites boucles), deux bandes claires près des bouts et une frange
    var towelTex = function (base, stripe, roll) {
      var c = document.createElement("canvas"); c.width = 128; c.height = 256; var g = c.getContext("2d");
      g.fillStyle = base; g.fillRect(0, 0, 128, 256);
      for (var i = 0; i < 2600; i++) { g.fillStyle = Math.random() < 0.5 ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.07)"; g.fillRect(Math.random() * 128, Math.random() * 256, 2, 2); }
      if (roll) { g.strokeStyle = "rgba(0,0,0,0.16)"; g.lineWidth = 5; for (var k = -256; k < 256; k += 26) { g.beginPath(); g.moveTo(0, k); g.lineTo(128, k + 128); g.stroke(); } }
      g.fillStyle = stripe; [26, 38, 218, 230].forEach(function (y) { g.fillRect(0, y, 128, 6); });
      g.fillStyle = "rgba(255,255,255,0.75)"; for (var x = 2; x < 128; x += 6) { g.fillRect(x, 0, 2, 9); g.fillRect(x, 247, 2, 9); }
      var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
    };
    // Serviette tenue : bande souple, légèrement creusée en son milieu et aux bords roulés
    var towelGeo = function () {
      return new T.CylinderGeometry(1, 1, 1, 20, 72, true);


    };
    function construireTapis() {
      var gq = new T.BoxGeometry(1, 0.012, 1, 12, 1, 18), p = gq.attributes.position;
      for (var i = 0; i < p.count; i++) { var x = p.getX(i), z = p.getZ(i); if (p.getY(i) > 0) p.setY(i, p.getY(i) + 0.004 * Math.sin(x * 23 + z * 9) + 0.003 * Math.sin(z * 31)); }
      gq.computeVertexNormals();
      var tx = towelTex("#375990", "#56CFB7"); tx.rotation = Math.PI / 2; tx.center.set(0.5, 0.5);
      return mesh(gq, new T.MeshStandardMaterial({ map: tx, roughness: 1 }), scene);
    }
    var cloth = mesh(new T.BoxGeometry(1, 0.004, 1, 12, 1, 48), towelMat0(), scene);
    cloth.userData.base = cloth.geometry.attributes.position.array.slice();
    props.slidingTowel = cloth; cloth.visible = false;
    props.floorTowel=construireTapis(); props.floorTowel.visible = false;
    // Balle de tennis (sous le pied), serviette roulée (sous les orteils), croix de scotch au sol (sauts en croix)
    props.tball = mesh(new T.SphereGeometry(0.033, 20, 14), mat("#D8E64A", 0.7), scene); props.tball.visible = false;
    props.towelRoll = mesh(new T.CylinderGeometry(0.024, 0.024, 0.2, 18), towelMat0(), scene); props.towelRoll.rotation.z = Math.PI / 2; props.towelRoll.visible = false;
    var seam = [], seamMat = new T.MeshStandardMaterial({ color: lin("#CAE4E4"), roughness: 1 });
    for (var j = 0; j <= 60; j++) {
      var a = j * Math.PI / 12, radius = 0.004 + j * 0.0003;
      seam.push(new T.Vector3(radius * Math.cos(a), 0, radius * Math.sin(a)));
    }
    var rollSeam = new T.TubeGeometry(new T.CatmullRomCurve3(seam), 60, 0.0013, 5, false);
    [-1, 1].forEach(function (sign) { mesh(rollSeam, seamMat, props.towelRoll).position.y = sign * 0.1; });
    props.floorCross = new T.Group(); scene.add(props.floorCross); props.floorCross.visible = false;
    (function () { var tape = mat("#3341E0", 0.8); mesh(new T.BoxGeometry(0.9, 0.006, 0.035), tape, props.floorCross).position.y = 0.003; mesh(new T.BoxGeometry(0.035, 0.006, 0.9), tape, props.floorCross).position.y = 0.003; })();
    function towelMat0() { return new T.MeshStandardMaterial({ map: towelTex("#65ADBC", "#CEE8E8"), roughness: 1 }); }
    var towelMat = new T.MeshStandardMaterial({ map: towelTex("#65ADBC", "#CEE8E8"), roughness: 1, side: T.DoubleSide });
    // Accessoires tenus : bâton (manche à balai), serviette, ballon
    var tools = {
      stick: mesh(new T.CylinderGeometry(0.014, 0.014, 1, 12), M.wood, scene),
      towel: mesh(towelGeo(), towelMat, scene),
      towelRoll: mesh(towelGeo(), new T.MeshStandardMaterial({ map: towelTex("#65ADBC", "#CEE8E8", true), roughness: 1, side: T.DoubleSide }), scene),
      ball: mesh(new T.SphereGeometry(0.11, 24, 18), new T.MeshStandardMaterial({ color: lin("#FF6B4A"), roughness: 0.5 }), scene),
      book: mesh(new T.BoxGeometry(0.17, 0.035, 0.23), new T.MeshStandardMaterial({ color: lin("#3D8EF0"), roughness: 0.7 }), scene),
      // Salle de sport : barre (avec disques), barre de tirage, plateau de presse, boudins des machines à cuisses
      barbell: (function () {
        var g = new T.Group(); scene.add(g);
        mesh(new T.CylinderGeometry(0.013, 0.013, 1.9, 14), M.steel, g);
        [-1, 1].forEach(function (sd) {
          mesh(new T.CylinderGeometry(0.025, 0.025, 0.1, 14), M.steel, g).position.y = sd * 0.62;
          var p1 = mesh(new T.CylinderGeometry(0.21, 0.21, 0.045, 28), M.iron, g); p1.position.y = sd * 0.7;
          var p2 = mesh(new T.CylinderGeometry(0.15, 0.15, 0.035, 24), M.pad, g); p2.position.y = sd * 0.75;
        });
        return g;
      })(),
      latbar: (function () {
        var g = new T.Group(); scene.add(g);
        mesh(new T.CylinderGeometry(0.014, 0.014, 1.1, 12), M.steel, g);
        [-1, 1].forEach(function (sd) { var h = mesh(new T.CylinderGeometry(0.02, 0.02, 0.14, 12), M.pad, g); h.position.y = sd * 0.48; });
        return g;
      })(),
      legPlate: mesh(new T.BoxGeometry(0.62, 0.03, 0.42), M.iron, scene),
      lever: mesh(new T.CylinderGeometry(0.02, 0.02, 1, 10), M.steel, scene),
      landmine: (function () { var g = new T.Group(); scene.add(g); var bar = mesh(new T.CylinderGeometry(0.014, 0.014, 1, 12), M.steel, g); bar.name = "bar";
        var pl = mesh(new T.CylinderGeometry(0.17, 0.17, 0.04, 26), M.iron, g); pl.name = "plate"; var sv = mesh(new T.CylinderGeometry(0.025, 0.025, 0.2, 12), M.steel, g); sv.name = "sleeve";
        var an = mesh(new T.BoxGeometry(0.16, 0.06, 0.16), M.iron, g); an.name = "anchor"; return g; })(),
      pad: (function () { var g = new T.Group(); scene.add(g); var c = mesh(new T.CylinderGeometry(0.055, 0.055, 0.44, 18), M.pad, g); c.rotation.z = Math.PI / 2; mesh(new T.CylinderGeometry(0.012, 0.012, 0.5, 8), M.steel, g).rotation.z = Math.PI / 2; return g; })()
    };
    var carriage = new T.Group(); tools.legPlate.add(carriage);
    tools.legPlate.userData.carriage = carriage;
    [-1, 1].forEach(function (side) {
      mesh(new T.BoxGeometry(0.08, 0.035, 0.04), M.iron, carriage).position.set(side * 0.33, 0, 0.16);
      mesh(new T.BoxGeometry(0.038, 0.035, 0.27), M.iron, carriage).position.set(side * 0.36, 0, 0.295);
      mesh(new T.BoxGeometry(0.073, 0.115, 0.073), M.pad, carriage).position.set(side * 0.36, 0, 0.43);
    });
    for (var tk in tools) tools[tk].visible = false;
    // Plots de couleur posés au sol (exercices réactifs) : couleur et place données par l'exercice
    var cones = [];
    for (var ci = 0; ci < 4; ci++) {
      var cg = new T.Group(); scene.add(cg); cg.visible = false;
      var cm = new T.MeshStandardMaterial({ color: lin("#FF4D5E"), roughness: 0.55 });
      mesh(new T.ConeGeometry(0.07, 0.26, 24), cm, cg).position.y = 0.14;
      mesh(new T.BoxGeometry(0.2, 0.014, 0.2), cm, cg).position.y = 0.007;
      cg.userData.mat = cm; cones.push(cg);
    }
    construireBallon(tools.ball);
    construireBaton(tools.stick);
    var bandLoops = [];
    for (var bl = 0; bl < 4; bl++) { var lp = mesh(new T.TorusGeometry(1, 0.26, 6, 20), bandMat, scene); lp.visible = false; bandLoops.push(lp); }
    return { T: T, armsk: ARMSK, legsk: LEGSK, canvas: canvas, renderer: renderer, scene: scene, camera: camera, studio: studio, floor: [ground, ring, podium, contact], contact: contact, pelvis: pelvis, spine: spine, lumb: lumb, shirt: shirt, hem: hem, cones: cones, curveNow: 0, xb: XBONES, xbody: XBODY, xskin: XSKIN,
             head: head, neck: neckM, face: FACE, legs: legs, arms: arms, trunk: trunkRef, props: props, view: view, bands: bands, bandKnots: bandKnots, bandLoops: bandLoops, tools: tools, bandMat: bandMat, cableMat: cableMat };
  }

  /* ── Cinématique ── */
  var D2R = Math.PI / 180;
  function V(a) { return new R.T.Vector3(a[0], a[1], a[2]); }
  function localize(g, worldQ) {
    var pq = new R.T.Quaternion(); g.parent.getWorldQuaternion(pq);
    g.quaternion.copy(pq.invert().multiply(worldQ));
  }
  // Poignet : manchon de peau recalculé à chaque image entre l'avant-bras (rond) et la main (aplatie), pour qu'il se plie sans cassure
  var WR = 16, WS = 28;
  function wristGeo(T) {
    var g = new T.BufferGeometry(), idx = [];
    g.setAttribute("position", new T.BufferAttribute(new Float32Array((WR + 1) * WS * 3), 3));
    for (var j = 0; j < WR; j++) for (var i = 0; i < WS; i++) { var a = j * WS + i, b = j * WS + (i + 1) % WS; idx.push(a, a + WS, b, b, a + WS, b + WS); }
    g.setIndex(idx); return g;
  }
  function wristSkin() {
    var T = R.T;
    ["L", "R"].forEach(function (s) {
      var a = R.arms[s], q = a.hand.quaternion, tw = new T.Quaternion(0, q.y, 0, q.w), n = tw.length();
      if (n < 1e-4) tw.set(0, 0, 0, 1); else tw.normalize();
      var P0 = new T.Vector3(0, -LEN.fore + 0.05, 0), H = new T.Vector3(0, -LEN.fore, 0), dn = new T.Vector3(0, -1, 0), d1 = dn.clone().applyQuaternion(q);
      var P3 = H.clone().addScaledVector(d1, 0.02), P1 = P0.clone().addScaledVector(dn, 0.03), P2 = P3.clone().addScaledVector(d1, -0.016);
      var pos = a.cuff.geometry.attributes.position, v = new T.Vector3(), c = new T.Vector3(), k = new T.Quaternion();
      for (var j = 0; j <= WR; j++) {
        var t = j / WR, m = 1 - t, u = sstepA(0.15, 0.95, t);
        c.set(0, 0, 0).addScaledVector(P0, m * m * m).addScaledVector(P1, 3 * m * m * t).addScaledVector(P2, 3 * m * t * t).addScaledVector(P3, t * t * t);
        k.copy(tw).slerp(q, u);
        var rx = 0.0325 + (0.0362 - 0.0325) * u, rz = 0.0325 + (0.0200 - 0.0325) * u;
        for (var i = 0; i < WS; i++) { var h = i / WS * Math.PI * 2; v.set(rx * Math.sin(h), 0, rz * Math.cos(h)).applyQuaternion(k).add(c); pos.setXYZ(j * WS + i, v.x, v.y, v.z); }
      }
      pos.needsUpdate = true; a.cuff.geometry.computeVertexNormals();
    });
  }
  /* Contact des doigts : chaque doigt de la main qui aide se referme jusqu'à toucher la peau (ou le poids) de l'autre main, jamais au travers.
     L'autre main est décrite par des volumes simples : paume aplatie, segments de doigts, avant-bras, haltère. */
  var PALM = [[-8, 27, 19.5], [3, 27, 18], [21, 33, 17], [40, 36, 14], [55, 36, 12], [66, 31, 9]];   // [distance au poignet, demi-largeur, demi-épaisseur] en mm
  /* Pouce contre un doigt : angles trouvés par calcul (contact pulpe à pulpe, sans se traverser).
     w = part de chaque doigt (index → petit doigt), e = écart : 0 au contact, 1 avec 2 cm entre les pulpes (pâte à modeler).
     Par doigt : 3 angles du doigt, puis pouce [x, y, z], [x, z], [x, z]. */
  var OPP = [[[58.9,39.1,19.7,-31.8,-14.9,-29,-6.4,23.5,-19.6,11.9],[61.3,47.4,22.6,-32.8,-5.7,-15.8,-12.3,33.5,-17.3,18.8],[62,48.8,23.4,-32.6,-3.7,4.2,-5.6,36.9,-7.4,18.7],[59.4,48.5,23.9,-23.9,-0.4,26.4,-3.2,32.5,-3.2,13]],[[44,28.3,22.4,-34.7,-6.8,-40.5,-13.4,32.7,-2,18.3],[45.7,33.5,23.9,-33.9,-2.7,-18.3,-15.5,35.2,-7.7,14.6],[45.9,34.2,24.2,-32.1,-1.9,1.5,-10.9,40,-6.1,16.1],[43.4,32.2,23.8,-25.4,0.1,23.2,-9.2,40.2,-5.1,19]]];
  function opposer(g, w, e) {
    var s = -g.side, th = g.doigts.pouce, tot = 0, but = [0, 0, 0, 0, 0, 0, 0];
    w.forEach(function (k, i) {
      if (!(k > 0)) return; tot += k;
      var a = OPP[0][i].map(function (v, j) { return v + (OPP[1][i][j] - v) * e; }), f = g.doigts.doigts[i];
      f.forEach(function (j, n) { j.rotation.x += (-a[n] * D2R - j.rotation.x) * k; if (!n) j.rotation.z *= 1 - k; });
      for (var m = 0; m < 7; m++) but[m] += a[3 + m] * k;
    });
    if (!tot) return; var u = Math.min(1, tot), mx = function (r, x, y, z) { r.set(r.x + (x * D2R - r.x) * u, r.y + (y * s * D2R - r.y) * u, r.z + (z * s * D2R - r.z) * u); };
    but = but.map(function (v) { return v / tot; });
    mx(th[0].rotation, but[0], but[1], but[2]); mx(th[1].rotation, but[3], 0, but[4]); mx(th[2].rotation, but[5], 0, but[6]);
  }
  function fingersContact(g, o, k, fin) {   // fin : l'autre main tient le poignet lui-même, plus fin que le reste de l'avant-bras (rayon en mm)
    var T = R.T, SC = o.hand.scale.x, inv = new T.Matrix4(), caps = [], tmp = new T.Vector3();
    o.hand.updateMatrixWorld(true); inv.copy(o.hand.matrixWorld).invert();
    var loc = function (obj, y) { return obj.localToWorld(tmp.set(0, y, 0)).applyMatrix4(inv).clone().multiplyScalar(1000); };
    var add = function (js, lens, r) { js.forEach(function (j, i) { var d = r * (1 - 0.09 * i); caps.push([loc(j, 0), loc(j, -(i === 2 ? lens[i] - d * 0.3 : lens[i]) / 1000), d]); }); };
    o.doigts.doigts.forEach(function (f, i) { add(f, LG[i], RD[i]); }); add(o.doigts.pouce, PL, 13);
    o.el.updateMatrixWorld(true);
    caps.push([o.el.localToWorld(new T.Vector3(0, -LEN.fore + 0.02, 0)).applyMatrix4(inv).multiplyScalar(1000), o.el.localToWorld(new T.Vector3(0, -0.06, 0)).applyMatrix4(inv).multiplyScalar(1000), 33, fin]);
    var bar = null;
    if (o.load.visible && o.load.userData.kinds.dumbbell.visible) { o.load.updateMatrixWorld(true); bar = { inv: new T.Matrix4().copy(o.load.matrixWorld).invert(), s: o.load.scale }; }
    var ab = new T.Vector3(), ap = new T.Vector3(), q = new T.Vector3();
    var dist = function (w) {   // distance (mm) d'un point du monde à la surface de l'autre main
      var p = q.copy(w).applyMatrix4(inv).multiplyScalar(1000), best = 1e9, y = -p.y, yc = Math.max(-8, Math.min(66, y)), i;
      for (i = 0; i < 4 && PALM[i + 1][0] < yc; i++); var A = PALM[i], B = PALM[i + 1], t = (yc - A[0]) / (B[0] - A[0]), rx = A[1] + (B[1] - A[1]) * t, rz = A[2] + (B[2] - A[2]) * t;
      var e = Math.hypot(p.x / rx, p.z / rz) || 1e-3, gr = Math.hypot(p.x / (rx * rx), p.z / (rz * rz)) / e || 1 / rz, sd = (e - 1) / gr, dy = Math.abs(y - yc);
      best = dy > 0 ? Math.hypot(Math.max(0, sd), dy) : sd;
      for (i = 0; i < caps.length; i++) { var c = caps[i]; ab.subVectors(c[1], c[0]); ap.subVectors(p, c[0]); var u = Math.max(0, Math.min(1, ap.dot(ab) / ab.lengthSq())); best = Math.min(best, ap.addScaledVector(ab, -u).length() - (c[3] ? c[3] + (c[2] - c[3]) * u : c[2])); }
      best *= SC;
      if (bar) { var l = w.clone().applyMatrix4(bar.inv), ax = Math.abs(l.x) * bar.s.x * SC * 1000, ra = Math.hypot(l.y, l.z) * bar.s.y * SC * 1000; best = Math.min(best, Math.hypot(Math.max(0, Math.max(72 - ax, ax - 134)), Math.max(0, ra - 55 * bar.s.y * SC))); }
      return best;
    };
    closeOn(g, dist, SC, k);
  }
  // Une balle dans la main : elle s'écrase un peu, les doigts la suivent sans y entrer
  function ballContact(g, sq) {
    var T = R.T, SC = g.hand.scale.x, r = 34 * SC, b = g.load.userData.kinds.softball; g.load.scale.setScalar(1);
    var m = b.children[0];
    m.scale.set(1.02 + 0.04 * sq, 1.02 - 0.10 * sq, 1.02 - 0.22 * sq); g.load.position.set(0, -0.066, 0.017 + 0.034 * m.scale.z);
    g.load.updateMatrixWorld(true);
    var inv = new T.Matrix4().copy(m.matrixWorld).invert(), p = new T.Vector3(), mn = m.scale.z;
    closeOn(g, function (w) { p.copy(w).applyMatrix4(inv); var L = p.length() * 1000; var n = p.clone().multiply(m.scale).length() * 1000 * SC; return n * (1 - 34 / Math.max(L, 1)); }, SC, 0.5 + 0.5 * sq);
  }
  // Un manche dans la main (rayon en mm) : les doigts l'entourent et s'arrêtent à sa surface, le pouce garde l'angle de la pose
  function barContact(g, r, lache) {
    var SC = g.hand.scale.x, p = new R.T.Vector3(), c = g.load.position;
    closeOn(g, function (w) { p.copy(w); g.hand.worldToLocal(p); return (Math.hypot(p.y - c.y, p.z - c.z) * 1000 - r) * SC; }, SC, 1, true);
    if (r < 24) {   // le pouce fait le tour du manche par l'autre côté, sans y entrer (angles trouvés par calcul, selon le rayon)
      var q0 = g.doigts.pouce, sd = g.side, lacheK = lache || 0; q0[0].rotation.set(-60 * D2R, 0, -sd * 7 * D2R); q0[1].rotation.set(9 * D2R, 0, sd * 7.6 * D2R); q0[2].rotation.set((36 - 22 * lacheK) * D2R, 0, sd * 2 * D2R); q0[0].rotation.x -= 22 * D2R * lacheK;
    }
    else { var q3 = g.doigts.pouce, s3 = g.side; q3[0].rotation.set(-84 * D2R, 0, s3 * 18 * D2R); q3[1].rotation.set(4.7 * D2R, 0, -s3 * 6.8 * D2R); q3[2].rotation.set(27 * D2R, 0, -s3 * 6 * D2R); }   // gros objet (bouteille) : le pouce s'appuie sur le flanc
    if (lache) { var o = [-6, 34, 26]; g.doigts.doigts.forEach(function (f) { f.forEach(function (j, i) { j.rotation.x += (-o[i] * D2R - j.rotation.x) * 0.75 * lache; }); }); }
  }
  var LG = [[31, 20, 16], [34, 22, 17], [31, 21, 16], [25, 16, 14]], RD = [9.2, 9.4, 8.9, 7.8], PL = [31, 22, 18];
  // Referme chaque doigt, articulation après articulation, jusqu'au contact mesuré par dist
  function closeOn(g, dist, SC, k, pouceFixe) {
    var tmp = new R.T.Vector3();
    var free = function (joints, lens, r, from, gap) {   // les segments, à partir de `from`, touchent-ils ?
      for (var i = from; i < 3; i++) { var d = r * (1 - 0.09 * i), L = i === 2 ? lens[i] - d * 0.3 : lens[i];
        for (var m = i === 0 ? 2 : 1; m <= 4; m++) if (dist(joints[i].localToWorld(tmp.set(0, -L * m / 4000, 0))) < d * SC + gap) return false; }
      return true;
    };
    g.doigts.doigts.forEach(function (f, n) {
      var z = f[0].rotation.z, a0 = f.map(function (j) { return -j.rotation.x / D2R; }), a = [-32, 0, 0], max = [45, 92, 55];
      var set = function () { f.forEach(function (j, i) { j.rotation.x = -a[i] * D2R; }); f[0].updateMatrixWorld(true); };
      set();
      for (var i = 0; i < 3; i++) { while (a[i] < max[i]) { a[i] += 3; set(); if (!free(f, LG[n], RD[n], i, 0.4)) { a[i] -= 3; break; } } set(); }
      for (i = 0; i < 3; i++) a[i] = a0[i] + (a[i] - a0[i]) * k; set(); f[0].rotation.z = z;
    });
    if (pouceFixe) return;
    // pouce : couché le long de la main et de l'avant-bras ; chaque articulation se pose à son tour
    var P = g.doigts.pouce, p0 = P.map(function (j) { return j.rotation.x; }), t3 = [-34, -14, -14], tm = [30, 40, 40];
    var tset = function () { P.forEach(function (j, i) { j.rotation.x = -t3[i] * D2R; }); P[0].updateMatrixWorld(true); };
    tset();
    for (var h = 0; h < 3; h++) while (t3[h] < tm[h]) { t3[h] += 3; tset(); if (!free(P, PL, 13, Math.max(1, h), 1.8) || dist(P[0].localToWorld(tmp.set(0, -0.031, 0))) < 9 * SC) { t3[h] -= 3; tset(); break; } }
    P.forEach(function (j, i) { j.rotation.x = p0[i] + (j.rotation.x - p0[i]) * k; }); P[0].updateMatrixWorld(true);
  }
  // Chaîne à deux segments : amène l'extrémité sur la cible, genou / coude orienté vers `pole`
  function ik2(upper, lower, target, a, b, pole, isArm) {
    var T = R.T, P = new T.Vector3(); upper.getWorldPosition(P);
    var d = target.clone().sub(P), D = Math.min(Math.max(d.length(), 0.001), (a + b) * 0.999); d.normalize();
    var alpha = Math.acos(Math.max(-1, Math.min(1, (a * a + D * D - b * b) / (2 * a * D))));
    var pp = pole.clone().sub(d.clone().multiplyScalar(pole.dot(d)));
    if (pp.lengthSq() < 1e-6) pp = new T.Vector3(0, 0, 1).sub(d.clone().multiplyScalar(d.z));
    pp.normalize();
    var dirA = d.clone().multiplyScalar(Math.cos(alpha)).add(pp.clone().multiplyScalar(Math.sin(alpha)));
    var inner = Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - D * D) / (2 * a * b))));
    var y = dirA.clone().negate(), z = isArm ? pp.clone().negate() : pp.clone();
    z.sub(y.clone().multiplyScalar(z.dot(y))).normalize();
    var x = new T.Vector3().crossVectors(y, z);
    localize(upper, new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)));
    lower.rotation.set(isArm ? -(Math.PI - inner) : Math.PI - inner, 0, 0);
    upper.updateMatrixWorld(true);
  }
  function footQuat(yaw, lift, tilt) {   // tilt : pied penché sur le côté (planche inclinée)
    return new R.T.Quaternion().setFromEuler(new R.T.Euler((lift || 0) * D2R, (yaw || 0) * D2R, (tilt || 0) * D2R, "YXZ"));
  }
  function ankleFromBall(f) {
    return V(f.at).sub(new R.T.Vector3(0, -0.09, 0.12).applyQuaternion(footQuat(f.yaw, f.lift, f.tilt)));
  }

  // Hauteur du bassin quand elle vaut "auto" : la jambe la plus contrainte est presque tendue
  function autoY(p) {
    var py = 9;
    ["L", "R"].forEach(function (s) {
      var f = p[s] && p[s].foot; if (!f) return;
      var a = R ? footTarget(f).at : ankleFromBall(f), hx = (s === "L" ? 1 : -1) * LEN.hipX;   // pied posé sur le sol, pas dedans
      var dx = a.x - hx, dz = a.z - p.pelvis.p[2], reach = (LEN.thigh + LEN.shank) * 0.9985;
      py = Math.min(py, a.y + Math.sqrt(Math.max(0.01, reach * reach - dx * dx - dz * dz)));
    });
    return py + (p.pelvis.dy || 0);   // dy : bassin abaissé depuis la position « auto » (créateur d'exercice)
  }
  function withY(p) {
    if (p.pelvis.p[1] !== "auto") return p;
    var q = JSON.parse(JSON.stringify(p)); q.pelvis.p[1] = autoY(p); return q;
  }

  function clampR(v, lo, hi) { v = v || 0; return v < lo ? lo : v > hi ? hi : v; }
  var TOE_DF = 30;
  var SC_P = [0.022, 0.465, 0.045];   // articulation sterno-claviculaire dans le repère du thorax (x côté gauche)
  // Rythme scapulo-huméral : part de l'élévation du bras faite par la ceinture (le reste par l'épaule elle-même)
  var SHR = { start: 25, clav: 0.11, clavMax: 16, prot: 0.08, tilt: 0.12, tiltMax: 18, erTilt: 22 };
  var TOE_P = [0, -0.078, 0.115];   // pivot des orteils dans le repère de la cheville (à l'avant-pied, juste au-dessus de la semelle)
  var MTP_MAX = 70;                 // extension maximale des orteils (appui sur la pointe)   // flexion dorsale maximale de la cheville quand on est sur l'avant-pied
  // Butée souple : identique dans la norme, puis freine et ne dépasse jamais la norme de plus de m degrés
  function soft(v, lim, m) {
    v = v || 0; m = m || 5;
    if (v > lim[1]) return lim[1] + m * (1 - Math.exp(-(v - lim[1]) / m));
    if (v < lim[0]) return lim[0] - m * (1 - Math.exp(-(lim[0] - v) / m));
    return v;
  }
  function sstepA(e0, e1, x) { var t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }
  // Fait tourner le plan du coude / du genou autour de la ligne racine-cible jusqu'à ce que la rotation lue soit dans sa butée souple
  function swivel(upper, lower, target, a, b, pole, isArm, read, lim, w) {
    var r0 = read(), want = r0 + w * (soft(r0, lim) - r0);
    if (w <= 0 || Math.abs(want - r0) < 0.3) return;
    var T = R.T, P = new T.Vector3(); upper.getWorldPosition(P);
    var d = target.clone().sub(P).normalize();
    var at = function (phi) { var pl = pole.clone().applyAxisAngle(d, phi * D2R); ik2(upper, lower, target, a, b, pl, isArm); return read(); };
    // Recherche bornée autour de la pose prévue : on garde le plus petit écart, au plus près de l'orientation d'origine
    var M = Math.min(180, 3 * Math.abs(want - r0) + 15), best = 0, bf = Math.abs(r0 - want), cost = function (ph, v) { return Math.abs(v - want) + 0.05 * Math.abs(ph); };
    bf = cost(0, r0);
    for (var k = -12; k <= 12; k++) { if (!k) continue; var ph = M * k / 12, v = at(ph), e = cost(ph, v); if (e < bf) { bf = e; best = ph; } }
    var st = M / 12;
    for (var it = 0; it < 6; it++) {   // affinage par dichotomie autour du meilleur point
      st /= 2;
      var pa = best - st, pb = best + st, ea = cost(pa, at(pa)), eb = cost(pb, at(pb));
      if (ea < bf) { bf = ea; best = pa; } if (eb < bf) { bf = eb; best = pb; }
    }
    at(best);
  }
  // Points de la semelle (repère de la cheville) : arrière-pied, et avant-pied qui suit les orteils
  var SOLE = (function () {
    var out = [];
    for (var i = 0; i <= 10; i++) {
      var z = -0.087 + 0.284 * i / 10, u = (z - 0.055) / 0.142, hx = 0.05 * Math.sqrt(Math.max(0, 1 - u * u));
      out.push([0, -0.09, z]); if (hx > 0.012) { out.push([hx, -0.09, z]); out.push([-hx, -0.09, z]); }
    }
    return out;
  })();
  // Point le plus bas de la semelle, pied posé à la cheville A (monde) avec l'orientation Q et les orteils pliés de toeDeg
  function soleLow(A, Q, toeDeg) {
    var T = R.T, qt = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), toeDeg * D2R), lo = 9;
    SOLE.forEach(function (p) {
      var v = new T.Vector3(p[0], p[1], p[2]);
      if (p[2] > TOE_P[2]) v.sub(V(TOE_P)).applyQuaternion(qt).add(V(TOE_P));
      v.applyQuaternion(Q).add(A); if (v.y < lo) lo = v.y;
    });
    return lo;
  }
  // Cible de la cheville pour un pied guidé : orteils à plat quand on est sur la pointe, et jamais sous le sol
  function footTarget(f) {
    if (f.heelSlide) return { at: V(f.at).sub(V([0, -0.09, -0.087]).applyQuaternion(footQuat(f.yaw, f.lift, f.tilt))), toe: 0 };
    if (f.stepToe != null) {
      // Pivot métatarsien fixe au bord de la marche.
      var pivot = V(f.at); pivot.y += 0.012;
      return { at: pivot.sub(V(TOE_P).applyQuaternion(footQuat(f.yaw, f.lift, f.tilt))), toe: f.stepToe - f.lift };
    }
    if (f.plateAngle != null) return { at: V(f.at), toe: f.plateAngle - f.lift };
    var T = R.T, A = ankleFromBall(f), Q = footQuat(f.yaw, f.lift, f.tilt);
    var fw = new T.Vector3(0, 0, 1).applyQuaternion(Q), down = Math.asin(Math.max(-1, Math.min(1, -fw.y))) / D2R;
    var ballY = A.y + new T.Vector3(0, -0.09, 0.12).applyQuaternion(Q).y;
    var toe = (down > 0 && ballY < 0.06) ? -Math.min(down, MTP_MAX) : 0;   // appui sur les orteils : ils restent au sol
    if (f.gather) toe = f.gather * 18;
    var lo = soleLow(A, Q, toe);
    if (lo < 0) A.y -= lo;   // le sol est à y = 0 : le pied se pose dessus au lieu de passer à travers
    return { at: A, toe: toe };
  }
  // Jambe en angles (pied libre) qui traverserait le sol : on règle la cheville, puis la hanche, juste assez pour poser le pied
  function floorAng(g, a, c) {
    var T = R.T, pen = function () {
      g.hip.updateMatrixWorld(true);
      var A = new T.Vector3(), Q = new T.Quaternion(); g.ankle.getWorldPosition(A); g.ankle.getWorldQuaternion(Q);
      return -soleLow(A, Q, g.toe.rotation.x / D2R);
    };
    var p0 = pen(); if (p0 <= 0.003) return;
    // orteils : à plat si l'avant-pied touche en premier
    var A0 = new T.Vector3(), Q0 = new T.Quaternion(); g.ankle.getWorldPosition(A0); g.ankle.getWorldQuaternion(Q0);
    var fw = new T.Vector3(0, 0, 1).applyQuaternion(Q0), down = Math.asin(Math.max(-1, Math.min(1, -fw.y))) / D2R;
    if (down > 0) { g.toe.rotation.x = -Math.min(down, MTP_MAX) * D2R; p0 = pen(); if (p0 <= 0.003) return; }
    // cheville : on cherche l'angle (dans son amplitude) qui sort le pied du sol, au plus près de l'angle prévu
    var a4 = clampR(a[4] || 0, -55, 45), best = a4, bp = p0;
    for (var k = -55; k <= 45; k += 5) {
      g.ankle.rotation.x = -k * D2R; var pk = pen();
      if (Math.max(0, pk) + 0.0004 * Math.abs(k - a4) < Math.max(0, bp) + 0.0004 * Math.abs(best - a4)) { bp = pk; best = k; }
    }
    g.ankle.rotation.x = -best * D2R; if (bp <= 0.003) return;
    // hanche : on lève la cuisse (dans le sens qui éloigne le pied du sol), 40° au plus
    var x0 = g.hip.rotation.x, d = 2 * D2R;
    g.hip.rotation.x = x0 - d; var pa = pen(); g.hip.rotation.x = x0 + d; var pb = pen();
    var dir = pa < pb ? -1 : 1, slope = (bp - Math.min(pa, pb)) / d; g.hip.rotation.x = x0;
    if (slope <= 1e-4) return;
    // jamais au-delà de l'amplitude normale de la hanche (flexion = -rotation.x) : mieux vaut un pied qui effleure le sol
    var fl0 = -x0 / D2R, room = dir < 0 ? ROM.hanche.flexion[1] + 5 - fl0 : fl0 - (ROM.hanche.flexion[0] - 5), cap = Math.max(0, Math.min(30, room)) * D2R, tot = 0;
    for (var it = 0; it < 5 && bp > 0.003 && tot < cap; it++) {
      var st = Math.min(cap - tot, bp / slope * 1.05); tot += st;
      g.hip.rotation.x = x0 + dir * tot; bp = pen();
    }
  }
  function solveLegs(p, c) {
    var T = R.T;
    ["L", "R"].forEach(function (s) {
      var g = R.legs[s], L = p[s] || {}, sg = g.side;
      if (L.foot) {
        var f = L.foot, yaw = (f.yaw || 0) * D2R;
        var pole = f.pole ? V(f.pole) : new T.Vector3(Math.sin(yaw), 0.05, Math.cos(yaw));
        var ft = footTarget(f);
        ik2(g.hip, g.knee, ft.at, LEN.thigh, LEN.shank, pole, false);
        g.knee.updateMatrixWorld(true);
        if ((f.lift || 0) > 0) {
          // Appui sur l'avant-pied (talon levé) : le pied pivote autour de l'avant-pied (articulation des orteils)
          // et le talon monte autant qu'il faut pour que la cheville ne dépasse pas son amplitude de flexion dorsale
          for (var it = 0; it < 3; it++) {
            var qk0 = new T.Quaternion(); g.knee.getWorldQuaternion(qk0);
            var up0 = new T.Vector3(0, 1, 0).applyQuaternion(qk0), ft0 = new T.Vector3(0, 0, 1).applyQuaternion(footQuat(f.yaw, f.lift, f.tilt));
            var df = 90 - up0.angleTo(ft0) / D2R; if (df <= TOE_DF + 0.5) break;
            f = { at: f.at, yaw: f.yaw, pole: f.pole, tilt: f.tilt, lift: Math.min(150, f.lift + (df - TOE_DF)) };
            ft = footTarget(f); ik2(g.hip, g.knee, ft.at, LEN.thigh, LEN.shank, pole, false); g.knee.updateMatrixWorld(true);
          }
        }
        // Rotation du fémur ramenée dans son amplitude : le genou tourne autour de la ligne hanche-cheville, le pied ne bouge pas
        swivel(g.hip, g.knee, ft.at, LEN.thigh, LEN.shank, pole, false, function () { return hipJCS(g, sg).rotation; }, ROM.hanche.rotation, sstepA(80, 65, Math.abs(hipJCS(g, sg).abduction)));   // non définie cuisse à l'horizontale sur le côté
        localize(g.ankle, footQuat(f.yaw, f.lift, f.tilt)); g.toe.rotation.set(ft.toe * D2R, 0, 0);
        // Cheville : au-delà de son amplitude, le pied s'arrête en butée (pied sur une machine, étirement)
        g.knee.updateMatrixWorld(true);
        var qk1 = new T.Quaternion(); g.knee.getWorldQuaternion(qk1);
        var sh1 = new T.Vector3(0, 1, 0).applyQuaternion(qk1), ft1 = new T.Vector3(0, 0, 1).applyQuaternion(footQuat(f.yaw, f.lift, f.tilt));
        var df1 = 90 - sh1.angleTo(ft1) / D2R, dfs = soft(df1, ROM.cheville.dorsiflexion);
        if (Math.abs(dfs - df1) > 0.2) {   // on tourne le pied vers la jambe (ou à l'opposé) dans leur plan commun
          var nA = new T.Vector3().crossVectors(ft1, sh1).normalize();
          localize(g.ankle, new T.Quaternion().setFromAxisAngle(nA, (dfs - df1) * D2R).multiply(footQuat(f.yaw, f.lift, f.tilt)));
        }
      } else {
        var a = L.ang || [0, 0, 0, 0, 0];
        var HR = ROM.hanche;   // butées souples : on peut dépasser la norme de 5° au plus
        g.hip.rotation.set(-soft(a[0] + c, HR.flexion) * D2R, sg * soft(a[2], HR.rotation) * D2R, sg * soft(a[1], HR.abduction) * D2R);
        g.knee.rotation.set(clampR(a[3], -5, 150) * D2R, 0, 0);          // butées : pas d'hyperextension au-delà de 5°
        g.ankle.rotation.set(-clampR(a[4] || 0, -55, 45) * D2R, 0, 0);   // flexion plantaire 55°, flexion dorsale 45°
        g.toe.rotation.set(0, 0, 0);
        floorAng(g, a, c);
      }
    });
  }
  // Colonne en deux étages : les lombaires prennent une part de la flexion, de l'inclinaison et de la rotation à la base,
  // le thorax le reste autour d'un pivot plus haut (charnière thoraco-lombaire, T12-L1). L'orientation du thorax ne change pas,
  // seule sa position suit l'arc des lombaires : le dos s'arrondit au lieu de plier d'un seul point.
  var SPINE_SEG = { h: 0.27, lumb: 0.4 };
  function spineSeg() {
    if (!R || !R.lumb) return;
    var T = R.T, q = R.spine.quaternion, ql = new T.Quaternion().slerp(q, SPINE_SEG.lumb);
    R.lumb.quaternion.copy(ql);
    var h = new T.Vector3(0, SPINE_SEG.h, 0);
    R.spine.position.copy(h.clone().applyQuaternion(ql)).sub(h.applyQuaternion(q));
  }
  // Cache des vignettes : clé = empreinte du dessin de Yass (fonctions de construction et de pose) + pose de la vignette.
  // Toute modification de Yass ou de la pose change la clé : pas de vignette périmée. Mémoire + localStorage (30 au plus).
  var SNAP_MEM = {}, SNAP_REV = null, SNAP_LS = "kf-snap-v1";
  function hashStr(t) { var h = 5381; for (var i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function snapKey(name, d, px) {
    if (!SNAP_REV) { try { SNAP_REV = hashStr(build.toString() + applyPose.toString() + JSON.stringify(AVATAR)); } catch (e) { SNAP_REV = "x"; } }
    var th = d.thumb || d.start; if (d.easyUntil && curWeek() <= d.easyUntil && d.poses[th + "K"]) th = th + "K";
    return SNAP_REV + ":" + px + ":" + hashStr(name + JSON.stringify(d.poses[th] || null) + JSON.stringify(d.props || null) + JSON.stringify(d.camera || null) + (d.zone ? JSON.stringify(d.zone) : "") + (d.load ? "charge" + d.load + (d.loadKind || "") : ""));
  }
  function snapStore() { try { return JSON.parse(localStorage.getItem(SNAP_LS) || "{}") || {}; } catch (e) { return {}; } }
  function snapGet(k) {
    if (SNAP_MEM[k]) return SNAP_MEM[k];
    var st = snapStore(), e = st[k]; if (e && e.u) { SNAP_MEM[k] = e.u; return e.u; } return null;
  }
  function snapPut(k, u) {
    SNAP_MEM[k] = u;
    try {
      var st = snapStore(); st[k] = { u: u, t: Date.now() };
      Object.keys(st).forEach(function (x) { if (x.split(":")[0] !== SNAP_REV) delete st[x]; });
      var ks = Object.keys(st); if (ks.length > 30) ks.sort(function (a, b) { return st[a].t - st[b].t; }).slice(0, ks.length - 30).forEach(function (x) { delete st[x]; });
      localStorage.setItem(SNAP_LS, JSON.stringify(st));
    } catch (e) { try { localStorage.removeItem(SNAP_LS); } catch (e2) {} }
  }
  // Ballon de 54 cm posé au sol. t : angle parcouru en roulant (radians) ; renvoie le centre et le point où le talon touche
  var GYM = { r: 0.27, z: 0.905, a: 0.14 };
  function gymAt(t) { var a = GYM.a - t, cz = GYM.z - GYM.r * t; return { cz: cz, y: GYM.r * (1 + Math.cos(a)) + 0.002, fz: cz + GYM.r * Math.sin(a) }; }
  function supinated() { return !!curName && /curl/i.test(curName) && !/curl-up/i.test(curName); }
  // Couché sur le dos (ponts compris) : le haut du dos s'arrondit juste assez pour que l'arrière de la tête repose au sol au lieu de passer dessous
  var HEAD_BACK = [[0.002, 0.039, -0.148], [0, 0, -0.146], [0, -0.05, -0.13], [0, 0.09, -0.12]];
  function nuqueAuSol() {
    var T = R.T, v = new T.Vector3(), q = new T.Quaternion(), s0 = R.spine.rotation.x, h0 = R.head.rotation.x, f = 0, u = 0;
    // u : le menton rentre et le cou avance (les épaules restent au sol) ; f : ensuite seulement, le haut du dos s'enroule
    function pose() {
      var a = (R.nuqueMax || 34) * D2R * u; R.spine.rotation.x = s0 + f; R.head.rotation.x = h0 - f + a;
      R.head.position.set(0, 0.592 + 0.128 * Math.cos(a), 0.128 * Math.sin(a));
      var n = a * 0.85; R.neck.position.set(0, 0.545 + 0.04 * Math.cos(n), 0.004 + 0.04 * Math.sin(n)); R.neck.rotation.x = 0.06 + n;
    }
    pose();
    for (var it = 0; it < 9; it++) {
      spineSeg(); R.pelvis.updateMatrixWorld(true);
      if (!it) { v.set(0, 0, 1).applyQuaternion(R.head.getWorldQuaternion(q)); if (v.y < 0.6) return; }   // seulement visage vers le plafond
      var lo = 9; HEAD_BACK.forEach(function (b) { lo = Math.min(lo, R.head.localToWorld(v.set(b[0], b[1], b[2])).y); });
      if (lo > 0.001) return;
      if (u < 1) u = Math.min(1, u + (0.004 - lo) / 0.07); else f = Math.min(50 * D2R, f + (0.004 - lo) / 0.42);
      pose();
    }
    spineSeg();
  }
  // Talon posé sur un support pendant que la cheville bouge : ang.cale = [cheville, hanche, cheville, hanche…] (cheville croissante), la hanche suit la cheville
  function caler(l) {
    var c = l && l.cale, a = l && l.ang; if (!c || !a) return; var x = a[4], i = 0; while (i < c.length - 4 && x > c[i + 2]) i += 2;
    a[0] = c[i + 1] + (c[i + 3] - c[i + 1]) * Math.max(0, Math.min(1, (x - c[i]) / (c[i + 2] - c[i])));
  }
  // Le cou plie à sa base (p.cou : [avant +, côté gauche -] en degrés) : la tête avance, recule ou se penche sans changer d'orientation
  function pliCou(p) {
    var c = p.cou; if (!c || !(c[0] || c[1])) { R.neck.rotation.z = 0; return; }
    var T = R.T, e = new T.Euler(c[0] * D2R, 0, c[1] * D2R), v = new T.Vector3(0, 0.13, 0).applyEuler(e), n = new T.Euler(c[0] * D2R * 0.8, 0, c[1] * D2R * 0.8), w = new T.Vector3(0, 0.04, 0).applyEuler(n);
    R.head.position.set(v.x, 0.59 + v.y, v.z); R.neck.position.set(w.x, 0.545 + w.y, 0.004 + w.z); R.neck.rotation.set(0.06 + n.x, 0, n.z); R.head.updateMatrixWorld(true);
  }
  // Point de la tête touché depuis l'extérieur, dans la direction (x, y, z) du repère de la tête ; calculé une fois puis gardé
  function surTete(x, y, z, oy) {
    x = Math.round(x * 40) / 40; y = Math.round(y * 40) / 40; z = Math.round(z * 40) / 40; var T = R.T, k = [x, y, z, oy || 0].join(); R.teteCache = R.teteCache || {};
    if (!R.teteCache[k]) {
      R.head.updateWorldMatrix(true, true); var q = R.head.getWorldQuaternion(new T.Quaternion()), d = new T.Vector3(x, y, z).normalize(), o = R.head.localToWorld(d.clone().multiplyScalar(0.4).add(new T.Vector3(0, oy || 0, 0)));
      var h = new T.Raycaster(o, d.clone().applyQuaternion(q).negate(), 0, 0.42).intersectObject(R.head, true)[0];
      R.teteCache[k] = h ? R.head.worldToLocal(h.point.clone()) : d.multiplyScalar(0.12);
    }
    return R.teteCache[k].clone();
  }
  // Élastique ou serviette passé autour de la tête (tour: "tete") ou de la nuque ("nuque") :
  // il épouse le tour, puis part en ligne droite vers un point fixe (fixe) ou vers les deux mains (mains)
  var TOUR = [109, 108, 109, 107, 107, 108, 110, 112, 118, 123, 124, 124, 124, 126, 126, 128, 132, 134, 136, 141, 142, 143, 146, 147, 147];   // rayon du tour de tête au niveau du front, cheveux compris, en mm : de l'avant (0) à l'arrière (24)
  // Points à intervalles égaux le long du tissu : il se retend sans pli
  function regulier(pts, N) {
    var L = [0], o = [], k = 0; for (var i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].p.distanceTo(pts[i - 1].p));
    for (var j = 0; j < N; j++) { var d = L[L.length - 1] * j / (N - 1); while (k < L.length - 2 && L[k + 1] < d) k++; var u = Math.max(0, Math.min(1, (d - L[k]) / (L[k + 1] - L[k] || 1))), a = pts[k], b = pts[k + 1]; o.push({ p: a.p.clone().lerp(b.p, u), w: a.w.clone().lerp(b.w, u).normalize(), l: a.l + (b.l - a.l) * u }); }
    return o;
  }
  // Le tissu ne traverse rien : chaque point est repoussé hors du buste, des bras, du cou et de la tête, puis le tissu se retend.
  // Il se pose à plat sur ce qu'il touche. pts : [{p, w, l}], les deux bouts restent dans les mains
  function contourner(pts, e) {
    pts = regulier(pts, 60);
    var W1 = pts.map(function (x) { return x.w.clone(); });
    // on repart de la forme de l'image précédente, déplacée avec les mains : plus fluide, et bien plus rapide
    var A0 = pts[0], A1 = pts[pts.length - 1], V = R.tissu, chaud = V && V.def === bandDef && V.cote === bandSide && V.a.distanceTo(A0.p) < 0.08 && V.b.distanceTo(A1.p) < 0.08;
    if (chaud) { var da = A0.p.clone().sub(V.a), db = A1.p.clone().sub(V.b); V.pts.forEach(function (x, j) { var u = j / (pts.length - 1); pts[j].p.copy(x.p).addScaledVector(da, Math.pow(1 - u, 2)).addScaledVector(db, u * u); pts[j].w.copy(x.w); }); pts[0].p.copy(A0.p.copy(V.a).add(da)); pts[pts.length - 1].p.copy(V.b).add(db); pts = regulier(pts, 60); }
    var T = R.T, N = pts.length, ma = e / 2 + 0.005, RA = 0.07, vb = new T.Vector3(), vn = new T.Vector3(), m = R.trunk, ud = m.userData, i, k;
    // haut du buste déformé (grille de 29 colonnes) : positions, puis normales vers l'extérieur
    var nc = 29, nr = ud.base.length / 3 / nc; if (!ud.rang) { ud.rang = [nr, 0]; for (i = 0; i < nr; i++) { var hy = -9; for (k = 0; k < nc; k++) hy = Math.max(hy, ud.base[(i * nc + k) * 3 + 1]); if (hy > 0.18) { ud.rang[0] = Math.min(ud.rang[0], i); ud.rang[1] = Math.max(ud.rang[1], i); } } }
    m.updateMatrixWorld(true); m.skeleton.bones.forEach(function (o) { o.updateWorldMatrix(true, false); }); m.skeleton.update();
    var r0 = ud.rang[0], r1 = ud.rang[1], G = [], B = new Float32Array((r1 - r0 + 1) * (nc - 1) * 6), o = 0, ce = new T.Vector3(), u1 = new T.Vector3(), u2 = new T.Vector3();
    for (i = r0; i <= r1; i++) for (k = 0; k < nc; k++) { var v = new T.Vector3(); m.boneTransform(i * nc + k, v); G.push(v.applyMatrix4(m.matrixWorld)); }
    for (i = 0; i <= r1 - r0; i++) {
      ce.set(0, 0, 0); for (k = 0; k < nc - 1; k++) ce.add(G[i * nc + k]); ce.divideScalar(nc - 1);
      for (k = 0; k < nc - 1; k++) {
        var a = G[i * nc + k]; u1.subVectors(G[i * nc + (k + 1) % (nc - 1)], G[i * nc + (k + nc - 2) % (nc - 1)]); u2.subVectors(G[Math.min(r1 - r0, i + 1) * nc + k], G[Math.max(0, i - 1) * nc + k]);
        vn.crossVectors(u1, u2).normalize(); if (!vn.lengthSq()) vn.set(0, 1, 0); if (vn.dot(vb.subVectors(a, ce)) < 0) vn.negate();
        B[o++] = a.x; B[o++] = a.y; B[o++] = a.z; B[o++] = vn.x; B[o++] = vn.y; B[o++] = vn.z;
      }
    }
    var tp = R.head.userData.peau, H = tp.userData.bas; tp.updateWorldMatrix(true, false);
    if (!H) { var hp = tp.geometry.attributes.position, hn = tp.geometry.attributes.normal, l = []; for (i = 0; i < hp.count; i += 3) if (hp.getY(i) < -0.03) l.push(hp.getX(i), hp.getY(i), hp.getZ(i), hn.getX(i), hn.getY(i), hn.getZ(i)); H = tp.userData.bas = new Float32Array(l); }
    var inv = new T.Matrix4().copy(tp.matrixWorld).invert(), bras = [];
    ["L", "R"].forEach(function (s) { var a = R.arms[s], S = a.sh.getWorldPosition(new T.Vector3()), E = a.el.getWorldPosition(new T.Vector3()), M = a.hand.getWorldPosition(new T.Vector3()); bras.push([S, E, 0.062, 0.05, s], [E, M, 0.05, 0.034, s], [M, a.handle.getWorldPosition(new T.Vector3()).sub(M).multiplyScalar(1.25).add(M), 0.036, 0.046, s]); });
    var ni = new T.Matrix4().copy(R.neck.matrixWorld).invert();
    // distance signée et normale d'un nuage de sommets, moyenne pondérée des voisins : pas d'à-coup d'un sommet à l'autre
    function nuage(A, p, r, out) { var W = 0, d = 0, x = 0, y = 0, z = 0; for (var o = 0; o < A.length; o += 6) { var dx = p.x - A[o], dy = p.y - A[o + 1], dz = p.z - A[o + 2], q = dx * dx + dy * dy + dz * dz; if (q > r * r) continue; var w = 1 - Math.sqrt(q) / r; w *= w * w; w *= w; W += w; d += w * (dx * A[o + 3] + dy * A[o + 4] + dz * A[o + 5]); x += w * A[o + 3]; y += w * A[o + 4]; z += w * A[o + 5]; } if (!W) return 9; out.set(x, y, z).normalize(); return d / W; }
    var q = new T.Vector3(), n = new T.Vector3(), pl = new T.Vector3(), po = new T.Vector3(), sn = pts.map(function () { return new T.Vector3(); }), c = new T.Vector3(), ab = new T.Vector3();
    function pousse(k, x, der) {
      po.set(0, 0, 0); var best = 0;
      for (var h = -1; h <= 1; h++) {
        q.copy(x.p).addScaledVector(x.w, h * x.l / 2);
        var essai = function (d, mg, br) { if (d > 8) return; if (der && !br) sn[k].addScaledVector(n, Math.max(0, 0.07 - Math.max(0, d))); var f = mg - d; if (f > 0) { if (f > best) best = f; po.addScaledVector(n, f); } };
        essai(nuage(x.vb, q, RA, n), ma);
        pl.copy(q).applyMatrix4(inv); var dh = nuage(x.vh, pl, 0.035, n); if (dh < 8) { n.transformDirection(tp.matrixWorld); essai(dh, ma); }
        pl.copy(q).applyMatrix4(ni); var rr = Math.hypot(pl.x, pl.z); if (Math.abs(pl.y + 0.005) < 0.075 && rr < 0.13) { n.set(pl.x, 0, pl.z).normalize().transformDirection(R.neck.matrixWorld); essai(rr - 0.081, ma); }   // cou et col du tee-shirt
        bras.forEach(function (b, j) {
          var bout = b[4] === "L" ? x.dL : x.dR; ab.subVectors(b[1], b[0]); var u = Math.max(0, Math.min(1, c.subVectors(q, b[0]).dot(ab) / ab.lengthSq())); c.copy(b[0]).addScaledVector(ab, u); n.subVectors(q, c); var L = n.length(); n.divideScalar(L || 1);
          var r = (b[2] + (b[3] - b[2]) * u) * Math.min(1, Math.max(0, (bout - 0.05) / 0.08)); if (L - r < 0.05 && r > 0.01) essai(L - r, ma, 1);   // la main qui tient le bout ne le repousse pas
        });
      }
      if (best > 0) x.p.addScaledVector(po.normalize(), best);
      return best;
    }
    var L = [0], tot; for (k = 1; k < N; k++) L.push(L[k - 1] + pts[k].p.distanceTo(pts[k - 1].p)); tot = L[N - 1]; pts.forEach(function (x, j) { x.dL = L[j]; x.dR = tot - L[j]; });
    // à plat sur ce qu'il touche : la normale du tissu suit la surface la plus proche, et tourne doucement le long du brin
    var t = new T.Vector3(), mil = Math.floor(N / 2), nk = R.neck.getWorldPosition(new T.Vector3()), sg = 0, W0 = W1;
    function tg(j) { return t.subVectors(pts[Math.min(N - 1, j + 1)].p, pts[Math.max(0, j - 1)].p).normalize(); }
    function aPlat() {
      var nn = pts.map(function (x, j) { sn[j].set(0, 0, 0); if (j && j < N - 1) pousse(j, x, true); tg(j); n.crossVectors(W0[j], t).normalize(); if (!sg && j === mil) sg = n.dot(c.subVectors(x.p, nk)) < 0 ? -1 : 1; return n.clone(); });
      nn = nn.map(function (v, j) { return v.multiplyScalar(0.02 * sg).add(sn[j]); });
      for (var r = 0; r < 18; r++) nn = nn.map(function (v, j) { return v.clone().multiplyScalar(2).add(nn[Math.max(0, j - 1)]).add(nn[Math.min(N - 1, j + 1)]).multiplyScalar(0.25); });
      nn.forEach(function (v, j) { tg(j); v.addScaledVector(t, -v.dot(t)).normalize(); pts[j].w.crossVectors(t, v).multiplyScalar(sg).normalize(); });
    }
    // sommets voisins de chaque point, triés une fois : les passes suivantes ne regardent qu'eux
    function voisins(A, p, r) { var o = [], r2 = r * r; for (var i = 0; i < A.length; i += 6) { var x = A[i] - p.x, y = A[i + 1] - p.y, z = A[i + 2] - p.z; if (x * x + y * y + z * z < r2) o.push(A[i], A[i + 1], A[i + 2], A[i + 3], A[i + 4], A[i + 5]); } return o; }
    function trier() { pts.forEach(function (x) { x.vb = voisins(B, x.p, RA + 0.05); x.vh = voisins(H, pl.copy(x.p).applyMatrix4(inv), 0.085); }); }
    trier();
    // les deux brins ne se traversent pas : là où ils se croisent, celui qui passe devant reste devant
    function croise() { for (var a = 3; a < N * 0.42; a++) for (var b = N - 4; b > N * 0.58; b--) { c.subVectors(pts[a].p, pts[b].p); var D = c.length(), mg = e + 0.006 + 0.3 * Math.min(pts[a].l, pts[b].l); if (D < mg && D > 1e-5) { c.multiplyScalar((mg - D) / 2 / D); pts[a].p.add(c); pts[b].p.sub(c); } } }
    for (var it = chaud ? 15 : 0; it < 24; it++) {
      if (it === 6 || it === 13 || it === 19 || it === 22) aPlat();
      if (it === 8 || it === 18) trier();
      if (it > 5) croise();
      for (k = 1; k < N - 1; k++) pousse(k, pts[k]);
      if (it < 22) for (var r2 = 0; r2 < (it < 19 ? 3 : 1); r2++) { var cp = pts.map(function (x) { return x.p.clone(); }); for (k = 1; k < N - 1; k++) pts[k].p.lerp(c.addVectors(cp[k - 1], cp[k + 1]).multiplyScalar(0.5), 0.6); }
    }
    for (var f3 = 0; f3 < 3; f3++) { var c3 = pts.map(function (x) { return x.p.clone(); }); for (k = 1; k < N - 1; k++) pts[k].p.lerp(c.addVectors(c3[k - 1], c3[k + 1]).multiplyScalar(0.5), 0.5); }   // dernier lissage, dans la marge
    R.tissu = { def: bandDef, cote: bandSide, a: pts[0].p.clone(), b: pts[N - 1].p.clone(), pts: pts.map(function (x) { return { p: x.p.clone(), w: x.w.clone() }; }) };
    return pts;
  }
  function sangler(d) {
    var S = d && d.sangle, T = R.T; if (S && !S.mains && !S.fixe) S = null;   // { y, z } seul : sangle de table, pas d'élastique autour de la tête
    if (R.sangle) R.sangle.visible = !!S; if (!S) return;
    if (!R.sangle) { R.sangle = new T.Mesh(new T.BufferGeometry(), R.bandMat); R.sangle.castShadow = true; R.sangle.frustumCulled = false; R.scene.add(R.sangle); }
    if (S.serviette && !R.sangleTissu) R.sangleTissu = new T.MeshStandardMaterial({ color: new T.Color("#2F73C9").convertSRGBToLinear(), roughness: 0.95 });
    R.sangle.material = S.serviette ? R.sangleTissu : R.bandMat;
    var nq = S.tour === "nuque", G = nq ? R.neck : R.head, mi = bandSide === "R" ? -1 : 1, N = 72, C = [], e = (S.e || 0.005), y0 = S.y || 0, pl = S.plan || 0;
    G.updateWorldMatrix(true, false);
    for (var i = 0; i < N; i++) {   // tour de la tête, vu de dessus : 0 devant, sens des x positifs
      var a = i / N * Math.PI * 2, x = Math.sin(a), z = Math.cos(a), p;
      if (nq) { var r = 0.062 + e / 2 + 0.002; p = new T.Vector3(x * r, y0 + pl * z * r, z * r); }
      else { var u = Math.min(i, N - i) / N * 48, u0 = Math.floor(u), l = (TOUR[u0] + (TOUR[Math.min(24, u0 + 1)] - TOUR[u0]) * (u - u0)) / 1000 + e / 2 + 0.003; p = new T.Vector3(x * l, y0 + pl * z * l, z * l); }
      C.push(p);
    }
    var monde = S.mains ? ["L", "R"].map(function (s) { return R.arms[s].handle.getWorldPosition(new T.Vector3()); }) : null, F = S.fixe && new T.Vector3(S.fixe[0] * mi, S.fixe[1], S.fixe[2]);
    var fin = S.mains ? [G.worldToLocal(monde[0].clone()), G.worldToLocal(monde[1].clone())] : [G.worldToLocal(F.clone()), G.worldToLocal(F.clone())];
    // point où le brin quitte la tête : le plus à gauche (sg 1) ou à droite (sg -1) vu depuis l'extrémité
    function depart(E, sg) { var best = 0, bv = -9; C.forEach(function (c, j) { var dx = c.x - E.x, dz = c.z - E.z, L = Math.hypot(dx, dz), v = 0; var ex = -E.x, ez = -E.z, M = Math.hypot(ex, ez); v = (ex * dz - ez * dx) / (L * M) * sg; if (v > bv) { bv = v; best = j; } }); return best; }
    var sens = S.sens || 1, i0 = depart(fin[0], sens), i1 = depart(fin[1], -sens), pts = [], up = new T.Vector3(0, 1, 0).applyQuaternion(G.getWorldQuaternion(new T.Quaternion())), wd = S.l || 0.036;
    var P0 = G.localToWorld(C[i0].clone()), P1 = G.localToWorld(C[i1].clone()), A0 = S.mains ? monde[0] : F, A1 = S.mains ? monde[1] : F, Y = new T.Vector3(0, 1, 0);
    var brin = function (A, B, wa, wb, la, lb) { for (var k = 0, K = S.mains ? 20 : 12; k < K; k++) { var t = k / K; pts.push({ p: A.clone().lerp(B, t), w: wa.clone().lerp(wb, t), l: la + (lb - la) * Math.min(1, t * 2.5) }); } };
    brin(A0, P0, S.mains ? Y : up, up, S.mains ? wd * 0.6 : 0.022, wd);
    var n = 0, loin = 0, lm = -9, mx = fin[0].x + fin[1].x, mz = fin[0].z + fin[1].z; C.forEach(function (c, j) { var v = -(c.x * mx + c.z * mz); if (v > lm) { lm = v; loin = j; } });   // l'arc passe par le côté opposé aux extrémités
    var dv = (loin - i0 + N) % N <= (i1 - i0 + N) % N ? 1 : -1; for (var j = i0; n++ < N; j = (j + dv + N) % N) { pts.push({ p: G.localToWorld(C[j].clone()), w: up, l: wd }); if (j === i1) break; }
    var q = pts.length; brin(A1, P1, S.mains ? Y : up, up, S.mains ? wd * 0.6 : 0.022, wd); var b2 = pts.splice(q).reverse(); b2.forEach(function (z) { pts.push(z); });
    if (S.mains) pts = contourner(pts, e);
    ruban(R.sangle, pts, e, S.mains);
  }
  /* Couloir qui défile sous les pas (marche sur place à l'image) : une bande claire, des traits au sol et des plots au bord.
     pose.defile : distance parcourue en mètres ; d.couloir.pas : distance d'un cycle, tout le décor se répète à cet intervalle */
  function defiler(p) {
    var c = p.defile != null && bandDef && bandDef.couloir, T = R.T; if (R.couloir) R.couloir.g.visible = !!c; R.floor[1].material.opacity = c ? 0 : 0.25; if (!c) return;   // l'anneau fixe au sol trahirait la marche sur place
    var DEMI = c.demi || 2.3, C = R.couloir, cote = c.axe === "x", loin = R.view ? (cote ? (Math.cos(R.view.yaw) > 0 ? 1 : -1) : Math.sin(R.view.yaw) < 0 ? 1 : -1) : -1;   // plots du côté opposé à la caméra : ils ne cachent jamais les pieds
    if (!C || C.pas !== c.pas) {
      if (C) { R.scene.remove(C.g); C.g.traverse(function (m) { if (m.geometry) m.geometry.dispose(); }); }
      C = R.couloir = { g: new T.Group(), pas: c.pas, m: [] }; R.scene.add(C.g);
      var plat = function (l, L, col, al, y, o) { var m = new T.Mesh(new T.PlaneGeometry(l, L, 1, 24), new T.MeshBasicMaterial({ color: new T.Color(col).convertSRGBToLinear(), transparent: true, opacity: al, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = o; m.userData.al = al; C.g.add(m); return m; };
      // bords fondus : la bande s'efface vers l'avant et vers l'arrière
      var fondu = function (m, L) { var a = m.geometry.attributes.position, k = new Float32Array(a.count * 4); for (var i = 0; i < a.count; i++) { k[4 * i] = k[4 * i + 1] = k[4 * i + 2] = 1; k[4 * i + 3] = sstepA(1, 0.55, Math.abs(a.getY(i)) / (L / 2)); } m.geometry.setAttribute("color", new T.BufferAttribute(k, 4)); m.material.vertexColors = true; };
      fondu(plat(1.1, 2 * DEMI, "#7F97D6", 0.3, -0.0012, -3), 2 * DEMI);
      [-1, 1].forEach(function (s) { var b = plat(0.028, 2 * DEMI, "#FFFFFF", 0.95, 0.0004, -2); b.position.x = s * 0.55; fondu(b, 2 * DEMI); });
      var n = Math.ceil(2 * DEMI / (c.pas / 2)) + 1, i;
      for (i = 0; i < n; i++) { var t = plat(1.07, 0.03, "#FFFFFF", 0.85, 0.0003, -2); C.m.push({ m: [t], i: i, d: c.pas / 2, n: n }); }
      var np = Math.ceil(2 * DEMI / c.pas) + 1, or = new T.MeshStandardMaterial({ color: new T.Color("#E2571E").convertSRGBToLinear(), roughness: 0.6, transparent: true }), bl = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, transparent: true });
      for (i = 0; i < np; i++) [-1, 1].forEach(function (s) {
        var g = new T.Group(), ma = or.clone(), mb = bl.clone(), k = new T.Mesh(new T.CylinderGeometry(0.014, 0.058, 0.17, 24), ma), a = new T.Mesh(new T.CylinderGeometry(0.0305, 0.0415, 0.04, 24), mb), q = new T.Mesh(new T.CylinderGeometry(0.075, 0.08, 0.012, 24), ma);
        k.position.y = 0.095; a.position.y = 0.1; q.position.y = 0.006; k.castShadow = q.castShadow = true; g.add(k, a, q); g.position.x = s * 0.74; C.g.add(g); C.m.push({ g: g, m: [k, a], i: i, d: c.pas, n: np, s: s, e: s > 0 ? 0 : c.pas / 2 });
      });
    }
    // c.tour : distance d'une boucle entière ; quand la boucle repart, le sol continue au lieu de sauter
    var e = p.defile - (C.der == null ? p.defile : C.der); if (c.tour && Math.abs(e) > c.tour * 0.6) C.base = (C.base || 0) - Math.sign(e) * c.tour; C.der = p.defile;
    var av = p.defile + (C.base || 0);
    C.g.visible = true; C.g.position.z = c.z || 0; C.g.rotation.y = cote ? Math.PI / 2 : 0;   // axe x : on se déplace de côté
    C.m.forEach(function (o) {
      var L = o.n * o.d, z = ((o.i * o.d + (o.e || 0) + av) % L + L) % L - L / 2, al = sstepA(DEMI, DEMI * 0.6, Math.abs(z));
      (o.g || o.m[0]).position.z = z; (o.g || o.m[0]).visible = al > 0.01 && (!o.s || o.s === loin); o.m.forEach(function (m) { m.material.opacity = al * (m.userData.al || 1); });
    });
  }
  function applyPose(p) {
    defiler(p);
    if (p.L && p.L.cale) { caler(p.L); caler(p.R); }
    var T = R.T, py = p.pelvis.p[1]; R.nuqueMax = p.nuque || 34;   // nuque : flexion du cou permise couché (pont haut, épaules au sol)
    R.vol = p.vol || 0;   // ballon lancé : 0 dans les mains, 1 contre le mur
    if (p.passe != null && bandDef && bandDef.load) { var gm = (p.passe < 0.5) !== (bandSide === "R"); R.arms.L.load.visible = gm; R.arms.R.load.visible = !gm; }   // charge qui change de main
    if (p.roule != null && bandDef && bandDef.gymball && bandDef.gymball.z == null) { var gb = gymAt(p.roule), wl = p[bandSide === "R" ? "R" : "L"]; if (wl && wl.foot) { wl.foot.at[1] = gb.y; wl.foot.at[2] = gb.fz; } }
    if (py === "auto") py = autoY(p);
    R.pelvis.position.set(p.pelvis.p[0], py, p.pelvis.p[2]);
    R.pelvis.rotation.set(p.pelvis.r[0] * D2R, p.pelvis.r[1] * D2R, p.pelvis.r[2] * D2R);
    var sp = p.spine || [0, 0, 0];
    var TR = ROM.tronc, CO = ROM.cou;   // butées souples du tronc et du cou
    R.spine.rotation.set(soft(sp[0], TR.flexion) * D2R, soft(sp[2], TR.rotation) * D2R, soft(sp[1], TR.inclinaison) * D2R);
    R.head.rotation.set(soft(p.head, CO.flexion) * D2R, soft(p.headY, CO.rotation) * D2R, soft(p.headZ, CO.inclinaison) * D2R);
    nuqueAuSol(); pliCou(p); R.yeux = p.yeux || 0;
    // Courbure du dos : + = cyphose (dos rond), − = lordose (dos creux)
    var cv = p.curve || 0, tw = sp[2] * D2R, vn = p.ventre || 0;   // ventre : 0 à 1, il se gonfle à l'inspiration
    // Rotation du buste : le bas du t-shirt reste face au bassin (sinon il tourne avec les épaules et laisse dépasser le bassin)
    if (Math.abs(cv - R.curveNow) > 0.002 || Math.abs(vn - (R.ventreNow || 0)) > 0.01 || Math.abs(tw - (R.twistNow || 0)) > 0.002) {
      var pos = R.shirt.geometry.attributes.position, b = R.shirt.userData.base, zs = R.shirt.scale.z;
      for (var i = 0; i < pos.count; i++) {
        var y = b[i * 3 + 1], u = y / 0.275, x = b[i * 3], z = (b[i * 3 + 2] - cv * 0.095 * (1 - u * u)) * zs;
        var wt = Math.min(1, Math.max(0, (0.06 - y) / 0.335)), a = -tw * wt * wt, ca = Math.cos(a), sa = Math.sin(a);
        pos.setX(i, x * ca + z * sa); pos.setZ(i, (-x * sa + z * ca) / zs);
      }
      pos.needsUpdate = true; R.shirt.geometry.computeVertexNormals(); R.curveNow = cv; R.twistNow = tw; R.ventreNow = vn;
      R.hem.rotation.set(Math.PI / 2, 0, tw);
      if (R.trunk) {   // la peau du tronc suit le dos rond (cyphose) ou creux (lordose) ; la rotation, elle, passe par les os
        var tp = R.trunk.geometry.attributes.position, tb = R.trunk.userData.base;
        for (var ti = 0; ti < tp.count; ti++) { var ty = tb[ti * 3 + 1], tu = (ty - 0.245) / 0.275; tp.setZ(ti, tb[ti * 3 + 2] - (Math.abs(tu) < 1 ? cv * 0.095 * (1 - tu * tu) * (cv > 0 && tb[ti * 3 + 2] > 0 ? sstepA(0.0, 0.16, ty) : 1) : 0) + (vn && tb[ti * 3 + 2] > 0 ? vn * 0.028 * Math.exp(-Math.pow((ty - 0.15) / 0.11, 2)) * sstepA(0.01, 0.09, tb[ti * 3 + 2]) : 0)); }
        tp.needsUpdate = true; R.trunk.geometry.computeVertexNormals();
      }
    }
    R.pelvis.updateMatrixWorld(true);

    var hasIK = !!((p.L && p.L.foot) || (p.R && p.R.foot)), c = 0;
    // Pied posé hors de portée (jambe trop courte pour toucher sa cible) : le bassin descend juste ce qu'il faut
    var drop = 0, upP = new T.Vector3(0, 1, 0).applyQuaternion(R.pelvis.quaternion);
    if (upP.y > 0.7)   // seulement debout ou presque (couché, un pied loin veut dire jambe tendue, pas bassin qui descend)
    ["L", "R"].forEach(function (s) {
      var L = p[s] || {}; if (!L.foot) return;
      var tg = footTarget(L.foot).at, H = new T.Vector3(); R.legs[s].hip.getWorldPosition(H);
      var rch = (LEN.thigh + LEN.shank) * 0.998, dx = H.x - tg.x, dz = H.z - tg.z, dy = H.y - tg.y, h2 = rch * rch - dx * dx - dz * dz;
      if (dy > 0 && h2 > 0 && dy > Math.sqrt(h2)) drop = Math.max(drop, dy - Math.sqrt(h2));
    });
    if (drop > 0.002) { R.pelvis.position.y -= Math.min(drop, 0.25); R.pelvis.updateMatrixWorld(true); }
    if (hasIK) solveLegs(p, 0);
    // Bassin qui bascule (comme chez un vrai patient) quand la hanche arrive en bout d'amplitude :
    // antéversion quand la cuisse part loin derrière (fente), rétroversion quand elle monte très haut (posture de l'enfant).
    // Le buste garde son orientation : c'est le bas du dos qui se creuse ou s'arrondit.
    var HF = ROM.hanche.flexion, fl = -999, ex = 999;
    ["L", "R"].forEach(function (s) {
      var L = p[s] || {}, v = L.foot ? hipJCS(R.legs[s], R.legs[s].side).flexion : (L.ang || [0])[0];
      fl = Math.max(fl, v); ex = Math.min(ex, v);
    });
    if (ex < HF[0] && fl < HF[1]) c = Math.min(HF[0] - ex, HF[1] - fl, 25);
    else if (fl > HF[1] && ex > HF[0]) c = -Math.min(fl - HF[1], ex - HF[0], 30);
    if (c) {
      R.pelvis.quaternion.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), c * D2R));
      R.spine.rotation.x -= c * D2R;
      R.pelvis.updateMatrixWorld(true);
    }
    if (c || !hasIK) solveLegs(p, c);
    spineSeg(); R.spine.updateMatrixWorld(true);   // colonne en deux étages, avant de placer les bras
    ["L", "R"].forEach(function (s) {
      var g = R.arms[s], A = p[s + "A"] || {}, sg = g.side, tgt, pl, a, Q0;
      g.gird.quaternion.identity(); g.gird.updateMatrixWorld(true);
      if (A.hand) {
        tgt = V(A.hand.at); pl = V(A.hand.pole || [sg, -1, -0.5]);
        if (A.hand.sp || A.hand.pv) {   // main repérée sur le buste (bâton sur les épaules) ou sur le bassin (mains sur les hanches) : elle le suit
          var ref = A.hand.sp ? R.spine : R.pelvis;
          ref.updateMatrixWorld(true); tgt = ref.localToWorld(tgt);
          var qs = new R.T.Quaternion(); ref.getWorldQuaternion(qs); pl.applyQuaternion(qs);
        }
        ik2(g.sh, g.el, tgt, LEN.upper, LEN.fore, pl, true);
      } else {
        a = A.ang || [0, 0, 0, 0];
        g.sh.rotation.set(-a[0] * D2R, sg * a[2] * D2R, sg * a[1] * D2R);
        g.el.rotation.set(-clampR(a[3], 0, 150) * D2R, 0, 0);   // coude : 0 à 150°
        Q0 = g.sh.quaternion.clone();
      }
      // Bras par rapport au thorax (ceinture au repos) → part de la ceinture : la clavicule monte, l'épaule avance quand le bras
      // part devant (recule quand il part derrière), l'omoplate bascule en arrière. Le bras garde son orientation dans l'espace.
      var th = shoulderISB(g, sg), el0 = Math.max(0, th.elevation - SHR.start), pr = th.plan * D2R;
      var clav = Math.min(SHR.clavMax, SHR.clav * el0) - (A.dep || 0), prot = SHR.prot * th.elevation * Math.sin(pr), tilt = Math.min(SHR.tiltMax, SHR.tilt * el0);
      var setGird = function (extraTilt) {
        g.gird.quaternion.setFromEuler(new R.T.Euler(-(tilt + extraTilt) * D2R, -sg * prot * D2R, sg * clav * D2R, "YZX"));
        g.gird.updateMatrixWorld(true);
        if (A.hand) ik2(g.sh, g.el, tgt, LEN.upper, LEN.fore, pl, true);
        else g.sh.quaternion.copy(g.gird.quaternion.clone().invert().multiply(Q0));
      };
      setGird(0);
      // Rotation externe au-delà de la norme (mains derrière la nuque, barre sur les épaules) : l'omoplate bascule davantage en arrière
      var r1 = shoulderISB(g, sg).rotation, ex = r1 - ROM.epaule.rotation[1];
      if (ex > 0) setGird(Math.min(SHR.erTilt, ex));
      var elb = -g.el.rotation.x / D2R, gh = shoulderISB(g, sg), w = sstepA(10, 25, elb) * sstepA(160, 140, gh.elevation);
      if (A.hand) {
        // Rotation de l'humérus ramenée dans son amplitude : le coude tourne autour de la ligne épaule-main, la main ne bouge pas.
        // Non définie bras tendu (seule la paume la montre) ni bras au zénith : on n'y touche pas.
        if (w > 0) swivel(g.sh, g.el, tgt, LEN.upper, LEN.fore, pl, true, function () { return shoulderISB(g, sg).rotation; }, [ROM.epaule.rotation[0], 999], w);
      } else {
        var rw = gh.rotation + w * (soft(gh.rotation, [ROM.epaule.rotation[0], 999]) - gh.rotation);   // même règle que bras guidé par la main
        if (Math.abs(rw - gh.rotation) > 0.2) g.sh.quaternion.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), sg * (rw - gh.rotation) * D2R));
      }
      // poignet (facultatif) : flexion / extension et rotation de l'avant-bras ; 0 par défaut
      // Avant-bras : position neutre par défaut (paume vers la cuisse, pouce en avant), comme au naturel ;
      // paume en avant (supination) seulement pour les curls, ou si la pose le précise (roll)
      if (g.load.visible) g.load.userData.kinds.bottle.rotation.z = bandDef && bandDef.uprightBottle ? Math.PI / 2 : p.passe != null && s === "R" ? Math.PI : 0;   // la bouteille passée à droite garde le bouchon en haut
      if (g.hand) g.hand.rotation.set(-(A.wrist || 0) * D2R, (A.roll != null ? A.roll : supinated() ? 0 : -90) * D2R * sg, 0);
      // Poignet précis : ext = extension (+) ou flexion (−), dev = inclinaison côté pouce (+), dans l'axe de la main quelle que soit la rotation de l'avant-bras
      if (A.ext != null || A.dev != null) g.hand.quaternion.setFromEuler(new R.T.Euler((A.ext || 0) * D2R, (A.roll != null ? A.roll : -90) * D2R * sg, (A.dev || 0) * D2R * sg, "YXZ"));
      g.fing = A.fing || null; var lache = A.glisse != null ? 4 * A.glisse * (1 - A.glisse) : 0;   // la main s'ouvre un peu, glisse autour du manche, puis reprend sa prise
      if (g.fing) { g.doigts.regler(g.fing); if (A.opp) opposer(g, A.opp, A.oppG || 0); g.grip = "reglee"; g.load.position.set(0, g.doigts.prise.y, g.doigts.prise.z + (A.out || 0) + 0.007 * lache); g.load.updateMatrix(); }
      if (A.hand && A.hand.grip) {   // `at` = centre de l'objet tenu : le poignet se recale pour que l'objet ne bouge pas quand le poignet se plie
        var Tg = new R.T.Vector3().fromArray(A.hand.at), hw = new R.T.Vector3(), lw = new R.T.Vector3();
        var qpli = g.hand.quaternion.clone(), qm = new R.T.Quaternion(), xm = new R.T.Vector3();
        for (var it = 0; it < 8; it++) {
          g.sh.updateWorldMatrix(true, true);
          if (A.barre) {   // les deux mains sur un même manche : la paume se met exactement dans l'axe du manche (inclinaison du poignet)
            g.hand.quaternion.copy(qpli); g.hand.updateMatrixWorld(true); g.hand.getWorldQuaternion(qm); xm.set(1, 0, 0).applyQuaternion(qm);
            localize(g.hand, new R.T.Quaternion().setFromUnitVectors(xm, A.barre > 1 ? new R.T.Vector3(0, xm.y, xm.z).normalize() : new R.T.Vector3(xm.x < 0 ? -1 : 1, 0, 0)).multiply(qm)); g.hand.updateMatrixWorld(true);
          }
          g.load.getWorldPosition(lw); g.hand.getWorldPosition(hw);
          ik2(g.sh, g.el, hw.add(Tg).sub(lw), LEN.upper, LEN.fore, V(A.hand.pole || [g.side, -1, -0.5]), true);
        }
      }
      if (A.squeeze != null) ballContact(g, A.squeeze);
      if (A.tient && g.fing) barContact(g, A.tient, lache);
    });
    // Une main qui tient ou appuie sur l'autre : elle est placée dans le repère de la main qui travaille et la suit exactement
    ["L", "R"].forEach(function (s) {
      var A = p[s + "A"]; if (!A || !A.hold || !(A.holdK > 0)) return;
      var T = R.T, g = R.arms[s], o = R.arms[s === "L" ? "R" : "L"], sx = o.side, H = A.hold, k = Math.min(1, A.holdK);
      o.hand.updateMatrixWorld(true); g.gird.updateMatrixWorld(true); g.hand.updateMatrixWorld(true);
      var qo = new T.Quaternion(); o.hand.getWorldQuaternion(qo);
      var dir = function (v) { return new T.Vector3(v[0] * sx, v[1], v[2]).applyQuaternion(qo).normalize(); };
      var z = dir(H.n), y = dir(H.f).negate(); y.sub(z.clone().multiplyScalar(y.dot(z))).normalize();
      var qh = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(y, z), y, z));
      var c = o.hand.localToWorld(new T.Vector3(H.p[0] * sx, H.p[1], H.p[2])).addScaledVector(z, -(H.gap || 0));
      var c0 = H.c || [0, -0.045, 0.017];
      var at = c.sub(new T.Vector3(c0[0] * g.side, c0[1], c0[2]).multiplyScalar(g.hand.scale.x).applyQuaternion(qh));
      var w0 = new T.Vector3(), q0 = new T.Quaternion(); g.hand.getWorldPosition(w0); g.hand.getWorldQuaternion(q0);
      var pole = V((A.hand && A.hand.pole) || [g.side, -1, -0.5]);
      var goal = w0.lerp(at, k); goal.addScaledVector(z, -(H.lift || 0.10) * Math.sin(Math.PI * k));   // elle arrive par-dessus, sans traverser l'autre main
      ik2(g.sh, g.el, goal, LEN.upper, LEN.fore, pole, true);
      localize(g.hand, q0.slerp(qh, k));
      g.hand.updateMatrixWorld(true);
      fingersContact(g, o, sstepA(0.55, 1, k) * (1 - sstepA(0.005, 0.045, H.gap || 0)), H.fin);
      g.holdMiss = goal.distanceTo(g.hand.getWorldPosition(new T.Vector3()));
    });
    // Main posée sur la cuisse (prise) ou sur un objet du décor (touche) : la paume touche la surface, les doigts s'enroulent sans entrer
    ["L", "R"].forEach(function (s) {
      var A = p[s + "A"], H = A && (A.prise || A.touche); if (!H) return;
      var T = R.T, g = R.arms[s], SC = g.hand.scale.x, c, n, fd, dist, mi = bandDef && (bandDef.sides || bandDef.miroir) && bandSide === "R" ? -1 : 1;
      g.gird.updateMatrixWorld(true);
      if (A.prise) {
        var leg = R.legs[bandSide === "R" ? "R" : "L"], qh0 = new T.Quaternion(); leg.hip.updateMatrixWorld(true); leg.hip.getWorldQuaternion(qh0);
        var vl = function (v) { return new T.Vector3(v[0] * leg.side, v[1], v[2]).applyQuaternion(qh0).normalize(); };
        var a = leg.hip.localToWorld(new T.Vector3(0, -0.02, 0)), b = leg.hip.localToWorld(new T.Vector3(0, -LEN.thigh + 0.01, 0)), ax = b.clone().sub(a), len = ax.length(); ax.normalize();
        var rad = function (u) { return 0.064 + 0.026 * sstepA(LEN.thigh - 0.02, 0, u) + 0.006 * Math.exp(-Math.pow((u - 0.16) / 0.08, 2)); };
        n = vl(H.n).negate(); fd = vl(H.f); c = a.clone().addScaledVector(ax, H.u * LEN.thigh).addScaledVector(n, -(rad(H.u * LEN.thigh) + 0.002));
        var tm = new T.Vector3(); dist = function (w) { tm.copy(w).sub(a); var h = tm.dot(ax), hh = Math.max(0, Math.min(len, h)); return (tm.addScaledVector(ax, -hh).length() - rad(hh)) * 1000; };
      } else {
        var vm = function (v) { return new T.Vector3(v[0] * mi, v[1], v[2]); };
        c = vm(H.at || [0, 0, 0]); n = vm(H.n || [0, 1, 0]).normalize(); fd = vm(H.f).normalize();
        if (H.tete) { var tl = surTete(H.tete[0] * mi, H.tete[1], H.tete[2]), tn = tl.clone(); tn.set(tl.x / 0.0121, tl.y / 0.0168, tl.z / 0.0144).normalize(); var tq = R.head.getWorldQuaternion(new T.Quaternion()); n = tn.applyQuaternion(tq).negate(); c = R.head.localToWorld(tl).addScaledVector(n, -(H.h || 0.002)); fd.applyQuaternion(tq); }   // posée sur la tête : elle suit le cou
        else if (H.peau) { var pt = surPeau(H.peau, mi); c = pt.p.addScaledVector(pt.n, H.h || 0); n = pt.n.clone().negate(); fd.applyQuaternion((H.peau.j ? R.pelvis : R.spine).getWorldQuaternion(new T.Quaternion())); if (H.monde) fd = vm(H.f).normalize(); }   // posée sur la vraie peau : elle suit le dos qui bouge, le ventre, la cuisse
        else if (H.sp) { var qs = R.spine.getWorldQuaternion(new T.Quaternion()); R.spine.localToWorld(c); n.applyQuaternion(qs); fd.applyQuaternion(qs); }   // repère du buste : la main suit la poitrine
        var B = H.box, q3 = new T.Vector3(), rr = H.r || 0.012, CY = H.cyl, BO = H.boule; dist = CY ? function (w) { var h = Math.hypot(w.x - CY[0] * mi, w.z - CY[2]) - CY[3], v = Math.abs(w.y - CY[1]) - CY[4]; return (Math.hypot(Math.max(0, h), Math.max(0, v)) + Math.min(0, Math.max(h, v))) * 1000; } : BO ? function (w) { return (Math.hypot(w.x - BO[0] * mi, w.y - BO[1], w.z - BO[2]) - BO[3]) * 1000; } : !B ? null : function (w) {
          q3.set(Math.abs(w.x - B[0] * mi) - B[3] + rr, Math.abs(w.y - B[1]) - B[4] + rr, Math.abs(w.z - B[2]) - B[5] + rr);
          return (Math.hypot(Math.max(0, q3.x), Math.max(0, q3.y), Math.max(0, q3.z)) + Math.min(0, Math.max(q3.x, q3.y, q3.z)) - rr) * 1000; };
      }
      var y = fd.negate(); y.addScaledVector(n, -y.dot(n)).normalize();
      var qh = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(y, n), y, n));
      var c0 = H.c || [0, -0.05, 0.0165], goal = c.clone().sub(new T.Vector3(c0[0] * g.side, c0[1], c0[2]).multiplyScalar(SC).applyQuaternion(qh));
      var tk = H.tk != null ? H.tk : 1;   // 0 : main libre, 1 : main posée ; entre les deux, elle arrive par-dessus
      if (tk < 1) { var hw0 = g.hand.getWorldPosition(new T.Vector3()), hq0 = g.hand.getWorldQuaternion(new T.Quaternion()); goal.lerpVectors(hw0, goal, tk).addScaledVector(n, -(H.saut || 0.07) * Math.sin(Math.PI * tk)); qh = hq0.slerp(qh, tk); }
      var pl = V((A.hand && A.hand.pole) || [g.side, -1, -0.5]); if (H.sp) pl.applyQuaternion(R.spine.getWorldQuaternion(new T.Quaternion()));
      ik2(g.sh, g.el, goal, LEN.upper, LEN.fore, pl, true); localize(g.hand, qh); g.hand.updateMatrixWorld(true);
      g.fing = A.fing || [10, 14, 10, -40, 16, 3, 0]; g.doigts.regler(g.fing); g.grip = "reglee"; g.hand.updateMatrixWorld(true);
      if (dist) closeOn(g, dist, SC, (H.k != null ? H.k : 1) * sstepA(0.75, 1, tk), H.pouce);
      g.holdMiss = goal.distanceTo(g.hand.getWorldPosition(new T.Vector3()));
    });
    // Kettlebell posée sur la cuisse (surCuisse: { u }) : sa base reste sur la peau et suit le genou, la main garde la poignée
    ["L", "R"].forEach(function (s) {
      var A = p[s + "A"], g = R.arms[s]; g.kbUp = null; g.kbSp = !!(A && A.hand && A.hand.tourne); if (!A || !A.surCuisse) return;
      var T = R.T, mi = bandDef && (bandDef.sides || bandDef.miroir) && bandSide === "R" ? -1 : 1, pt = surPeau({ j: mi < 0 ? (s === "L" ? "R" : "L") : s, u: A.surCuisse.u, a: A.surCuisse.a || 0 }, mi), but = pt.p.clone().addScaledVector(pt.n, 0.186), pl = V((A.hand && A.hand.pole) || [g.side, -1, -0.5]);
      for (var it = 0; it < 4; it++) {
        g.gird.updateMatrixWorld(true); var h = g.hand.getWorldPosition(new T.Vector3()), l = g.load.getWorldPosition(new T.Vector3());
        ik2(g.sh, g.el, h.add(but).sub(l), LEN.upper, LEN.fore, pl, true);
      }
      g.gird.updateMatrixWorld(true); g.kbUp = pt.n.clone();
    });
    // Hauteur de vol supplémentaire en mètres, interpolée avec la pose.
    // Après résolution des appuis pour déplacer tout le squelette sans étirer les jambes.
    if (p.pedalDeg != null) {
      R.props.bike.userData.pedals.forEach(function (part, i) {
        part.crank.rotation.x = (p.pedalDeg + (i ? 0 : 180)) * D2R;
        part.pedal.rotation.x = -part.crank.rotation.x;
      });
    }
    if (p.rollZ != null) {
      var ball = R.props.tball;
      ball.position.set(bandSide === "R" ? -0.14 : 0.14, 0.033, p.rollZ);
      ball.rotation.x = (p.rollZ - 0.15) / 0.033;
    }
    if (p.balle) R.props.tball.position.set(p.balle[0] * (bandSide === "R" ? -1 : 1), p.balle[1], p.balle[2]);   // balle libre, placée par la pose (dribble au mur)
    if (p.air) { R.pelvis.position.y += p.air; R.pelvis.updateMatrixWorld(true); }
    hangKB();
    R.clothPose = p;
    // Serviette mobile centrée sous le pied, après résolution des articulations.
    var towel = bandDef && bandDef.floorTowel;
    if (towel && towel.follow && R.props.floorTowel) {
      var leg = R.legs[bandSide === "R" ? (towel.follow === "L" ? "R" : "L") : towel.follow];
      var mid = towel.joint === "knee" ? leg.knee.localToWorld(new R.T.Vector3(0, -0.02, 0.05)) : leg.ankle.localToWorld(new R.T.Vector3(0, -0.09, 0.045));
      R.props.floorTowel.position.set(mid.x, 0.006, mid.z);
      R.props.floorTowel.scale.set(towel.w, 1, towel.l);
    }
    if (towel && towel.deux && !R.floorTowel2) { R.floorTowel2 = R.props.floorTowel.clone(); R.scene.add(R.floorTowel2); }   // une serviette sous chaque genou
    if (R.floorTowel2) {
      R.floorTowel2.visible = !!(towel && towel.deux);
      if (R.floorTowel2.visible) { var g2 = R.legs[leg === R.legs.L ? "R" : "L"].knee.localToWorld(new R.T.Vector3(0, -0.02, 0.05)); R.floorTowel2.position.set(g2.x, 0.006, g2.z); R.floorTowel2.scale.set(towel.w, 1, towel.l); }
    }
    slideCloth(p);
    updateBands();
  }

  /* ══════════ Anatomie réaliste : os et muscles (modèles Z-Anatomy / BodyParts3D, CC BY-SA 4.0) ══════════
     Chargés à la demande (1,6 Mo compressés), la première fois que Yass passe en rayons X ou en mode muscles.
     Les maillages sont posés sur le squelette de Yass à chaque image : chaque os suit le segment qui le porte
     (bras, avant-bras, cuisse, jambe), étiré à la bonne longueur. Adapté du travail de GPT.
     Crédits : Z-Anatomy (CC BY-SA 4.0, github.com/Z-Anatomy), BodyParts3D, DBCLS (CC BY 4.0). Maillages simplifiés. */
  var ANAT_URL = "assets/anatomie/yass-anatomie-4";   // version 4 (GPT) : + orteils articulés (os 23/24) ; version 3 : omoplates, clavicules, lombaires, cervicales
  var ANAT_NB = 25;   // 0-16 segments, 17/18 omoplates, 19/20 clavicules, 21 lombaires, 22 cervicales, 23/24 orteils
  var ANAT = { state: 0, mode: null, focus: null, root: null, bones: null, os: null, muscles: null };   // state : 0 rien, 1 en cours, 2 prêt, -1 échec
  function anatLoad() {
    if (ANAT.state) return;
    if (typeof fetch !== "function" || typeof DecompressionStream !== "function") { ANAT.state = -1; return; }
    ANAT.state = 1;
    Promise.all([
      fetch(ANAT_URL + ".json").then(function (r) { if (!r.ok) throw new Error("json"); return r.json(); }),
      fetch(ANAT_URL + ".bin").then(function (r) { if (!r.ok) throw new Error("bin"); return r.arrayBuffer(); }).then(function (ab) {
        var h = new Uint8Array(ab, 0, 2);   // fichier compressé (gzip) : on le décompresse ici, sauf si le serveur l'a déjà fait
        if (h[0] !== 0x1f || h[1] !== 0x8b) return ab;
        return new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
      })
    ]).then(function (res) { anatBuild(res[1], res[0]); ANAT.state = 2; if (ANAT.focus) anatFocus(ANAT.focus); if (R && ANAT.mode) anatShow(ANAT.mode); })
      .catch(function () { ANAT.state = -1; });
  }
  // Groupes cliniques → muscles anatomiques (noms Z-Anatomy, sans le côté). Ordre important : le plus précis d'abord.
  var ANAT_GROUPS = [
    ["releveurs", ["tibialis anterior", "extensor digitorum longus", "extensor hallucis longus", "fibularis tertius", "tendon of extensor digitorum longus"]],
    ["pied", ["tibialis posterior", "flexor digitorum longus", "flexor hallucis longus", "abductor hallucis", "flexor digitorum brevis", "quadratus plantae", "of foot", "plantar interossei",
      "extensor digitorum brevis", "extensor hallucis brevis", "flexor hallucis brevis", "adductor hallucis", "superficial transverse metatarsal"]],
    ["fibulaires", ["fibularis longus", "fibularis brevis"]],
    ["mollets", ["gastrocnemius", "soleus", "plantaris", "calcaneal tendon"]],
    ["quadriceps", ["rectus femoris", "vastus"]],
    ["ischios", ["biceps femoris", "semitendinosus", "semimembranosus"]],
    ["fessiers", ["gluteus maximus"]],
    ["moyen_fessier", ["gluteus medius", "gluteus minimus", "tensor fasciae latae", "iliotibial tract"]],
    ["adducteurs", ["adductor longus", "adductor brevis", "adductor magnus", "adductor minimus", "gracilis", "pectineus"]],
    ["flechisseurs_hanche", ["psoas major", "iliacus", "sartorius"]],
    ["rotateurs_hanche", ["piriformis", "gemellus", "obturator", "quadratus femoris"]],
    ["abdominaux", ["rectus abdominis", "pyramidalis", "linea alba"]],
    ["obliques", ["abdominal oblique"]],
    ["transverse", ["transversus abdominis"]],
    ["cou", ["sternocleidomastoid", "scalenus", "longus colli", "longus capitis", "splenius", "semispinalis colli", "longissimus colli", "longissimus capitis",
      "iliocostalis colli", "multifidus colli", "spinalis colli", "spinalis capitis", "interspinales colli", "capitis muscle"]],
    ["lombaires", ["iliocostalis", "longissimus thoracis", "spinalis thoracis", "multifidus", "quadratus lumborum", "rotatores", "interspinales", "semispinalis thoracis", "intertransversarii"]],
    ["grand_dorsal", ["latissimus dorsi", "teres major"]],
    ["trapezes", ["trapezius"]],
    ["rhomboides", ["rhomboid", "levator scapulae"]],
    ["dentele", ["serratus anterior"]],
    ["pectoraux", ["pectoralis major", "pectoralis minor"]],
    ["deltoide_ant", ["clavicular part of deltoid"]],
    ["deltoide_moy", ["acromial part of deltoid"]],
    ["deltoide_post", ["scapular spinal part of deltoid"]],
    ["coiffe", ["supraspinatus", "infraspinatus", "teres minor", "subscapularis"]],
    ["biceps", ["biceps brachii", "brachialis", "brachioradialis", "coracobrachialis"]],
    ["triceps", ["triceps brachii", "anconeus"]],
    ["avant_bras", ["carpi", "flexor digitorum superficialis", "flexor digitorum profundus", "extensor digitorum", "pronator", "supinator", "palmaris", "pollicis",
      "extensor indicis", "extensor digiti minimi", "of hand", "palmar interossei", "metacarpal"]]
  ];
  function anatGroupOf(name) {
    var n = name.replace(/\.(l|r)$/, "").replace(/[()]/g, "").toLowerCase();
    for (var i = 0; i < ANAT_GROUPS.length; i++) for (var j = 0; j < ANAT_GROUPS[i][1].length; j++) if (n.indexOf(ANAT_GROUPS[i][1][j]) >= 0) return i + 1;
    return 0;
  }
  function anatBuild(buf, parts) {
    var T = R.T, root = new T.Group(), bones = [];
    for (var i = 0; i < ANAT_NB; i++) { var bo = new T.Bone(); bo.matrixAutoUpdate = false; root.add(bo); bones.push(bo); }
    var sk = new T.Skeleton(bones), off = 0;
    var PAL = [0xb53434, 0xc54b3a, 0xa53132, 0xc84036, 0xb23b32];
    function batch(cats) {
      var list = parts.filter(function (p) { return cats.indexOf(p[0]) >= 0; });
      var nv = 0, nf = 0; list.forEach(function (p) { nv += p[2]; nf += p[3]; });
      return { list: list, pos: new Float32Array(nv * 3), ids: new Uint8Array(nv * 4), wt: new Float32Array(nv * 4), col: new Float32Array(nv * 3), grp: new Uint8Array(nv), idx: new Uint32Array(nf * 3), u: 0, l: 0 };
    }
    var B = { os: batch([0, 3]), muscles: batch([1, 2]) };
    parts.forEach(function (p) {
      var c = p[0], name = p[1], n = p[2], f = p[3];
      var pos = new Int16Array(buf, off, n * 3); off += n * 6;
      var ids = new Uint8Array(buf, off, n * 4); off += n * 4;
      var w = new Uint8Array(buf, off, n * 4); off += n * 4;
      var tri = new Uint16Array(buf.slice(off, off + f * 6)); off += f * 6;
      var b = c === 0 || c === 3 ? B.os : B.muscles, h = 0;
      for (var k = 0; k < name.length - 2; k++) h = (h * 31 + name.charCodeAt(k)) >>> 0;
      var color = new T.Color([0xffebc8, PAL[h % 5], 0xf1d1b3, 0xa2c8ce][c]).convertSRGBToLinear();
      for (var j = 0; j < n * 3; j++) b.pos[b.u * 3 + j] = pos[j] / 16000;
      b.grp.fill(c === 1 || c === 2 ? anatGroupOf(name) : 0, b.u, b.u + n);
      b.ids.set(ids, b.u * 4);
      for (var v = 0; v < n; v++) {
        color.toArray(b.col, 3 * (b.u + v));
        var sum = w[v * 4] + w[v * 4 + 1] + w[v * 4 + 2] + w[v * 4 + 3] || 1;
        for (var q = 0; q < 4; q++) b.wt[(b.u + v) * 4 + q] = w[v * 4 + q] / sum;
      }
      for (var t = 0; t < tri.length; t++) b.idx[b.l++] = b.u + tri[t];
      b.u += n;
    });
    ["os", "muscles"].forEach(function (key) {
      var b = B[key], g = new T.BufferGeometry();
      g.setAttribute("position", new T.BufferAttribute(b.pos, 3)); g.setAttribute("skinIndex", new T.BufferAttribute(b.ids, 4));
      g.setAttribute("skinWeight", new T.BufferAttribute(b.wt, 4)); g.setAttribute("color", new T.BufferAttribute(b.col, 3));
      g.setIndex(new T.BufferAttribute(b.idx, 1)); g.computeVertexNormals();
      var m = new T.SkinnedMesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, skinning: true }));
      m.bind(sk, new T.Matrix4()); m.frustumCulled = false; m.visible = false; m.renderOrder = -1; root.add(m); ANAT[key] = m;
      m.userData.base = b.col.slice(); m.userData.grp = b.grp;
    });
    root.visible = false; R.scene.add(root); ANAT.root = root; ANAT.bones = bones;
  }
  // Repères du modèle anatomique au repos (mètres) : hanche, genou, cheville, épaule, coude, poignet, bassin, crâne
  function anatUpdate() {
    if (ANAT.state !== 2 || !ANAT.root.visible) return;
    var T = R.T, bones = ANAT.bones, P = function (x, y, z) { return new T.Vector3(x, y, z); };
    R.pelvis.updateMatrixWorld(true);
    var world = function (o) { return o.getWorldPosition(new T.Vector3()); }, rot = function (o) { return o.getWorldQuaternion(new T.Quaternion()); };
    var down = P(0, -1, 0), pelv = P(0, 0.862, -0.023), cran = P(0, 1.598, 0);
    function anchor(i, a, b, q, sc) {
      var S = typeof sc === "number" ? P(sc, sc, sc) : sc;
      var m = new T.Matrix4().compose(b, q, S).multiply(new T.Matrix4().makeTranslation(-a.x, -a.y, -a.z));
      bones[i].matrix.copy(m); bones[i].matrixWorld.copy(m);
    }
    function segment(i, st, en, A, Bn) {
      var src = en.clone().sub(st), vec = world(Bn).sub(world(A)), len = vec.length(), q = rot(A);
      var corr = new T.Quaternion().setFromUnitVectors(src.clone().normalize().applyQuaternion(q), vec.clone().normalize());
      var lg = len / src.length(); anchor(i, st, world(A), corr.multiply(q), lg);
      var rad = i === 6 || i === 13 ? 0.93 : i === 5 || i === 12 ? 0.99 : lg;   // jambe et cuisse : épaisseur d'origine, seule la longueur s'adapte
      if (rad !== lg) {
        var ax = src.clone().normalize(), al = new T.Quaternion().setFromUnitVectors(down, ax);
        var adj = new T.Matrix4().makeTranslation(st.x, st.y, st.z).multiply(new T.Matrix4().makeRotationFromQuaternion(al))
          .multiply(new T.Matrix4().makeScale(rad / lg, 1, rad / lg)).multiply(new T.Matrix4().makeRotationFromQuaternion(al.clone().invert()))
          .multiply(new T.Matrix4().makeTranslation(-st.x, -st.y, -st.z));
        bones[i].matrix.multiply(adj); bones[i].matrixWorld.copy(bones[i].matrix);
      }
    }
    anchor(0, pelv, world(R.pelvis), rot(R.pelvis), P(LEN.hipX / 0.078, 1, 1.04));
    var TS = P(LEN.shX / 0.17, LEN.shY / 0.52, 0.98);
    anchor(1, pelv, world(R.pelvis), rot(R.spine), TS);
    var hd = R.spine.children.filter(function (o) { return o.isGroup && Math.abs(o.position.y - 0.72) < 1e-3; })[0];
    if (hd) anchor(2, cran, world(hd), rot(hd), 1.04);
    ["L", "R"].forEach(function (s) {
      var lg = R.legs[s], am = R.arms[s], k = lg.side, j = k > 0 ? 3 : 10;
      var H = P(k * 0.078, 0.862, -0.023), K = P(k * 0.082, 0.436, -0.029), A = P(k * 0.08, 0.076, -0.037);
      var S = P(k * 0.17, 1.382, -0.03), E = P(k * 0.224, 1.096, -0.029), W = P(k * 0.261, 0.862, 0.002);
      segment(j, S, E, am.sh, am.el); if (am.hand) segment(j + 1, E, W, am.el, am.hand);
      segment(j + 2, H, K, lg.hip, lg.knee); segment(j + 3, K, A, lg.knee, lg.ankle);
      anchor(j + 4, A, world(lg.ankle), rot(lg.ankle), 0.99);
      // Orteils : pivot sur la ligne des têtes métatarsiennes (M1-M5, repères GPT), qui suit le pied puis tourne avec l'os des orteils
      if (lg.toe) {
        var mt = P(k * 0.0991, 0.0199, 0.0666), mtw = mt.clone().applyMatrix4(bones[j + 4].matrix);
        anchor(k > 0 ? 23 : 24, mt, mtw, rot(lg.toe), 0.99);
      }
      var mid = rot(lg.hip).slerp(rot(lg.knee), 0.5), th = world(lg.knee).sub(world(lg.hip)), sh2 = world(lg.ankle).sub(world(lg.knee));
      anchor(j + 5, K, world(lg.knee).add(P(0, -0.013, 0.003).applyQuaternion(mid).multiplyScalar(Math.sin(th.angleTo(sh2)))), mid, 1.04);
      if (am.hand) anchor(j + 6, W, world(am.hand), rot(am.hand), 0.665);
      // Omoplate et clavicule suivent la ceinture scapulaire (repères GPT, anatomie 3)
      if (am.gird) {
        var sg3 = k > 0 ? 17 : 18, cl3 = sg3 + 2, sc3 = P(k * 0.018, 1.401, 0.036), ac3 = P(k * 0.154, 1.416, -0.037), q3 = rot(am.gird);
        anchor(sg3, S, world(am.sh), q3, TS);
        var piv = world(am.gird), tip = ac3.clone().applyMatrix4(bones[sg3].matrix), src3 = ac3.clone().sub(sc3), dst3 = tip.sub(piv);
        var fix3 = new T.Quaternion().setFromUnitVectors(src3.clone().normalize().applyQuaternion(q3), dst3.clone().normalize());
        anchor(cl3, sc3, piv, fix3.multiply(q3), dst3.length() / src3.length());
      }
    });
    // Lombaires : entre bassin et tronc ; cervicales : entre tronc et tête
    anchor(21, pelv, world(R.pelvis), R.lumb ? rot(R.lumb) : rot(R.pelvis).slerp(rot(R.spine), 0.5), TS);   // lombaires : suivent l'étage lombaire de la colonne
    var c7 = P(0, 1.446, -0.019), c7w = c7.clone().applyMatrix4(bones[1].matrix);
    anchor(22, c7, c7w, hd ? rot(R.spine).slerp(rot(hd), 0.5) : rot(R.spine), TS);
  }
  // Muscles travaillés : en couleur vive ; les autres muscles s'estompent (gris-rouge sombre). Liste vide : tous en couleur.
  function anatFocus(list) {
    ANAT.focus = list && list.length ? list.slice() : null;
    if (ANAT.state !== 2) return;
    var m = ANAT.muscles, base = m.userData.base, grp = m.userData.grp, col = m.geometry.attributes.color, on = {}, onIdx = [];
    (ANAT.focus || []).forEach(function (k) { for (var i = 0; i < ANAT_GROUPS.length; i++) if (ANAT_GROUPS[i][0] === k) on[i + 1] = true; });
    for (var v = 0; v < grp.length; v++) {
      var r = base[v * 3], g = base[v * 3 + 1], b = base[v * 3 + 2];
      if (ANAT.focus && !on[grp[v]]) { var y = 0.3 * r + 0.59 * g + 0.11 * b; r = 0.05 + y * 0.18; g = 0.045 + y * 0.12; b = 0.05 + y * 0.12; }
      else if (ANAT.focus) { r = Math.min(1, r * 1.35 + 0.08); g = g * 1.1 + 0.02; b = b * 0.9; onIdx.push(v); }
      col.array[v * 3] = r; col.array[v * 3 + 1] = g; col.array[v * 3 + 2] = b;
    }
    // muscles travaillés : couleur vive (hi) et couleur au repos (lo, plus sombre), pour l'intensité selon la phase
    ANAT.onIdx = onIdx; ANAT.hi = new Float32Array(onIdx.length * 3); ANAT.lo = new Float32Array(onIdx.length * 3);
    onIdx.forEach(function (v, i) {
      for (var c = 0; c < 3; c++) { var h = col.array[v * 3 + c]; ANAT.hi[i * 3 + c] = h; ANAT.lo[i * 3 + c] = h * 0.42 + 0.03; }
    });
    ANAT.lightShown = 1;
    col.needsUpdate = true;
  }
  // Intensité des muscles travaillés (0 à 1) : vive quand ils travaillent, plus sombre au repos (profils de GPT, kineLumierePhase)
  function anatLight(k) {
    if (ANAT.state !== 2 || !ANAT.onIdx || !ANAT.onIdx.length) return;
    var col = ANAT.muscles.geometry.attributes.color, a = col.array, hi = ANAT.hi, lo = ANAT.lo;
    ANAT.onIdx.forEach(function (v, i) { for (var c = 0; c < 3; c++) a[v * 3 + c] = lo[i * 3 + c] + (hi[i * 3 + c] - lo[i * 3 + c]) * k; });
    col.needsUpdate = true; ANAT.lightShown = k;
  }
  // Profils visuels par famille d'exercice et par phase (GPT, 19/12) : pas une mesure physiologique
  function kineLumierePhase(nom, d, etape, reduit) {
    if (reduit || !d || !nom) return 1;
    var kind = etape && etape.kind, pose = etape && etape.pose;
    if (kind === "rest" || kind === "pause" || pose === "rest") return 0.24;
    if (!etape) return 1;
    if (/^move:|étirement|respiration|pendulaire|mobilisation|relâchement/i.test(nom)) return 0.65;
    if (pose === "land") return kind === "hold" ? 0.83 : 1;
    if (pose === "air") return 0.55;
    if (/réacti|sur signal/i.test(nom)) return pose === "mid" ? 0.46 : 0.92;
    if (/excentrique|nordic|descente (en|de marche)/i.test(nom)) { if (kind === "down") return 1; if (kind === "up") return 0.66; if (kind === "hold") return 0.82; }
    if (!d.steps || !d.steps.length) return 0.95;
    if (/marche|course|montées de genoux|pas chassés|vélo|ciseaux|skater/i.test(nom) && !/montée de marche|sur (la |une )?marche/i.test(nom)) return kind === "hold" ? 0.72 : 0.88;
    if (kind === "hold") return /planche|gainage|pont|équilibre/i.test(nom) ? 0.92 : 0.78;
    if (kind === "down") return /squat|fente|pompe|soulevé|copenhague/i.test(nom) ? 0.86 : 0.76;
    return kind === "up" ? 1 : 0.8;
  }
  // mode : "os" (squelette réel), "muscles" (muscles et os), ou null (rien)
  function anatShow(mode) {
    ANAT.mode = mode || null;
    if (!R) return;
    if (ANAT.mode && ANAT.state === 0) anatLoad();
    var ready = ANAT.state === 2;
    if (R.xb) R.xb.forEach(function (o) { o.visible = !!R.xrOn && !(ready && ANAT.mode); });   // os simples en attendant le chargement
    if (!ready) return;
    ANAT.root.visible = !!ANAT.mode;
    ANAT.os.visible = !!ANAT.mode; ANAT.muscles.visible = ANAT.mode === "muscles";
    if (ANAT.mode) anatUpdate();
  }

  /* ══════════ Squelette anatomique : repères articulaires (JCS, au sens de l'ISB) et amplitudes normales ══════════
     Chaque articulation a trois vecteurs : e1 = axe de flexion-extension, fixé au segment proximal (médio-latéral) ;
     e3 = axe longitudinal du segment distal (rotation) ; e2 = e3 × e1, axe « flottant » d'abduction-adduction.
     Les angles se lisent dans cet ordre (flexion, puis abduction, puis rotation : décomposition de Grood et Suntay),
     donc ce sont des angles cliniques, quel que soit le moyen de poser le membre (angles ou cible de la main / du pied). */
  var ROM = {   // amplitudes normales de l'adulte (AAOS ; Norkin et White), en degrés
    hanche:   { flexion: [-20, 125], abduction: [-30, 45], rotation: [-45, 45] },
    genou:    { flexion: [-5, 145] },
    cheville: { dorsiflexion: [-55, 45] },              // en charge (fente, squat) ; négatif = flexion plantaire
    epaule:   { elevation: [0, 180], rotation: [-80, 90] },   // ISB : plan d'élévation (0° = abduction, 90° = flexion), élévation, rotation axiale
    coude:    { flexion: [0, 150] },
    tronc:    { flexion: [-30, 95], inclinaison: [-35, 35], rotation: [-45, 45] },   // thoraco-lombaire, par rapport au bassin
    cou:      { flexion: [-60, 50], inclinaison: [-45, 45], rotation: [-80, 80] }
  };
  function eul(g, order) { return new R.T.Euler().setFromQuaternion(g.quaternion, order); }
  function rd(x) { return Math.round(x * 180 / Math.PI); }
  // Épaule (ISB, humérus / thorax) : plan d'élévation, élévation, puis rotation axiale = torsion de l'humérus autour
  // de son axe long, mesurée par rapport au plus court chemin depuis le bras pendant (pas de blocage au-delà de 90°)
  function swingTwist(q, axis) {   // part de la rotation de q autour de axis (vecteur unitaire), en radians
    var p = axis.x * q.x + axis.y * q.y + axis.z * q.z, w = q.w;
    var a = 2 * Math.atan2(p, w); if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; return a;
  }
  function shoulderISB(a, sg) {
    var T = R.T, q = a.sh.quaternion, h = new T.Vector3(0, -1, 0).applyQuaternion(q);   // axe de l'humérus dans le repère du thorax
    var elev = Math.acos(Math.max(-1, Math.min(1, -h.y))), plane = Math.atan2(h.z, sg * h.x);
    var sw = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, -1, 0), h), tw = sw.clone().invert().multiply(q);
    // Rotation axiale au sens de l'ISB (séquence Y-X-Y) : torsion depuis le bras pendant, moins le plan d'élévation (paradoxe de Codman).
    // Bras le long du corps, le plan n'a pas de sens : la correction s'efface (sin² de l'élévation). + = rotation externe
    var rot = sg * swingTwist(tw, new T.Vector3(0, 1, 0)) + plane * Math.pow(Math.sin(elev), 2);
    rot = Math.atan2(Math.sin(rot), Math.cos(rot));
    return { plan: rd(plane), elevation: rd(elev), rotation: rd(rot) };
  }
  // Hanche (hanche / bassin) : angles cliniques, sans blocage tant que la cuisse ne sort pas à 90° sur le côté ; + = rotation externe
  function hipJCS(g, sg) {
    // Grood et Suntay : flexion autour de l'axe transversal du bassin, puis abduction (axe flottant), puis rotation autour du fémur
    var e = eul(g.hip, "XZY");
    return { flexion: -rd(e.x), abduction: sg * rd(e.z), rotation: sg * rd(e.y) };
  }
  // Angles cliniques de la pose affichée, lus dans les repères articulaires
  function jcs() {
    var T = R.T, out = {}, e;
    R.pelvis.updateMatrixWorld(true);
    e = eul(R.spine, "YXZ"); out.tronc = { flexion: rd(e.x), inclinaison: rd(e.z), rotation: rd(e.y) };
    e = eul(R.head, "XYZ"); out.cou = { flexion: rd(e.x), inclinaison: rd(e.z), rotation: rd(e.y) };
    ["L", "R"].forEach(function (s) {
      var g = R.legs[s], a = R.arms[s], sg = g.side, o = {};
      o.hanche = hipJCS(g, sg);
      e = eul(g.knee, "XZY"); o.genou = { flexion: rd(e.x) };
      var qk = new T.Quaternion(), qa = new T.Quaternion(); g.knee.getWorldQuaternion(qk); g.ankle.getWorldQuaternion(qa);
      var shank = new T.Vector3(0, -1, 0).applyQuaternion(qk), foot = new T.Vector3(0, 0, 1).applyQuaternion(qa);
      o.cheville = { dorsiflexion: 90 - rd(shank.clone().negate().angleTo(foot)) };
      o.epaule = shoulderISB(a, sg);
      e = eul(a.el, "XZY"); o.coude = { flexion: -rd(e.x) };
      out[s] = o;
    });
    return out;
  }
  // Ce qui sort des amplitudes normales (tolérance de quelques degrés)
  function romCheck(j, tol) {
    var bad = [], chk = function (where, joint, vals) {
      var lim = ROM[joint]; if (!lim) return;
      for (var k in vals) { var L = lim[k]; if (L && (vals[k] < L[0] - tol || vals[k] > L[1] + tol)) bad.push({ cote: where, art: joint, mvt: k, val: vals[k], min: L[0], max: L[1] }); }
    };
    chk("", "tronc", j.tronc); chk("", "cou", j.cou);
    ["L", "R"].forEach(function (s) {
      for (var jt in j[s]) {
        var v = j[s][jt];
        if (jt === "epaule" && (v.elevation > 150 || (j[s].coude && j[s].coude.flexion < 30))) v = { elevation: v.elevation };   // rotation axiale : non définie bras au zénith (paradoxe de Codman), et bras tendu elle ne se voit qu'à l'orientation de la main
        if (jt === "hanche" && Math.abs(v.abduction) > 75) v = { abduction: v.abduction };   // idem cuisse à l'horizontale sur le côté
        chk(s, jt, v);
      }
    });
    return bad;
  }
  // Vecteurs des repères articulaires dessinés sur Yass (rouge e1 flexion, bleu e2 abduction, vert e3 rotation)
  var axesOn = false, AXES = null;
  function buildAxes() {
    var T = R.T, list = [];
    var joints = [[R.pelvis, R.spine, 0.18], [R.spine, R.head, 0.12]];
    ["L", "R"].forEach(function (s) {
      var g = R.legs[s], a = R.arms[s];
      joints.push([R.pelvis, g.hip, 0.16], [g.hip, g.knee, 0.14], [g.knee, g.ankle, 0.1], [R.spine, a.sh, 0.13], [a.sh, a.el, 0.11]);
    });
    joints.forEach(function (jt) {
      var mk = function (col, L) { var h = new T.ArrowHelper(new T.Vector3(1, 0, 0), new T.Vector3(), L, col, L * 0.28, L * 0.16); h.traverse(function (o) { if (o.material) { o.material.depthTest = false; o.material.transparent = true; } o.renderOrder = 10; }); R.scene.add(h); return h; };
      list.push({ prox: jt[0], dist: jt[1], e1: mk(0xff3b3b, jt[2]), e2: mk(0x3b8bff, jt[2] * 0.8), e3: mk(0x2fd47a, jt[2]) });
    });
    return list;
  }
  function updateAxes() {
    if (!AXES) return;
    var T = R.T;
    AXES.forEach(function (a) {
      a.e1.visible = a.e2.visible = a.e3.visible = axesOn; if (!axesOn) return;
      var p = new T.Vector3(), qp = new T.Quaternion(), qd = new T.Quaternion();
      a.dist.getWorldPosition(p); a.prox.getWorldQuaternion(qp); a.dist.getWorldQuaternion(qd);
      var e1 = new T.Vector3(1, 0, 0).applyQuaternion(qp).normalize();
      var e3 = new T.Vector3(0, a.dist === R.spine || a.dist === R.head ? 1 : -1, 0).applyQuaternion(qd).normalize();
      var e2 = new T.Vector3().crossVectors(e3, e1); if (e2.lengthSq() < 1e-6) e2.set(0, 0, 1); e2.normalize();
      [["e1", e1], ["e2", e2], ["e3", e3]].forEach(function (k) { a[k[0]].position.copy(p); a[k[0]].setDirection(k[1]); });
    });
  }

  /* ── Élastique : une bande tendue entre deux points (main, cheville, genou ou point fixe) ── */
  var bandDef = null, bandSide = "L";
  // Un point d'accroche : soit fixe [x, y, z], soit autour d'un membre (main, genou, cheville).
  // Autour d'un membre, l'élastique fait une boucle qui entoure le membre, orientée selon son axe.
  function bandEnd(spec, side, cableEnd) {
    var T = R.T;
    if (Array.isArray(spec)) return { p: new T.Vector3(side === "R" ? -spec[0] : spec[0], spec[1], spec[2]) };
    var s = spec.charAt(0), part = spec.charAt(1); if (side === "R") s = s === "L" ? "R" : "L";
    var w = function (g) { var v = new T.Vector3(); g.getWorldPosition(v); return v; }, a, b, r, back;
    if (part === "H") {
      if (bandDef && (bandDef.cable || bandDef.gripBand) && cableEnd) return { p: w(R.arms[s].handle) };
      var arm = R.arms[s], hq = new T.Quaternion(); arm.el.getWorldQuaternion(hq);
      a = w(arm.el); b = new T.Vector3(0, -LEN.fore, 0).applyQuaternion(hq).add(a); r = 0.042; back = 0.05;
    } else if (part === "K") { a = w(R.legs[s].hip); b = w(R.legs[s].knee); r = 0.074; back = 0.1; }
    else if (part === "F") {   // avant-pied : la boucle passe autour des métatarses (éversion, inversion), pas autour de la cheville
      var an = R.legs[s].ankle, fq = new T.Quaternion(); an.getWorldQuaternion(fq);
      var c = an.localToWorld(new T.Vector3(0, -0.056, 0.085)), fw = new T.Vector3(0, 0, 1).applyQuaternion(fq);
      return { c: c, axis: fw, r: 0.06, ry: 0.036, foot: fq };
    }
    else if (part === "T") {   // orteils : la boucle passe sous les orteils
      var og = R.legs[s].toe, oq = new T.Quaternion(); og.getWorldQuaternion(oq);
      return { c: og.localToWorld(new T.Vector3(0, 0.012, 0.042)), axis: new T.Vector3(0, 0, 1).applyQuaternion(oq), r: 0.054, ry: 0.03, foot: oq };
    }
    else { a = w(R.legs[s].knee); b = w(R.legs[s].ankle); r = 0.052; back = 0.06; }
    var axis = b.clone().sub(a).normalize();
    return { c: b.clone().sub(axis.clone().multiplyScalar(back)), axis: axis, r: r };
  }
  function edge(e, toward) {
    if (!e.c) return e.p;
    var v = toward.clone().sub(e.c), along = e.axis.clone().multiplyScalar(v.dot(e.axis)); v.sub(along);
    if (v.lengthSq() < 1e-6) v.set(1, 0, 0);
    return e.c.clone().add(v.normalize().multiplyScalar(e.r));
  }
  function rigidBar(d) {
    return d && (d.gripTowel || ["barBack", "barHips", "barbell", "latbar", "stick", "stickBack"].indexOf(d.tool) >= 0);
  }
  // Axe local X dans la prise. Le poignet reste dans le prolongement de l'avant-bras.
  function holdBar(bar, fixed) {
    var T = R.T, axis = new T.Vector3(0, 1, 0).applyQuaternion(bar.quaternion);
    if (axis.x < 0) axis.negate();
    var world = function (o) { return o.getWorldPosition(new T.Vector3()); };
    ["L", "R"].forEach(function (s) {
      var a = R.arms[s], wrist = world(a.hand), elbow = world(a.el);
      var y = elbow.clone().sub(wrist).projectOnPlane(axis).normalize();
      var z = axis.clone().cross(y);
      var q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(axis, y, z));
      if (bandDef.tool === "barBack") {
        // Flexion du coude vers le bas et en arrière dans le repère du buste.
        var sign = s === "L" ? 1 : -1, torso = R.spine.getWorldQuaternion(new T.Quaternion());
        var pole = new T.Vector3(sign * 0.62, -1, -0.75).applyQuaternion(torso);
        var grip = bar.position.clone().addScaledVector(axis, sign * 0.36);
        q.copy(torso).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI));
        for (var iter = 0; iter < 5; iter++) {
          var aim = grip.clone().sub(a.doigts.prise.clone().multiplyScalar(a.hand.scale.x).applyQuaternion(q));
          ik2(a.sh, a.el, aim, LEN.upper, LEN.fore, pole, true);
          y = world(a.el).sub(world(a.hand)).normalize();
          z = y.clone().cross(axis).normalize();
          q.setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z));
        }
      } else if (fixed) {
        var span = bandDef.tool === "barHips" ? 0.30 : 0.42;
        var target = bar.position.clone().addScaledVector(axis, s === "L" ? span : -span);
        target.sub(a.doigts.prise.clone().multiplyScalar(a.hand.scale.x).applyQuaternion(q));
        ik2(a.sh, a.el, target, LEN.upper, LEN.fore, elbow.sub(world(a.sh)), true);
      }
      if (!fixed) {
        // Garder le poignet dans l’axe même avec une prise large.
        y = elbow.clone().sub(wrist).normalize();
        z = axis.clone().cross(y).normalize();
        q.setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z), y, z));
      }
      if (bandDef.tool === "towelRoll") q.premultiply(new T.Quaternion().setFromAxisAngle(axis, (s === "L" ? 1 : -1) * (R.clothPose.wring || 0) * 0.25));
      localize(a.hand, q);
      a.load.position.copy(a.doigts.prise);
      a.grip = "haltere"; a.doigts.pose(a.grip);
    });
    if (!fixed && bandDef.tool === "stick") {   // manche fin : la paume se met dans l'axe du bâton (poignet incliné de 48 degrés au plus), puis les doigts se ferment jusqu'au contact
      for (var tour = 0; tour < 4; tour++) {
        var ax = world(R.arms.L.load).sub(world(R.arms.R.load)).normalize();
        ["L", "R"].forEach(function (s) {
          var a = R.arms[s], y0 = world(a.el).sub(world(a.hand)).normalize(), y1 = y0.clone().projectOnPlane(ax).normalize(), an = y0.angleTo(y1), mx = 48 * D2R;
          if (an > mx) y1 = y0.clone().lerp(y1, mx / an).normalize();
          var z1 = ax.clone().cross(y1).normalize();
          localize(a.hand, new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y1.clone().cross(z1), y1, z1)));
          a.hand.updateMatrixWorld(true);
        });
      }
      ["L", "R"].forEach(function (s) { var a = R.arms[s]; barContact(a, 14 / a.hand.scale.x); });
    }
    if (!fixed) {
      var left = world(R.arms.L.load), right = world(R.arms.R.load);
      bar.position.copy(left).lerp(right, 0.5);
      bar.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), right.sub(left).normalize());
    }
  }
  function landmineSide() {
    var side = (bandDef.landmineHand || "RH").charAt(0);
    return bandSide === "R" ? (side === "L" ? "R" : "L") : side;
  }
  // Axe Y local entre les prises. Le poids reste vertical quelle que soit la pose.
  function slideCloth(p) {
    var mode = bandDef && bandDef.slide, m = R.props.slidingTowel;
    m.visible = !!mode;
    if (!mode) return;
    var T = R.T, side = bandSide === "R" ? "R" : "L";
    var point = function (s) {
      if (mode === "hands") return R.arms[s].hand.getWorldPosition(new T.Vector3());
      if (mode === "toes" || mode === "pieds") return R.legs[s].toe.localToWorld(new T.Vector3(0, -0.012, 0.07));
      return R.legs[s].ankle.localToWorld(new T.Vector3(0, -0.09, -0.087));
    };
    var one = mode === "toes" || bandDef.sides, center = one ? point(side) : point("L").lerp(point("R"), 0.5);
    var curl = p.gather || 0, toe = mode === "toes";
    m.scale.set(one ? 0.25 : 0.53, 1, toe ? 0.48 - curl * 0.12 : 0.32);
    m.position.set(center.x, 0.002, center.z + (toe ? m.scale.z * 0.5 - 0.083 : mode === "hands" ? 0.045 : mode === "pieds" ? -0.03 : 0));
    if (m.userData.gather === curl) return;
    m.userData.gather = curl;
    var pos = m.geometry.attributes.position, base = m.userData.base;
    for (var i = 0; i < pos.count; i++) {
      var x = base[3*i], z = base[3*i+2], wave = Math.sin(27*z + 2*x);
      var edge = Math.max(0, (Math.abs(x) - 0.34) * 6);
      var rise = curl * Math.max(0, Math.min(1, (z + 0.16) * 6)) * 0.037 * wave * wave;
      pos.setXYZ(i, x * (1 - 0.035 * Math.pow(2*z, 10)), base[3*i+1] + rise + 0.003 * edge * (1 + wave), z);
    }
    pos.needsUpdate = true;
    m.geometry.computeVertexNormals();
  }
  function drape(m, pose) {
    var T = R.T, geo = m.geometry, pos = geo.attributes.position, uv = geo.attributes.uv;
    var roll = bandDef.tool === "towelRoll", twist = pose.wring || 0;
    var span = R.arms.L.load.getWorldPosition(new T.Vector3()).distanceTo(R.arms.R.load.getWorldPosition(new T.Vector3()));
    var half = span / 2, sag = pose.sag == null ? 0.012 : pose.sag;
    var down = new T.Vector3(0, -1, 0).applyQuaternion(m.quaternion.clone().invert());
    m.scale.set(1, 1, 1);
    for (var i = 0; i < pos.count; i++) {
      var u = uv.getX(i) * 2 * Math.PI, y = (uv.getY(i) * 2 - 1) * (half + 0.105);
      var t = Math.min(1, Math.max(-1, y / half)), dist = half - Math.abs(y);
      var free = Math.min(1, Math.max(0, (Math.abs(dist) - 0.045) / 0.055));
      var fold = free * free * (3 - 2 * free);
      var bend = sag * (1 - t * t) * fold + Math.max(0, -dist - 0.045) * fold * 0.72;
      var angle = u + t * twist * 0.25, ridge = 0.002 * Math.sin(u * 4 + y * 9);
      var x = Math.sin(angle) * (0.017 + fold * ((roll ? 0.006 : 0.023) + ridge));
      var z = Math.cos(angle) * (0.017 + fold * (roll ? 0.004 : -0.015)) + fold * ridge;
      pos.setXYZ(i, x + down.x * bend, y + down.y * bend, z + down.z * bend);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
  }
  function updateTools() {
    if (!R || !R.tools) return;
    var tool = bandDef && bandDef.tool, T = R.T, Y = new T.Vector3(0, 1, 0);
    ["L", "R"].forEach(function (s) {
      var a = R.arms[s], ref = bandSide === "R" ? (s === "L" ? "R" : "L") : s;
      var cable = bandDef && (bandDef.cable || bandDef.gripBand) && tool !== "latbar";
      a.handle.visible = !!(cable && (bandDef.bands || []).some(function (b) {
        return b.indexOf(ref + "H") >= 0;
      }));
      if (a.handle.visible || (tool === "landmine" && (bandDef.landmineHand || "RH") === ref + "H")) {
        a.grip = "haltere"; a.doigts.pose(a.grip);
      }
    });
    for (var k in R.tools) R.tools[k].visible = false;
    if (!tool) return;
    var w = function (g) { var v = new T.Vector3(); g.getWorldPosition(v); return v; };
    if (tool === "ballBack" || tool === "book") {
      var q = new T.Quaternion(), m0 = tool === "book" ? R.tools.book : R.tools.ball;
      if (tool === "book") { R.head.getWorldQuaternion(q); var hp = w(R.head).add(new T.Vector3(0, 0.1735, 0.0)   /* posé sur les cheveux */ .applyQuaternion(q)); m0.position.copy(hp); m0.quaternion.copy(q); }
      else { R.spine.getWorldQuaternion(q); var sp = w(R.spine).add(new T.Vector3(0, 0.1, -0.2).applyQuaternion(q)); m0.position.copy(sp); m0.scale.set(1, 1, 1); }
      m0.visible = true; return;
    }
    if (tool === "stickBack") {   // bâton posé sur le haut du dos, derrière la nuque : il suit le buste
      var qb = new T.Quaternion(), st = R.tools.stick; R.spine.getWorldQuaternion(qb);
      st.position.copy(R.spine.localToWorld(new T.Vector3(0, 0.5, -0.12)));
      st.quaternion.copy(qb).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI / 2));
      holdBar(st, true); st.scale.set(1, 1.25, 1); st.visible = true; return;
    }
    if (tool === "landmine") {   // barre ancrée au sol devant, l'autre bout dans la main (un disque près de la main)
      var lm = R.tools.landmine, hE = w(R.arms[landmineSide()].handle);
      var A0 = new T.Vector3().fromArray(bandDef.landmine || [0, 0.03, 1.8]), dir0 = hE.clone().sub(A0), L0 = dir0.length() + 0.12; dir0.normalize();
      var qm = new T.Quaternion().setFromUnitVectors(Y, dir0), bar0 = lm.getObjectByName("bar"), pl0 = lm.getObjectByName("plate"), sv0 = lm.getObjectByName("sleeve"), an0 = lm.getObjectByName("anchor");
      lm.position.set(0, 0, 0); lm.quaternion.identity();
      bar0.position.copy(A0.clone().add(dir0.clone().multiplyScalar(L0 / 2))); bar0.scale.set(1, L0, 1); bar0.quaternion.copy(qm);
      var pp = A0.clone().add(dir0.clone().multiplyScalar(L0 - 0.38)); pl0.position.copy(pp); pl0.quaternion.copy(qm);
      sv0.position.copy(A0.clone().add(dir0.clone().multiplyScalar(L0 - 0.3))); sv0.quaternion.copy(qm);
      an0.position.copy(A0); lm.visible = true; return;
    }
    if (tool === "cane") {   // canne tenue dans la main droite, posée au sol un peu devant
      var cH = bandEnd("RH", "L"); cH = cH.c || cH.p;
      var foot = new T.Vector3(cH.x, 0, cH.z + 0.1), cd = cH.clone().sub(foot), cl = Math.max(0.1, cd.length()), cs = R.tools.stick;
      cs.position.copy(cH.clone().add(foot).multiplyScalar(0.5)); cs.scale.set(1.4, cl, 1.4); cs.quaternion.setFromUnitVectors(Y, cd.normalize()); cs.visible = true; return;
    }
    if (tool === "ballKnees" || tool === "ballAnkles") {   // ballon tenu entre les genoux ou entre les chevilles
      var bj = tool === "ballAnkles" ? "ankle" : "knee", b = R.tools.ball, kL = w(R.legs.L[bj]), kR = w(R.legs.R[bj]);
      b.visible = true; b.position.copy(kL.add(kR).multiplyScalar(0.5)); b.scale.set(0.8, 0.8, 0.8);
      return;
    }
    if (tool === "barBack" || tool === "barHips") {   // barre posée sur le haut du dos (squat) ou sur les hanches (hip thrust)
      var qq = new T.Quaternion(), bb = R.tools.barbell, src = tool === "barBack" ? R.spine : R.pelvis; src.getWorldQuaternion(qq);
      bb.position.copy(src.localToWorld(tool === "barBack" ? new T.Vector3(0, 0.44, -0.15) : new T.Vector3(0, -0.02, 0.17)));
      bb.quaternion.copy(qq).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI / 2));
      holdBar(bb, true); bb.visible = true; return;
    }
    if (tool === "legPlate" || tool === "padFront" || tool === "padBack") {
      var aL = w(R.legs.L.ankle), aR = w(R.legs.R.ankle), kL2 = w(R.legs.L.knee), kR2 = w(R.legs.R.knee);
      var am = aL.clone().add(aR).multiplyScalar(0.5), km = kL2.clone().add(kR2).multiplyScalar(0.5), sh = am.clone().sub(km).normalize();
      if (bandDef.padLeg) {   // une seule jambe pousse le boudin : il suit cette jambe, centré sur la machine
        var pg = bandSide === "R" ? "R" : "L", mk = km.clone(); am = pg === "R" ? aR : aL; km = pg === "R" ? kR2 : kL2; sh = am.clone().sub(km).normalize();
        var sq = new T.Quaternion(); R.pelvis.getWorldQuaternion(sq); var sxp = new T.Vector3(1, 0, 0).applyQuaternion(sq), dx = mk.sub(km).dot(sxp); am.addScaledVector(sxp, dx); km.addScaledVector(sxp, dx);
      }
      if (tool === "legPlate") {   // plateau de la presse : à plat sous les semelles (suit aussi la cheville pour les mollets)
        var feetK = bandDef.plateFoot ? [bandDef.plateFoot] : ["L", "R"], sp0 = new T.Vector3(), nr = new T.Vector3(), lp = R.tools.legPlate;
        feetK.forEach(function (fk) {
          var an = R.legs[fk].ankle, qa = new T.Quaternion(); an.getWorldQuaternion(qa);
          sp0.add(an.localToWorld(new T.Vector3(0, -0.105, 0.06))); nr.add(new T.Vector3(0, -1, 0).applyQuaternion(qa));
        });
        sp0.multiplyScalar(1 / feetK.length); nr.normalize();
        lp.userData.carriage.visible = !!bandDef.plateBall;
        if (bandDef.plateBall) {   // mollets à la presse : le plateau reste perpendiculaire aux jambes, sous l'avant des pieds
          var qPlate = R.legs.L.toe.getWorldQuaternion(new T.Quaternion());
          nr.set(0, -1, 0).applyQuaternion(qPlate);
          sp0.set(0, 0, 0);
          feetK.forEach(function (fk) {
            sp0.add(R.legs[fk].toe.localToWorld(new T.Vector3(0, -0.012, 0)));
          });
          // Le chariot suit les rails, même quand le point de contact avance sous la semelle.
          sp0.multiplyScalar(1 / feetK.length);
          var rail = new T.Vector3(0, Math.sin(0.62), Math.cos(0.62));
          var center = new T.Vector3(0, 0.7, 0.38).add(new T.Vector3(0, 0, 0.43).applyQuaternion(qPlate));
          center.addScaledVector(rail, sp0.clone().sub(center).dot(nr) / rail.dot(nr));
          sp0.copy(center);
        }
        if (bandDef.plateFoot) {   // une seule jambe : le plateau reste centré sur la machine
          var hm = w(R.legs.L.hip).add(w(R.legs.R.hip)).multiplyScalar(0.5), pq0 = new T.Quaternion(); R.pelvis.getWorldQuaternion(pq0);
          var sx = new T.Vector3(1, 0, 0).applyQuaternion(pq0); sp0.add(sx.multiplyScalar(hm.clone().sub(sp0).dot(sx)));
        }
        lp.position.copy(sp0.add(nr.clone().multiplyScalar(0.015))); lp.quaternion.setFromUnitVectors(Y, nr); lp.visible = true; return;
      }
      var pq = new T.Quaternion(); R.pelvis.getWorldQuaternion(pq);
      var fw = new T.Vector3(0, 0, 1).applyQuaternion(pq), side = new T.Vector3(1, 0, 0).applyQuaternion(pq);
      var nrm = fw.clone().sub(sh.clone().multiplyScalar(fw.dot(sh))).normalize().multiplyScalar(tool === "padFront" ? 1 : -1);
      var pd = R.tools.pad; pd.position.copy(am.clone().sub(sh.clone().multiplyScalar(0.07)).add(nrm.multiplyScalar(0.075)));
      pd.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), side.normalize()); pd.visible = true;
      if (bandDef && bandDef.lever) {   // bras de levier de la machine : de l'axe du genou au boudin
        var pv = km.clone().add(side.clone().multiplyScalar(0.3)), pe = pd.position.clone().add(side.clone().multiplyScalar(0.25)), lv = R.tools.lever, ldir = pe.clone().sub(pv);
        lv.position.copy(pv.clone().add(pe).multiplyScalar(0.5)); lv.scale.set(1, Math.max(0.05, ldir.length()), 1); lv.quaternion.setFromUnitVectors(Y, ldir.normalize()); lv.visible = true;
      }
      return;
    }
    var A = bandEnd("LH", "L"), B = bandEnd("RH", "L"); A = A.c || A.p; B = B.c || B.p;
    var mid = A.clone().add(B).multiplyScalar(0.5), dir = B.clone().sub(A), len = Math.max(0.01, dir.length());
    if (tool === "barbell" || tool === "latbar") { var bm = R.tools[tool]; bm.visible = true; bm.position.copy(mid); bm.quaternion.setFromUnitVectors(Y, dir.normalize()); holdBar(bm, false); return; }
    var m = R.tools[tool === "ball" ? "ball" : tool]; if (!m) return;
    m.visible = true; m.position.copy(mid);
    if (tool === "ball") {
      m.scale.set(1, 1, 1);
      if (bandDef.ballMur && R.vol > 0) { var bw = bandDef.ballMur, bv = R.vol; m.position.lerp(new T.Vector3((bandSide === "R" ? -1 : 1) * bw[0], bw[1], bw[2]), bv); m.position.y += 4 * bv * (1 - bv) * 0.07; m.rotation.x = bv * 5; } else m.rotation.x = 0;
      return;
    }
    m.scale.set(1, tool === "stick" ? Math.max(1.15, len + 0.45) : len + 0.1, 1);
    m.quaternion.setFromUnitVectors(Y, dir.normalize());
    if (tool === "stick" || bandDef.gripTowel) holdBar(m, false);
    if (bandDef.gripTowel) drape(m, R.clothPose);
  }
  // Les cibles de prise sont fixes dans le repère du support pendant la répétition.
  function supportHands(kind) {
    var T = R.T;
    ["L", "R"].forEach(function (s) {
      var a = R.arms[s], sign = s === "L" ? 1 : -1, q = new T.Quaternion();
      var wrist = new T.Vector3(), pole = new T.Vector3(sign, -1, -0.3);
      if (kind === "wall") {
        q.setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI);
        wrist.set(sign * 0.2, 1.35, R.props.wall.position.z - 0.045);
      } else if (kind === "table") {
        q.setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI);
        wrist.set(sign * 0.27, 0.74, 0.025);
        pole.set(sign, -0.4, 0.4);
      } else {
        var axis = new T.Vector3(0, Math.cos(0.18), -Math.sin(0.18));
        var x = axis.clone().multiplyScalar(sign), z = new T.Vector3(-sign, 0, 0);
        q.setFromRotationMatrix(new T.Matrix4().makeBasis(x, z.clone().cross(x), z));
        wrist.set(sign * 0.26, 0.56, R.props.sled.position.z - 0.2).addScaledVector(axis, 0.35);
      }
      if (kind !== "wall") wrist.sub(a.doigts.prise.clone().multiplyScalar(a.hand.scale.x).applyQuaternion(q));
      ik2(a.sh, a.el, wrist, LEN.upper, LEN.fore, pole, true);
      localize(a.hand, q);
      a.grip = kind === "wall" ? "appui" : "haltere";
      a.doigts.pose(a.grip);
    });
  }
  /* Ruban souple fermé : `pts` = [{p, w, l}] (position, sens de la largeur, largeur), épaisseur e. Une vraie boucle d'élastique, plate, aux bords arrondis. */
  var RUB = 10;
  function ruban(m, pts, e, ouvert) {
    var T = R.T, N = pts.length, g = m.geometry, V = N * RUB;
    if (!g.index || g.userData.n !== N) {
      g.dispose(); g = m.geometry = new T.BufferGeometry(); g.userData.n = N; var ix = [];
      for (var i = 0; i < N; i++) for (var j = 0; j < RUB; j++) { var a = i * RUB + j, b = i * RUB + (j + 1) % RUB, c = ((i + 1) % N) * RUB + j, d = ((i + 1) % N) * RUB + (j + 1) % RUB; ix.push(a, b, c, b, d, c); }
      g.setIndex(ix); g.setAttribute("position", new T.BufferAttribute(new Float32Array(V * 3), 3)); g.setAttribute("normal", new T.BufferAttribute(new Float32Array(V * 3), 3));
    }
    var P = g.attributes.position.array, Q = g.attributes.normal.array, t = new T.Vector3(), w = new T.Vector3(), n = new T.Vector3();
    g.setDrawRange(0, ouvert ? (N - 1) * RUB * 6 : Infinity);
    for (var k = 0; k < N; k++) {
      t.subVectors(pts[ouvert ? Math.min(N - 1, k + 1) : (k + 1) % N].p, pts[ouvert ? Math.max(0, k - 1) : (k + N - 1) % N].p).normalize(); w.copy(pts[k].w); w.addScaledVector(t, -w.dot(t)).normalize(); n.crossVectors(w, t);
      for (var q = 0; q < RUB; q++) {
        var an = q / RUB * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an), x = Math.sign(ca) * Math.pow(Math.abs(ca), 0.55) * pts[k].l / 2, y = Math.sign(sa) * Math.pow(Math.abs(sa), 0.55) * e / 2, o = (k * RUB + q) * 3;
        P[o] = pts[k].p.x + w.x * x + n.x * y; P[o + 1] = pts[k].p.y + w.y * x + n.y * y; P[o + 2] = pts[k].p.z + w.z * x + n.z * y;
        var nx = ca * 0.35, ny = sa, nl = Math.hypot(nx, ny); Q[o] = (w.x * nx + n.x * ny) / nl; Q[o + 1] = (w.y * nx + n.y * ny) / nl; Q[o + 2] = (w.z * nx + n.z * ny) / nl;
      }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.boundingSphere = null;
  }
  // Où l'élastique fait demi-tour : autour d'un membre, d'une main fermée, d'un pied ou d'un point fixe
  function bout(e, spec, autre, i) {
    var T = R.T;
    if (e.foot) return { c: e.c, n: e.axis, r: e.r + 0.001, ry: e.ry + 0.001, q: e.foot };
    if (e.c) return { c: e.c, n: e.axis, r: e.r };
    if (typeof spec === "string") {   // tenu dans le poing : la boucle passe dans la paume
      var s = spec.charAt(0); if (bandSide === "R") s = s === "L" ? "R" : "L";
      var h = R.arms[s].hand; return { c: e.p, n: new T.Vector3(1, 0, 0).applyQuaternion(h.getWorldQuaternion(new T.Quaternion())), r: 0.011, main: 1 };
    }
    if (e.p.y < 0.03) return { c: new T.Vector3(e.p.x + (e.p.x < 0 ? -0.05 : 0.05), 0.024, e.p.z), n: new T.Vector3(1, 0, 0), r: 0.02 };   // coincé sous le pied : les deux brins sortent du côté extérieur de la chaussure
    return { c: e.p.clone(), n: null, r: 0.02, fixe: 1, i: i };
  }
  function boucle(m, A, B) {
    var T = R.T, D = B.c.clone().sub(A.c), len = Math.max(0.02, D.length()), d = D.clone().normalize(), ortho = function (v) { return v.clone().addScaledVector(d, -v.dot(d)); };
    [[A, B], [B, A]].forEach(function (x) { if (!x[0].n) { var n = ortho(new T.Vector3(0, 1, 0)); if (n.lengthSq() < 0.12) n = ortho(x[1].n || new T.Vector3(0, 0, 1)); if (n.lengthSq() < 0.05) n = ortho(new T.Vector3(1, 0, 0)); x[0].n = n.normalize(); } });
    if (A.fixe) A.c.addScaledVector(A.n, A.i ? 0.012 : -0.012); if (B.fixe) B.c.addScaledVector(B.n, B.i ? 0.012 : -0.012);
    if (A.n.dot(B.n) < 0) B.n = B.n.clone().negate();
    var L = Math.max(0.022, Math.min(0.042, 0.042 * Math.sqrt(0.2 / len)));   // plus on l'étire, plus il devient étroit
    var pts = [], arc = function (E, sens, vers) {   // demi-tour autour du bout E, côté opposé à l'autre bout
      var u = vers.clone().multiplyScalar(sens); u.addScaledVector(E.n, -u.dot(E.n)); if (u.lengthSq() < 1e-4) u.set(0, 0, 1).addScaledVector(E.n, -E.n.z); u.normalize();
      var v = new T.Vector3().crossVectors(E.n, vers).normalize(), M = 14;
      for (var k = 0; k <= M; k++) {
        var a = (Math.PI / 2 + Math.PI * k / M) * (sens > 0 ? 1 : -1) + (sens > 0 ? 0 : 0), o = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a) );
        var r = E.r; if (E.q) { var l = o.clone().applyQuaternion(E.q.clone().invert()); r = 1 / Math.hypot(l.x / E.r, l.y / E.ry, l.z / E.r); }
        pts.push({ p: E.c.clone().addScaledVector(o, r + 0.0022), w: E.n, l: L * (E.main ? 0.8 : 1.08) });
      }
    };
    var brin = function (p, q) { for (var k = 1; k < 10; k++) { var t = k / 10; pts.push({ p: p.p.clone().lerp(q.p, t), w: p.w.clone().lerp(q.w, t), l: L * (1 - 0.1 * Math.sin(Math.PI * t)) }); } };
    arc(A, 1, d); var finA = pts[pts.length - 1], debA = pts[0], tmp = pts; pts = []; arc(B, -1, d); var B0 = pts, sB = B0; pts = tmp;
    if (finA.p.distanceToSquared(sB[0].p) > finA.p.distanceToSquared(sB[sB.length - 1].p)) sB.reverse();
    brin(finA, sB[0]); sB.forEach(function (x) { pts.push(x); }); brin(sB[sB.length - 1], debA);
    pts.forEach(function (x) { x.p.y = Math.max(x.p.y, 0.005 + Math.abs(x.w.y) * x.l / 2); });   // jamais sous le sol
    ruban(m, pts, 0.005);
  }
  function updateBands() {
    if (!R || !R.bands) return;
    updateTools(); sangler(bandDef);
    if (bandDef && bandDef.support) supportHands(bandDef.support);
    var list = (bandDef && bandDef.bands) || [], Y = new R.T.Vector3(0, 1, 0), cab = !!(bandDef && bandDef.cable);   // poulie : câble fin et sombre, poignée dans la main
    ["L", "R"].forEach(function (s) { var h = R.arms[s].handle; if (!h.userData.m) { h.userData.m = h.material; h.userData.vide = new R.T.MeshBasicMaterial({ visible: false }); } h.material = cab ? h.userData.m : h.userData.vide; });   // l'élastique se tient directement dans la main
    R.pelvis.updateMatrixWorld(true);
    R.bands.forEach(function (m, i) {
      var b = list[i], ru = m.userData.ruban;
      m.visible = !!b && cab; ru.visible = !!b && !cab; R.bandKnots[i].visible = false; R.bandLoops[2 * i].visible = R.bandLoops[2 * i + 1].visible = false;
      if (!b) return;
      var E = [bandEnd(b[0], bandSide, true), bandEnd(b[1], bandSide, true)];
      var ref = [E[0].c || E[0].p, E[1].c || E[1].p];
      var A = edge(E[0], ref[1]), B = edge(E[1], ref[0]);
      var dir = B.clone().sub(A), len = Math.max(0.01, dir.length());
      m.material = R.cableMat;
      m.position.copy(A.clone().add(B).multiplyScalar(0.5)); m.scale.set(cab ? 0.36 : 1, len, cab ? 0.804 : 1);
      m.quaternion.setFromUnitVectors(Y, dir.normalize());
      if (!cab) boucle(ru, bout(E[0], b[0], ref[1], i), bout(E[1], b[1], ref[0], i));
      E.forEach(function (e, k) {
        if (cab ? true : !e.c && Array.isArray(b[k]) && e.p.y >= 0.03) { R.bandKnots[i].visible = true; R.bandKnots[i].position.copy(e.c || e.p); R.bandKnots[i].scale.setScalar(cab ? 1 : 0.62); }
      });
    });
  }


  /* ── Poses : miroir (côté droit) et interpolation ── */
  // L'arc de franchissement des pas ordinaires ne convient ni aux appuis guidés
  // ni aux sauts. Ces trajectoires sont explicitement demandées par les poses.
  function guidedPath(a, b, p, k) {
    var kind = a.pathKind;
    if (!kind || kind !== b.pathKind) return false;
    if (kind === "contact") return true;
    // Le moteur applique déjà une accélération cosinus. Retrouver la phase linéaire
    // évite quatre arrêts par tour et un freinage horizontal au sommet des sauts.
    var u = Math.acos(Math.max(-1, Math.min(1, 1 - 2*k))) / Math.PI;
    if (kind === "bike") {
      var delta = (b.pedalDeg - a.pedalDeg + 540) % 360 - 180;
      p.pedalDeg = a.pedalDeg + delta*u;
      var r = p.pedalDeg * D2R;
      ["L", "R"].forEach(function (side) {
        var at = p[side].foot.at, radius = side === "L" ? 0.17 : -0.17;
        at[1] = 0.35 + radius*Math.cos(r);
        at[2] = 0.12 + radius*Math.sin(r);
      });
      return true;
    }
    if (kind === "pivot") {
      ["L", "R"].forEach(function (side) {
        var f = p[side].foot, start = a[side].foot;
        if (start.pivot) {
          var yaw = f.yaw*D2R;
          f.at[0] = start.pivot[0] + 0.12*Math.sin(yaw);
          f.at[2] = start.pivot[1] + 0.12*Math.cos(yaw);
        }
      });
      return true;
    }
    function ramp(x, lo, hi) { var v = Math.max(0, Math.min(1, (x-lo)/(hi-lo))); return v*v*(3-2*v); }
    // Franchir le nez de marche après avoir levé le pied. Au retour, un seul
    // pied à la fois quitte le sol, puis le poids passe au pied déjà posé.
    if (kind === "stair" || (a.stage === "land" && b.stage === "top")) {
      var reverse = kind !== "stair";
      if (reverse) {
        p.pelvis.p[1] = lerp(a.pelvis.p[1], 0.90, ramp(u,0,0.31)) +
          (withY(b).pelvis.p[1]-0.90)*ramp(u,0.46,0.91);
        p.pelvis.p[2] = lerp(a.pelvis.p[2], b.pelvis.p[2], ramp(u,0.17,0.88));
      }
      ["L","R"].forEach(function (side) {
        var fa = a[side].foot, fb = b[side].foot;
        if (!fa || !fb || Math.abs(fa.at[1]-fb.at[1])<0.001) return;
        var first = a.L.foot.at[1] > a.R.foot.at[1] ? "L" : "R";
        var v = reverse ? Math.max(0, Math.min(1, 2*u - (side === first ? 0 : 1))) : u;
        if (fa.at[1]>fb.at[1]) { var tmp=fa; fa=fb; fb=tmp; v=1-v; }
        var target = p[side].foot.at = lerp(fa.at,fb.at,ramp(v,0.23,0.82));
        target[1] = lerp(fa.at[1],0.25,ramp(v,0,0.38)) - 0.07*ramp(v,0.71,1);
      });
      return true;
    }
    if (kind === "drop" && (a.stage === "edge" || b.stage === "edge")) {
      var leaving = b.stage === "edge", v = leaving ? u : 1-u;
      var base = leaving ? a : b, edge = leaving ? b : a;
      var travel = leaving ? ramp(v,0.25,1.3) / ramp(1,0.25,1.3) : Math.max(0,(v-0.42)/0.58);
      ["L","R"].forEach(function (side) {
        var low = base[side].foot, high = edge[side].foot;
        if (!low || !high) return;
        var at = p[side].foot.at = lerp(low.at,high.at,travel);
        at[1] = lerp(low.at[1],high.at[1],leaving ? ramp(v,0,0.44) : 1-(1-travel)*(1-travel));
      });
      return true;
    }
    var apexA = !!a.apex, apexB = !!b.apex;
    if (apexA === apexB) {
      if (kind !== "bound" || !a.L.foot || !a.R.foot) return false;
      ["L","R"].forEach(function (side) {
        var v = ramp(u, side === "L" ? 0 : 0.5, side === "L" ? 0.5 : 1);
        p[side].foot.at = lerp(a[side].foot.at,b[side].foot.at,v);
        p[side].foot.at[1] += 0.075 * 4*v*(1-v);
      });
      return true;
    }
    var phase = apexB ? u : 1-u;
    var large = kind === "bound" || kind === "drop", start = large ? 0.45 : 0.22;
    var flight = Math.max(0, (phase-start)/(1-start));
    var height = flight*(2-flight);
    var ground = apexB ? a : b, peak = apexB ? b : a;
    ["L", "R"].forEach(function (side) {
      var low = ground[side].foot, high = peak[side].foot;
      if (!low || !high) return;
      var f = p[side].foot;
      f.at = lerp(low.at, high.at, flight);
      f.at[1] = lerp(low.at[1], high.at[1], height);
      if (large) f.lift = lerp(low.lift || 0, high.lift || 0, height);
    });
    if (kind === "hop") {
      p.pelvis.p = lerp(ground.pelvis.p, peak.pelvis.p, flight);
      p.pelvis.dy = -0.055*(1-ramp(phase,0,0.36));
    }
    if (large) {
      var z = lerp(ground.pelvis.p[2], peak.pelvis.p[2], phase);
      var hip = withY(ground).pelvis.p[1], max = withY(peak).pelvis.p[1];
      p.pelvis.p[2] = z;
      p.pelvis.p[1] = phase < start ? lerp(hip,0.935,Math.pow(phase/start,2)) : lerp(0.935,max,height);
    }
    return true;
  }
  function mirror(p) {
    var m = JSON.parse(JSON.stringify(p)); if (p.jumpAt != null) m.mir = !p.mir;
    if (m.arcT != null) m.arcS = m.arcS ? 0 : 1;   // pose en miroir d'une trajectoire calculée
    var sw = function (a, b) { var t = m[a]; m[a] = m[b]; m[b] = t; };
    sw("L", "R"); sw("LA", "RA");
    m.pelvis.p[0] = -m.pelvis.p[0]; m.pelvis.r[1] = -m.pelvis.r[1]; m.pelvis.r[2] = -m.pelvis.r[2];
    if (m.spine) { m.spine[1] = -m.spine[1]; m.spine[2] = -m.spine[2]; }
    if (m.cou) m.cou = [m.cou[0], -m.cou[1]];
    if (m.decote) m.defile = -m.defile;   // pas de côté : le sol défile dans l'autre sens
    if (m.headY) m.headY = -m.headY; if (m.headZ) m.headZ = -m.headZ;
    ["L", "R", "LA", "RA"].forEach(function (k) {
      var e = m[k]; if (!e) return;
      var t = e.foot || e.hand;
      if (t) { if (t.pivot) t.pivot[0] *= -1; t.at[0] = -t.at[0]; if (t.pole) t.pole[0] = -t.pole[0]; if (e.foot) { t.yaw = -(t.yaw || 0); if (t.tilt) t.tilt = -t.tilt; } }
    });
    return m;
  }
  function lerp(a, b, k) {
    if (typeof a === "number" && typeof b === "number") return a + (b - a) * k;
    if (Array.isArray(a) && Array.isArray(b)) return a.map(function (v, i) { return lerp(v, b[i], k); });
    if (a && b && typeof a === "object") {
      var o = {}, key;
      for (key in b) o[key] = key in a ? lerp(a[key], b[key], k) : (typeof b[key] === "number" ? b[key] * k : b[key]);
      for (key in a) if (!(key in b) && typeof a[key] === "number") o[key] = a[key] * (1 - k);
      return o;
    }
    return k < 0.5 ? a : b;
  }
  function surArc(d, a, b) { return !!(d && d.arc && !errPlay && a.arcT != null && b.arcT != null && !a.arcS === !b.arcS); }
  function blend(a, b, k, exercise, elapsed) {
    // Une trajectoire continue traverse plusieurs consignes sans arrêt aux frontières.
    if (exercise && exercise.sampleJump && a.jumpAt != null && b.jumpAt != null && !errPlay) {
      var js = exercise.sampleJump((b.jumpAt < a.jumpAt ? 0 : a.jumpAt) * (1-elapsed) + b.jumpAt * elapsed);
      if (b.mir) js = mirror(js);
      return !!a.mir === !!b.mir ? js : lerp(a, js, elapsed * elapsed * (3 - 2 * elapsed));   // changement de côté : raccord sans à-coup
    }
    // Trajectoire calculée à chaque image (rotation, arc, cercle) : une seule accélération et un seul freinage par geste
    if (surArc(exercise, a, b)) {
      var t0 = exercise.arcLoop && a.arcT === exercise.arcLoop[1] ? exercise.arcLoop[0] : a.arcT, tt = t0 + (b.arcT - t0) * k, q = exercise.arc(tt);
      q.arcT = tt; return b.arcS ? mirror(q) : q;
    }
    var bothAuto = a.pelvis.p[1] === "auto" && b.pelvis.p[1] === "auto";
    // Hauteur du bassin convertie en nombre pour que la descente soit progressive
    // (avant : la hauteur restait « auto » pendant tout le mouvement, donc jambes tendues jusqu'au dernier instant)
    var p = lerp(withY(a), withY(b), k);
    var guided = guidedPath(a, b, p, k);
    ["L", "R"].forEach(function (s) { // un pied qui se déplace se lève (passe au-dessus de la marche)
      var fa = a[s] && a[s].foot, fb = b[s] && b[s].foot;
      // Démonstration d’erreur : interpoler aussi la direction implicite du genou.
      if (errPlay && fa && fb && !!fa.pole !== !!fb.pole) {
        var poleOf = function (f) {
          var yaw = (f.yaw || 0) * D2R;
          return f.pole || [Math.sin(yaw), 0.05, Math.cos(yaw)];
        };
        p[s].foot.pole = lerp(poleOf(fa), poleOf(fb), k);
      }
      if (!guided && !a.glide && fa && fb && Math.hypot(fa.at[0] - fb.at[0], fa.at[1] - fb.at[1], fa.at[2] - fb.at[2]) > 0.05)
        p[s].foot.at[1] += 4 * k * (1 - k) * 0.13;
      if (!guided && fa && fb && fb.via && (fa.at[0] !== fb.at[0] || fa.at[2] !== fb.at[2])) for (var vi = 0; vi < 3; vi++) p[s].foot.at[vi] += 4 * k * (1 - k) * fb.via[vi];   // pied qui contourne l'autre (pas croisés)
    });
    if (bothAuto) p.pelvis.p[1] = "auto";
    return p;
  }

  /* ── Lecture ── */
  var errPlay = false, frameN = 0;   // « Erreur à éviter » en cours ; compteur d'images (intensité des muscles)
  var def = null, current = null, tween = null, raf = 0, host = null, paused = false, preview = null, frozenAt = 0, curSide = "L";
  function curWeek() { try { return window.KineProgress ? KineProgress.week() : 1; } catch (e) { return 1; } }
  function startPose(d) { return d.easyUntil && curWeek() <= d.easyUntil && d.poses[d.start + "K"] ? d.start + "K" : d.start; }
  function placeProps(d) {
    if (!R) return;
    var c = (d && d.chair) || { z: 0, turn: false };
    R.props.chair.rotation.y = c.turn ? Math.PI : c.quart ? -c.quart * Math.PI / 2 * (curSideSign || 1) : 0; R.props.chair.position.set((c.x || 0) * (curSideSign || 1), 0, c.z || 0);   // quart : chaise de profil, à côté de soi
    var ro = R.props.roller, rc = d && d.roller;
    if (ro) { if (rc) { var rp = rc.p || [0, 0.075, 0]; ro.position.set(rp[0] * (curSideSign || 1), rp[1] == null ? 0.075 : rp[1], rp[2]); ro.rotation.set(0, rc.along === "z" ? Math.PI / 2 : (rc.yaw || 0) * D2R * (curSideSign || 1), 0); } }
    var bq = d && d.brique; if (R.props.brique && bq) { R.props.brique.position.set((bq.x || 0) * (curSideSign || 1), 0, bq.z || 0); R.props.brique.scale.y = (bq.h || 0.15) / 0.15; R.props.brique.rotation.y = (bq.yaw || 0) * D2R * (curSideSign || 1); }
    // banc et marche placés par l'exercice (créateur) : { x, z, along: "x" pour un banc en travers }
    var sgn = curSideSign || 1, bc = (d && d.bench) || { x: 0, z: -0.2 }, be = R.props.bench;
    var pu = R.props.pulley, pc = d && d.pulley;
    if (pu && pc) { pu.position.set((pc.x || 0) * sgn, 0, pc.z || 0); var wh = pu.userData.wheel; wh.position.set(0, pc.h || 1, 0.09 * (pc.z > 0 ? -1 : 1)); wh.rotation.z = Math.PI / 2; }
    var lpr = R.props.legPress, lc = d && d.legPress; if (lpr && lc) lpr.position.set(0, 0, lc.z || 0);
    if (R.props.legMachine) R.props.legMachine.userData.thigh.visible = !!(d && d.legMachine && d.legMachine.thigh);
    var sld = R.props.sled, sc = d && d.sled; if (sld) sld.position.set(0, 0, sc ? sc.z || 0 : 0);
    var cst = R.props.camStand, cs = d && d.camStand;
    if (cst && cs) {
      var u = cst.userData, floor = !!cs.floor, cx = (cs.x || 0) * sgn, cz = cs.z || 0, ph = floor ? 0.1 : 0.9;
      cst.position.set(cx, 0, cz); u.stool.visible = !floor; u.book.visible = floor;
      var yaw = Math.atan2(-cx, -cz);   // le téléphone regarde Yass (au centre)
      u.phone.position.set(0, floor ? 0.075 : ph, 0); u.phone.rotation.set(floor ? -0.12 : 0, yaw, floor ? Math.PI / 2 : 0, "YXZ");   // au sol : téléphone à l'horizontale (paysage)
      u.book.position.set(-Math.sin(yaw) * 0.06, 0.02, -Math.cos(yaw) * 0.06); u.book.rotation.y = yaw;
      var dd = Math.hypot(cx, cz) - 0.15, hh = 1.0;   // le champ de vision s'arrête juste derrière Yass
      u.cone.visible = cs.cone !== false;
      var aim = floor ? 0.3 : 0.95;
      u.cone.scale.set(dd * (floor ? 0.62 : 0.4), dd * (floor ? 0.4 : 0.62), dd); u.cone.position.set(0, floor ? 0.08 : ph + 0.05, 0);
      u.cone.rotation.set(-Math.atan2(aim - (floor ? 0.08 : ph), dd), yaw, 0, "YXZ");
    }
    var tbl = R.props.table, tp = d && d.tablePos; if (tbl) { tbl.position.set(tp ? (tp.x || 0) * sgn : 0, 0, tp ? tp.z || 0 : 0); tbl.scale.y = tp && tp.h ? tp.h / 0.76 : 1; tbl.rotation.y = tp && tp.turn ? Math.PI : 0; }
    var tb = d && d.tball; if (R.props.tball && tb) R.props.tball.position.set((tb.x || 0) * sgn, 0.033, tb.z || 0);
    var tr = d && d.towelRoll; if (R.props.towelRoll && tr) { R.props.towelRoll.position.set((tr.x || 0) * sgn, tr.y || 0.024, tr.z || 0); R.props.towelRoll.scale.y = tr.w || 1; }   // w : serviette assez longue pour les deux pieds
    var fc = d && d.floorCross; if (R.props.floorCross && fc) R.props.floorCross.position.set((fc.x || 0) * sgn, 0, fc.z || 0);
    var ft = (d && d.floorTowel) || { x: 0, z: 0.3 }; if (R.props.floorTowel) { R.props.floorTowel.position.set((ft.x || 0) * sgn, 0.006, ft.z || 0); R.props.floorTowel.scale.set(ft.w || 0.36, 1, ft.l || 0.6); }
    var sq = R.props.sangle, sz = d && d.sangle; if (sq && sz) sq.position.set(0, sz.y, sz.z || 0);
    var pq = R.props.planche, pz = d && d.planche; if (pq && pz) { pq.position.set((pz.x || 0) * sgn, 0, pz.z || 0); pq.scale.set(pz.w || 0.2, (pz.h || 0.045) / 0.045, pz.d || 1); }
    var pi = R.props.pente, pt = d && d.pente;
    if (pi && pt) {   // le bord bas touche le sol ; la cale tient le bord haut
      var pa = (pt.a || 12) * D2R, hb = 0.15 * Math.sin(pa) + 0.02 * Math.cos(pa), cx = -0.11 * Math.cos(pa), ch = hb + 0.11 * Math.sin(pa) - 0.022;
      pi.position.set((pt.x || 0) * sgn, 0, pt.z || 0); pi.scale.x = sgn; pi.userData.plan.position.y = hb; pi.userData.plan.rotation.z = -pa; pi.userData.cale.scale.y = ch; pi.userData.cale.position.set(cx, ch / 2, 0);
    }
    if (be) { be.position.set((bc.x || 0) * sgn, 0, bc.z || 0); be.rotation.set(0, bc.along === "x" ? Math.PI / 2 : 0, 0); }
    var stp = d && d.stepAt; R.props.step.position.set(stp ? (stp.x || 0) * sgn : 0, 0.09, stp ? stp.z || 0 : 0.42); R.props.step.rotation.set(0, stp && stp.along === "z" ? Math.PI / 2 : 0, 0);
  }
  var curSideSign = 1, rollPrev = null;
  // Le rouleau tourne sous le corps quand celui-ci glisse dessus
  function rollSpin() {
    var ro = R.props.roller; if (!ro || !ro.visible) { rollPrev = null; return; }
    var v = new R.T.Vector3(); R.pelvis.getWorldPosition(v);
    var along = def && def.roller && def.roller.along === "z", q = along ? v.x : v.z;
    if (rollPrev != null) ro.userData.spin.rotation.x += (q - rollPrev) / 0.075 * 0.5 * (along ? 1 : -1);
    rollPrev = q;
  }
  // Coupelles basses au sol (plots: [{ x, z, c }]) : elles dessinent la trajectoire d'un saut
  function syncPlots(d) {
    if (!R || (!R.plots && !(d && (d.plots || d.trace)))) return;
    var T = R.T, P = R.plots || (R.plots = []), L = (d && d.plots) || [], k = d && d.sides && curSideSign ? curSideSign : 1;
    while (P.length < L.length) {
      var g = new T.Group(), mat = new T.MeshStandardMaterial({ roughness: 0.5, side: T.DoubleSide }), c = new T.Mesh(new T.LatheGeometry([[0.028, 0.045], [0.034, 0.048], [0.05, 0.036], [0.072, 0.012], [0.082, 0.003], [0.084, 0]].map(function (q) { return new T.Vector2(q[0], q[1]); }), 36), mat);
      c.castShadow = true; c.receiveShadow = true; g.add(c); g.userData.mat = mat; R.scene.add(g); P.push(g);
    }
    P.forEach(function (g, i) { var q = L[i]; g.visible = !!q; if (q) { g.position.set(q.x * k, 0.001, q.z); g.userData.mat.color.copy(new T.Color(q.c || "#F0621A").convertSRGBToLinear()); } });
    // pointillé au sol entre les appuis (trace: [[x, z], …])
    var D = R.trace; if (!D) { D = R.trace = new T.Group(); R.scene.add(D); }
    while (D.children.length) { D.children[0].geometry.dispose(); D.remove(D.children[0]); }
    var W = (d && d.trace) || [], md = R.traceMat || (R.traceMat = new T.MeshBasicMaterial({ color: new T.Color("#3F51D6").convertSRGBToLinear() }));
    for (var i = 1; i < W.length; i++) { var a = W[i - 1], b = W[i], n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.05)); for (var j = 0; j <= n; j++) { var m = new T.Mesh(new T.CircleGeometry(0.011, 14), md); m.rotation.x = -Math.PI / 2; m.position.set((a[0] + (b[0] - a[0]) * j / n) * k, 0.004, a[1] + (b[1] - a[1]) * j / n); D.add(m); } }
  }
  // Plots de couleur : seulement pour les exercices qui en ont
  function syncCones(d) {
    if (R && R.cones) R.cones.forEach(function (g, i) {
      var c = d && d.cones && d.cones[i];
      g.visible = !!c; if (!c) return;
      g.position.set(c.at[0], 0, c.at[1]); g.userData.mat.color.copy(new R.T.Color(c.hex).convertSRGBToLinear());
    });
  }
  function showLoad(d, side) {
    if (!R) return;
    placeProps(d);
    syncCones(d);
    curSideSign = side === "R" ? -1 : 1; placeProps(d); syncPlots(d);
    R.props.wallSide.position.x = d && d.wallSideX != null ? d.wallSideX * (side === "R" ? -1 : 1) : side === "R" ? 0.62 : -0.62;
    if (R.props.cushion) { var cu = d && d.cushion || { x: -0.1, z: 0.05 }; R.props.cushion.position.x = side === "R" ? -cu.x : cu.x; R.props.cushion.position.z = cu.z; }
    bandDef = d; bandSide = side === "R" ? "R" : "L";
    var both = d && d.load === "both";
    var arm = d && d.load && !both ? (side === "R" ? (d.load === "R" ? "L" : "R") : d.load) : null;
    R.arms.L.load.visible = both || arm === "L"; R.arms.R.load.visible = both || arm === "R";
    var kind = (d && d.loadKind) || "bottle";
    ["L", "R"].forEach(function (s) { R.arms[s].watch.forEach(function (o) { o.visible = !(d && (d.noWatch || (d.bands && !d.cable && !d.gripBand && d.bands.some(function (b) { return b.indexOf(s + "H") >= 0 || (d.sides && b.some(function (x) { return x === "LH" || x === "RH"; })); })))); }); });   // pas de montre sous un élastique passé au poignet
    ["L", "R"].forEach(function (s) { var q = d && d.loadScale || [1, 1, 1]; R.arms[s].load.scale.set(q[0] / 1.12, q[1] / 1.12, q[2] / 1.12); });
    // Petit lest de cheville : une bande serrée au bas de la jambe qui travaille
    ["L", "R"].forEach(function (s) {
      var on = !!(d && d.lest) && s === (side === "R" ? "R" : "L"), g = R.legs[s]; if (!on && !g.lest) return;
      if (!g.lest) {
        g.lest = new R.T.Group(); g.knee.add(g.lest); g.lest.position.y = -LEN.shank + 0.075;
        var mk = function (r1, r2, h, c, y) { var m = new R.T.Mesh(new R.T.CylinderGeometry(r1, r2, h, 28), new R.T.MeshStandardMaterial({ color: new R.T.Color(c).convertSRGBToLinear(), roughness: 0.75 })); m.position.y = y; m.castShadow = true; g.lest.add(m); };
        mk(0.058, 0.055, 0.07, "#2A6FC4", 0); mk(0.0595, 0.0575, 0.014, "#0F1D2E", 0);
      }
      g.lest.visible = on;
    });
    zonePaint(d, side); cueBuild(d, side, null);
    ["L", "R"].forEach(function (s) { var ks = R.arms[s].load.userData.kinds; if (ks) for (var k in ks) ks[k].visible = k === kind; });
  }
  /* Zone qui travaille, colorée sur la peau de l'avant-bras : muscles extenseurs, de l'extérieur du coude au dos du poignet (avant-bras paume vers le sol) */
  // Muscles de la jambe en rouge (zone.m) : [angle du centre (0 devant, 90 dehors, 180 derrière), demi-largeur pleine, demi-largeur fondue, début, début plein, fin pleine, fin]
  var JZONE = { ischios: [180, 42, 82, 0.06, 0.2, 0.8, 0.98], quadriceps: [8, 48, 88, 0.1, 0.24, 0.86, 1.0], mollets: [180, 40, 80, 1.04, 1.14, 1.5, 1.72], releveurs: [22, 16, 40, 1.12, 1.22, 1.62, 1.84], fibulaires: [88, 18, 42, 1.08, 1.2, 1.68, 1.9],
    adducteurs: [-84, 42, 84, -0.06, 0.06, 0.62, 0.92], flechisseurs_hanche: [-12, 46, 86, -0.08, 0.0, 0.24, 0.46], moyen_fessier: [98, 44, 86, -0.08, 0.0, 0.2, 0.4], fessiers: [172, 50, 88, -0.08, 0.0, 0.14, 0.34], rotateurs_hanche: [135, 46, 84, -0.08, 0.0, 0.14, 0.32] };
  // Arrière de la cuisse (ischio-jambiers) par défaut : du pli de la fesse au creux du genou
  // Dessous du pied en rouge (zone.m contient "pied") : la semelle, du talon à la base des orteils (fascia plantaire et petits muscles du pied)
  function piedPaint(s, on) {
    var B = R.legs[s] && R.legs[s].basket; if (!B || (!on && !B.k)) return; B.k = on ? 1 : 0;
    B.forEach(function (m) {
      var g = m.geometry, P = g.attributes.position, c = g.attributes.color;
      if (!c) { c = new R.T.BufferAttribute(new Float32Array(P.count * 3).fill(1), 3); g.setAttribute("color", c); m.material.vertexColors = true; m.material.needsUpdate = true; }
      var hot = new R.T.Color("#E8492A").convertSRGBToLinear(), b = m.material.color, k = [hot.r / Math.max(0.02, b.r), hot.g / Math.max(0.02, b.g), hot.b / Math.max(0.02, b.b)];
      for (var i = 0; i < P.count; i++) {
        var y = P.getY(i), z = P.getZ(i), w = on ? sstepA(-0.088, -0.06, z) * (1 - sstepA(0.1, 0.135, z)) * (1 - sstepA(-0.066, -0.046, y)) : 0;
        c.setXYZ(i, 1 + (k[0] - 1) * w, 1 + (k[1] - 1) * w, 1 + (k[2] - 1) * w);
      }
      c.needsUpdate = true;
    });
  }
  function legPaint(d, side) {
    ["L", "R"].forEach(function (s) {
      var ZP = d && d.zone && d.zone.leg; piedPaint(s, !!ZP && (d.zone.m || []).indexOf("pied") >= 0 && (ZP === "both" || (s === (side === "R" ? "R" : "L")) === (ZP !== "other")));
      var K = R.legsk && R.legsk[s]; if (!K) return;
      var Z = d && d.zone && d.zone.leg, on = !!Z && (Z === "both" || (s === (side === "R" ? "R" : "L")) === (Z !== "other"));   // work : la jambe du côté annoncé ; other : l'autre (exercices animés avec la jambe libre)
      if (!on && !K.k) return; K.k = on ? 1 : 0;
      var c = K.mesh.geometry.attributes.color, n = 29, rows = c.count / n, len = 0.035 + LEN.thigh + LEN.shank - 0.02;
      var MZ = (d && d.zone && d.zone.m) || ["ischios"], sd = s === "L" ? 1 : -1;
      for (var j = 0; j < rows; j++) for (var i = 0; i < n; i++) {
        var u = (len * j / (rows - 1) - 0.035) / LEN.thigh, w = 0; if (u > 1) u = 1 + (u - 1) * LEN.thigh / LEN.shank;   // 0 hanche, 1 genou, 2 cheville
        if (on) for (var q = 0; q < MZ.length; q++) {
          var z = JZONE[MZ[q]]; if (!z) continue; var df = Math.abs(((i / (n - 1) * 360 * sd - z[0]) % 360 + 540) % 360 - 180);
          w = Math.max(w, (1 - sstepA(z[1], z[2], df)) * sstepA(z[3], z[4], u) * (1 - sstepA(z[5], z[6], u)));
        }
        c.setXYZ(j * n + i, 1 + 19 * w, 1 + 1.9 * w, 1 - 0.1 * w);   // le jogging est presque noir : on multiplie pour obtenir l'orange
      }
      c.needsUpdate = true;
    });
  }
  // Point de la peau (position et direction vers l'extérieur) après déformation. Tronc : { x, y, z } dans le repère debout ; jambe : { j: "L", u: 0 hanche, 1 genou, 2 cheville, a: angle, 0 devant, 90 dehors }
  function surPeau(k, mi) {
    var T = R.T, m, i, j, nc, nr, sg = 1;
    if (k.j) {
      var c = mi < 0 ? (k.j === "L" ? "R" : "L") : k.j; m = R.legsk[c].mesh; nc = 29; nr = m.geometry.attributes.position.count / nc; sg = c === "L" ? 1 : -1;
      var d = 0.035 + (k.u < 1 ? k.u * LEN.thigh : LEN.thigh + (k.u - 1) * LEN.shank); j = d / (LEN.thigh + LEN.shank + 0.015) * (nr - 1); i = (((k.a || 0) * sg / 360 * (nc - 1)) % (nc - 1) + nc - 1) % (nc - 1);
    } else {
      m = R.trunk; var b = m.userData.base, best = 9, q = 0, n = b.length / 3; nr = 97; nc = n / nr;
      for (var v = 0; v < n; v++) { var e = Math.hypot(b[v * 3] - k.x * mi, b[v * 3 + 1] - k.y, b[v * 3 + 2] - k.z); if (e < best) { best = e; q = v; } }
      i = q % nc; j = Math.floor(q / nc);
    }
    if (!m.parent) return { p: new T.Vector3(), n: new T.Vector3(0, 0, 1) };
    m.updateMatrixWorld(true); m.skeleton.bones.forEach(function (o) { o.updateWorldMatrix(true, false); });
    var P = function (x, y) {   // interpolation entre quatre sommets : pas de saut d'un sommet à l'autre
      x = (x % (nc - 1) + nc - 1) % (nc - 1); y = Math.max(0, Math.min(nr - 1.001, y)); var x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, r = new T.Vector3(), w = new T.Vector3();
      [[x0, y0, (1 - fx) * (1 - fy)], [x0 + 1, y0, fx * (1 - fy)], [x0, y0 + 1, (1 - fx) * fy], [x0 + 1, y0 + 1, fx * fy]].forEach(function (z) { var id = z[1] * nc + z[0]; w.fromBufferAttribute(m.geometry.attributes.position, id); m.boneTransform(id, w); w.applyMatrix4(m.matrixWorld); r.addScaledVector(w, z[2]); });
      return r;
    };
    var o = P(i, j), nn = P(i + 1.5, j).sub(P(i - 1.5, j)).cross(P(i, j + 2).sub(P(i, j - 2))).normalize(), ce = new T.Vector3();
    for (var a = 0; a < 8; a++) ce.add(P(a / 8 * (nc - 1), j)); ce.divideScalar(8); if (nn.dot(o.clone().sub(ce)) < 0) nn.negate();
    return { p: o, n: nn };
  }
  // Muscles de l'épaule et du buste (zone: { ep: ["coiffe", ...], cote: "work" | "other" | "both" }) : taches sur le t-shirt, dans le repère debout, et manteau du bras
  var ZT = {   // face (1 devant, -1 derrière, 0 flanc), centre x (ou z sur le flanc), centre y, demi-largeur, demi-hauteur
    coiffe: [-1, 0.115, 0.405, 0.085, 0.09], trapezes: [-1, 0.055, 0.36, 0.065, 0.17], rhomboides: [-1, 0.055, 0.37, 0.055, 0.1], grand_dorsal: [-1, 0.125, 0.24, 0.085, 0.15],
    pectoraux: [1, 0.095, 0.385, 0.095, 0.08], abdominaux: [1, 0, 0.17, 0.085, 0.17], dentele: [0, 0.03, 0.3, 0.1, 0.11], obliques: [0, 0.03, 0.14, 0.11, 0.12], lombaires: [-1, 0, 0.095, 0.165, 0.16] };
  var ZB = {   // angle sur le bras (0 devant, 90 dehors, 180 derrière), demi-largeur, début et fin le long du bras (0 épaule, 1 coude)
    coiffe: [90, 230, -0.3, 0.42], deltoide_ant: [25, 62, -0.3, 0.55], deltoide_moy: [90, 150, -0.3, 0.55], deltoide_post: [155, 62, -0.3, 0.55], triceps: [180, 75, 0.3, 1], biceps: [0, 70, 0.3, 1] };
  function zoneCote(d, side, s) { var c = d.zone.cote || "work"; return c === "both" || (s === (side === "R" ? "R" : "L")) === (c !== "other"); }
  function poidsBras(ep, u, ph) {
    var w = 0; ep.forEach(function (m) { var z = ZB[m]; if (!z) return; var df = Math.abs(((ph - z[0]) % 360 + 540) % 360 - 180);
      w = Math.max(w, (1 - sstepA(z[1] * 0.7, z[1] * 1.1, df)) * sstepA(z[2], z[2] + 0.12, u) * (1 - sstepA(z[3] - 0.22, z[3], u)));
      if (m === "coiffe" || m.indexOf("deltoide") === 0) w = Math.max(w, 0.95 * sstepA(-0.3, -0.18, u) * (1 - sstepA(0.24, 0.5, u))); }); return w;   // tout le tour de l'épaule reste teinté : bras levé, le rouge se voit encore
  }
  function poidsTronc(d, side, x, y, z) {
    var w = 0, L = d.zone.ep; if (d.zone.haut) L = L.map(function (m) { return m === "trapezes" ? "haut" : m; }).concat(d.zone.haut === 2 ? ["trapezes"] : []);   // haut : 1 le haut du trapèze seul, 2 tout le trapèze
    L.forEach(function (m) { var q = m === "haut" ? [-1, 0.09, 0.49, 0.1, 0.09] : ZT[m]; if (!q || (q[0] && z * q[0] <= 0) || (!q[0] && Math.abs(x) < 0.1)) return;
      if (q[1] !== 0 || !q[0]) if (!zoneCote(d, side, x > 0 ? "L" : "R")) return;
      w = Math.max(w, 1 - sstepA(0.45, 1.05, Math.hypot(((q[0] ? Math.abs(x) : z) - q[1]) / q[3], (y - q[2]) / q[4]))); }); return w * 0.95;
  }
  // Bas du dos, en couleur sur le t-shirt (zone: { dos: true })
  // sansOurlet : à plat ventre, cuisses écartées, vu de dos, on verrait l'intérieur du t-shirt entre les jambes : on l'assombrit
  function dosPaint(d, side) {
    var ep = !!(d && d.zone && d.zone.ep), cle = ep ? d.zone.ep.join() + (d.zone.haut || "") + (d.zone.cote || "") + side : ""; if (ep && R.trunk.userData.cle === cle) return; R.trunk.userData.cle = cle;
    var S = R.trunk, sb = !!(d && d.sansOurlet), on = !!(sb || (d && d.zone && (d.zone.dos || ep))), g = S.geometry, b = S.userData.base, n = b.length / 3; if (!on && !S.userData.dos) return; S.userData.dos = on;
    if (!g.attributes.color) { g.setAttribute("color", new R.T.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); S.material[0].vertexColors = true; S.material[0].needsUpdate = true; }
    var c = g.attributes.color, hot = new R.T.Color(ep ? "#E8492A" : "#F0603A").convertSRGBToLinear();
    for (var i = 0; i < n; i++) {
      var x = b[i * 3], y = b[i * 3 + 1], z = b[i * 3 + 2];   // tache ovale, fondue sur les bords
      var w = ep ? poidsTronc(d, side, x, y, z) : on && !sb && z < 0 ? (1 - sstepA(0.3, 1, Math.hypot(x / 0.165, (y - 0.095) / (y > 0.095 ? 0.17 : 0.15)))) * 0.95 : 0;
      c.setXYZ(i, 1 - w * (1 - hot.r), 1 - w * (1 - hot.g), 1 - w * (1 - hot.b));
      if (sb && z > 0.03 && y < 0.15 && y > -0.02) c.setXYZ(i, 0.018, 0.022, 0.03);
    }
    c.needsUpdate = true;
  }
  // Cou (zone.cou : "devant", "derriere", "cote" ; "cote" seul suit le côté travaillé si zone.coteCou vaut "work" ou "other")
  function couPaint(d, side) {
    var Z = d && d.zone && d.zone.cou, N = R.neck; if (!N || (!Z && !N.userData.k)) return; N.userData.k = !!Z;
    var P = N.geometry.attributes.position, C = N.geometry.attributes.color, hot = new R.T.Color("#E4502E").convertSRGBToLinear(), sk = N.material.color, cc = d && d.zone && d.zone.coteCou, cs = !cc ? 0 : ((side === "R") !== (cc === "other") ? -1 : 1);
    for (var i = 0; i < P.count; i++) {
      var a = Math.atan2(P.getX(i), P.getZ(i)) / D2R, w = 0;
      if (Z) Z.forEach(function (m) { var df = m === "devant" ? Math.abs(a) : m === "derriere" ? 180 - Math.abs(a) : Math.abs(Math.abs(a) - 95); if (m === "cote" && cs && a * cs < 0) return; w = Math.max(w, 1 - sstepA(34, 72, df)); });
      w *= 0.8; C.setXYZ(i, 1 - w + w * hot.r / sk.r, 1 - w + w * hot.g / sk.g, 1 - w + w * hot.b / sk.b);
    }
    C.needsUpdate = true;
    var S = R.head.userData.peau; if (!S) return; var Q = S.geometry.attributes.position, V = S.geometry.attributes.color;   // le haut de la nuque, sous les cheveux, et derrière l'oreille
    for (i = 0; i < Q.count; i++) {
      var x = Q.getX(i), y = Q.getY(i), b = Math.atan2(x, Q.getZ(i)) / D2R, u = 0;
      if (Z) Z.forEach(function (m) { if (m === "devant" || (m === "cote" && cs && b * cs < 0)) return; var dg = m === "derriere" ? 180 - Math.abs(b) : Math.abs(Math.abs(b) - 118); u = Math.max(u, (1 - sstepA(m === "derriere" ? 34 : 12, m === "derriere" ? 62 : 32, dg)) * (1 - sstepA(-0.075, -0.035, y))); });
      u *= 0.8; V.setXYZ(i, 1 + u * 1.1, 1 - u * 0.45, 1 - u * 0.62);
    }
    V.needsUpdate = true;
  }
  function zonePaint(d, side) {
    couPaint(d, side);
    legPaint(d, side); dosPaint(d, side); var ep = d && d.zone && d.zone.ep;
    ["L", "R"].forEach(function (s) {
      var K = R.armsk && R.armsk[s]; if (!K) return;
      var on = ep ? zoneCote(d, side, s) : !!(d && d.zone && !d.zone.leg && !d.zone.dos && !d.zone.cou) && (d.zone.deux || s === (side === "R" ? "R" : "L")); if (!on && !K.k) return; K.k = on ? 1 : 0;
      var g = K.mesh.geometry, c = g.attributes.color, n = 29, rows = c.count / n, L = 0.035 + LEN.upper + LEN.fore - 0.005, hot = new R.T.Color(d && d.zone && d.zone.color || "#E4502E").convertSRGBToLinear(), sx = s === "L" ? 1 : -1;
      for (var j = 0; j < rows; j++) for (var i = 0; i < n; i++) {
        var q = j * n + i, u = (L * j / (rows - 1) - 0.035 - LEN.upper) / LEN.fore, w = 0;   // u : 0 au coude, 1 au poignet
        if (on && ep) w = 1.33 * poidsBras(ep, (L * j / (rows - 1) - 0.035) / LEN.upper, i / (n - 1) * 360 * sx);
        else if (on && u > -0.1 && u < 0.97) {
          var Z = d.zone, z0 = Z.from != null ? Z.from : 108, z1 = Z.to != null ? Z.to : 0, mid = z0 + (z1 - z0) * sstepA(0.05, 0.95, u), ph = i / (n - 1) * 360 * sx, df = Math.abs(((ph - mid) % 360 + 540) % 360 - 180);
          var half = 20 + 24 * Math.exp(-Math.pow((u - 0.3) / 0.25, 2)); half *= Z.w || 1;
          w = (1 - sstepA(half * 0.55, half * 1.25, df)) * (Z.debut ? sstepA(Z.debut - 0.12, Z.debut + 0.08, u) : sstepA(-0.1, 0.03, u)) *   // debut : le rouge ne commence que plus bas, vers le poignet
            (1 - sstepA(Z.end ? Z.end - 0.3 : 0.45, Z.end || 0.8, u));
        }
        for (var m = 0; m < 3; m++) c.array[q * 3 + m] = K.base[q * 3 + m] * (1 - 0.72 * w) + [hot.r, hot.g, hot.b][m] * 0.72 * w;
      }
      c.needsUpdate = true;
    });
  }
  /* Flèches de consigne en 3D : arc = trajet du poignet ; push = sens de l'effort. Elles suivent le bras et ne s'affichent que pendant leur étape. */
  var cueGroups = [];
  function cueBuild(d, side, pose) {
    cueGroups.forEach(function (g) { if (g.parent) g.parent.remove(g); g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }); cueGroups = [];
    if (!d || !d.cues || !pose) return;
    var T = R.T;
    d.cues.forEach(function (c) {
      if (!c.on || c.on.indexOf(pose) < 0) return;   // sans « on » : consigne parlée à un moment donné, pas une flèche
      var s = (c.arm === "other") !== (side === "R") ? "R" : "L", a = R.arms[s], sg = a.side, g = new T.Group();
      var mt = new T.MeshBasicMaterial({ color: new T.Color(c.color || "#2FD08A").convertSRGBToLinear(), transparent: true, opacity: 0.95, depthTest: false, toneMapped: false });
      var add = function (geo) { var o = new T.Mesh(geo, mt); o.renderOrder = 50; g.add(o); return o; }, up = new T.Vector3(0, 1, 0);
      if (c.type === "spin") {   // tour de l'avant-bras, en angles de rotation (roll)
        a.el.add(g); g.position.y = -LEN.fore - (c.y || 0.16);
        var rs = c.r || 0.1, Q = function (t) { t *= D2R * sg; return new T.Vector3(Math.sin(t + (c.off || 0) * D2R * sg) * rs, 0, Math.cos(t + (c.off || 0) * D2R * sg) * rs); }, ps = [], sn = c.to > c.from ? 1 : -1, en = c.to - sn * 14;
        for (var i1 = 0; i1 <= 24; i1++) ps.push(Q(c.from + (en - c.from) * i1 / 24));
        add(new T.TubeGeometry(new T.CatmullRomCurve3(ps), 40, 0.005, 10, false));
        var cs = add(new T.ConeGeometry(0.015, 0.032, 20)); cs.position.copy(Q(c.to - sn * 6)); cs.quaternion.setFromUnitVectors(up, Q(c.to).sub(Q(en)).normalize());
      } else if (c.type === "pousse") {   // effort contre un appui : la flèche pousse vers le point de contact, des ondes partent de la surface
        var sx1 = side === "R" ? -1 : 1, ln = c.len || 0.16, dc = c.dec || [0, 0, 0]; R.scene.add(g);
        var qd = new T.Quaternion().setFromUnitVectors(up, new T.Vector3(c.dir[0] * sx1, c.dir[1], c.dir[2]).normalize()), gf = new T.Group(), go = new T.Group();   // dec : la flèche est décalée pour ne pas cacher la main
        go.position.set(c.p[0] * sx1, c.p[1], c.p[2]); gf.position.set((c.p[0] + dc[0]) * sx1, c.p[1] + dc[1], c.p[2] + dc[2]); go.quaternion.copy(qd); gf.quaternion.copy(qd); g.add(gf); g.add(go);
        var fl = new T.Group(); gf.add(fl); var tige = add(new T.CylinderGeometry(0.015, 0.015, ln, 16)), pointe = add(new T.ConeGeometry(0.04, 0.07, 24)); fl.add(tige); fl.add(pointe); tige.position.y = -0.065 - ln / 2; pointe.position.y = -0.035;
        var ondes = [0, 1, 2].map(function () { var o = new T.Mesh(new T.TorusGeometry(0.05, 0.0035, 8, 40), mt.clone()); o.rotation.x = Math.PI / 2; o.renderOrder = 49; go.add(o); return o; });
        g.userData.anim = function (now) {
          var u = REDUCED ? 0.5 : now / 1100 % 1, v = 0.5 - 0.5 * Math.cos(u * Math.PI * 2); fl.position.y = -0.045 * (1 - v);
          ondes.forEach(function (o, i) { var w = (u + i / 3) % 1; o.scale.set(0.5 + 1.5 * w, 0.5 + 1.5 * w, 1); o.material.opacity = 0.85 * (1 - w); });
        };
        g.userData.anim(performance.now());
      } else if (c.type === "courbe") {   // flèche le long d'une courbe ; base "tete" : repère du buste, centré sur la tête, sinon repère du monde
        R.scene.add(g); var sc = side === "R" ? -1 : 1, cp = c.pts.map(function (q) { return new T.Vector3(q[0] * sc, q[1], q[2]); }), re = c.r || 0.007, gc = new T.Group(); g.add(gc);
        if (c.base === "tete") { R.spine.updateWorldMatrix(true, true); g.position.copy(R.head.getWorldPosition(new T.Vector3())); g.quaternion.copy(R.spine.getWorldQuaternion(new T.Quaternion())); }
        var cv = new T.CatmullRomCurve3(cp), dv = cv.getTangent(1).normalize(), bout2 = cp[cp.length - 1];
        gc.add(add(new T.TubeGeometry(cv, 40, re, 12, false))); var pc = add(new T.ConeGeometry(re * 2.9, re * 5.6, 24)); gc.add(pc); pc.position.copy(bout2).addScaledVector(dv, re * 2.2); pc.quaternion.setFromUnitVectors(up, dv);
        g.userData.anim = function (now) { var u = REDUCED ? 0 : 0.5 - 0.5 * Math.cos(now / 900 % 1 * Math.PI * 2); gc.position.copy(dv).multiplyScalar(re * 2.2 * u); };   // elle avance un peu dans le sens du geste
      } else if (c.type === "huit") {   // tracé devant le visage et point qui suit le nez
        R.scene.add(g); R.spine.updateWorldMatrix(true, true); var hp = [], mz = c.d || 0.27, bi = new T.Mesh(new T.SphereGeometry(0.017, 20, 14), new T.MeshBasicMaterial({ color: new T.Color("#FF7A2F").convertSRGBToLinear(), depthTest: false, transparent: true, toneMapped: false }));
        for (var ih = 0; ih < 96; ih++) { var th = ih / 96 * Math.PI * 2, fl2 = c.cou * Math.sin(2 * th) * D2R; hp.push(R.spine.localToWorld(new T.Vector3(0, 0, mz).applyEuler(new T.Euler(c.v * Math.sin(2 * th) * D2R, c.h * Math.sin(th) * D2R, 0)).add(new T.Vector3(0, 0.59 + 0.13 * Math.cos(fl2), 0.13 * Math.sin(fl2))))); }
        mt.opacity = 0.75; add(new T.TubeGeometry(new T.CatmullRomCurve3(hp, true), 160, 0.0045, 8, true)); bi.renderOrder = 51; g.add(bi);
        g.userData.anim = function () { R.head.localToWorld(bi.position.set(0, 0, mz)); };
      } else if (c.type === "cible") {   // point à fixer, et regard en pointillés quand les yeux sont ouverts
        R.scene.add(g); var ci = new T.Vector3(c.p[0], c.p[1], c.p[2]); [0.035, 0.07].forEach(function (rr) { add(new T.TorusGeometry(rr, 0.005, 10, 40)).position.copy(ci); }); add(new T.SphereGeometry(0.014, 18, 12)).position.copy(ci);
        var pp2 = (c.regard || []).indexOf(pose) < 0 ? [] : [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function () { return add(new T.SphereGeometry(0.007, 12, 8)); });
        g.userData.anim = function () { var nz = R.head.localToWorld(new T.Vector3(0, 0.02, 0.15)), dg = R.head.localToWorld(new T.Vector3(0, 0.02, 1.15)).sub(nz), lg = ci.distanceTo(nz) - 0.08; pp2.forEach(function (o, i) { o.position.copy(nz).addScaledVector(dg, lg * (i + 1) / 10); }); };
      } else if (c.type === "world") {
        R.scene.add(g); g.position.set(c.p[0] * (side === "R" ? -1 : 1), c.p[1], c.p[2]); g.quaternion.setFromUnitVectors(up, new T.Vector3(c.dir[0] * (side === "R" ? -1 : 1), c.dir[1], c.dir[2]).normalize());
        var wl = c.len || 0.1; add(new T.CylinderGeometry(0.0055, 0.0055, wl, 12)).position.y = wl / 2; add(new T.ConeGeometry(0.016, 0.034, 20)).position.y = wl + 0.015;
      } else if (c.type === "arc") {
        a.el.add(g); g.position.y = -LEN.fore; g.quaternion.setFromEuler(new T.Euler(0, (c.roll != null ? c.roll : -180) * D2R * sg, 0));
        var r = c.r || 0.17, P = function (t) { t *= D2R; return new T.Vector3((c.x || 0) * sg, -Math.cos(t) * r, -Math.sin(t) * r); }, pts = [], sgn = c.to > c.from ? 1 : -1, end = c.to - sgn * 7;
        for (var i = 0; i <= 24; i++) pts.push(P(c.from + (end - c.from) * i / 24));
        add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, 0.005, 10, false));
        var cone = add(new T.ConeGeometry(0.015, 0.032, 20)), dir = P(c.to).sub(P(end)).normalize(); cone.position.copy(P(c.to - sgn * 3)); cone.quaternion.setFromUnitVectors(up, dir);
      } else {
        a.hand.add(g); var v = new T.Vector3(c.dir[0] * sg, c.dir[1], c.dir[2]).normalize(), len = c.len || 0.08;
        g.position.set(c.p[0] * sg, c.p[1], c.p[2]); g.quaternion.setFromUnitVectors(up, v);
        add(new T.CylinderGeometry(0.0055, 0.0055, len, 12)).position.y = len / 2; add(new T.ConeGeometry(0.016, 0.034, 20)).position.y = len + 0.015;
      }
      cueGroups.push(g);
    });
  }
  // Un bras ou une jambe décrit par des angles d'un côté et par une cible de l'autre ne peut pas être
  // interpolé directement : on interpole alors les rotations des articulations (plus de saut d'une pose à l'autre).
  var LIMB_BONES = { L: ["hip", "knee", "ankle"], R: ["hip", "knee", "ankle"], LA: ["sh", "el"], RA: ["sh", "el"] };
  function boneOf(limb, b) { return limb.length === 2 ? R.arms[limb.charAt(0)][b] : R.legs[limb][b]; }
  function grab(limbs) { var o = {}; limbs.forEach(function (l) { o[l] = LIMB_BONES[l].map(function (b) { return boneOf(l, b).quaternion.clone(); }); }); return o; }
  function mismatch(a, b) {
    var out = [];
    ["L", "R"].forEach(function (s) { var fa = !!(a[s] && a[s].foot), fb = !!(b[s] && b[s].foot); if (fa !== fb) out.push(s); });
    ["LA", "RA"].forEach(function (s) { var ha = !!(a[s] && a[s].hand), hb = !!(b[s] && b[s].hand); if (ha !== hb) out.push(s); });
    return out;
  }
  function limbTween(from, to) {
    if (!R) return null;
    var list = mismatch(from, to); if (!list.length) return null;
    var f = grab(list), yF = R.pelvis.position.y;   // ce qui est affiché maintenant
    applyPose(to); var t = grab(list), yT = R.pelvis.position.y;   // la pose d'arrivée
    applyPose(from);
    // Bassin en « auto » aux deux bouts et une jambe qui change de mode (angles ↔ pied posé) : on interpole les hauteurs
    // déjà résolues des deux poses, sinon le bassin saute dès la première image (analyse de GPT, 19/12)
    var legs = list.filter(function (l) { return l.length === 1; });
    var auto = from.pelvis && to.pelvis && from.pelvis.p[1] === "auto" && to.pelvis.p[1] === "auto" && legs.length > 0;
    return { list: list, from: f, to: t, yFrom: auto ? yF : null, yTo: auto ? yT : null, legs: legs, mixed: legs.length > 0 };
  }
  // Position des doigts : charge tenue → prise d'haltère ; pancarte → poing ; main au sol → appui à plat ; sinon main ouverte
  var GRIP_KIND = { bottle: "haltere", dumbbell: "haltere", kettlebell: "poing", ball: "haltere" };
  // Surface sous la main : sol, ou face d'un mur / d'une marche toute proche → direction vers laquelle tourner la paume (monde), sinon null
  var SURF = ["wall", "wallBack", "wallSide", "step"];
  function handSurface(w) {
    var T = R.T;
    if (w.y < 0.09) return new T.Vector3(0, -1, 0);
    for (var i = 0; i < SURF.length; i++) {
      var m = R.props[SURF[i]]; if (!m || !m.visible || !m.geometry || !m.geometry.parameters) continue;
      var g = m.geometry.parameters, h = [g.width / 2, g.height / 2, g.depth / 2];
      m.updateMatrixWorld(true);
      var l = m.worldToLocal(w.clone()), c = [l.x, l.y, l.z], best = -1, gap = 0.11;
      for (var k = 0; k < 3; k++) {
        var out = Math.abs(c[k]) - h[k], inside = true;
        for (var j = 0; j < 3; j++) if (j !== k && Math.abs(c[j]) > h[j] + 0.05) inside = false;
        if (inside && out > -0.02 && out < gap) { gap = out; best = k; }
      }
      if (best >= 0) {
        var nl = new T.Vector3(); nl.setComponent(best, c[best] > 0 ? -1 : 1);
        return nl.transformDirection(m.matrixWorld);
      }
    }
    return null;
  }
  // Position des doigts : charge tenue → prise d'haltère ; pancarte → poing ; main posée → appui à plat ; sinon main ouverte
  var GRIP_KIND = { bottle: "haltere", dumbbell: "haltere", kettlebell: "poing", ball: "haltere" };
  function handGrips() {
    if (rigidBar(bandDef) || (bandDef && bandDef.support)) return;
    var T = R.T, w = new T.Vector3();
    ["L", "R"].forEach(function (s) {
      var a = R.arms[s]; if (!a.doigts) return;
      if (a.fing) return;   // doigts et objet déjà réglés par la pose
      if (a.handle.visible || (bandDef && bandDef.tool === "landmine" && s === landmineSide())) return;
      var g = "ouverte", tgt = null;
      if (a.load.visible) { var ks = a.load.userData.kinds; for (var k in ks) if (ks[k].visible) g = GRIP_KIND[k] || "haltere"; }
      else if (a.sign.visible || (bandDef && bandDef.poings)) g = "poing";
      else {
        a.hand.getWorldPosition(w);
        tgt = handSurface(w);
        // Main qui quitte le sol ou y revient (toucher d'épaule, ramper...) : la paume reste tournée vers le sol jusqu'à 20 cm (idée de GPT, rendue générale)
        if (!tgt && w.y < 0.205) tgt = new T.Vector3(0, -1, 0);
        if (tgt) g = "appui";
      }
      if (g !== a.grip) { a.grip = g; a.doigts.pose(g); }
      // bouteille plus épaisse que la poignée d'haltère : on l'écarte de la paume
      a.load.position.z = a.doigts.prise.z + (a.load.visible && a.load.userData.kinds.bottle.visible ? 0.018 : 0);
      if (!tgt) return;
      // main en appui : on tourne la main (rotation de l'avant-bras + extension du poignet) pour poser la paume (+Z) à plat
      var qe = new T.Quaternion(); a.el.getWorldQuaternion(qe);
      var v = tgt.clone().applyQuaternion(qe.invert()), sy = Math.max(-1, Math.min(1, v.x));
      var y1 = Math.asin(sy), y2 = Math.PI - y1, best = null;
      [y1, y2].forEach(function (y) {
        var cy = Math.cos(y); if (Math.abs(cy) < 1e-4) cy = 1e-4;
        var x = Math.atan2(-v.y / cy, v.z / cy), xd = x * 180 / Math.PI;
        var cost = Math.max(0, -95 - xd) + Math.max(0, xd - 30) + 0.2 * Math.abs(Math.atan2(Math.sin(y), Math.cos(y))) * 180 / Math.PI;
        if (!best || cost < best.c) best = { c: cost, x: Math.max(-95, Math.min(30, xd)) * Math.PI / 180, y: y };
      });
      var rest = a.hand.quaternion.clone();
      a.hand.rotation.set(best.x, best.y, 0);
      if (w.y > 0.095) a.hand.quaternion.slerp(rest, sstepA(0.095, 0.205, w.y));
      a.hand.updateMatrixWorld(true);
    });
  }
  // La kettlebell pend toujours vers le sol, quelle que soit la position du bras
  function hangKB() {
    var T = R.T;
    ["L", "R"].forEach(function (s) {
      var g = R.arms[s], kb = g.load.userData.kinds && g.load.userData.kinds.kettlebell;
      if (!kb || !g.load.visible || !kb.visible) return;
      if (bandDef && bandDef.envers) { kb.quaternion.set(0, 0, 0, 1); return; }   // tenue à l'envers : la boule reste au-dessus du poing
      g.el.updateMatrixWorld(true); var qk = new T.Quaternion(); g.load.getWorldQuaternion(qk);
      var py = new T.Quaternion(); (g.kbSp ? R.spine : R.pelvis).getWorldQuaternion(py); var e = new T.Euler().setFromQuaternion(py, "YXZ");
      var qy = new T.Quaternion().setFromEuler(new T.Euler(0, e.y, 0)); if (g.kbUp) qy.premultiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), g.kbUp));
      kb.quaternion.copy(qk.invert().multiply(qy));
    });
  }
  function blendLimbs(L, k) {
    L.list.forEach(function (l) {
      LIMB_BONES[l].forEach(function (b, i) { boneOf(l, b).quaternion.copy(L.from[l][i]).slerp(L.to[l][i], k); });
    });
    R.pelvis.updateMatrixWorld(true);
    hangKB();
    updateBands();
  }
  // Accélération et freinage doux (sinus) : moins de « temps mort » en haut et en bas qu'avec la courbe précédente,
  // le mouvement s'enchaîne d'une répétition à l'autre ; durée de chaque étape inchangée
  var easeInOut = function (x) { return 0.5 - 0.5 * Math.cos(Math.PI * x); };
  /* ── Mouvement plus naturel : les parties du corps ne partent pas toutes en même temps.
     Les bras arrivent un peu avant le bassin, la tête suit avec un léger retard. Les poses de départ
     et d'arrivée et la durée de chaque étape restent exactement les mêmes. ── */
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function overlap(p, tw, k) {
    var kA = easeInOut(clamp01(k / 0.86)), kH = easeInOut(clamp01((k - 0.08) / 0.92)), skip = tw.limbs ? tw.limbs.list : [];
    ["LA", "RA"].forEach(function (s) {
      var a = tw.from[s], b = tw.to[s];
      if (!a || !b || skip.indexOf(s) >= 0 || !!a.hand !== !!b.hand) return;
      p[s] = lerp(a, b, kA);
    });
    ["head", "headY", "headZ"].forEach(function (h) { if (h in tw.from || h in tw.to) p[h] = lerp(tw.from[h] || 0, tw.to[h] || 0, kH); });
  }
  /* Debout, immobile ou presque : léger transfert du poids d'un pied sur l'autre (les pieds restent plantés au sol) */
  function sway(p, now) {
    if (!p || p.jumpAt != null || !p.pelvis || !p.L || !p.R || !p.L.foot || !p.R.foot) return p;
    var r = p.pelvis.r, y = p.pelvis.p[1];
    if (Math.abs(r[0]) > 20 || Math.abs(r[2]) > 20 || (y !== "auto" && y < 0.85)) return p;   // seulement debout
    if (tween && tween.to !== tween.from && Math.abs(withY(tween.to).pelvis.p[1] - withY(tween.from).pelvis.p[1]) > 0.02) return p;   // pas pendant une montée ou une descente
    var t = now / 1000, w = Math.sin(t * Math.PI * 2 / 5.5);
    var q = {}; for (var key in p) q[key] = p[key];
    q.pelvis = { p: [p.pelvis.p[0] + w * 0.007, y, p.pelvis.p[2]], r: [r[0], r[1], r[2] - w * 1.1], dy: p.pelvis.dy };
    q.spine = [(p.spine || [0, 0, 0])[0], (p.spine || [0, 0, 0])[1] + w * 1.0, (p.spine || [0, 0, 0])[2]];
    return q;
  }

  /* ── Vie : respiration (épaules et poitrine), petits mouvements de tête, regard qui se déplace ;
     ajoutés par-dessus la pose de l'exercice, assez discrets pour ne jamais changer le mouvement montré ── */
  var REDUCED = false; try { REDUCED = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  function lifeTick(now) {
    if (REDUCED || !R.spine || !R.head) return;
    var t = now / 1000, br = Math.sin(t * Math.PI * 2 / 4.2), F = R.face, talk = F ? F.open : 0;
    R.spine.rotation.x += br * 0.006;
    if (R.shirt) R.shirt.scale.x = 1 + br * 0.008;
    var calm = 1 - Math.min(1, talk * 2) * 0.6;   // quand il parle, il regarde davantage vers nous
    R.head.rotation.y += (Math.sin(t * 0.37) * 0.045 + Math.sin(t * 0.91) * 0.015) * calm;
    R.head.rotation.x += Math.sin(t * 0.53 + 1) * 0.02 * calm - talk * 0.03;
    if (F && F.eyes) {
      if (!F.gazeAt || now > F.gazeAt) { F.gx = (Math.random() - 0.5) * 0.006 * calm; F.gy = (Math.random() - 0.5) * 0.003 * calm; F.gazeAt = now + 1200 + Math.random() * 2800; }
      F.ex = (F.ex || 0) + ((F.gx || 0) - (F.ex || 0)) * 0.35; F.ey = (F.ey || 0) + ((F.gy || 0) - (F.ey || 0)) * 0.35;
      F.eyes.forEach(function (e, i) { e.position.x = (i ? 1 : -1) * 0.04 + F.ex; e.position.y = 0.018 + F.ey; });
    }
    if (R.contact && R.pelvis) {
      var p = new R.T.Vector3(); R.pelvis.getWorldPosition(p);
      R.contact.position.x = p.x; R.contact.position.z = p.z;
      var hh = Math.max(0, Math.min(1, p.y / 1.0)); R.contact.scale.setScalar(0.8 + 0.5 * (1 - hh)); R.contact.material.opacity = 0.55 + 0.45 * (1 - Math.abs(hh - 0.95));
    }
  }
  /* ── Visage : clignements, sourire, sourcils, bouche synchronisée sur la voix ── */
  function faceTick(now) {
    var F = R.face; if (!F) return;
    if (F.until && now > F.until) { F.goal = { smile: 0.35, brow: 0, frown: 0 }; F.until = 0; }
    var k = 0.12; F.smile += (F.goal.smile - F.smile) * k; F.brow += (F.goal.brow - F.brow) * k; F.frown += (F.goal.frown - F.frown) * k;
    // clignement toutes les 2,5 à 6 secondes (parfois double), 130 ms
    if (!F.blinkAt) F.blinkAt = now + 1500 + Math.random() * 3000;
    if (now > F.blinkAt) { F.blink = now; F.blinkAt = now + 2500 + Math.random() * 3500; if (Math.random() < 0.15) F.blinkAt = now + 260; }
    var bk = F.blink && now - F.blink < 130 ? Math.sin((now - F.blink) / 130 * Math.PI) : 0;
    if (R.yeux) bk = Math.max(bk, R.yeux);   // pose yeux fermés (p.yeux : 0 ouverts, 1 fermés)
    F.eyes.forEach(function (e) { e.scale.y = 1 - 0.85 * bk; });
    F.brows.forEach(function (b) { var sd = b.userData.side; b.position.y = 0.047 + F.brow * 0.007 - F.frown * 0.003; b.rotation.z = sd * (-0.12 + F.frown * 0.3 - F.brow * 0.08); });
    // ouverture de la bouche : niveau de la voix (lissé), sinon un mouvement de syllabes si la voix du téléphone parle
    var lv = 0;
    try { lv = typeof window.kfVoiceLevel === "function" ? window.kfVoiceLevel() : 0; } catch (e) {}
    if (!lv && window.speechSynthesis && speechSynthesis.speaking) lv = 0.25 + 0.25 * Math.abs(Math.sin(now / 95)) * (0.6 + 0.4 * Math.sin(now / 410));
    if (!lv && F.goal.breath) lv = F.goal.breath * (0.85 + 0.15 * Math.sin(now / 170));
    F.open += (Math.min(1, lv) - F.open) * (lv > F.open ? 0.55 : 0.3);
    var o = F.open, sm = F.smile * (1 - o * 0.6);
    F.inner.scale.y = 0.05 + o * 0.85; F.inner.position.y = -0.003 - o * 0.0055;
    F.lipD.position.y = -0.002 - o * 0.0125; F.lipU.position.y = o * 0.0015;
    F.teeth.visible = o > 0.18; F.teeth.position.y = -0.0012 - o * 0.001;
    F.corners.forEach(function (c) { var sd = c.userData.side; c.rotation.z = sd * sm * 0.55; c.position.y = sm * 0.0026 - o * 0.0045; c.position.x = sd * (0.0135 + sm * 0.0008 - o * 0.002); });
  }
  // Expression du moment : « joie » (grand sourire, sourcils levés), « attention » (sourcils froncés), « neutre »
  function faceSet(kind, ms) {
    if (!R || !R.face) return;
    var G = { effort: { smile: 0.02, brow: -0.12, frown: 0.48, breath: 0.17 }, joie: { smile: 1, brow: 1, frown: 0 }, attention: { smile: 0, brow: 0, frown: 1 }, surpris: { smile: 0.2, brow: 1.4, frown: 0 }, neutre: { smile: 0.35, brow: 0, frown: 0 } }[kind] || null;
    if (!G) return; R.face.goal = G; R.face.until = ms ? performance.now() + ms : 0;
  }
  var lastW = 0, lastH = 0;
  function frame(now) {
    if (lostGL) { rebuild(); return; }
    raf = requestAnimationFrame(frame);
    // le cadre a changé de taille (clavier ouvert, rotation…) : on recale l'image pour ne pas écraser l'avatar
    var cw = R.canvas.clientWidth, ch = R.canvas.clientHeight;
    // (on vérifie aussi la taille réelle de l'image : une vignette prise entre-temps ne doit jamais laisser Yass étiré)
    if (cw && ch && (cw !== lastW || ch !== lastH || R.canvas.width !== Math.floor(cw * R.renderer.getPixelRatio()) || R.canvas.height !== Math.floor(ch * R.renderer.getPixelRatio()))) { lastW = cw; lastH = ch; resize(); }
    if (tween) {
      var time = tween.clock ? tween.clock() : paused ? frozenAt : now;
      var k = Math.max(0, Math.min(1, (time - tween.start) / tween.dur)); // borné : pas d'extrapolation au-delà des poses
      tween.kNow = easeInOut(k);
      current = blend(tween.from, tween.to, tween.kNow, def, k);
      if (tween.limbs && tween.limbs.mixed) {
        // la jambe qui change de mode est menée par blendLimbs : elle ne contraint plus le bassin pendant le trajet
        if (tween.limbs.yFrom != null) current.pelvis.p[1] = tween.limbs.yFrom + (tween.limbs.yTo - tween.limbs.yFrom) * tween.kNow;
        tween.limbs.legs.forEach(function (l) { current[l] = { ang: [0, 0, 0, 0, 0] }; });
      }
      if (!REDUCED && k < 1 && current.jumpAt == null && !surArc(def, tween.from, tween.to)) overlap(current, tween, k);
      if (k >= 1) { current = tween.to; tween.kNow = 1; if (tween.limbs) { applyPose(current); } tween = null; }
    }
    applyPose(REDUCED ? current : sway(current, now));
    if (tween && tween.limbs) blendLimbs(tween.limbs, tween.kNow);
    var v = R.view;
    v.yaw += (v.yawGoal - v.yaw) * 0.12;
    v.zoom += (v.zoomGoal - v.zoom) * 0.18;
    placeCamera(def, v.yaw, v.zoom);
    rollSpin();
    lifeTick(now);
    faceTick(now);
    cueGroups.forEach(function (g) { if (g.userData.anim) g.userData.anim(now); });
    if (R.signOn) orientSigns(v.yaw);
    if (axesOn) updateAxes();
    handGrips();
    if (ANAT.mode === "muscles" && ANAT.lightGoal != null && ANAT.lightShown != null && Math.abs(ANAT.lightGoal - ANAT.lightShown) > 0.03 && (frameN = (frameN + 1) % 2) === 0)
      anatLight(ANAT.lightShown + (ANAT.lightGoal - ANAT.lightShown) * 0.35);
    if (ANAT.mode) anatUpdate();
    R.studio(!ANAT.mode && host ? host.closest(".v2-stage") : null);
    draw();
    if (def.inset && !ANAT.mode) insetView(v); else if (R.insetEl && R.insetEl.parentNode) R.insetEl.parentNode.removeChild(R.insetEl);   // vue muscles ou squelette : place au crédit anatomie
    if (anglesOn) drawAngles();
  }

  /* ── Pancartes Vrai / Faux : toujours droites, tournées vers la caméra ; celle mise en avant grossit et se colore ── */
  var SIGN_TEX = {};
  function signTex(k, on) {
    var key = k + (on ? 1 : 0); if (SIGN_TEX[key]) return SIGN_TEX[key];
    var c = document.createElement("canvas"); c.width = 360; c.height = 240; var g = c.getContext("2d");
    var col = k === "V" ? "#12A586" : "#E5484D";
    g.fillStyle = on ? col : "#FFFFFF"; g.strokeStyle = col; g.lineWidth = 16;
    var r = 34, w = 360, h = 240, x = 8, y = 8, W = w - 16, H = h - 16;
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + W, y, x + W, y + H, r); g.arcTo(x + W, y + H, x, y + H, r); g.arcTo(x, y + H, x, y, r); g.arcTo(x, y, x + W, y, r); g.closePath(); g.fill(); g.stroke();
    var ink = on ? "#FFFFFF" : col; g.strokeStyle = ink; g.lineWidth = 20; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath();
    if (k === "V") { g.moveTo(140, 92); g.lineTo(172, 122); g.lineTo(226, 62); } else { g.moveTo(150, 56); g.lineTo(210, 116); g.moveTo(210, 56); g.lineTo(150, 116); }
    g.stroke();
    g.fillStyle = ink; g.font = "800 66px Bricolage, Figtree, system-ui, sans-serif"; g.textAlign = "center"; g.fillText(k === "V" ? "VRAI" : "FAUX", 180, 202);
    var t = new R.T.CanvasTexture(c); t.anisotropy = 4; if (R.T.sRGBEncoding) t.encoding = R.T.sRGBEncoding; SIGN_TEX[key] = t; return t;
  }
  function orientSigns(yaw) {
    var T = R.T, q = new T.Quaternion(), qy = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), yaw);
    ["L", "R"].forEach(function (s) {
      var a = R.arms[s]; if (!a.sign.visible) return;
      a.sign.parent.getWorldQuaternion(q); a.sign.quaternion.copy(q.invert().multiply(qy));
      var goal = a.hi ? 1.15 : 0.8; a.sc = (a.sc || goal) + (goal - (a.sc || goal)) * 0.25; a.board.scale.set(a.sc, a.sc, 1);
      a.board.position.y = 0.05 + 0.09 * a.sc;
    });
  }
  /* ── Vrais angles mesurés sur l'avatar, dessinés par-dessus (arcs + valeurs) ── */
  var anglesOn = (function () { try { return localStorage.getItem("kf-angles") === "1"; } catch (e) { return false; } })(), angleSvg = null, angleJoints = [];
  var JOINT_LABEL = { hip: "Hanche", knee: "Genou", elbow: "Coude", shoulder: "Épaule" };
  function jointGeo(side) {
    var T = R.T, w = function (g) { var v = new T.Vector3(); g.getWorldPosition(v); return v; };
    var q = new T.Quaternion(); R.spine.getWorldQuaternion(q);
    var up = new T.Vector3(0, 1, 0).applyQuaternion(q);
    var g = R.legs[side], a = R.arms[side];
    var H = w(g.hip), K = w(g.knee), A = w(g.ankle), S = w(a.sh), E = w(a.el);
    var hq = new T.Quaternion(); a.el.getWorldQuaternion(hq);
    var Hn = new T.Vector3(0, -LEN.fore, 0).applyQuaternion(hq).add(E);
    var Up = H.clone().add(up.clone().multiplyScalar(0.35)); // repère du tronc au-dessus de la hanche
    var Dn = S.clone().add(up.clone().multiplyScalar(-0.35)); // repère du tronc sous l'épaule
    var deg = function (a1, b1) { return Math.round(a1.angleTo(b1) * 180 / Math.PI); };
    return {
      hip: { o: H, a: Up, b: K, v: 180 - deg(Up.clone().sub(H), K.clone().sub(H)) },
      knee: { o: K, a: H, b: A, v: 180 - deg(H.clone().sub(K), A.clone().sub(K)) },
      shoulder: { o: S, a: Dn, b: E, v: deg(Dn.clone().sub(S), E.clone().sub(S)) },
      elbow: { o: E, a: S, b: Hn, v: 180 - deg(S.clone().sub(E), Hn.clone().sub(E)) }
    };
  }
  function pickJoints(d) { // articulations qui bougent vraiment dans l'exercice (amplitude ≥ 25°)
    var names = Object.keys(d.poses), min = {}, max = {};
    if (d.easyUntil) { var useK = curWeek() <= d.easyUntil; names = names.filter(function (n) { var k = /K$/.test(n) && d.poses[n.slice(0, -1)]; return useK ? (k || !d.poses[n + "K"]) : !k; }); }
    names.forEach(function (n) {
      if (!d.poses[n] || !d.poses[n].pelvis) return;
      applyPose(d.poses[n]); R.pelvis.updateMatrixWorld(true);
      ["L", "R"].forEach(function (sd) { var j = jointGeo(sd); for (var k in j) { var key = k + sd; min[key] = Math.min(min[key] == null ? 999 : min[key], j[k].v); max[key] = Math.max(max[key] == null ? -999 : max[key], j[k].v); } });
    });
    if (current) applyPose(current);
    var range = function (k) { return Math.max(max[k + "L"] - min[k + "L"], max[k + "R"] - min[k + "R"]); }; // amplitude d'un même côté
    return ["hip", "knee", "shoulder", "elbow"].filter(function (k) { return range(k) >= 25; })
      .sort(function (x, y) { return range(y) - range(x); }).slice(0, 2); // les 2 qui bougent le plus
  }
  function drawAngles() {
    if (!angleSvg || !host) return;
    var W = R.canvas.clientWidth, Hh = R.canvas.clientHeight; if (!W) return;
    R.pelvis.updateMatrixWorld(true); R.camera.updateMatrixWorld(true);
    var pr = function (v) { var c = v.clone().project(R.camera); return [(c.x + 1) / 2 * W, (1 - c.y) / 2 * Hh, c.z]; };
    var gL = jointGeo("L"), gR = jointGeo("R");
    var html = "", placed = [];
    angleJoints.forEach(function (k) {
      var jL = gL[k], jR = gR[k], j = pr(jL.o)[2] <= pr(jR.o)[2] ? jL : jR; // côté le plus proche de la caméra
      var o = pr(j.o), a = pr(j.a), b = pr(j.b), r = 26;
      var a1 = Math.atan2(a[1] - o[1], a[0] - o[0]), a2 = Math.atan2(b[1] - o[1], b[0] - o[0]);
      var d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      var p1 = [o[0] + r * Math.cos(a1), o[1] + r * Math.sin(a1)], p2 = [o[0] + r * Math.cos(a1 + d), o[1] + r * Math.sin(a1 + d)];
      if (Math.abs(j.v) < 12) return; // articulation quasi tendue : rien à montrer
      var mid = a1 + d / 2, lx = o[0] + (r + 34) * Math.cos(mid), ly = o[1] + (r + 34) * Math.sin(mid);
      placed.forEach(function (q) { if (Math.abs(q[0] - lx) < 70 && Math.abs(q[1] - ly) < 18) ly = q[1] + (ly >= q[1] ? 18 : -18); });
      placed.push([lx, ly]);
      html += "<line x1='" + o[0] + "' y1='" + o[1] + "' x2='" + a[0] + "' y2='" + a[1] + "' class='ka-seg'/><line x1='" + o[0] + "' y1='" + o[1] + "' x2='" + b[0] + "' y2='" + b[1] + "' class='ka-seg'/>" +
        "<path d='M" + p1[0] + " " + p1[1] + " A" + r + " " + r + " 0 0 " + (d > 0 ? 1 : 0) + " " + p2[0] + " " + p2[1] + "' class='ka-arc'/>" +
        "<circle cx='" + o[0] + "' cy='" + o[1] + "' r='4' class='ka-dot'/>" +
        "<text x='" + lx + "' y='" + ly + "' class='ka-txt'>" + JOINT_LABEL[k] + " " + Math.max(0, Math.round(j.v)) + "°</text>";
    });
    angleSvg.setAttribute("viewBox", "0 0 " + W + " " + Hh);
    angleSvg.innerHTML = html;
  }
  function attachAngleSvg() {
    if (!host) return;
    if (!angleSvg) {
      angleSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      angleSvg.setAttribute("class", "ka-angles"); angleSvg.setAttribute("aria-hidden", "true");
      var st = document.createElement("style");
      st.textContent = ".ka-host{position:relative}.ka-angles{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible}" +
        ".ka-seg{stroke:rgba(255,255,255,.55);stroke-width:2;stroke-dasharray:4 4}.ka-arc{fill:none;stroke:#FFC56B;stroke-width:3}.ka-dot{fill:#FFC56B}" +
        ".ka-txt{fill:#fff;font:700 13px system-ui,sans-serif;text-anchor:middle;dominant-baseline:middle;paint-order:stroke;stroke:rgba(0,0,0,.65);stroke-width:4px}";
      document.head.appendChild(st);
    }
    host.classList.add("ka-host");
    if (angleSvg.parentNode !== host) host.appendChild(angleSvg);
    angleSvg.style.display = anglesOn ? "" : "none";
  }
  function clampZ(z) { return Math.max(0.7, Math.min(2.6, z)); }   // zoom : de un peu plus loin à 2,6 × plus près
  // Cadrage automatique : sur toutes les poses de l'exercice, la tête reste sous les onglets, les pieds au-dessus
  // de l'étiquette et les mains dans l'image. On décale ou recule la caméra juste ce qu'il faut (les vues rapprochées ne changent pas).
  function cadrer(d) {
    if (!R || d.cadre) return;
    var c = d.camera || {}; d.cadre = { y: 0, k: 1 };
    if (c.keep || (c.dist || 4.1) < 2.9) return;
    var T = R.T, cam = new T.PerspectiveCamera(32, 1.05, 0.1, 50), noms = {}, pts = [], yaw = c.yaw != null ? c.yaw : 0.6;
    noms[startPose(d)] = 1; if (d.thumb) noms[d.thumb] = 1; (d.steps || []).forEach(function (s) { if (s.pose) noms[s.pose] = 1; });
    for (var n in noms) {
      if (!d.poses[n]) continue;
      applyPose(d.poses[n]); R.pelvis.updateMatrixWorld(true);
      var pt = function (g, y, z, dy, tete) { var v = g.localToWorld(new T.Vector3(0, y, z)); v.y += dy; pts.push({ v: v, t: tete }); };
      pt(R.head, 0.12, 0, d.tool === "book" ? 0.2 : 0.13, true);
      ["L", "R"].forEach(function (s) { pt(R.legs[s].ankle, -0.09, -0.06, 0); pt(R.legs[s].toe, -0.012, 0.075, 0); pt(R.arms[s].hand, -0.08, 0, 0.03); });
    }
    var pieds = null;
    for (var i = 0; i < 40; i++) {
      placeCamera(d, yaw, 1, cam); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
      var haut = -9, bas = 9, large = 0;   // haut : dépassement en haut ; bas : le point le plus bas
      pts.forEach(function (q) { var w = q.v.clone().project(cam); haut = Math.max(haut, w.y - (q.t ? 0.74 : 0.95)); bas = Math.min(bas, w.y); large = Math.max(large, Math.abs(w.x)); });
      if (pieds == null) pieds = bas > -0.95;   // vue du haut du corps : on ne cherche pas les pieds
      var sous = pieds ? Math.max(0, -0.73 - bas) : 0, trop = Math.max(0, haut), place = pieds ? bas + 0.73 : 0.3, f = 0.2867 * (c.dist || 4.1) * d.cadre.k;
      if (trop > 0.01 && place >= trop) d.cadre.y += trop * f;
      else if (sous > 0.01 && -haut >= sous) d.cadre.y -= sous * f;
      else if ((trop > 0.01 || sous > 0.01 || (large > 0.98 && large < 1.3)) && d.cadre.k < 1.25) d.cadre.k *= 1.02;
      else break;
    }
  }
  function placeCamera(d0, yaw, zoom, cam) {
    var c = d0.camera || {};
    var d = (c.dist || 4.1) / (zoom || 1), pitch = c.pitch || 0.15, ty = c.ty != null ? c.ty : 0.88, tz = c.tz || 0, tx = (c.tx || 0) * (curSideSign || 1);
    // Debout sur une marche, Yass est 20 cm plus haut : on remonte et on recule un peu la caméra pour garder la tête sous les onglets
    if (d0.props && d0.props.indexOf("step") >= 0 && !c.keep) { ty = Math.max(ty, 0.98); d = Math.max(c.dist || 4.1, 4.4) / (zoom || 1); }
    if (d0.cadre) { ty += d0.cadre.y; d *= d0.cadre.k; }
    cam = cam || R.camera;
    cam.position.set(tx + d * Math.sin(yaw) * Math.cos(pitch), ty + d * Math.sin(pitch), tz + d * Math.cos(yaw) * Math.cos(pitch));
    cam.lookAt(tx, ty, tz);
  }
  /* ── Accessoires de la main : serviette tordue, enrouleur, kettlebell à deux mains, seau de riz, élastique autour des doigts ── */
  var HT = null;
  function handTools() {
    var T = R.T, h = bandDef && (bandDef.handTool || (bandDef.gymball ? "gym" : bandDef.montant ? "montant" : bandDef.patin ? "patin" : bandDef.cale ? "cale" : null)); if (!h && !HT) return;
    if (!HT) {
      HT = {}; var std = function (c, r, m, o) { return new T.MeshStandardMaterial(Object.assign({ color: new T.Color(c).convertSRGBToLinear(), roughness: r, metalness: m || 0 }, o || {})); };
      var grp = function (k) { var g = new T.Group(); g.visible = false; R.scene.add(g); return (HT[k] = g); }, mk = function (geo, mat, p) { var m = new T.Mesh(geo, mat); m.castShadow = true; p.add(m); return m; };
      var ro = grp("roller"), bar = mk(new T.CylinderGeometry(0.0145, 0.0145, 0.46, 20), std("#2B3550", 0.5), ro); bar.rotation.z = Math.PI / 2;
      [-1, 1].forEach(function (k) { var e = mk(new T.CylinderGeometry(0.0155, 0.0155, 0.012, 20), std("#7FD9C4", 0.5), ro); e.rotation.z = Math.PI / 2; e.position.x = 0.23 * k; });
      var axe = ro.userData.axe = new T.Group(); ro.add(axe);   // tout ce qui tourne avec les mains
      [0, 1, 2].forEach(function (i) { var a = i * Math.PI * 2 / 3; [-1, 1].forEach(function (k) { var b = mk(new T.BoxGeometry(0.19, 0.003, 0.0075), std(i ? "#5B7BE0" : "#7FD9C4", 0.5), axe); b.position.set(k * 0.13, Math.cos(a) * 0.0145, Math.sin(a) * 0.0145); b.rotation.x = a; }); });
      ro.userData.tours = []; for (var it = 0; it < 7; it++) { var to = mk(new T.TorusGeometry(0.0175, 0.0032, 8, 26), std("#E8E2D2", 0.9), ro); to.rotation.y = Math.PI / 2; to.position.x = -0.018 + it * 0.006; ro.userData.tours.push(to); }
      ro.userData.cord = mk(new T.CylinderGeometry(0.003, 0.003, 1, 8), std("#E8E2D2", 0.9), ro);
      ro.userData.w = new T.Group(); ro.add(ro.userData.w); var dk = std("#26304A", 0.55, 0.2);
      [0, 1].forEach(function (i) { var p = mk(new T.CylinderGeometry(0.06, 0.06, 0.022, 28), dk, ro.userData.w); p.position.y = -0.02 - 0.025 * i; });
      mk(new T.CylinderGeometry(0.03, 0.03, 0.05, 24), std("#7FD9C4", 0.5), ro.userData.w).position.y = -0.033;
      var kb = grp("bell"), H = [[-0.055, -0.125], [-0.057, -0.06], [-0.055, 0.035], [-0.035, 0.058], [0.035, 0.058], [0.055, 0.035], [0.057, -0.06], [0.055, -0.125]];
      mk(new T.TubeGeometry(new T.CatmullRomCurve3(H.map(function (p) { return new T.Vector3(p[0], p[1], 0); }), false, "catmullrom", 0.3), 60, 0.0125, 14, false), dk, kb);
      var bl = mk(new T.SphereGeometry(0.078, 32, 22), dk, kb); bl.position.y = -0.18; bl.scale.y = 0.92; var bd = mk(new T.CylinderGeometry(0.03, 0.03, 0.01, 28), std("#7FD9C4", 0.5), kb); bd.rotation.x = Math.PI / 2; bd.position.set(0, -0.18, 0.075);
      var bu = grp("bucket"), wall = std("#5B7BE0", 0.35, 0, { transparent: true, opacity: 0.26, side: T.DoubleSide, depthWrite: false });
      mk(new T.CylinderGeometry(0.145, 0.12, 0.23, 44, 1, true), wall, bu).position.y = 0.115; var rm = mk(new T.TorusGeometry(0.146, 0.006, 10, 48), std("#5B7BE0", 0.4), bu); rm.rotation.x = Math.PI / 2; rm.position.y = 0.23;
      mk(new T.CylinderGeometry(0.12, 0.12, 0.008, 40), std("#5B7BE0", 0.4), bu).position.y = 0.004;
      mk(new T.CylinderGeometry(0.139, 0.119, 0.17, 44), std("#F3E9CF", 0.9, 0, { transparent: true, opacity: 0.2, depthWrite: false }), bu).position.y = 0.093;
      var gr = new T.InstancedMesh(new T.SphereGeometry(0.0034, 6, 5), std("#FBF3DD", 0.8), 900), mt = new T.Matrix4(), q = new T.Quaternion(), sd = 7, rnd = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      for (var i = 0; i < 900; i++) { var top = i < 520, r = Math.sqrt(rnd()) * 0.134, a = rnd() * 6.283; if (!top) r = 0.118 + rnd() * 0.012; q.setFromEuler(new T.Euler(rnd() * 3, rnd() * 3, rnd() * 3)); mt.compose(new T.Vector3(Math.cos(a) * r, top ? 0.176 + rnd() * 0.006 : 0.012 + rnd() * 0.16, Math.sin(a) * r), q, new T.Vector3(0.8, 1.9, 0.8)); gr.setMatrixAt(i, mt); }
      bu.add(gr);
      var gy = grp("gym"); mk(new T.SphereGeometry(GYM.r, 48, 32), std("#3E6BE0", 0.42), gy);
      [0.2, 0.42, -0.2, -0.42, 0].forEach(function (k) { var t = mk(new T.TorusGeometry(Math.sqrt(GYM.r * GYM.r - Math.pow(k * GYM.r, 2)), 0.0032, 8, 64), std("#7FD9C4", 0.5), gy); t.rotation.y = Math.PI / 2; t.position.x = k * GYM.r; });
      [0, 1, 2].forEach(function (i) { var t = mk(new T.TorusGeometry(GYM.r, 0.002, 6, 64), std("#DCE7FF", 0.5), gy); t.rotation.x = i * Math.PI / 3; });
      var ca = grp("cale"), fer = std("#33508A", 0.4), bo = mk(new T.CylinderGeometry(0.046, 0.046, 0.44, 24), std("#3F63B8", 0.75), ca); bo.rotation.z = Math.PI / 2; bo.position.y = 0.176;
      [-1, 1].forEach(function (k) {
        var e = mk(new T.CylinderGeometry(0.048, 0.048, 0.012, 24), std("#22366B", 0.6), ca); e.rotation.z = Math.PI / 2; e.position.set(k * 0.225, 0.176, 0);
        mk(new T.BoxGeometry(0.03, 0.2, 0.03), fer, ca).position.set(k * 0.262, 0.1, 0); mk(new T.BoxGeometry(0.05, 0.022, 0.26), fer, ca).position.set(k * 0.262, 0.011, 0);
        var ax = mk(new T.CylinderGeometry(0.012, 0.012, 0.05, 12), fer, ca); ax.rotation.z = Math.PI / 2; ax.position.set(k * 0.245, 0.176, 0);
      });
      var mo = grp("montant"), ch = std("#D8B07A", 0.6); mk(new T.BoxGeometry(0.11, 2.05, 0.1), ch, mo).position.y = 1.025; [-1, 1].forEach(function (k) { var l = mk(new T.BoxGeometry(0.018, 2.05, 0.13), std("#C99B62", 0.6), mo); l.position.set(k * 0.058, 1.025, 0.012); });
      var pa = grp("patin"); mk(new T.CylinderGeometry(0.085, 0.09, 0.009, 40), std("#2BB99B", 0.45), pa).position.y = 0.0045; var pr = mk(new T.TorusGeometry(0.086, 0.003, 8, 40), std("#26304A", 0.6), pa); pr.rotation.x = Math.PI / 2; pr.position.y = 0.007;
      var mi0 = grp("miroir"), cad = std("#26304A", 0.5), gl = mk(new T.BoxGeometry(0.004, 0.36, 0.44), std("#BFE3F7", 0.05, 0.1, { transparent: true, opacity: 0.4, depthWrite: false }), mi0); gl.castShadow = false; gl.position.y = 0.2;   // vu du côté sain, on voit l'autre main à la place exacte du reflet
      [-1, 1].forEach(function (k) { mk(new T.BoxGeometry(0.016, 0.38, 0.014), cad, mi0).position.set(0, 0.2, k * 0.225); mk(new T.BoxGeometry(0.016, 0.014, 0.464), cad, mi0).position.set(0, 0.2 + k * 0.185, 0); mk(new T.BoxGeometry(0.13, 0.014, 0.03), cad, mi0).position.set(0, 0.007, k * 0.18); });
      var pt0 = grp("pate"); HT.boulette = mk(new T.SphereGeometry(1, 28, 20), std("#F2784B", 0.7), pt0);
      var bo0 = grp("bocal"); mk(new T.CylinderGeometry(0.034, 0.036, 0.105, 36), std("#BFE3F7", 0.08, 0, { transparent: true, opacity: 0.45, depthWrite: false }), bo0).position.y = 0.0525; mk(new T.CylinderGeometry(0.031, 0.033, 0.07, 32), std("#E4502E", 0.6), bo0).position.y = 0.037;
      var cv = HT.couvercle = new T.Group(); bo0.add(cv); cv.position.y = 0.114; mk(new T.CylinderGeometry(0.038, 0.038, 0.02, 40), std("#3E6BE0", 0.35), cv); for (var ic = 0; ic < 20; ic++) { var cr0 = mk(new T.BoxGeometry(0.0022, 0.016, 0.0022), std("#274BB0", 0.4), cv), ca0 = ic * Math.PI / 10; cr0.position.set(Math.cos(ca0) * 0.038, 0, Math.sin(ca0) * 0.038); }
      mk(new T.BoxGeometry(0.044, 0.002, 0.007), std("#FFFFFF", 0.4), cv).position.y = 0.0105;
      var br = grp("balleTable"); mk(new T.SphereGeometry(0.034, 32, 22), std("#F2784B", 0.6), br); [0, Math.PI / 2].forEach(function (a) { mk(new T.TorusGeometry(0.0338, 0.0014, 8, 44), std("#FFE3D2", 0.6), br).rotation.y = a; }); grp("balleLibre").add(br.children[0].clone());
      grp("loop"); HT.loop.add(HT.lm = new T.Mesh(new T.BufferGeometry(), std("#F47A1C", 0.42)));
      var tw = grp("towel"); HT.tm = new T.Mesh(new T.BufferGeometry(), std("#FFFFFF", 0.95)); HT.tm.material.vertexColors = true; HT.tm.material.side = T.DoubleSide; HT.tm.castShadow = true; tw.add(HT.tm);
    }
    ["roller", "bell", "bucket", "loop", "towel", "gym", "montant", "patin", "cale", "miroir", "pate", "bocal", "balleTable", "balleLibre"].forEach(function (k) { HT[k].visible = h === k; });
    if (!h) return;
    R.scene.updateMatrixWorld(true);
    var L = R.arms.L.load.getWorldPosition(new T.Vector3()), Rr = R.arms.R.load.getWorldPosition(new T.Vector3()), mid = L.clone().lerp(Rr, 0.5), dir = L.clone().sub(Rr), P = R.clothPose || {}, X = new T.Vector3(1, 0, 0);
    var mg = bandSide === "R" ? -1 : 1;
    if (h === "gym") {
      var gt = P.roule || 0, G = bandDef.gymball;
      if (G.libre) { var gl = P.balleAt || [0, 0.5]; HT.gym.scale.set(1, 1, 1); HT.gym.position.set(gl[0] * mg, GYM.r, gl[1]); HT.gym.rotation.set(gl[1] / GYM.r, 0, -gl[0] * mg / GYM.r); return; }   // avant-bras posés dessus : il roule avec eux
      if (G.mur != null) { var gs = G.s || 1, sz = 1 - 0.18 * (P.presse || 0); HT.gym.scale.set(gs, gs, gs * sz); HT.gym.position.set(0, G.y || GYM.r * gs, G.mur + GYM.r * gs * sz); HT.gym.rotation.x = 0; return; }   // coincé contre le mur, il s'écrase quand le genou pousse
      if (G.z != null) { var gr = GYM.r * (G.s || 1); HT.gym.scale.set((G.s || 1) * 1.03, (G.s || 1) * (G.ecrase || 1), (G.s || 1) * 1.03); HT.gym.position.set(0, gr * (G.ecrase || 1), G.z - gr * gt); HT.gym.rotation.x = -gt; return; }   // assis dessus : il s'écrase un peu et roule avec le bassin
      var go = gymAt(gt); HT.gym.scale.set(1, 1, 1); HT.gym.position.set(0.1 * mg, GYM.r, go.cz); HT.gym.rotation.x = -gt; return;
    }
    if (h === "miroir" || h === "bocal") { var pm = bandDef.outilAt; HT[h].position.set(pm[0] * mg, pm[1], pm[2]); if (h === "bocal") HT.couvercle.rotation.y = -(P.visse || 0) * mg * D2R; return; }
    if (h === "balleLibre") { HT.balleLibre.position.copy(bandSide === "R" ? Rr : L); HT.balleLibre.position.y -= P.chute || 0; return; }   // balle lâchée : chute = distance sous la paume
    if (h === "balleTable") { var tb = P.tb || [0, 0], ob = bandDef.outilAt; HT.balleTable.position.set((ob[0] + tb[0]) * mg, ob[1] + 0.034, ob[2] + tb[1]); HT.balleTable.rotation.set(tb[1] / 0.034, 0, -tb[0] * mg / 0.034); return; }
    if (h === "pate") {   // pâte à modeler entre la pulpe du pouce et celle du doigt : elle s'aplatit quand on serre
      var gp = R.arms[bandSide === "R" ? "R" : "L"], ap = P[(bandSide === "R" ? "R" : "L") + "A"] || {}, ws = ap.opp || [1, 0, 0, 0], sc = gp.hand.scale.x / 1000, tp0 = gp.doigts.pouce[2].localToWorld(new T.Vector3(0, -0.0108, 0)), cib = new T.Vector3(), tw = 0;
      gp.doigts.doigts.forEach(function (f, i) { if (ws[i] > 0) { cib.addScaledVector(f[2].localToWorld(new T.Vector3(0, -LG[i][2] * 0.0006, 0)), ws[i]); tw += ws[i]; } }); if (!tw) { HT.pate.visible = false; return; }
      var ep = (0.4 + 19.6 * (ap.oppG || 0)) / 2 + 1.5, vp = cib.multiplyScalar(1 / tw).sub(tp0).normalize(), la = Math.sqrt(1100 / ep);
      HT.pate.position.copy(tp0).addScaledVector(vp, (10.7 + ep - 1.5) * sc); HT.pate.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vp); HT.boulette.scale.set(la * sc, ep * sc, la * sc); return;
    }
    if (h === "cale") { HT.cale.position.set(0, 0, bandDef.cale); return; }   // boudin qui tient les chevilles au sol (Nordic curl)
    if (h === "montant") { var mm = bandDef.montant; HT.montant.position.set(mm[0] * mg, 0, mm[1]); return; }
    if (h === "patin") { var pl = R.legs[bandSide === "R" ? "L" : "R"], pp = pl.toe.getWorldPosition(new T.Vector3()); HT.patin.position.set(pp.x, 0, pp.z + 0.02); return; }
    if (h === "roller") {
      var u = HT.roller.userData, len = 0.1 + 0.33 * (1 - (P.lift || 0)); HT.roller.position.copy(mid); HT.roller.quaternion.setFromUnitVectors(X, dir.normalize());
      u.axe.rotation.x = -(P.tour || 0) * D2R; var nt = 1 + (P.lift || 0) * 6, xc = -0.018 + (nt - 1) * 0.006;   // la corde s'enroule tour après tour
      u.tours.forEach(function (t, i) { t.visible = i < nt; }); HT.roller.rotation.setFromQuaternion(HT.roller.quaternion);
      u.cord.scale.y = len; u.cord.position.set(xc, -len / 2, 0.018); u.w.position.set(xc, -len, 0.018);
    } else if (h === "bell") {   // les deux branches passent dans les deux mains ; la boule est du côté des pouces
      var qa = new T.Quaternion(); R.arms.L.hand.getWorldQuaternion(qa); var th = new T.Vector3(1, 0, 0).applyQuaternion(qa), xb = dir.normalize(); th.sub(xb.clone().multiplyScalar(th.dot(xb))).normalize();
      var yb = th.clone().negate(); HT.bell.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xb, yb, new T.Vector3().crossVectors(xb, yb))); HT.bell.position.copy(mid).addScaledVector(yb, 0.012);
    } else if (h === "bucket") { var bp = bandDef.bucketAt; HT.bucket.position.set(bp[0] * (bandSide === "R" ? -1 : 1), bp[1], bp[2]); }
    else if (h === "loop") {   // élastique : il passe derrière les cinq doigts, au milieu des phalanges
      var g = R.arms[bandSide === "R" ? "R" : "L"], pts = [], c = new T.Vector3(), SC = g.hand.scale.x;
      g.doigts.doigts.forEach(function (f, i) { pts.push([f[1].localToWorld(new T.Vector3(0, -0.012, 0)), RD[i] * 0.91]); }); pts.push([g.doigts.pouce[2].localToWorld(new T.Vector3(0, -0.006, 0)), 10.5]);
      pts.forEach(function (p) { c.add(p[0]); }); c.multiplyScalar(1 / pts.length);
      var ax = new T.Vector3(0, 0, 0); g.doigts.doigts.forEach(function (f) { ax.add(f[1].localToWorld(new T.Vector3(0, -0.02, 0)).sub(f[1].localToWorld(new T.Vector3()))); }); ax.normalize();
      var out = [], N5 = pts.length, tour = []; pts.forEach(function (p, i) {
        var a0 = pts[(i + N5 - 1) % N5][0], a1 = pts[(i + 1) % N5][0], rr = p[1] * SC / 1000 + 0.0014, t0 = p[0].clone().sub(a0), t1 = a1.clone().sub(p[0]), nn = [];
        [t0, t1].forEach(function (t) { t.sub(ax.clone().multiplyScalar(t.dot(ax))).normalize(); var n = new T.Vector3().crossVectors(t, ax); if (n.dot(p[0].clone().sub(c)) < 0) n.negate(); nn.push(n); });
        for (var k = 0; k <= 6; k++) tour.push({ p: p[0].clone().addScaledVector(nn[0].clone().lerp(nn[1], k / 6).normalize(), rr), w: ax, l: 0.0085 });   // il épouse le dos de chaque doigt
        tour.push(null);
      });
      tour.forEach(function (x, i) { if (x) { out.push(x); return; } var p = tour[i - 1], q = tour[(i + 1) % tour.length]; for (var k = 1; k < 6; k++) { var v = p.p.clone().lerp(q.p, k / 6); out.push({ p: v, w: ax, l: 0.0072 }); } });
      ruban(HT.lm, out, 0.0032);
    } else {   // serviette roulée : cordon torsadé d'une prise à l'autre
      var sp = dir.length() / 2, d1 = dir.normalize(), ey = new T.Vector3(0, 1, 0), ez = new T.Vector3().crossVectors(d1, ey).normalize(); ey.crossVectors(ez, d1);
      var NU = 160, NV = 36, pos = [], uv = [], col = [], ix = [], aL = -(P.tl || 0) * D2R, aR = -(P.tr || 0) * D2R, wr = Math.min(1, Math.abs(aL - aR) / 1.7);
      if (bandSide === "R") { var ech = aL; aL = aR; aR = ech; }
      for (var iu = 0; iu <= NU; iu++) { var y0 = (iu / NU * 2 - 1) * (sp + 0.11), t2 = Math.max(-1, Math.min(1, y0 / Math.max(0.02, sp - 0.03))), ht = Math.abs(Math.abs(y0) - sp), inH = sstepA(0.055, 0.03, ht), mil = (1 - Math.abs(t2)) > 0 ? 1 : 0;
        var ra = (0.0245 - 0.006 * wr * mil) * (1 - inH) + 0.0165 * inH, sg = P.sag ? P.sag * (1 - t2 * t2) * (1 - inH) : 0, rot = aR + (aL - aR) * (t2 + 1) / 2 - Math.sign(aR - aL) * wr * 2.4 * t2 * (1 - sstepA(sp - 0.03, sp + 0.03, Math.abs(y0))), pli = 0.12 + 0.12 * wr * mil;
        for (var iv = 0; iv <= NV; iv++) { var an = iv / NV * 6.2832, tz = an + rot, cr = Math.cos(3 * an), rf = ra * (1 + pli * (1 - inH) * cr), v3 = mid.clone().addScaledVector(d1, y0).addScaledVector(ey, Math.cos(tz) * rf - sg).addScaledVector(ez, Math.sin(tz) * rf); pos.push(v3.x, v3.y, v3.z); uv.push(iv / NV, iu / NU);
          // plis droits au repos, en spirale quand on tord ; deux rayures le long du tissu, deux bandes claires près de chaque bout
          var om = (0.7 + 0.3 * cr) * (0.9 + 0.1 * Math.sin(iu * 12.9898 + (iv % NV) * 78.233)), ray = Math.min(Math.abs(an - 1.05), Math.abs(an - 4.19)) < 0.26, bd = Math.abs(y0) - sp, bc = (bd > 0.058 && bd < 0.07) || (bd > 0.078 && bd < 0.09) || bd > 0.104, c3 = bc ? [0.86, 0.93, 0.93] : ray ? [0.045, 0.13, 0.42] : [0.13, 0.42, 0.5];
          col.push(om * c3[0], om * c3[1], om * c3[2]); } }
      for (iu = 0; iu < NU; iu++) for (iv = 0; iv < NV; iv++) { var o = iu * (NV + 1) + iv; ix.push(o, o + 1, o + NV + 1, o + 1, o + NV + 2, o + NV + 1); }
      var gg = HT.tm.geometry; if (!gg.index) gg.setIndex(ix); gg.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); gg.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); gg.setAttribute("color", new T.Float32BufferAttribute(col, 3)); gg.computeVertexNormals(); gg.computeBoundingSphere();
    }
  }
  /* Nerf radial en mode Squelette (def.nerf) : tracé schématique, du cou au pouce, qui suit les os.
     Points : racines du cou, sous la clavicule, arrière du bras, dehors du coude, dessus de l'avant-bras, base du pouce. */
  function nerfTrace() {
    var on = !!(def && def.nerf && ANAT.mode === "os"), m = R.nerf;
    if (!on) { if (m) m.visible = false; return; }
    var T = R.T, sg = curSide === "R" ? -1 : 1, a = R.arms[curSide === "R" ? "R" : "L"], P = function (g, x, y, z) { return g.localToWorld(new T.Vector3(x * sg, y, z)); };
    var pts = [P(R.spine, 0.025, LEN.shY + 0.05, -0.035), P(R.spine, 0.09, LEN.shY - 0.005, -0.06), P(a.sh, -0.02, -0.03, -0.045), P(a.sh, 0.01, -LEN.upper * 0.45, -0.045), P(a.sh, 0.045, -LEN.upper * 0.78, -0.012),
      P(a.el, 0.038, 0, 0.012), P(a.el, 0.026, -LEN.fore * 0.45, 0.004), P(a.el, 0.012, -LEN.fore * 0.85, 0.012), P(a.doigts.pouce[0], 0, 0, 0), P(a.doigts.pouce[2], 0, 0, 0)];
    if (!m) { m = R.nerf = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xFFB000, depthTest: false, transparent: true })); m.renderOrder = 60; m.frustumCulled = false; R.scene.add(m); }
    m.geometry.dispose(); m.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, 0.009, 8); m.visible = true;
  }
  function draw() { if (R.arms.L.cuff) { wristSkin(); handTools(); } nerfTrace(); R.renderer.render(R.scene, R.camera); }
  // Gros plan : la vue d'ensemble reste visible dans un médaillon en haut à gauche (même rendu, autre caméra)
  // Des boutons posés sur l'image (Yass, Muscles, Squelette) : le médaillon descend juste dessous
  var insetN = 0, insetY = 0;
  function insetDrop() {
    if (insetN++ % 20) return insetY;
    var st = R.canvas.closest && R.canvas.closest(".v2-stage"), bar = st && st.querySelector(".ka-anat"); insetY = 0;
    if (bar && bar.offsetHeight) { var c = R.canvas.getBoundingClientRect(), b = bar.getBoundingClientRect(); if (b.bottom > c.top && b.top < c.top + 80) insetY = Math.round(b.bottom - c.top); }
    return insetY;
  }
  function insetView(v) {
    var W = R.canvas.clientWidth, H = R.canvas.clientHeight, w = Math.round(W * 0.27), h = Math.round(w * 1.22), m = Math.round(W * 0.03), r = R.renderer, mt = m + insetDrop();
    if (!R.insetEl) { R.insetEl = document.createElement("div"); R.insetEl.setAttribute("aria-hidden", "true"); R.insetEl.style.cssText = "position:absolute;pointer-events:none;box-sizing:border-box;border:2px solid rgba(255,255,255,.75);border-radius:6px"; }
    if (R.insetEl.parentNode !== host && host) host.appendChild(R.insetEl);
    R.insetEl.style.left = R.canvas.offsetLeft + m + "px"; R.insetEl.style.top = R.canvas.offsetTop + mt + "px"; R.insetEl.style.width = w + "px"; R.insetEl.style.height = h + "px";
    var bg = r.getClearColor(new R.T.Color()).clone(), al = r.getClearAlpha();
    cueGroups.forEach(function (g) { g.visible = false; });
    r.setScissorTest(true); r.setViewport(m, H - mt - h, w, h); r.setScissor(m, H - mt - h, w, h); r.setClearColor(0x1B2A5E, 1);
    R.camera.aspect = w / h; R.camera.updateProjectionMatrix(); placeCamera({ camera: def.inset }, (def.inset.yaw || 0.6) * (curSide === "R" ? -1 : 1), 1);
    r.render(R.scene, R.camera);
    r.setScissorTest(false); r.setViewport(0, 0, W, H); r.setClearColor(bg, al); cueGroups.forEach(function (g) { g.visible = true; });
    R.camera.aspect = W / H; R.camera.updateProjectionMatrix(); placeCamera(def, v.yaw, v.zoom);
  }
  function resize() {
    var w = R.canvas.clientWidth, h = R.canvas.clientHeight;
    if (!w || !h) return;
    R.renderer.setSize(w, h, false); R.camera.aspect = w / h; R.camera.updateProjectionMatrix();
  }

  API = window.KineAvatar = {
    _R: function () { return R; },
    face: function (kind, ms) { faceSet(kind, ms); },
    info: info,
    holdSay: function (name, side) { var d = EX[name]; return d && d.holdSay ? d.holdSay[side === "R" ? "R" : "L"] : null; },
    plan: plan, isoFor: isoFor, isoText: isoText, isoTotal: isoTotal,
    // Nom imprimé sur le t-shirt : [prénom, nom] ou null pour le t-shirt neutre ; gardé sur l'appareil
    setShirt: function (v) { var c = v && v.length && String(v[0] || v[1] || "").trim() ? [String(v[0] || ""), String(v[1] || "")] : null; try { if (c) localStorage.setItem("kf-tee", JSON.stringify(c)); else localStorage.removeItem("kf-tee"); } catch (e) {} teeApply(c); },
    shirt: function () { try { return JSON.parse(localStorage.getItem("kf-tee") || "null"); } catch (e) { return null; } },
    supports: function (name) { return !!(EX[name] && EX[name].poses); },
    hasSteps: function (name) { return !!(EX[name] && EX[name].steps); },
    // Mouvements supplémentaires (échauffements, étirements) déclarés par kine-routines.js
    register: function (name, d) { EX[name] = d; },
    _def: function (name) { return EX[name]; },
    // Contrôle automatique (tests) : ruptures au début et à la fin des transitions, pieds sous le sol dans les poses.
    // Reprend les mesures de GPT (continuite.py, contacts) ; mêmes étapes que l'animation (blend, jambe qui change de mode, overlap, blendLimbs).
    _appuis: function () {
      if (!R) R = build(); if (!R) return null;
      var T = R.T, mm = function (x) { return Math.round(x * 1e5) / 100; }, rup = [], low = [];
      var pts = function () { R.scene.updateMatrixWorld(true); var L = [R.pelvis]; ["L", "R"].forEach(function (s) { ["hip", "knee", "ankle", "toe"].forEach(function (k) { if (R.legs[s][k]) L.push(R.legs[s][k]); }); }); return L.map(function (o) { return o.getWorldPosition(new T.Vector3()); }); };
      var dist = function (a, b) { var m = 0; a.forEach(function (v, i) { m = Math.max(m, v.distanceTo(b[i])); }); return mm(m); };
      var sole = [], z0 = -0.087; for (var i = 0; i <= 8; i++) { var z = z0 + 0.284 * i / 8, u = (z - 0.055) / 0.142, hx = 0.056 * Math.sqrt(Math.max(0, 1 - u * u)); sole.push([0, z], [hx, z], [-hx, z]); }
      var feetMin = function () { var mn = 9; ["L", "R"].forEach(function (s) { var g = R.legs[s]; sole.forEach(function (q) { var v = q[1] > 0.115 && g.toe ? g.toe.localToWorld(new T.Vector3(q[0], -0.012, q[1] - 0.115)) : g.ankle.localToWorld(new T.Vector3(q[0], -0.09, q[1])); mn = Math.min(mn, v.y); }); }); return mn; };
      var save = { def: def, current: current, side: curSide };
      Object.keys(EX).forEach(function (name) {
        var d = EX[name]; if (!d || !d.poses) return;
        def = d; for (var k0 in R.props) R.props[k0].visible = (d.props || []).indexOf(k0) >= 0;
        (d.sides ? ["L", "R"] : ["L"]).forEach(function (side) {
          curSide = side; showLoad(d, side);
          var pose = function (k) { return side === "R" ? mirror(d.poses[k]) : d.poses[k]; };
          Object.keys(d.poses).forEach(function (pn) { var pp = d.poses[pn]; if (!pp || !pp.pelvis) return; try { applyPose(pose(pn)); } catch (e) { return; } var y = feetMin(); if (y < -0.01) low.push([name, pn, side, mm(y)]); });
          if (!Array.isArray(d.steps)) return;
          var last = d.start, seen = {};
          d.steps.forEach(function (st) {
            var from = last, to = st.pose; if (!d.poses[to]) return; last = to;
            if (!d.poses[from] || st.dur <= 0.06 || seen[from + ">" + to]) return; seen[from + ">" + to] = 1;
            var a = pose(from), b = pose(to), mix = mismatch(a, b).filter(function (x) { return x.length === 1; }); if (!mix.length) return;
            applyPose(b); var end = pts(); applyPose(a); var start = pts();
            var tw = { from: a, to: b, limbs: limbTween(a, b) }, worst = 0;
            [0, 0.0001, 0.9999].forEach(function (k) {
              var t = easeInOut(k), c = blend(a, b, t, d, k);
              if (tw.limbs && tw.limbs.mixed) { if (tw.limbs.yFrom != null) c.pelvis.p[1] = tw.limbs.yFrom + (tw.limbs.yTo - tw.limbs.yFrom) * t; tw.limbs.legs.forEach(function (l) { c[l] = { ang: [0, 0, 0, 0, 0] }; }); }
              if (c.jumpAt == null && !surArc(d, a, b)) overlap(c, tw, k);
              applyPose(c); if (tw.limbs) blendLimbs(tw.limbs, t);
              worst = Math.max(worst, dist(pts(), k < 0.5 ? start : end));
            });
            if (worst >= 1) rup.push([name, side, from, to, worst]);
          });
        });
      });
      def = save.def; current = save.current; curSide = save.side; if (def) { showLoad(def, curSide); for (var k1 in R.props) R.props[k1].visible = (def.props || []).indexOf(k1) >= 0; } if (current) applyPose(current);
      return { ruptures: rup, piedsSousLeSol: low };
    },
    lib: { merge: merge, STAND: STAND, feet: feet, step: step, QUAD: QUAD, FOREARMS: FOREARMS,
           SUPINE_FEET: SUPINE_FEET, SUPINE_HANDS: SUPINE_HANDS, BRIDGE_DOWN: BRIDGE_DOWN,
           SEAT: SEAT, SIDE: SIDE, CROSS: CROSS, WALL_HANDS: WALL_HANDS, surMur: surMur, surMurCote: surMurCote, POMPE_MUR: POMPE_MUR, lifted: lifted, L3_PRONE: L3_PRONE, L3_PRONE_W: L3_PRONE_W, ARMS_RELAXED: ARMS_RELAXED },
    startOf: function (name) { var d = EX[name]; return d && d.poses ? startPose(d) : null; },

    show: function (container, name) {
      var d = EX[name];
      if (!d || !d.poses || !window.THREE) { loadThree().catch(function () {}); return false; }
      if (!R) { R = build(); if (!R) return false; }
      if (host !== container && R.signOn) API.signs(null);   // les pancartes du Vrai/Faux ne suivent pas Yass ailleurs
      curName = name;
      if (host === container && def === d && raf && R.canvas.parentNode === container) return true;
      var start = d.poses[startPose(d)], keep = def === d && current;
      if (!start || !start.pelvis) return false;   // définition incomplète : pas d'avatar plutôt qu'un plantage
      var near = current && def && def !== d && Math.abs((withY(current).pelvis.p[1]) - (withY(start).pelvis.p[1])) < 0.3 && !d.props && !(def && def.props);
      if (!keep) {
        if (near) { var from0 = current; def = d; tween = { from: from0, to: start, start: performance.now(), dur: 550, kNow: 0, limbs: limbTween(from0, start) }; }
        else { def = d; current = start; tween = null; }
        curSide = "L";
      }
      showLoad(d, curSide);
      for (var k in R.props) R.props[k].visible = (d.props || []).indexOf(k) >= 0;
      if (!d.cadre) { cadrer(d); applyPose(current); }
      R.view.yaw = R.view.yawGoal = d.camera && d.camera.yaw != null ? d.camera.yaw : 0.6;
      R.view.zoom = R.view.zoomGoal = 1;   // chaque exercice commence au cadrage normal
      if (R.insetEl && R.insetEl.parentNode) R.insetEl.parentNode.removeChild(R.insetEl);
      container.innerHTML = ""; container.appendChild(R.canvas); host = container;
      angleJoints = pickJoints(d);
      // couloir qui défile : l'image prend toute la largeur du cadre, sinon le sol serait coupé net de chaque côté
      var cs = R.canvas.style, cad = d.couloir && (container.closest && container.closest(".v2-stage") || container);
      cs.width = cad ? (cad.clientWidth || container.clientWidth) + "px" : "min(320px,82vw)"; cs.height = cad ? "min(320px,82vw)" : ""; cs.aspectRatio = cad ? "auto" : "1 / 1"; cs.flex = cad ? "none" : "";
      resize(); attachAngleSvg();
      if (!raf) raf = requestAnimationFrame(frame);
      return true;
    },

    // L'avatar atteint la pose de l'étape en exactement `dur` secondes
    step: function (s, clock, origin) {
      if (!def || !raf || !s || !s.pose || !def.poses[s.pose]) return;
      var to = def.poses[s.pose], side = s.side === "R" ? "R" : "L";
      var dur = def.snapSideChange && side !== curSide ? 0.05 : s.dur;
      if (def.camFlip && side !== curSide && R) { var y0 = def.camera && def.camera.yaw != null ? def.camera.yaw : 0.6; R.view.yawGoal = side === "R" ? (def.camFlip === "dos" ? (y0 > 0 ? 2 : -2) * Math.PI - y0 : -y0) : y0; }   // « dos » : elle tourne par derrière (mur ou chaise devant)
        // la caméra passe du côté qui travaille
      curSide = side; showLoad(def, side); cueBuild(def, side, s.pose);
      if (errPlay) return;   // « Erreur à éviter » en cours : la démonstration reprend juste après
      var target = side === "R" ? mirror(to) : to;
      tween = { from: current, to: target, clock: clock, start: clock ? origin : performance.now(), dur: Math.max(0.05, dur) * 1000, kNow: 0, limbs: dur > 0.06 ? limbTween(current, target) : null };
      // Visage d'effort (GPT) pendant la phase difficile ; intensité des muscles travaillés selon la phase (mode Muscles)
      var hard = (s.kind === "up" || s.kind === "hold") && !/^move:|étirement|respiration|mobilisation|relâchement/i.test(curName || "");
      if (hard && s.dur >= 0.6) faceSet("effort", Math.min(2500, s.dur * 1000));
      var ER = window.KineErreurs && KineErreurs[curName], lk = ER && ER.light && ER.light[s.kind];
      ANAT.lightGoal = lk != null ? lk : kineLumierePhase(curName, def, s, REDUCED);
    },
    // « Erreur à éviter » : Yass part de la bonne position, montre l'erreur fréquente, puis revient (démonstration seulement)
    hasError: function (name) { var n = name || curName, e = window.KineErreurs && KineErreurs[n]; return !!(e && EX[n] && EX[n].poses && EX[n].poses[e.key]); },
    showError: function (done) {
      var e = window.KineErreurs && KineErreurs[curName];
      if (!e || !def || !def.poses[e.key] || errPlay || !R) return false;
      var side = curSide, mir = function (p) { return side === "R" ? mirror(p) : p; };
      var good = mir(def.poses[e.key]), bad = mir(JSON.parse(JSON.stringify(e.pose)));
      var go = function (to, sec) { tween = { from: current, to: to, start: performance.now(), dur: sec * 1000, kNow: 0, limbs: limbTween(current, to) }; };
      // Genou qui rentre : ça ne se voit que de face, on tourne la caméra le temps de l'erreur puis on revient
      var front = e.view === "front" || (e.view == null && /genou/i.test(e.label) && /rentr|rapproch/i.test(e.label)), yaw0 = R.view.yawGoal;
      if (front) { var f = 0.12 * (curSideSign || 1); R.view.yawGoal = f + Math.round((yaw0 - f) / (2 * Math.PI)) * 2 * Math.PI; }
      errPlay = true; go(good, 0.7); faceSet("neutre");
      setTimeout(function () { go(bad, 1.1); }, 800);
      setTimeout(function () { faceSet("attention", 1400); }, 1300);
      setTimeout(function () { go(good, 1.0); if (front && R) R.view.yawGoal = yaw0; }, 3300);
      setTimeout(function () { errPlay = false; if (done) done(); }, 4400);
      return e.label;
    },

    // Le même canevas rejoue le geste sans modifier la trajectoire suspendue.
    review: function (steps, done) {
      if (!paused || !def || !raf || preview || !steps.length ||
          !steps.every(function (s) { return !!def.poses[s.pose] || s.pose === "hold"; })) return false;
      preview = { pose: current, tween: tween, side: curSide, yaw: R.view.yawGoal,
                  light: ANAT.lightGoal, frozen: frozenAt };
      paused = false;
      var start = def.poses[startPose(def)], i = 0;
      current = steps[0].side === "R" ? mirror(start) : start;
      function play() {
        if (i === steps.length) { API.endReview(); done(); return; }
        var st = steps[i++];
        if (st.pose === "hold" && !def.poses.hold) st = Object.assign({}, st, {pose:startPose(def)});
        var seconds = Math.min(4, Math.max(.45, st.dur));
        API.step(Object.assign({}, st, {dur: seconds}));
        preview.timer = setTimeout(play, seconds * 1000 + (i === steps.length ? 450 : 0));
      }
      play();
      return true;
    },
    endReview: function () {
      if (!preview) return;
      clearTimeout(preview.timer);
      paused = true; frozenAt = preview.frozen;
      current = preview.pose; tween = preview.tween; curSide = preview.side;
      R.view.yawGoal = preview.yaw; ANAT.lightGoal = preview.light;
      preview = null; showLoad(def, curSide);
    },
    pause: function (on) {
      API.endReview();
      if (!!on === paused) return;
      if (on) frozenAt = performance.now();
      else if (tween && !tween.clock) tween.start += performance.now() - frozenAt;
      paused = !!on;
    },
    host: function () { return host; },
    built: function () { return !!R; },
    // Libère la 3D d'un Yass qui n'est plus affiché (mémoire du téléphone) ; elle se recrée toute seule au prochain affichage
    release: function () {
      if (!R || host) return false;
      if (raf) cancelAnimationFrame(raf); raf = 0;
      try { R.renderer.dispose(); if (R.renderer.forceContextLoss) R.renderer.forceContextLoss(); } catch (e) {}
      R = null; SIGN_TEX = {}; lastW = lastH = 0; lostGL = false;
      return true;
    },
    // Pancartes : signs({ L: "V", R: "F", hi: "V" }) ; signs(null) les range
    signs: function (o) {
      if (!R) return;
      R.signOn = !!o; lastSigns = o ? JSON.parse(JSON.stringify(o)) : null;
      ["L", "R"].forEach(function (s) {
        var a = R.arms[s], k = o && o[s];
        a.sign.visible = !!k; if (!k) return;
        a.hi = o.hi === k; var m = a.board.material, t = signTex(k, a.hi);
        if (m.map !== t) { m.map = t; m.needsUpdate = true; }
      });
    },
    // Position des mains à l'écran (fractions 0..1 du cadre), pour y accrocher des objets en HTML (pancartes…)
    hands: function () {
      if (!R || !R.arms) return null;
      var T = R.T, o = {};
      ["L", "R"].forEach(function (s) { var v = new T.Vector3(); R.arms[s].load.getWorldPosition(v); v.project(R.camera); o[s] = { x: (v.x + 1) / 2, y: (1 - v.y) / 2 }; });
      return o;
    },
    // Mode « rayons X » : le corps devient translucide et les os apparaissent
    xray: function (on) {
      if (!R || !R.xb) return;
      on = !!on; if (!!R.xrOn === on) return; R.xrOn = on;
      R.xbody.forEach(function (o) { if (on) { o.userData.mat0 = o.material; o.material = o.userData.xskin || R.xskin; o.castShadow = false; } else if (o.userData.mat0) { o.material = o.userData.mat0; o.castShadow = true; } });
      R.xb.forEach(function (o) { o.visible = on; });
      anatShow(on ? "os" : null);   // vrai squelette dès qu'il est chargé (les os simples restent affichés en attendant)
    },
    // Anatomie réaliste : "os", "muscles" ou null. Le corps passe en transparence, comme en rayons X.
    // focus : groupes de muscles à allumer (voir KineMuscles), en mode "muscles"
    anatomy: function (mode, focus) {
      if (!R) return;
      if (focus !== undefined) anatFocus(focus);
      if (mode && !R.xrOn) API.xray(true);
      if (!mode && R.xrOn) { API.xray(false); return; }
      anatShow(mode || null);
    },
    anatomyState: function () { return ANAT.state; },
    // zoom de la démonstration : f > 1 rapproche, f < 1 éloigne ; 0 = cadrage normal. Renvoie le zoom visé.
    zoom: function (f) { if (!R) return 1; R.view.zoomGoal = f === 0 ? 1 : clampZ(R.view.zoomGoal * (f || 1)); return R.view.zoomGoal; },
    // demi-tour de la caméra (voir le dos de Yass : muscles du dos, coiffe, fessiers) ; renvoie true si on regarde le dos
    turn: function () { if (!R) return false; R.view.yawGoal += Math.PI; var a = ((R.view.yawGoal % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); return a > Math.PI / 2 && a < 3 * Math.PI / 2; },
    angleJoints: function () { return angleJoints.slice(); },
    angles: function (on) {
      if (on === undefined) return anglesOn;
      anglesOn = !!on; try { localStorage.setItem("kf-angles", anglesOn ? "1" : "0"); } catch (e) {}
      attachAngleSvg(); if (!anglesOn && angleSvg) angleSvg.innerHTML = "";
      return anglesOn;
    },

    // Vue de profil pour contrôler les amplitudes : image + position des articulations à l'écran
    debugView: function (name, poseName, side, px, fromPose, k, natural) {
      var d = EX[name]; if (!d || !d.poses || !window.THREE) return null;
      if (!R) { R = build(); if (!R) return null; }
      var size = px || 700, T = R.T;
      for (var k0 in R.props) R.props[k0].visible = (d.props || []).indexOf(k0) >= 0;
      var p = d.poses[poseName]; if (side === "R") p = mirror(p);
      if (fromPose) { var f0 = d.poses[fromPose]; if (side === "R") f0 = mirror(f0); p = blend(f0, p, k, d, k); }
      bandDef = d; bandSide = side === "R" ? "R" : "L";
      applyPose(p); R.pelvis.updateMatrixWorld(true);
      R.renderer.setSize(size, size, false); R.camera.aspect = 1; R.camera.updateProjectionMatrix();
      var c = d.camera || {}, ty = c.ty != null ? c.ty : 0.8, tz = c.tz || 0, dist = (c.dist || 4.1) * 0.9;
      if (natural) placeCamera(d, c.yaw != null ? c.yaw : 0.6); else { R.camera.position.set(dist, ty + 0.05, tz); R.camera.lookAt(0, ty, tz); }
      R.camera.updateMatrixWorld(true);
      draw();
      var pt = function (g) { var v = new T.Vector3(); g.getWorldPosition(v); v.project(R.camera); return [(v.x + 1) / 2 * size, (1 - v.y) / 2 * size]; };
      var sh = new T.Vector3(); R.arms.L.sh.getWorldPosition(sh); sh.x = 0; var shp = sh.clone().project(R.camera);
      var legs = {};
      ["L", "R"].forEach(function (s2) { legs[s2] = { hip: pt(R.legs[s2].hip), knee: pt(R.legs[s2].knee), ankle: pt(R.legs[s2].ankle) }; });
      var armsPts = {};
      ["L", "R"].forEach(function (s2) {
        var a = R.arms[s2], hq = new T.Quaternion(); a.el.getWorldQuaternion(hq);
        var E = new T.Vector3(); a.el.getWorldPosition(E);
        var Hn = new T.Vector3(0, -LEN.fore, 0).applyQuaternion(hq).add(E), S = new T.Vector3(); a.sh.getWorldPosition(S);
        var q3 = function (v) { var c = v.clone().project(R.camera); return [(c.x + 1) / 2 * size, (1 - c.y) / 2 * size]; };
        armsPts[s2] = { sh: q3(S), el: q3(E), hand: q3(Hn) };
      });
      showLoad(d, side === "R" ? "R" : "L");
      draw();
      var url = R.canvas.toDataURL("image/png");
      if (def) { for (var k2 in R.props) R.props[k2].visible = (def.props || []).indexOf(k2) >= 0; showLoad(def, curSide); applyPose(current); }
      if (host) resize();
      return { img: url, legs: legs, arms: armsPts, shoulder: [(shp.x + 1) / 2 * size, (1 - shp.y) / 2 * size] };
    },

    // Contrôle 3D d'une pose (outil de mise au point) : positions des articulations, du rouleau, et rendu sous un angle libre
    _pose3d: function (name, poseName, side, cam, px, progress) {
      var d = EX[name]; if (!d || !d.poses || !window.THREE) return null;
      if (!R) { R = build(); if (!R) return null; }
      var T = R.T, p = d.poses[poseName];
      if (progress != null) p = blend(d.poses[d.start], p, progress, d, progress);
      if (side === "R") p = mirror(p);
      for (var k0 in R.props) R.props[k0].visible = (d.props || []).indexOf(k0) >= 0;
      var d0 = def; def = d; showLoad(d, side === "R" ? "R" : "L"); if (cam && cam.cue) cueBuild(d, side, cam.cue); applyPose(p); R.pelvis.updateMatrixWorld(true); R.scene.updateMatrixWorld(true);
      if (d.load || d.floorPalms || d.poings || d.slide === "hands") handGrips();
      var W = function (g, lx, ly, lz) { var v = new T.Vector3(lx || 0, ly || 0, lz || 0); g.localToWorld(v); return [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)]; };
      var out = { pelvis: W(R.pelvis), chest: W(R.spine, 0, 0.3, 0), neck: W(R.spine, 0, LEN.shY, 0), head: W(R.head, 0, 0.12, 0) };
      ["L", "R"].forEach(function (s2) {
        var g = R.legs[s2], a = R.arms[s2];
        out[s2] = { hip: W(g.hip), knee: W(g.knee), ankle: W(g.ankle), toe: W(g.ankle, 0, -0.06, 0.17) };
        out[s2].heel = W(g.ankle, 0, -0.09, -0.06);
        if (d.slide === "heels") out[s2].rear = W(g.ankle, 0, -0.09, -0.087);
        out[s2].ball = W(g.toe, 0, -0.012, 0);
        out[s2].tip = W(g.toe, 0, -0.012, 0.075);
        out[s2 + "A"] = { sh: W(a.sh), el: W(a.el), hand: W(a.el, 0, -LEN.fore, 0) };
      });
      ["L", "R"].forEach(function (side) {
        var arm = R.arms[side], hand = arm.hand.getWorldPosition(new T.Vector3());
        var fore = hand.clone().sub(arm.el.getWorldPosition(new T.Vector3()));
        var palm = arm.hand.localToWorld(new T.Vector3(0, -1, 0)).sub(hand);
        var normal = arm.hand.localToWorld(new T.Vector3(0, 0, 1)).sub(hand).normalize();
        out[side + "A"].normal = normal.toArray();
        out[side + "A"].thumbJoint = W(arm.doigts.pouce[1]);
        out[side + "A"].littleJoint = W(arm.doigts.doigts[3][0]);
        out[side + "A"].angle = fore.angleTo(palm) / D2R;
      });
      if (d.slide) out.sheet = W(R.props.slidingTowel);
      if (d.towelRoll) out.rollCenter = W(R.props.towelRoll);
      if (d.cable) out.cables = R.bands.filter(function (m) { return m.visible; }).map(function (m) {
        var a = R.spine.worldToLocal(m.localToWorld(new T.Vector3(0, -0.5, 0)));
        var b = R.spine.worldToLocal(m.localToWorld(new T.Vector3(0, 0.5, 0)));
        var box = new T.Box3(new T.Vector3(-0.16, 0.04, -0.12), new T.Vector3(0.16, 0.46, 0.12));
        var hit = new T.Ray(a, b.clone().sub(a).normalize()).intersectBox(box, new T.Vector3());
        return { crosses: box.containsPoint(a) || box.containsPoint(b) || !!(hit && hit.distanceTo(a) <= a.distanceTo(b)) };
      });
      var ro = R.props.roller; if (ro && ro.visible) { var spin = ro.userData.spin; out.roller = { a: W(spin, 0, -0.45, 0), b: W(spin, 0, 0.45, 0), r: 0.075 }; }
      var img = null;
      if (cam) {
        var size = px || 420; R.renderer.setSize(size, size, false); R.camera.aspect = 1; R.camera.updateProjectionMatrix();
        var c = cam, dd = c.dist || 3.4, yw = c.yaw || 0, pt = c.pitch || 0.2, ty = c.ty != null ? c.ty : 0.4, tz = c.tz || 0, tx = c.tx || 0;
        R.camera.position.set(tx + dd * Math.sin(yw) * Math.cos(pt), ty + dd * Math.sin(pt), tz + dd * Math.cos(yw) * Math.cos(pt)); R.camera.lookAt(tx, ty, tz);
        if (c.bare) R.floor.forEach(function (m) { m.visible = false; });   // sans sol ni cercle (images détourées)
        draw(); img = R.canvas.toDataURL("image/png");
        if (c.bare) R.floor.forEach(function (m) { m.visible = true; });
      }
      def = d0; if (def) { for (var k2 in R.props) R.props[k2].visible = (def.props || []).indexOf(k2) >= 0; showLoad(def, curSide); applyPose(current); }
      lastW = 0; if (host) resize();
      if (d.plateBall) out.plate = W(R.tools.legPlate);
      if (d.support) {
        out.gap = ["L", "R"].map(function (s) {
          var a = R.arms[s], sign = s === "L" ? 1 : -1;
          if (d.support === "wall") {
            var front = R.props.wall.position.z - 0.025;
            return Math.max.apply(null, a.doigts.doigts.map(function (finger) {
              return Math.abs(front - finger[2].localToWorld(new T.Vector3(0, -0.014, 0.008)).z);
            }));
          }
          var v = a.hand.localToWorld(a.doigts.prise.clone());
          if (d.support === "table") return Math.hypot(v.y - 0.74, v.z - 0.025);
          return Math.hypot(v.x - sign * 0.26, v.z - R.props.sled.position.z + 0.2 + (v.y - 0.56) * Math.tan(0.18));
        });
      }
      if ((d.cable || d.gripBand) && !rigidBar(d)) {
        out.gap = [];
        (d.bands || []).forEach(function (b, i) {
          b.forEach(function (end, k) {
            if (end !== "LH" && end !== "RH") return;
            var left = (end === "LH") !== (side === "R"), arm = R.arms[left ? "L" : "R"];
            var pt = R.bands[i].localToWorld(new T.Vector3(0, k ? 0.5 : -0.5, 0));
            out.gap.push(arm.handle.visible && arm.grip === "haltere" ?
              pt.distanceTo(arm.hand.localToWorld(arm.doigts.prise.clone())) : Infinity);
          });
        });
      }
      if (d.tool === "landmine") {
        var lmArm = R.arms[landmineSide()], rod = R.tools.landmine.getObjectByName("bar");
        var palm = rod.worldToLocal(lmArm.hand.localToWorld(lmArm.doigts.prise.clone()));
        out.gap = [lmArm.grip === "haltere" ? Math.hypot(palm.x, palm.z) : Infinity];
      }
      if (rigidBar(d)) {
        var bar = R.tools[d.gripTowel ? d.tool : d.tool.indexOf("stick") === 0 ? "stick" : d.tool === "latbar" ? "latbar" : "barbell"];
        out.bar = W(bar);
        if (d.gripTowel) {
          var pos = bar.geometry.attributes.position, vtx = new T.Vector3();
          var skull = R.head.localToWorld(new T.Vector3(0, 0.12, 0));
          var wrists = [R.arms.L, R.arms.R].map(function (a) { return a.hand.getWorldPosition(new T.Vector3()); });
          var inv = R.spine.matrixWorld.clone().invert(), local = new T.Vector3();
          var torso = new T.Box3(new T.Vector3(-0.15, 0.03, -0.11), new T.Vector3(0.15, 0.47, 0.13));
          out.cloth = { head: 10, wrist: 10, body: 10 };
          for (var j = 0; j < pos.count; j++) {
            vtx.fromBufferAttribute(pos, j).applyMatrix4(bar.matrixWorld);
            out.cloth.head = Math.min(out.cloth.head, vtx.distanceTo(skull));
            out.cloth.wrist = Math.min(out.cloth.wrist, vtx.distanceTo(wrists[0]), vtx.distanceTo(wrists[1]));
            out.cloth.body = Math.min(out.cloth.body, torso.distanceToPoint(local.copy(vtx).applyMatrix4(inv)));
          }
        }
        if (d.tool === "barbell") out.discs = bar.children.filter(function (m) {
          return m.geometry.parameters.radiusTop > 0.1;
        }).map(function (m) { return W(m); });
        out.gap = ["L", "R"].map(function (side) {
          var a = R.arms[side], v = bar.worldToLocal(a.hand.localToWorld(a.doigts.prise.clone()));
          return a.grip === "haltere" ? Math.hypot(v.x, v.z) : Infinity;
        });
      }
      out.img = img; return out;
    },
    // Ajustement d'une pose sur des points filmés (créateur par caméra) : position des articulations d'une pose brute,
    // sans rendu. _fitEnd() remet l'avatar affiché dans son état.
    _joints: function (p, d) {
      if (!window.THREE) return null;
      if (!R) { R = build(); if (!R) return null; }
      var T = R.T; bandDef = d || null; applyPose(p); R.pelvis.updateMatrixWorld(true);
      var W = function (g, lx, ly, lz) { var v = new T.Vector3(lx || 0, ly || 0, lz || 0); g.localToWorld(v); return [v.x, v.y, v.z]; };
      var out = { pelvis: W(R.pelvis), neck: W(R.spine, 0, LEN.shY, 0), head: W(R.head, 0, 0.12, 0) };
      ["L", "R"].forEach(function (s2) {
        var g = R.legs[s2], a = R.arms[s2];
        out[s2] = { hip: W(g.hip), knee: W(g.knee), ankle: W(g.ankle), toe: W(g.ankle, 0, -0.06, 0.17) };
        out[s2 + "A"] = { sh: W(a.sh), el: W(a.el), hand: W(a.el, 0, -LEN.fore, 0) };
      });
      return out;
    },
    _fitEnd: function () { if (!R) return; bandDef = def; if (def) showLoad(def, curSide); if (current) applyPose(current); },
    LEN: LEN,
    // Mesure des angles articulaires d'une pose (contrôle des amplitudes)
    // Contrôle qualité : genou qui ne pointe pas dans l'axe du pied (rotation de hanche anormale) — pour les tests
    _audit: function () {
      if (!R) { R = build(); if (!R) return null; }
      var T = R.T, out = [], w = function (g) { var v = new T.Vector3(); g.getWorldPosition(v); return v; };
      Object.keys(EX).forEach(function (name) {
        var d = EX[name]; if (!d || !d.poses || name.indexOf("__") === 0) return;
        Object.keys(d.poses).forEach(function (pn) {
          ["L", "R"].forEach(function (sd) {
            var p = d.poses[pn]; if (sd === "R") p = mirror(p);
            try { def = d; applyPose(p); } catch (e) { return; }
            R.pelvis.updateMatrixWorld(true);
            ["L", "R"].forEach(function (s2) {
              var g = R.legs[s2], H = w(g.hip), K = w(g.knee), A = w(g.ankle);
              var axis = A.clone().sub(H).normalize(), thigh = K.clone().sub(H), shank = A.clone().sub(K);
              var flex = Math.round(thigh.angleTo(shank) * 180 / Math.PI);
              if (flex < 20) return;
              // Rotation de la cuisse : axe de flexion du genou comparé à l'axe gauche-droite du bassin, autour de la cuisse
              var tq = new T.Quaternion(), pq = new T.Quaternion(); g.knee.getWorldQuaternion(tq); R.pelvis.getWorldQuaternion(pq);
              var th = thigh.clone().normalize();
              var hx = new T.Vector3(1, 0, 0).applyQuaternion(tq), px = new T.Vector3(1, 0, 0).applyQuaternion(pq);
              hx.sub(th.clone().multiplyScalar(hx.dot(th))); px.sub(th.clone().multiplyScalar(px.dot(th)));
              if (hx.length() < 1e-4 || px.length() < 1e-4) return;
              var dev = Math.round(hx.angleTo(px) * 180 / Math.PI); if (dev > 90) dev = 180 - dev;
              if (dev > 40) out.push({ ex: name, pose: pn, side: sd, leg: s2, flex: flex, dev: dev });
              // Genou qui part vers l'arrière ou vers le haut par rapport à l'avant du bassin (pli à l'envers)
              var mid = H.clone().add(A).multiplyScalar(0.5), kd = K.clone().sub(mid); kd.sub(axis.clone().multiplyScalar(kd.dot(axis)));
              var pf = new T.Vector3(0, 0, 1).applyQuaternion(pq); pf.sub(axis.clone().multiplyScalar(pf.dot(axis)));
              if (kd.length() > 1e-4 && pf.length() > 1e-4) { var back = Math.round(kd.angleTo(pf) * 180 / Math.PI); if (back > 100) out.push({ ex: name, pose: pn, side: sd, leg: s2, flex: flex, dev: "arrière " + back }); }
            });
          });
        });
      });
      return out;
    },
    // Angles cliniques (repères articulaires) d'une pose, ou de la pose affichée
    jcs: function (name, poseName, side) {
      if (!R || !window.THREE) return null;
      if (!name) return jcs();
      var d = EX[name]; if (!d || !d.poses || !d.poses[poseName]) return null;
      var p = d.poses[poseName]; if (side === "R") p = mirror(p);
      applyPose(p); var j = jcs(); if (def && current) applyPose(current); return j;
    },
    rom: function () { return JSON.parse(JSON.stringify(ROM)); },
    // Vecteurs des repères articulaires affichés sur Yass
    axes: function (on) { if (!R) return; axesOn = !!on; if (axesOn && !AXES) AXES = buildAxes(); updateAxes(); },
    // Contrôle : poses de tous les exercices qui sortent des amplitudes normales
    _romAudit: function (tol) {
      if (!R) { if (!window.THREE) return null; R = build(); if (!R) return null; }
      var out = [];
      Object.keys(EX).forEach(function (name) {
        var d = EX[name]; if (!d || !d.poses) return;
        Object.keys(d.poses).forEach(function (pn) {
          ["L", "R"].forEach(function (sd) {
            var p = d.poses[pn]; if (!p || !p.pelvis) return; if (sd === "R") p = mirror(p);
            try { applyPose(p); } catch (e) { return; }
            romCheck(jcs(), tol == null ? 5 : tol).forEach(function (b) { b.ex = name; b.pose = pn; b.side = sd; out.push(b); });
          });
        });
      });
      if (def && current) applyPose(current);
      return out;
    },
    measure: function (name, poseName, side) {
      var d = EX[name]; if (!d || !d.poses || !window.THREE) return null;
      if (!R) { R = build(); if (!R) return null; }
      var p = d.poses[poseName]; if (side === "R") p = mirror(p);
      applyPose(p); R.pelvis.updateMatrixWorld(true);
      var T = R.T, w = function (g) { var v = new T.Vector3(); g.getWorldPosition(v); return v; };
      var q = new T.Quaternion(); R.spine.getWorldQuaternion(q);
      var up = new T.Vector3(0, 1, 0).applyQuaternion(q), fwd = new T.Vector3(0, 0, 1).applyQuaternion(q);
      var deg = function (a, b) { return Math.round(a.angleTo(b) * 180 / Math.PI); };
      var out = { tronc: Math.round(Math.acos(Math.max(-1, Math.min(1, up.y))) * 180 / Math.PI) };
      ["L", "R"].forEach(function (s2) {
        var g = R.legs[s2], H = w(g.hip), K = w(g.knee), A = w(g.ankle);
        var thigh = K.clone().sub(H), shank = A.clone().sub(K);
        var hip = deg(thigh, up.clone().negate()) * (thigh.dot(fwd) >= 0 ? 1 : -1);
        var aq = new T.Quaternion(); g.ankle.getWorldQuaternion(aq);
        var foot = new T.Vector3(0, 0, 1).applyQuaternion(aq);
        out[s2] = { hanche: hip, genou: deg(thigh, shank), cheville: 90 - deg(shank.clone().negate(), foot),
                    genouSol: Math.round((K.y - 0.066) * 100) + " cm" };
      });
      ["L", "R"].forEach(function (s2) {
        var a = R.arms[s2], S = w(a.sh), E = w(a.el);
        var hq = new T.Quaternion(); a.el.getWorldQuaternion(hq);
        var Hn = new T.Vector3(0, -LEN.fore, 0).applyQuaternion(hq).add(E);
        var upper = E.clone().sub(S), fore = Hn.clone().sub(E);
        out[s2].coude = deg(upper, fore);
        out[s2].avantBrasVertical = deg(fore, new T.Vector3(0, 1, 0));
        out[s2].brasTronc = deg(upper, up.clone().negate());
      });
      if (def) applyPose(current);
      return out;
    },

    // Image fixe de l'exercice (vignette de l'aperçu), sans perturber l'animation en cours
    snapshot: function (name, size) {
      var d = EX[name];
      // vignette déjà dessinée (même dessin de Yass, même pose) : on la reprend telle quelle, sans redessiner la scène
      var key = d && d.poses ? snapKey(name, d, size || 160) : null, hit = key && snapGet(key);
      if (hit) return hit;
      if (!d || !d.poses || !window.THREE) { loadThree().catch(function () {}); return null; }
      if (!R) { R = build(); if (!R) return null; }
      var px = size || 160;
      for (var k in R.props) R.props[k].visible = (d.props || []).indexOf(k) >= 0;
      syncCones(d);
      var th = d.thumb || d.start; if (d.easyUntil && curWeek() <= d.easyUntil && d.poses[th + "K"]) th = th + "K";
      var bd0 = bandDef, bs0 = bandSide; bandDef = d; bandSide = "L";
      R.studio(null);
      var gros = !!(d.inset || d.handTool || d.load || d.zone || d.gymball || d.montant || d.patin || d.cale); if (gros) { showLoad(d, "L"); zonePaint(d, "L"); cueBuild(null); }
      applyPose(d.poses[th]);
      R.renderer.setSize(px, px, false); R.camera.aspect = 1; R.camera.updateProjectionMatrix();
      placeCamera(d, d.camera && d.camera.yaw != null ? d.camera.yaw : 0.6);
      draw();
      var url = R.canvas.toDataURL("image/png");
      if (key) snapPut(key, url);
      if (def) { for (var k2 in R.props) R.props[k2].visible = (def.props || []).indexOf(k2) >= 0; }
      syncCones(def);
      bandDef = bd0; bandSide = bs0;
      if (gros) { if (def && host) { showLoad(def, curSide); zonePaint(def, curSide); } else { showLoad(null, "L"); zonePaint(null); } bandDef = bd0; bandSide = bs0; }
      if (host) resize();
      return url;
    },

    hide: function () {
      if (raf) cancelAnimationFrame(raf);
      if (R) R.studio(null);
      API.endReview();
      raf = 0; host = null; tween = null; paused = false; lastSigns = null;
      if (R && R.signOn) API.signs(null);
      if (R && R.canvas.parentNode) R.canvas.parentNode.removeChild(R.canvas);
    }
  };
})();
