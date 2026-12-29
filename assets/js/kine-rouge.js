/* KinéForce — Muscles en rouge sur les exercices de base.
   Les nouveaux exercices déclarent leur zone eux-mêmes. Ici, on teinte ceux qui n'en ont pas,
   avec la même liste que le mode « Muscles » (KineMuscles). Pied, avant-bras et cou : pas de zone dessinée ici. */
(function () {
  "use strict";
  var JAMBE = ["quadriceps", "ischios", "fessiers", "moyen_fessier", "adducteurs", "flechisseurs_hanche", "rotateurs_hanche", "mollets", "releveurs", "fibulaires"],
      HAUT = ["coiffe", "trapezes", "rhomboides", "grand_dorsal", "pectoraux", "abdominaux", "dentele", "obliques", "lombaires", "deltoide_ant", "deltoide_moy", "deltoide_post", "biceps", "triceps"];
  // Jambe concernée quand ce n'est pas la règle : côté annoncé si l'exercice se fait un côté puis l'autre, sinon les deux
  var COTE = { "Pont en marche": "both", "Kickback fessier à la poulie": "both" };
  ["Descente de marche", "Descente de marche lestée, en 4 secondes", "Presse à une jambe", "Presse à une jambe, descente en 4 secondes", "Abduction de hanche à la poulie", "Clamshell", "Coquillage à l'élastique", "Coquillage pieds décollés", "Abduction couché sur le côté", "Fente arrière", "Fente arrière glissée", "Fente arrière et montée de genou", "Montée sur pointe, serviette sous les orteils", "Étirement du mollet contre le mur", "Étirement du soléaire, genou plié", "Squat bulgare, descente en 4 secondes", "Soulevé de terre sur une jambe, montée de genou", "Équilibre en double tâche"].forEach(function (n) { COTE[n] = "other"; });
  function garde(l, k) { return l.filter(function (x) { return k.indexOf(x) >= 0; }); }
  function rouge() {
    var KM = window.KineMuscles, KB = window.KineBiblio, KA = window.KineAvatar; if (!KM || !KM.of || !KB || !KA || !KA._def) return;
    KB.all().forEach(function (e) {
      var d = KA._def(e.name), l = KM.of(e.name); if (!d || d.zone || !l) return;
      var m = garde(l, JAMBE), ep = garde(l, HAUT); if (!m.length && !ep.length) return;
      var z = {}, c = COTE[e.name] || (d.sides ? "work" : "both");
      if (m.length) { z.leg = c; z.m = m; }
      if (ep.length) { z.ep = ep; z.cote = m.length ? "both" : c; }
      d.zone = z;
    });
  }
  if (document.readyState === "complete") rouge(); else window.addEventListener("load", rouge);
  window.KineRouge = { appliquer: rouge };
})();
