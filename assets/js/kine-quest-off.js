/* ═══════════ KinéForce — questionnaires validés (versions françaises officielles) ═══════════
   Textes recopiés mot pour mot des documents d'origine (archive transmise par Yasser, 19/12/2026) :
   - CAIT-F : français de Belgique, annexe 2 (Elsevier, S1268773119300657, mmc2) ; calcul et seuil dans l'article (0 à 30, seuil 23).
   - VISA-A-F et VISA-P-F : Kaux et coll. (ORBi, Université de Liège), formulaires pp. 1-2, total sur 100.
   - ACL-RSI, version française : Bohu et coll., KSSTA 2014 (supplément 1) ; score = total × 100 / 120.
   - ÉFMI (LEFS, français canadien) : René et coll., Physiother Can 2011, figure 2 ; score sur 80.
   - Échelle Tampa (TSK-CF) : Kori et coll. 1990, traduction French et Roach (outil ikq 002, juin 2005) ;
     items 4, 8, 12 et 16 inversés ; score sur 68.
   Les items restent au vouvoiement, comme dans les versions validées : on ne les réécrit pas.
   Adaptations au format écran (relues par GPT le 19/12) : une question par écran, numérotation conservée,
   consignes du geste papier (« cochez », « encerclez ») remplacées par un choix à toucher, consigne du CAIT
   donnée pour la cheville concernée, astérisques des items inversés du Tampa non montrés au patient,
   apostrophes droites. Les écrans autour (intro, navigation) suivent le ton de l'appli. */
(function () {
  "use strict";
  if (!window.KineQuest) return;
  var Q = KineQuest.Q, ORDER = KineQuest.ORDER;
  var sum = function (r, ids) { return ids.reduce(function (a, k) { return a + (+r[k] || 0); }, 0); };
  var range = function (n) { var o = []; for (var i = 1; i <= n; i++) o.push(i); return o; };
  // Choix à points : la valeur stockée est l'index de la réponse, les points viennent du tableau
  function pick(id, t, opts, sub) {
    return { id: id, type: "choice", t: t, sub: sub, ch: opts.map(function (o, i) { return [o[0], i]; }), pts: opts.map(function (o) { return o[1]; }) };
  }
  function ptsOf(it, v) { return it.pts ? it.pts[+v] : +v; }

  /* ── CAIT-F ── */
  var CAIT = [
    ["J'ai des douleurs à la cheville", [["Jamais", 5], ["Quand je fais du sport", 4], ["Quand je cours sur des surfaces irrégulières", 3], ["Quand je cours sur des surfaces planes", 2], ["Quand je marche sur des surfaces irrégulières", 1], ["Quand je marche sur des surface planes", 0]]],
    ["Ma cheville me semble INSTABLE quand", [["Jamais", 4], ["Parfois quand je fais du sport (pas à chaque fois)", 3], ["A chaque fois que je fais du sport", 2], ["Parfois lors d'activités quotidiennes", 1], ["Fréquemment lors d'activités quotidiennes", 0]]],
    ["Quand je pivote BRUSQUEMENT, j'ai l'impression que ma cheville est INSTABLE", [["Jamais", 3], ["Parfais quand je cours", 2], ["Souvent quand je cours", 1], ["Quand je marche", 0]]],
    ["Quand je descends les escaliers, j'ai l'impression que ma cheville est INSTABLE", [["Jamais", 3], ["Si je vais vite", 2], ["Occasionnellement", 1], ["Toujours", 0]]],
    ["Quand je me tiens sur UNE jambe, j'ai l'impression que ma cheville est INSTABLE", [["Jamais", 2], ["Quand je suis sur la pointe du pied", 1], ["Quand j'ai le pied à plat", 0]]],
    ["J'ai l'impression que ma cheville est INSTABLE quand", [["Jamais", 3], ["Je sautille d'un côté à l'autre", 2], ["Je sautille sur place", 1], ["Je saute", 0]]],
    ["J'ai l'impression que ma cheville est INSTABLE quand", [["Jamais", 4], ["Je cours sur des surfaces irrégulières", 3], ["Je trottine sur des surfaces irrégulières", 2], ["Je marche sur des surfaces irrégulières", 1], ["Je marche sur des surfaces planes", 0]]],
    ["HABITUELLEMENT, quand ma cheville commence à se tordre, je peux l'arrêter", [["Immédiatement", 3], ["Souvent", 2], ["Parfois", 1], ["Jamais", 0], ["Je ne me suis jamais tordu la cheville", 3]]],
    ["Après un incident HABITUEL de torsion de cheville, ma cheville revient à la « normale »", [["Presque immédiatement", 3], ["En moins d'une journée", 2], ["En un à deux jours", 1], ["En plus de deux jours", 0], ["Je ne me suis jamais tordu la cheville", 3]]]
  ];
  function caitItems(Z, rep, cote) {
    var cv = cote === "G" ? "gauche" : cote === "D" ? "droite" : "";
    return CAIT.map(function (x, i) { return pick("c" + (i + 1), (i + 1) + ". " + x[0], x[1], "Cochez la phrase qui décrit le MIEUX votre cheville" + (cv ? " " + cv : "") + "."); });
  }
  Q.cait = { nom: "CAIT (instabilité de cheville)", court: "9 questions sur la stabilité de la cheville, score sur 30", dur: "2 minutes", only: "cait", off: "CAIT-F",
    items: function (Z, rep, cote) { return caitItems(Z, rep, cote); },
    calc: function (r) { var its = caitItems(), s = 0; its.forEach(function (it) { s += ptsOf(it, r[it.id]) || 0; }); return { score: s, m: { cait: s } }; }, u: "/30" };

  /* ── VISA-A-F et VISA-P-F ── */
  var DOU = { lo: "Douleur extrême", hi: "Pas de douleur" };
  var Q7 = pick("q7", "7. Pratiquez-vous actuellement un sport ou une autre activité physique ?", [["Pas du tout", 0], ["Entraînement/compétition modifié", 4],
    ["Entraînement/compétition complet mais à un niveau différent (inférieur) de celui qui a vu les symptômes apparaître", 7],
    ["Entraînement/compétition à un niveau identique ou supérieur de celui qui a vu les symptômes apparaître", 10]]);
  var Q8 = pick("q8", "8. Complétez uniquement A, B ou C pour cette question :", [
    ["Si vous ne ressentez aucune douleur pendant la pratique sportive, veuillez compléter uniquement la Q8A.", 0],
    ["Si vous ressentez une douleur pendant la pratique sportive mais qu'elle ne vous empêche pas de poursuivre celles-ci, veuillez compléter uniquement la Q8B.", 0],
    ["Si vous ressentez une douleur qui vous empêche de poursuivre l'activité sportive, veuillez compléter uniquement la Q8C.", 0]]);
  function visa(def) {
    return function (Z, rep) {
      var L = def.q.map(function (x, i) { return { id: "q" + (i + 1), type: "scale", t: (i + 1) + ". " + x[0], sub: x[3], lo: x[1], hi: x[2] }; });
      L.push(Q7, Q8);
      if (rep.q8 != null) { var b = def.q8[+rep.q8]; L.push(pick("q8x", b[0], def.dur.map(function (d, i) { return [d, b[1][i]]; }))); }
      return L;
    };
  }
  function visaCalc(def, key) {
    return function (r) {
      var s = sum(r, ["q1", "q2", "q3", "q4", "q5", "q6"]) + (Q7.pts[+r.q7] || 0);
      if (r.q8 != null && r.q8x != null) s += def.q8[+r.q8][1][+r.q8x] || 0;
      var m = {}; m[key] = s; return { score: s, m: m };
    };
  }
  var VA = {
    q: [["Lorsque vous vous levez le matin, durant combien de minutes présentez-vous une raideur au niveau du tendon d'Achille?", "100 min", "0 min"],
      ["Après échauffement matinal, ressentez-vous des douleurs lorsque vous effectuez l'étirement complet du tendon d'Achille (en étant sur le bord d'une marche avec le genou en extension) ?", DOU.lo, DOU.hi],
      ["Après avoir marché sur sol plat pendant 30 minutes, ressentez-vous des douleurs au cours des 2 heures suivantes ?", DOU.lo, DOU.hi, "(Si vous en êtes incapable à cause de la douleur, indiquez un score de 0 pour cette question)."],
      ["Ressentez-vous des douleurs quand vous descendez les escaliers (avec un cycle de marche normal) ?", DOU.lo, DOU.hi],
      ["Ressentez-vous des douleurs pendant ou immédiatement après vous être mis 10 fois sur la pointe d'un pied (sur une surface plate) ?", DOU.lo, DOU.hi],
      ["Combien de sauts unipodaux (sur une jambe) pouvez-vous accomplir sans ressentir de douleur ?", "0", "10"]],
    dur: ["0 min", "1-10 min", "11-20 min", "21-30 min", ">30 min"],
    q8: [["Q8A) Si vous ne ressentez aucune douleur pendant la pratique sportive, combien de temps pouvez-vous vous entraîner/jouer ?", [0, 7, 14, 21, 30]],
      ["Q8B) Si vous ressentez une douleur pendant la pratique sportive mais qu'elle ne vous empêche pas de poursuivre celle-ci, combien de temps pouvez-vous vous entraîner/jouer ?", [0, 4, 10, 14, 20]],
      ["Q8C) Si vous ressentez une douleur qui vous empêche de poursuivre l'activité sportive, combien de temps pouvez-vous vous entraîner/jouer ?", [0, 2, 5, 7, 10]]]
  };
  var VP = {
    q: [["Combien de minutes pouvez-vous rester assis sans douleur ?", "0 min", "100 min"],
      ["Ressentez-vous des douleurs lorsque vous descendez les escaliers (avec un cycle de marche normal)?", DOU.lo, DOU.hi],
      ["Ressentez-vous des douleurs au genou lors de son extension active sans appui ?", DOU.lo, DOU.hi],
      ["Ressentez-vous des douleurs lorsque vous êtes debout pieds joints, et que vous vous laissez aller en avant pour vous réceptionner avec la jambe douloureuse (fente avant genou en charge) ?", DOU.lo, DOU.hi],
      ["Présentez-vous des difficultés lors de squats ?", "Incapable", "Aucun problème"],
      ["Présentez-vous des douleurs pendant ou immédiatement après avoir réalisé 10 sautillements unipodaux (sur une jambe) ?", "Douleur extrême/incapable", "Pas de douleur"]],
    dur: ["0 min", "0-5 min", "6-10 min", "11-15 min", ">15 min"],
    q8: [["Q8A) Si vous ne ressentez aucune douleur pendant la pratique sportive, combien de temps pouvez-vous vous entraîner/jouer ?", [0, 7, 14, 21, 30]],
      ["Q8B) Si vous ressentez de la douleur pendant la pratique sportive mais qu'elle ne vous empêche pas de poursuivre celle-ci, combien de temps pouvez-vous vous entraîner/jouer ?", [0, 4, 10, 14, 20]],
      ["Q8C) Si vous ressentez une douleur qui vous empêche de poursuivre l'activité sportive, combien de temps pouvez-vous vous entraîner/jouer ?", [0, 2, 5, 7, 10]]]
  };
  Q.visaa = { nom: "VISA-A (tendon d'Achille)", court: "8 questions sur le tendon d'Achille, score sur 100", dur: "3 minutes", only: "visaa", off: "VISA-A-F",
    items: visa(VA), calc: visaCalc(VA, "visaa"), u: "/100" };
  Q.visap = { nom: "VISA-P (tendon rotulien)", court: "8 questions sur le tendon rotulien, score sur 100", dur: "3 minutes", only: "visap", off: "VISA-P-F",
    items: visa(VP), calc: visaCalc(VP, "visap"), u: "/100" };

  /* ── ACL-RSI (version française) ── */
  var SUR = ["Pas du tout sûr", "Totalement sûr"];
  var RSI = [
    ["Pensez-vous pouvoir pratiquer votre sport au même niveau qu'auparavant?", SUR],
    ["Pensez-vous que vous pourriez vous blesser de nouveau le genou si vous repreniez le sport?", ["Extrêmement probable", "Pas du tout probable"]],
    ["Êtes-vous inquiet à l'idée de reprendre votre sport?", ["Extrêmement inquiet", "Pas du tout inquiet"]],
    ["Pensez-vous que votre genou sera stable lors de votre pratique sportive ?", SUR],
    ["Pensez-vous pouvoir pratiquer votre sport sans vous soucier de votre genou ?", SUR],
    ["Etes-vous frustré de devoir tenir compte de votre genou lors de votre pratique sportive ?", ["Extrêmement frustré", "Pas du tout frustré"]],
    ["Craignez-vous de vous blesser de nouveau le genou lors de votre pratique sportive ?", ["Crainte extrême", "Aucune crainte"]],
    ["Pensez-vous que votre genou peut résister aux contraintes ?", SUR],
    ["Avez-vous peur de vous reblesser accidentellement le genou lors de votre pratique sportive ?", ["Très peur", "Pas du tout peur"]],
    ["Est-ce que l'idée de devoir éventuellement vous faire réopérer ou rééduquer vous empêche de pratiquer votre sport ?", ["Tout le temps", "A aucun moment"]],
    ["Etes-vous confiant en votre capacité à bien pratiquer votre sport ?", ["Pas du tout confiant", "Totalement confiant"]],
    ["Vous sentez-vous détendu à l'idée de pratiquer votre sport?", ["Pas du tout détendu", "Totalement détendu"]]
  ];
  Q.aclrsi = { nom: "ACL-RSI (retour au sport)", court: "12 questions sur la confiance pour reprendre le sport, score sur 100", dur: "3 minutes", only: "aclrsi", off: "ACL-RSI, version française",
    items: function () { return RSI.map(function (x, i) { return { id: "r" + (i + 1), type: "scale", t: (i + 1) + ". " + x[0], sub: i === 0 ? "Merci de répondre aux questions suivantes concernant le sport principal que vous pratiquiez avant l'accident. Pour chaque question, cochez la case entre les deux extrêmes selon ce qui vous parait correspondre le mieux à la situation actuelle de votre genou." : null, lo: x[1][0], hi: x[1][1] }; }); },
    calc: function (r) { var t = sum(r, range(12).map(function (i) { return "r" + i; })), s = Math.round(t * 100 / 120 * 10) / 10; return { score: s, m: { aclrsi: s } }; }, u: "/100" };

  /* ── ÉFMI (LEFS, français canadien) ── */
  var EF = ["Faire vos activités habituelles au travail, à la maison ou à l'école.", "Participer à vos passe-temps, vos loisirs ou vos activités sportives habituelles.",
    "Entrer ou sortir de la baignoire.", "Marcher d'une pièce à l'autre à la maison.", "Mettre vos souliers ou vos bas.", "Vous accroupir.",
    "Soulever un objet du plancher, par exemple un sac d'épicerie.", "Effectuer des activités légères autour de la maison, par exemple laver le comptoir.",
    "Effectuer des activités lourdes autour de la maison, par exemple passer l'aspirateur.", "Entrer ou sortir de la voiture.", "Marcher une distance de deux coins de rue.",
    "Marcher une distance d'un mille (1.6 km).", "Monter ou descendre 10 marches (environ un étage).", "Vous tenir debout pendant 1 heure.", "Rester assis pendant 1 heure.",
    "Courir sur un terrain plat.", "Courir sur un terrain inégal.", "Changer brusquement de direction lors d'une course rapide.", "Sautiller.", "Vous retourner dans le lit."];
  var EF_INTRO = "Nous sommes intéressés à savoir si vous avez de la difficulté à réaliser les activités énumérées ci-dessous en rapport avec votre problème au(x) membre(s) inférieur(s) pour lequel vous consultez actuellement. Veuillez fournir une réponse pour chacune des activités.";
  var EFC = [["Extrêmement difficile ou incapable de réaliser l'activité", 0], ["Beaucoup de difficulté", 1], ["Difficulté modérée", 2], ["Un peu de difficulté", 3], ["Aucune difficulté", 4]];
  Q.efmi = { nom: "ÉFMI (fonction du membre inférieur)", court: "20 activités de la vie courante, score sur 80", dur: "4 minutes", zones: ["genou", "cheville", "hanche"], off: "ÉFMI (LEFS)",
    items: function () { return EF.map(function (t, i) { return pick("e" + (i + 1), String.fromCharCode(97 + i) + ". " + t, EFC, (i === 0 ? EF_INTRO + " " : "") + "Aujourd'hui, avez-vous ou auriez-vous de la difficulté à :"); }); },
    calc: function (r) { var s = 0; for (var i = 1; i <= 20; i++) s += EFC[+r["e" + i]] ? EFC[+r["e" + i]][1] : 0; return { score: s, m: { efmi: s } }; }, u: "/80" };

  /* ── Échelle Tampa (TSK-CF) ── */
  var TK = ["J'ai peur de me blesser si je fais de l'activité physique", "Ma douleur ne ferait qu'intensifier si j'essayais de la vaincre", "Mon corps me dit que quelque chose ne va vraiment pas",
    "Si je faisais de l'activité physique, ma douleur serait probablement soulagée", "Les gens ne prennent pas mon état de santé assez au sérieux", "Mon accident a mis mon corps en danger pour le reste de mes jours",
    "La douleur signifie toujours que je me suis blessé(e)", "Même si quelque chose aggrave ma douleur, cela ne veut pas dire que c'est dangereux", "J'ai peur de me blesser accidentellement",
    "La meilleure façon d'empêcher que ma douleur s'aggrave est de m'assurer de ne pas faire des mouvements inutiles", "Je n'aurais pas tant de douleurs s'il ne se passait pas quelque chose de grave dans mon corps",
    "Bien que ma condition soit pénible, je serais mieux si j'étais physiquement actif(ve)", "La douleur m'indique quand arrêter de faire des activités physiques pour que je ne me blesse pas",
    "Il n'est pas prudent qu'une personne avec un état de santé comme le mien soit physiquement active", "Je ne peux pas faire tout ce qu'une personne normale peut faire parce que j'ai plus de risques de me blesser",
    "Bien qu'il y ait quelque chose qui me cause beaucoup de douleurs, je ne pense pas que ce soit vraiment grave", "Personne ne devrait être obligé de faire des exercices lorsqu'il(elle) ressent de la douleur"];
  var TKC = [["Fortement en désaccord", 1], ["Quelque peu en désaccord", 2], ["Quelque peu en accord", 3], ["Fortement en accord", 4]];
  var TK_INV = [4, 8, 12, 16];
  Q.tsk = { nom: "Échelle Tampa (peur du mouvement)", court: "17 affirmations sur la peur de bouger, score sur 68", dur: "3 minutes", off: "Tampa TSK-CF",
    items: function () { return TK.map(function (t, i) { return pick("t" + (i + 1), (i + 1) + ". " + t, TKC, i === 0 ? "Veuillez lire attentivement chaque question et choisir la réponse qui correspond le mieux à vos sentiments." : null); }); },
    calc: function (r) {
      var s = 0;
      for (var i = 1; i <= 17; i++) { var v = TKC[+r["t" + i]]; if (!v) continue; s += TK_INV.indexOf(i) >= 0 ? 5 - v[1] : v[1]; }
      return { score: s, m: { tsk: s } };
    }, u: "/68" };

  ["cait", "visaa", "visap", "aclrsi", "efmi", "tsk"].forEach(function (k) { if (ORDER.indexOf(k) < 0) ORDER.push(k); });
})();
