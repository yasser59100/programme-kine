/* ═══════════ KinéForce — zone qui travaille, en rouge, sur les exercices des parcours d'épaule ═══════════
   Même teinte que les ischios, le coude et le bas du dos. Muscles : les deux premiers de kine-muscles.js.
   work : le bras du côté annoncé ; other : l'autre bras de l'animation ; both : les deux. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar._def) return;
  var Z = [
    ["other", "deltoide_moy coiffe", ["Pousser le coude contre le mur, sur le côté"]],
    ["both", "coiffe rhomboides", ["Ouvrir un bras puis l'autre à l'élastique"]],
    ["both", "coiffe trapezes", ["Le W à l'élastique"]],
    ["both", "deltoide_ant", ["Élévation frontale avec bouteilles"]],
    ["both", "deltoide_ant abdominaux", ["Marche de l'ours"]],
    ["both", "deltoide_ant coiffe", ["Ciseaux rapides des bras à l'élastique"]],
    ["both", "deltoide_ant deltoide_moy", ["Élévation des bras en diagonale", "Développé épaules assis"]],
    ["both", "deltoide_ant dentele", ["Le mime contre la vitre", "Élévation du bâton bras tendus"]],
    ["both", "deltoide_moy coiffe", ["Élévation dans le plan de l'omoplate", "Élévation latérale"]],
    ["both", "deltoide_post coiffe", ["Face pull à l'élastique"]],
    ["both", "deltoide_post rhomboides", ["L'oiseau, buste penché"]],
    ["both", "deltoide_post trapezes", ["Bras en arrière à plat ventre"]],
    ["both", "deltoide_post triceps", ["Le bâton dans le dos"]],
    ["both", "dentele", ["Pompe au mur avec poussée des omoplates", "Pompe des omoplates sur les genoux"]],
    ["both", "dentele abdominaux", ["À quatre pattes, la main glisse", "Planche, la main glisse sur le côté", "Toucher l'épaule, genoux décollés", "Toucher d'épaule en planche"]],
    ["both", "dentele pectoraux", ["Le grand câlin à l'élastique", "Coups de poing alternés à l'élastique"]],
    ["both", "dentele trapezes", ["Avant-bras qui montent sur le mur", "Wall slides"]],
    ["both", "grand_dorsal", ["Reculer le bassin, mains sur la table"]],
    ["both", "grand_dorsal deltoide_post", ["Bras tendus vers les hanches à l'élastique"]],
    ["both", "obliques dentele", ["L'ange en planche latérale"]],
    ["both", "pectoraux deltoide_ant", ["Le bâton passe par-dessus la tête"]],
    ["both", "pectoraux triceps", ["Pompe explosive contre le mur", "Pompes inclinées", "Pompes contre le mur", "Chute contrôlée sur les mains contre le mur", "Pompes complètes", "Pompe avec rotation en T"]],
    ["both", "rhomboides deltoide_post", ["Pull-apart à l'élastique"]],
    ["both", "rhomboides trapezes", ["Serrage des omoplates"]],
    ["both", "trapezes", ["Haussement et enroulement des épaules"]],
    ["both", "trapezes coiffe", ["Haut les mains à l'élastique"]],
    ["both", "trapezes deltoide_moy", ["Élévation en Y"]],
    ["both", "trapezes dentele", ["L'ange au sol"]],
    ["both", "trapezes rhomboides", ["T au sol", "Superman en Y et en W"]],
    ["other", "coiffe", ["Pousser le dos de la main contre le mur", "Pendulaire de Codman"]],
    ["other", "coiffe deltoide_post", ["Rotation externe à l'élastique", "Rotation externe couché sur le côté"]],
    ["other", "coiffe pectoraux", ["Rotation interne à l'élastique"]],
    ["other", "deltoide_moy coiffe", ["Lever le bras sur le côté, couché"]],
    ["other", "deltoide_moy dentele", ["Grimper avec la main sur le mur, de côté"]],
    ["other", "grand_dorsal rhomboides", ["Rowing un bras appui chaise"]],
    ["work", "coiffe", ["Tourner le bras, coude sur la table", "La serviette dans le dos", "Tourner le bras avec un bâton, couché", "Pas de côté, coude collé", "Rotations couché, bras en croix", "Petites rotations rapides à l'élastique"]],
    ["work", "coiffe deltoide_ant", ["Lancer de balle contre le mur"]],
    ["work", "coiffe deltoide_moy", ["Porté d'une bouteille bras tendu en l'air"]],
    ["work", "coiffe deltoide_post", ["Rotations rapides, coude levé, à l'élastique", "Rotation externe à 90° à l'élastique", "Rotation externe au bâton, coude au corps", "Étirement de l'épaule couché sur le côté"]],
    ["work", "coiffe dentele", ["L'horloge au mur", "Petits gestes rapides, bras vers le plafond"]],
    ["work", "coiffe pectoraux", ["Rotation interne à 90° à l'élastique", "Pousser la main contre le ventre"]],
    ["work", "deltoide_ant", ["Élévation du bras aidée, couché", "Marche des doigts sur le mur", "Glissement de la main sur la table"]],
    ["work", "deltoide_ant coiffe", ["Le grand cercle lent", "Diagonale vers le haut à l'élastique", "Dribbler contre le mur, bras levé", "Contraction de l'épaule contre le mur"]],
    ["work", "deltoide_ant deltoide_moy", ["Tenir le bras à mi-hauteur"]],
    ["work", "deltoide_ant dentele", ["Lever le bras seul, couché"]],
    ["work", "deltoide_moy", ["Écarter le bras avec un bâton", "Glisser la main sur le côté, sur la table"]],
    ["work", "deltoide_moy coiffe", ["Le cow-boy au lasso"]],
    ["work", "deltoide_post rhomboides", ["Étirement du bras croisé devant la poitrine"]],
    ["work", "deltoide_post triceps", ["Pousser le coude contre le mur, derrière"]],
    ["work", "dentele pectoraux", ["Coup de poing vers le plafond"]],
    ["work", "grand_dorsal pectoraux", ["Diagonale vers le bas à l'élastique"]],
    ["work", "rhomboides trapezes", ["Démarrer la tondeuse à l'élastique"]]
  ];
  // L'ancien exercice de poussée contre le mur reçoit la même mise en scène : main écartée, posée, puis flèche et ondes pendant la poussée
  var C = KineAvatar._def("Contraction de l'épaule contre le mur"), m = KineAvatar.lib.merge, st = KineAvatar.lib.step;
  if (C && C.poses.rest.LA.hand) {
    var h = C.poses.push.LA.hand, loin = JSON.parse(JSON.stringify(C.poses.rest)); loin.LA.hand.at[2] -= 0.1; h.pole = [0.45, -1, -0.5]; loin.LA.hand.pole = h.pole;
    loin.RA = { ang: [2, 17, 0, 6] }; C.poses.push.RA = loin.RA;
    C.poses = { rest: loin, pose: m(C.poses.push, {}), push: C.poses.push };
    C.steps = [st("pose", 1, "Poing contre le mur", null, "up"), st("push", 0.6, "Pousse sans bouger", null, "up"), st("push", 5, "Pousse sans bouger", "On pousse contre le mur, le bras ne bouge pas", "hold"), st("rest", 1.5, "Relâche doucement", "On relâche", "down")];
    C.cues = [{ type: "pousse", on: ["push"], p: [h.at[0], h.at[1], 0.557], dir: [0, 0, 1], dec: [0, -0.13, 0] }];
    C.camera = { yaw: 1.46, pitch: 0.08, dist: 2.4, ty: 1.2, tz: 0.28, keep: true };
  }
  // Rotation externe au bâton : coudes pliés à angle droit, coude fixe, écart des mains constant
  var B = KineAvatar._def("Rotation externe au bâton, coude au corps"), lib = KineAvatar.lib;
  if (B && lib.arcs) {
    var baton = function (t) {
      var r = t * Math.PI / 180, S = [0.205, 1.42, 0], E = [0.29, 1.158, 0], c = [E[0] + 0.258 * Math.sin(r), E[1] + 0.01, E[2] + 0.258 * Math.cos(r)], u = (t + 22) / 72;
      return m(lib.STAND(0.13, 6), { LA: { hand: { at: c, pole: E.map(function (e, i) { return (e - (S[i] + c[i]) / 2) * 8; }) } }, RA: { hand: { at: [c[0] - 0.5, c[1], 0.24 + 0.05 * u], pole: [-1, -0.7 + 0.4 * u, -0.3] } } });
    };
    B.arc = baton; B.poses = lib.arcs(baton, { in: -22, out: 50 }); B.start = "in"; B.thumb = "out";
    B.steps = [st("out", 2, "Pousse le bâton", "La bonne main pousse le bâton : l'autre main part vers l'extérieur, coude collé", "up"), st("out", 1.5, "On tient", null, "hold"), st("in", 2, "On revient", null, "down")];
    B.camera = { yaw: 0.25, pitch: 0.22, dist: 2.9, ty: 1.2, keep: true };
  }
  // Rowing appui chaise : vu du côté du bras qui tire
  var RC = KineAvatar._def("Rowing un bras appui chaise"); if (RC && RC.camera && RC.camera.yaw > 0) { RC.camera = m(RC.camera, { yaw: -RC.camera.yaw }); RC.camFlip = true; }
  // Pompe explosive : un seul élan continu, de l'amorti jusqu'au décollage des mains
  var PE = KineAvatar._def("Pompe explosive contre le mur");
  if (PE) PE.camera = { yaw: 1.43, pitch: 0.08, dist: 3.6, ty: 1.0, tz: 0.05 };   // dans l'axe du mur : on voit les mains décoller
  if (PE && KineAvatar.flux && PE.poses.vol) KineAvatar.flux("Pompe explosive contre le mur", [
    { p: PE.poses.haut, n: "haut", fin: "contact", d: 0.38, l: "Reprends contact", k: "down" }, { p: PE.poses.bas, n: "bas", d: 0.7, l: "Amortis avec les bras", k: "down" },
    { p: PE.poses.haut, n: "pousse", d: 0.32 }, { p: PE.poses.vol, n: "vol", d: 0.28, l: "Pousse fort, les mains décollent", k: "up" }]);
  // L'épaule est en rouge dès qu'elle travaille, même quand le muscle principal est à côté (omoplate, pectoraux, dos)
  var PLUS = {
    deltoide_ant: ["Pompes contre le mur", "Pompes inclinées", "Pompes complètes", "Pompe avec rotation en T", "Pompe explosive contre le mur", "Chute contrôlée sur les mains contre le mur", "Toucher d'épaule en planche",
      "Toucher l'épaule, genoux décollés", "Pompe au mur avec poussée des omoplates", "Pompe des omoplates sur les genoux", "Coup de poing vers le plafond", "Le grand câlin à l'élastique", "Coups de poing alternés à l'élastique",
      "À quatre pattes, la main glisse", "Planche, la main glisse sur le côté"],
    deltoide_moy: ["Wall slides", "L'ange au sol", "L'ange en planche latérale", "Haussement et enroulement des épaules"],
    deltoide_post: ["Superman en Y et en W", "T au sol", "Rowing un bras appui chaise", "Serrage des omoplates", "Reculer le bassin, mains sur la table", "Diagonale vers le bas à l'élastique", "Démarrer la tondeuse à l'élastique"],
    coiffe: ["Avant-bras qui montent sur le mur"]
  };
  // Exercices du reste de l'appli où l'épaule travaille
  Z = Z.concat([
    ["both", "pectoraux triceps deltoide_ant", ["Pompes sur genoux", "Pompes avec pause en bas", "Pompes, descente en 4 secondes", "Pompes plyométriques", "Pompes diamant", "Inchworm et pompes", "Dips sur chaise", "Dips sur chaise, descente en 4 secondes", "Développé couché aux haltères"]],
    ["both", "deltoide_ant deltoide_moy triceps", ["Pike push-up", "Développé épaules aux haltères", "Développé épaules, descente en 4 secondes", "Squat et développé avec bouteilles"]],
    ["both", "deltoide_ant", ["Squat + élévation bras", "Le boxeur", "Le grimpeur debout", "Le cueilleur de pommes", "Bras levés avec élastique, dos appuyé"]],
    ["both", "deltoide_moy", ["Jumping jack sans saut", "L'hélicoptère"]],
    ["both", "deltoide_moy coiffe", ["Élévation latérale, descente en 4 secondes"]],
    ["both", "grand_dorsal rhomboides deltoide_post", ["Rowing deux bras penché", "Tirage horizontal à l'élastique", "Tirage horizontal à la poulie", "Tirage inversé sous une table", "Tirage inversé, descente en 4 secondes"]],
    ["both", "grand_dorsal deltoide_post", ["Tirage bras tendus à la poulie", "Tirage vertical", "Tirage serviette au-dessus de la tête"]],
    ["both", "rhomboides deltoide_post", ["Écartement de serviette bras tendus"]],
    ["both", "coiffe rhomboides deltoide_post", ["Le papillon"]],
    ["both", "deltoide_post coiffe", ["Face pull à la poulie"]],
    ["both", "trapezes rhomboides deltoide_post", ["Y-T-W lestés à plat ventre"]],
    ["other", "pectoraux deltoide_ant", ["Étirement des pectoraux contre le mur"]],
    ["other", "deltoide_ant pectoraux triceps", ["Développé landmine à un bras"]],
    ["work", "deltoide_moy trapezes", ["Marche avec une charge au-dessus de la tête"]],
    ["other", "coiffe pectoraux", ["Rotation interne à la poulie"]],
    ["other", "coiffe pectoraux", ["Rotation interne à l'élastique, retour en 4 secondes"]],
    ["other", "coiffe deltoide_post", ["Rotation externe à la poulie", "Rotation externe d'épaule", "Rotation externe couché sur le côté, retour en 4 secondes"]],
    ["work", "coiffe deltoide_post", ["Rotation externe à 90°, retour en 4 secondes"]],
    ["other", "grand_dorsal rhomboides deltoide_post", ["Rowing un bras à l'haltère"]],
    ["other", "lombaires deltoide_ant", ["Superman quadrupédique en gainage"]]
  ]);
  function pose() {
    var KM = window.KineMuscles;
    Z.forEach(function (z) {
      z[2].forEach(function (n) {
        var d = KineAvatar._def(n); if (!d || (d.zone && !d.zone.dos)) return;
        var ep = z[1].split(" "); Object.keys(PLUS).forEach(function (k) { if (PLUS[k].indexOf(n) >= 0) ep.push(k); });
        d.zone = { ep: ep, cote: z[0] };
        if (KM && KM.plus) KM.plus(n, ep);   // le mode « Muscles » allume les mêmes muscles que le rouge
      });
    });
  }
  pose(); document.addEventListener("DOMContentLoaded", pose);   // second passage : exercices de la salle et variantes, chargés après
})();
