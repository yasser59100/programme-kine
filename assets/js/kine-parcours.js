/* ═══════════ KinéForce — Parcours de rééducation (contenu clinique) ═══════════
   Pour chaque pathologie : les mesures à faire au cabinet, les étapes, les objectifs
   pour passer à l'étape suivante (cochés par le kiné ou calculés depuis le bilan),
   les exercices proposés (dans la bibliothèque de l'appli) et les sources.
   Les seuils sont des repères tirés de la littérature : le kiné les ajuste pour chaque patient.
   Aucune donnée patient ici : seulement du contenu. */
var KineParcours = (function () {
  "use strict";

  /* ════════ Les mesures ════════
     s : mesurée des deux côtés (calcul de la symétrie) ; n : nombre d'essais ; lo : plus petit = mieux ;
     incl : mesurable avec le téléphone (inclinomètre) ; ch : choix proposés (valeur = indice) */
  var M = {
    quad:   { l: "Force du quadriceps", c: "Quadri", u: "kg", s: 1, n: 3, g: "Force", how: "Assis, genou fléchi à 60°, dynamomètre à la cheville, 3 essais de 5 s, on garde le meilleur. Toujours la même position." },
    ischio: { l: "Force des ischio-jambiers", u: "kg", s: 1, n: 3, g: "Force", how: "Assis, genou fléchi à 60°, dynamomètre derrière la cheville, 3 essais de 5 s." },
    abdh:   { l: "Force des abducteurs de hanche", u: "kg", s: 1, n: 3, g: "Force", how: "Couché sur le côté, dynamomètre au-dessus de la malléole externe, 3 essais de 5 s." },
    flex:   { l: "Flexion du genou", c: "Flexion", u: "°", s: 1, incl: 1, g: "Amplitude", how: "Couché sur le dos, talon qui glisse vers la fesse. Au téléphone : posé sur la cuisse puis sur le tibia." },
    ext:    { l: "Extension du genou", c: "Extension", u: "°", s: 1, incl: 1, g: "Amplitude", how: "0 = extension complète, valeur négative = déficit (−5 = il manque 5°), positive = hyperextension." },
    peri:   { l: "Périmètre au milieu de la rotule", u: "cm", s: 1, g: "Périmètre", how: "Mètre ruban au milieu de la rotule, genou tendu et détendu. Reflète l'épanchement." },
    cuisse: { l: "Périmètre de la cuisse (15 cm au-dessus de la rotule)", u: "cm", s: 1, g: "Périmètre", how: "Repère pris depuis la pointe de la rotule. Reflète la fonte musculaire." },
    epanch: { l: "Épanchement (test du balayage)", ch: ["Aucun", "Traces", "1+", "2+", "3+"], g: "Périmètre", how: "Balayage de bas en haut du côté interne puis du côté externe : on observe la vague de liquide." },
    hop1:   { l: "Saut sur une jambe, en distance", c: "Saut", u: "cm", s: 1, n: 3, g: "Fonction", how: "Départ et réception sur la même jambe, réception tenue 2 s. Meilleur de 3 essais." },
    hop3:   { l: "Triple saut sur une jambe", u: "cm", s: 1, n: 3, g: "Fonction", how: "Trois sauts enchaînés sur la même jambe, réception tenue." },
    hop6:   { l: "6 m à cloche-pied, chronométré", u: "s", s: 1, n: 3, lo: 1, g: "Fonction", how: "6 mètres le plus vite possible sur une jambe." },
    yb:     { l: "Y-balance, direction antérieure", u: "cm", s: 1, n: 3, g: "Fonction", how: "Debout sur une jambe, l'autre pied pousse le plus loin possible vers l'avant sans perdre l'équilibre." },
    sts30:  { l: "Lever de chaise en 30 s", c: "Lever de chaise", u: "fois", g: "Fonction", how: "Chaise de 43 cm environ, bras croisés : nombre de levers complets en 30 secondes." },
    tug:    { l: "Timed Up and Go", u: "s", lo: 1, g: "Fonction", how: "Se lever, marcher 3 m, faire demi-tour, revenir s'asseoir, à vitesse habituelle." },
    marche40:{ l: "Marche rapide 4 × 10 m", u: "s", lo: 1, g: "Fonction", how: "40 m au total en 4 allers-retours de 10 m, vite mais en sécurité." },
    sldec:  { l: "Douleur au squat déclive sur une jambe", u: "/10", lo: 1, g: "Douleur", how: "Squat sur une jambe sur un plan incliné à 25°, jusqu'à 60° de flexion : douleur de 0 à 10." },
    dou:    { l: "Douleur à l'effort", c: "Douleur", u: "/10", lo: 1, g: "Douleur", how: "Douleur la plus forte pendant les activités de la semaine, de 0 à 10." },
    visap:  { l: "Score VISA-P", c: "VISA-P", u: "/100", g: "Questionnaire", how: "Questionnaire de la tendinopathie rotulienne : 100 = aucune gêne." },
    akps:   { l: "Score de Kujala (AKPS)", c: "Kujala", u: "/100", g: "Questionnaire", how: "Questionnaire de la douleur antérieure du genou : 100 = aucune gêne." },
    aclrsi: { l: "Score ACL-RSI", u: "/100", g: "Questionnaire", how: "Confiance psychologique pour reprendre le sport après une lésion du LCA." },
    efmi:   { l: "ÉFMI (LEFS), fonction du membre inférieur", c: "ÉFMI", u: "/80", g: "Questionnaire", how: "Échelle fonctionnelle des membres inférieurs, 20 activités : 80 = aucune difficulté." },
    tsk:    { l: "Échelle Tampa (peur du mouvement)", c: "Tampa", u: "/68", lo: 1, g: "Questionnaire", how: "Kinésiophobie : plus le score est haut, plus la peur du mouvement est forte. 40 ou plus : kinésiophobie significative (Vlaeyen)." },
    koos:   { l: "KOOS, sous-score Douleur", u: "/100", g: "Questionnaire", how: "100 = aucune douleur." },
    /* cheville et pied */
    dfl:    { l: "Fente contre le mur (distance orteil-mur)", u: "cm", s: 1, n: 3, g: "Amplitude", c: "Fente au mur", how: "Pied face au mur, le genou vient toucher le mur sans que le talon décolle : on recule le pied jusqu'à la plus grande distance possible. Repère : moins de 9 à 10 cm, ou plus de 2 cm d'écart avec l'autre côté, est limitant." },
    dfa:    { l: "Flexion dorsale en charge (angle du tibia)", u: "°", s: 1, incl: 2, g: "Amplitude", c: "Flexion dorsale", how: "Même fente contre le mur, à la distance maximale : angle du tibia avec la verticale. Au téléphone : posé à plat sur l'avant du tibia, le haut du téléphone vers le genou." },
    atra:   { l: "Angle de repos du tendon d'Achille (ATRA)", u: "°", s: 1, g: "Amplitude", c: "ATRA", how: "À plat ventre, genou fléchi à 90°, cheville détendue : angle de flexion plantaire de la cheville, en degrés. Plus petit que du côté sain : le tendon est plus long." },
    fig8:   { l: "Périmètre en huit de la cheville", u: "cm", s: 1, g: "Périmètre", c: "Œdème", how: "Mètre ruban en huit : malléole externe, sous la voûte, malléole interne, puis devant le cou-de-pied. Reflète l'œdème." },
    heel:   { l: "Élévations du talon sur une jambe", u: "fois", s: 1, g: "Force", c: "Talons", how: "Sur une jambe, genou tendu, bout des doigts au mur, une montée par seconde environ, le plus haut possible, jusqu'à la fatigue ou la perte de hauteur. Repère : environ 25 chez l'adulte." },
    heelh:  { l: "Hauteur de l'élévation du talon", u: "cm", s: 1, g: "Force", c: "Hauteur du talon", how: "Hauteur maximale du talon en montant sur la pointe d'un pied (règle contre le talon). Après une rupture d'Achille, l'écart de hauteur reflète l'allongement du tendon." },
    hopside:{ l: "Side hop test", u: "s", s: 1, lo: 1, g: "Fonction", c: "Side hop", how: "Sur une jambe, 10 allers-retours par-dessus deux lignes espacées de 30 cm, le plus vite possible." },
    cmj:    { l: "Saut vertical (CMJ)", c: "CMJ", u: "cm", n: 3, g: "Fonction", saut: "cmj", how: "Debout, flexion rapide puis saut le plus haut possible, mains contre la poitrine. Au téléphone : tenu contre la poitrine, la hauteur est calculée à partir du temps de vol. Meilleur de 3 essais." },
    hopv:   { l: "Saut vertical sur une jambe", c: "Saut vertical", u: "cm", s: 1, n: 3, g: "Fonction", saut: "hopv", how: "Sur une jambe, saut le plus haut possible, réception sur la même jambe. Au téléphone : tenu contre la poitrine, hauteur calculée à partir du temps de vol. Meilleur de 3 essais." },
    rsi:    { l: "Sauts répétés : indice de réactivité (RSI)", c: "RSI", s: 1, g: "Fonction", saut: "rsi", how: "10 sauts enchaînés sur une jambe, le plus haut possible en touchant le sol le moins longtemps possible. RSI = hauteur du saut (m) ÷ temps de contact (s), moyenne des 5 meilleurs sauts. Au téléphone : tenu contre la poitrine." },
    tcs:    { l: "Sauts répétés : temps de contact au sol", c: "Contact au sol", u: "ms", s: 1, lo: 1, g: "Fonction", saut: "rsi", how: "Mesuré en même temps que le RSI : temps moyen passé au sol entre deux sauts, sur les 5 meilleurs sauts." },
    dmat:   { l: "Douleur aux premiers pas du matin", u: "/10", lo: 1, g: "Douleur", c: "Premiers pas", how: "Douleur sous le talon aux premiers pas du lever, de 0 à 10." },
    cait:   { l: "Score CAIT (instabilité de cheville)", u: "/30", g: "Questionnaire", c: "CAIT", how: "Cumberland Ankle Instability Tool : 30 = cheville stable. 23 ou moins : instabilité probable (seuil de la version française validée, CAIT-F)." },
    faam:   { l: "FAAM, activités quotidiennes", u: "%", g: "Questionnaire", c: "FAAM", how: "Foot and Ankle Ability Measure, sous-score des activités de la vie quotidienne : 100 % = aucune gêne." },
    anklego:{ l: "Score Ankle-GO (reprise du sport)", u: "/25", g: "Fonction", c: "Ankle-GO", calc: "anklego", how: "Quatre tests (équilibre yeux fermés, étoile, side hop, saut en huit) et trois résultats de questionnaires. Plus de 11 sur 25 : repère de reprise du sport chez l'adulte (HAS 2025)." },
    visaa:  { l: "Score VISA-A", u: "/100", g: "Questionnaire", c: "VISA-A", how: "Questionnaire de la tendinopathie d'Achille : 100 = aucune gêne." },
    atrs:   { l: "Score ATRS", u: "/100", g: "Questionnaire", c: "ATRS", how: "Achilles tendon Total Rupture Score : 100 = aucune gêne." },
    omas:   { l: "Score OMAS (Olerud-Molander)", u: "/100", g: "Questionnaire", c: "OMAS", how: "Score fonctionnel après une fracture de cheville : 100 = aucune gêne." },
    /* épaule : incl 3 = téléphone posé dans la longueur du segment (angle avec la verticale, accéléromètre) */
    fle:    { l: "Élévation du bras (flexion)", u: "°", s: 1, incl: 3, iref: "down", g: "Amplitude", c: "Élévation", how: "Debout, dos droit, le bras monte devant le plus haut possible, coude tendu. Au téléphone : posé contre le bras, dans sa longueur, le haut vers le coude.", ph: "Pose le téléphone contre le <b>bras</b>, dans sa longueur, <b>le haut du téléphone vers le coude</b>. Le patient lève le bras devant lui le plus haut possible, coude tendu." },
    abd:    { l: "Abduction du bras", u: "°", s: 1, incl: 3, iref: "down", g: "Amplitude", c: "Abduction", how: "Debout, le bras monte sur le côté le plus haut possible, coude tendu. Au téléphone : posé contre le bras, dans sa longueur, le haut vers le coude.", ph: "Pose le téléphone contre le <b>bras</b>, dans sa longueur, <b>le haut du téléphone vers le coude</b>. Le patient lève le bras sur le côté le plus haut possible." },
    re1:    { l: "Rotation externe, coude au corps", u: "°", s: 1, g: "Amplitude", c: "Rotation externe", how: "Coude collé au corps, fléchi à 90° : l'avant-bras tourne vers l'extérieur. Goniomètre. Repère clé de la capsulite rétractile." },
    re90:   { l: "Rotation externe, bras écarté à 90°", u: "°", s: 1, incl: 3, iref: "up", g: "Amplitude", c: "Rotation externe à 90°", how: "Couché sur le dos, bras écarté à 90°, coude à 90° : l'avant-bras bascule vers l'arrière. Au téléphone : contre l'avant-bras, le haut vers la main.", ph: "Couché sur le dos, bras écarté à 90°, coude plié à 90°. Pose le téléphone contre l'<b>avant-bras</b>, dans sa longueur, <b>le haut vers la main</b> : 0° quand l'avant-bras est vertical." },
    fRE:    { l: "Force des rotateurs externes", u: "kg", s: 1, n: 3, g: "Force", c: "Rotateurs externes", how: "Assis, coude au corps fléchi à 90°, dynamomètre sur la face externe du poignet, 3 essais de 5 s." },
    fElev:  { l: "Force en élévation (bras à 90°)", u: "kg", s: 1, n: 3, g: "Force", c: "Force en élévation", how: "Debout, bras à 90° dans le plan de l'omoplate (30° en avant), pouce vers le haut, dynamomètre au poignet, 3 essais de 5 s." },
    ckc:    { l: "CKCUEST (appui sur les mains)", u: "touches", g: "Fonction", c: "CKCUEST", how: "En position de pompe (sur les genoux si besoin), mains écartées de 91 cm : toucher la main d'appui avec l'autre main, en alternant, le plus de fois possible en 15 s. Meilleur de 3 essais." },
    dnu:    { l: "Douleur la nuit", u: "/10", lo: 1, g: "Douleur", c: "Nuit", how: "Douleur la plus forte la nuit cette semaine, de 0 à 10." },
    /* coude */
    pfgs:   { l: "Force de préhension sans douleur", u: "kg", s: 1, n: 3, g: "Force", c: "Préhension", how: "Assis, coude tendu, paume vers le sol, poignet légèrement relevé. Le patient serre le dynamomètre peu à peu et s'arrête dès que la douleur apparaît. Moyenne de 3 essais, toujours la même position de poignée." },
    prtee:  { l: "Score PRTEE", u: "/100", lo: 1, g: "Questionnaire", c: "PRTEE", how: "Questionnaire du tennis elbow (douleur et fonction) : 0 = aucune gêne, 100 = gêne maximale." },
    /* poignet */
    pext:   { l: "Extension du poignet", u: "°", s: 1, g: "Amplitude", c: "Extension du poignet", how: "Assis, avant-bras sur la table, main au bord, doigts relâchés : le patient relève la main. Goniomètre sur le bord du petit doigt." },
    pfle:   { l: "Flexion du poignet", u: "°", s: 1, g: "Amplitude", c: "Flexion du poignet", how: "Même position : la main descend, doigts relâchés. Goniomètre sur le bord du petit doigt." },
    psup:   { l: "Supination (paume vers le ciel)", u: "°", s: 1, g: "Amplitude", c: "Supination", how: "Coude à 90° contre le corps, départ pouce vers le haut : le patient tourne la paume vers le ciel." },
    grip:   { l: "Force de préhension", u: "kg", s: 1, n: 3, g: "Force", c: "Préhension maximale", how: "Assis, coude à 90° contre le corps, avant-bras au milieu. Serrer le plus fort possible, moyenne de 3 essais, toujours la même position de poignée. Seulement si la fracture est consolidée." },
    bctq:   { l: "Score de Boston (symptômes)", u: "/5", lo: 1, g: "Questionnaire", c: "Boston, symptômes", how: "Questionnaire de Boston sur le canal carpien, partie symptômes : 1 = aucun, 5 = le plus sévère." },
    prwe:   { l: "Score PRWE", u: "/100", lo: 1, g: "Questionnaire", c: "PRWE", how: "Questionnaire du poignet (douleur et fonction) : 0 = aucune gêne, 100 = gêne maximale." },
    /* hanche (incl 3, iref h : angle avec l'horizontale) */
    hflex:  { l: "Flexion de hanche", u: "°", s: 1, incl: 3, iref: "h", g: "Amplitude", c: "Flexion de hanche", how: "Couché sur le dos, genou plié, la cuisse remonte vers la poitrine. Au téléphone : posé dans la longueur de la cuisse, le haut vers le genou.", ph: "Couché sur le dos. Pose le téléphone dans la longueur de la <b>cuisse</b>, <b>le haut vers le genou</b>, puis le patient ramène le genou vers la poitrine." },
    hri:    { l: "Rotation interne de hanche", u: "°", s: 1, incl: 3, iref: "down", g: "Amplitude", c: "Rotation interne", how: "Assis au bord de la table, genou à 90° : le pied part vers l'extérieur. Moins de 15 à 24° oriente vers l'arthrose. Au téléphone : contre le tibia, le haut vers le pied.", ph: "Assis au bord de la table, genou à 90°. Pose le téléphone contre le <b>tibia</b>, dans sa longueur, <b>le haut vers le pied</b>, puis le pied part vers l'extérieur (rotation interne)." },
    fAdd:   { l: "Force des adducteurs", u: "kg", s: 1, n: 3, g: "Force", c: "Adducteurs", how: "Couché sur le dos, jambes tendues, dynamomètre à la face interne de la cheville : le patient serre vers l'intérieur. 3 essais de 5 s." },
    /* rachis */
    djambe: { l: "Douleur dans la jambe", u: "/10", lo: 1, g: "Douleur", c: "Jambe", how: "Douleur la plus forte dans la jambe cette semaine, de 0 à 10." },
    dbras:  { l: "Douleur dans le bras", u: "/10", lo: 1, g: "Douleur", c: "Bras", how: "Douleur la plus forte dans le bras cette semaine, de 0 à 10." },
    dsol:   { l: "Distance doigts-sol", u: "cm", lo: 1, g: "Amplitude", c: "Doigts-sol", how: "Debout, genoux tendus, se pencher en avant : distance entre le bout des doigts et le sol (0 = touche le sol)." },
    slr:    { l: "Jambe tendue levée (Lasègue)", u: "°", s: 1, incl: 3, iref: "h", g: "Amplitude", c: "Jambe tendue", how: "Couché sur le dos, le kiné lève la jambe tendue jusqu'à la douleur dans la jambe : angle atteint. Au téléphone : sur le tibia, le haut vers le pied.", ph: "Couché sur le dos. Pose le téléphone dans la longueur du <b>tibia</b>, <b>le haut vers le pied</b>, puis lève la jambe tendue jusqu'à l'apparition de la douleur." },
    sorensen: { l: "Test de Sorensen", u: "s", g: "Force", c: "Sorensen", how: "À plat ventre, le buste dans le vide au bord de la table, bassin et jambes maintenus : buste tenu à l'horizontale le plus longtemps possible (240 s au maximum)." },
    plk:    { l: "Planche latérale tenue", u: "s", s: 1, g: "Force", c: "Planche latérale", how: "En appui sur l'avant-bras et les pieds, corps aligné : temps tenu de chaque côté (côté douloureux = atteint)." },
    rotC:   { l: "Rotation du cou", u: "°", s: 1, g: "Amplitude", c: "Rotation du cou", how: "Assis, rotation active de la tête de chaque côté (côté douloureux = atteint), au goniomètre. Normale : environ 70 à 80°." },
    dnfe:   { l: "Endurance des fléchisseurs profonds du cou", u: "s", g: "Force", c: "Fléchisseurs du cou", how: "Couché sur le dos, menton rentré, la tête décollée de 2 cm : temps tenu avant que le menton ne s'avance. Repère : 30 à 40 s." },
    /* remplis par le patient (questionnaires envoyés depuis le bilan) */
    sane:   { l: "Note globale (SANE)", u: "/100", g: "Questionnaire", c: "Note globale", how: "Le patient note son articulation de 0 à 100, 100 étant une articulation normale. Envoyé et rempli sur son téléphone." },
    psfs:   { l: "Activités choisies (PSFS)", u: "/10", g: "Questionnaire", c: "Activités", how: "Le patient choisit jusqu'à 3 activités difficiles à cause de son problème et note chacune de 0 (impossible) à 10 (comme avant) : score = moyenne. Envoyé et rempli sur son téléphone." },
    groc:   { l: "Impression globale de changement", u: "", g: "Questionnaire", c: "Changement", how: "De −3 (beaucoup moins bien) à +3 (beaucoup mieux) depuis le début de la rééducation. Envoyé et rempli sur son téléphone." }
  };

  /* ════════ Les règles des objectifs calculés ════════
     m + lsi : symétrie ≥ x % ; m + min / max : valeur du côté atteint ; m + def : déficit d'extension ≤ x° ;
     m + diff : écart entre les côtés ≤ x ; m + gain : progrès depuis le premier bilan ≥ x ;
     j : jours depuis la date de départ (opération ou début) ; dou : douleur notée aux 3 dernières séances ≤ x ;
     hops : tous les tests de saut mesurés ≥ x % */

  var SRC = {
    melick: "van Melick N et al. Evidence-based clinical practice update: practice guidelines for ACL rehabilitation. Br J Sports Med 2016.",
    aspetar: "Kotsifaki R et al. Aspetar clinical practice guideline on rehabilitation after ACL reconstruction. Br J Sports Med 2023.",
    grindem: "Grindem H et al. Simple decision rules can reduce reinjury risk by 84% after ACL reconstruction: the Delaware-Oslo ACL cohort study. Br J Sports Med 2016.",
    webster: "Webster KE et al. Development and preliminary validation of a scale to measure the psychological impact of returning to sport following ACL reconstruction (ACL-RSI). Phys Ther Sport 2008.",
    noyes: "Noyes FR et al. Abnormal lower limb symmetry determined by function hop tests after ACL rupture. Am J Sports Med 1991.",
    plisky: "Plisky PJ et al. Star Excursion Balance Test as a predictor of lower extremity injury in high school basketball players. J Orthop Sports Phys Ther 2006.",
    filbay: "Filbay SR, Grindem H. Evidence-based recommendations for the management of anterior cruciate ligament (ACL) rupture. Best Pract Res Clin Rheumatol 2019.",
    frobell: "Frobell RB et al. A randomized trial of treatment for acute anterior cruciate ligament tears (KANON). N Engl J Med 2010.",
    eitzen: "Eitzen I et al. A progressive 5-week exercise therapy program leads to significant improvement in knee function early after ACL injury. J Orthop Sports Phys Ther 2010.",
    fitz: "Fitzgerald GK et al. The efficacy of perturbation training in nonoperative ACL rehabilitation programs for physically active individuals. Phys Ther 2000.",
    logMen: "Logerstedt DS et al. Knee pain and mobility impairments: meniscal and articular cartilage lesions, revision 2018. J Orthop Sports Phys Ther 2018.",
    kise: "Kise NJ et al. Exercise therapy versus arthroscopic partial meniscectomy for degenerative meniscal tear in middle aged patients. BMJ 2016.",
    logLig: "Logerstedt DS et al. Knee stability and movement coordination impairments: knee ligament sprain, revision 2017. J Orthop Sports Phys Ther 2017.",
    crossley: "Crossley KM et al. 2016 Patellofemoral pain consensus statement from the 4th International Patellofemoral Pain Research Retreat. Br J Sports Med 2016.",
    collins: "Collins NJ et al. 2018 Consensus statement on exercise therapy and physical interventions (orthoses, taping and manual therapy) to treat patellofemoral pain. Br J Sports Med 2018.",
    willy: "Willy RW et al. Patellofemoral pain: clinical practice guidelines. J Orthop Sports Phys Ther 2019.",
    malliaras: "Malliaras P et al. Patellar tendinopathy: clinical diagnosis, load management, and advice for challenging case presentations. J Orthop Sports Phys Ther 2015.",
    oms2020: "Bull FC et al. World Health Organization 2020 guidelines on physical activity and sedentary behaviour. Br J Sports Med 2020.",
    firth2019: "Firth J et al. The Lancet Psychiatry Commission: a blueprint for protecting physical health in people with mental illness. Lancet Psychiatry 2019.",
    breda: "Breda SJ et al. Effectiveness of progressive tendon-loading exercise therapy in patients with patellar tendinopathy: a randomised clinical trial. Br J Sports Med 2021.",
    silber: "Silbernagel KG et al. Continued sports activity, using a pain-monitoring model, during rehabilitation in patients with Achilles tendinopathy. Am J Sports Med 2007.",
    oarsi: "Bannuru RR et al. OARSI guidelines for the non-surgical management of knee, hip, and polyarticular osteoarthritis. Osteoarthritis Cartilage 2019.",
    nice: "NICE guideline NG226. Osteoarthritis in over 16s: diagnosis and management. 2022.",
    glad: "Skou ST, Roos EM. Good Life with osteoArthritis in Denmark (GLA:D): evidence-based education and supervised neuromuscular exercise delivered by certified physiotherapists nationwide. BMC Musculoskelet Disord 2017.",
    fransen: "Fransen M et al. Exercise for osteoarthritis of the knee. Cochrane Database Syst Rev 2015.",
    dobson: "Dobson F et al. OARSI recommended performance-based tests to assess physical function in people diagnosed with hip or knee osteoarthritis. Osteoarthritis Cartilage 2013.",
    jette: "Jette DU et al. Physical therapist management of total knee arthroplasty (clinical practice guideline). Phys Ther 2020.",
    bade: "Bade MJ, Stevens-Lapsley JE. Early high-intensity rehabilitation following total knee arthroplasty improves outcomes. J Orthop Sports Phys Ther 2011.",
    stiell: "Stiell IG et al. Derivation of a decision rule for the use of radiography in acute knee injuries (Ottawa knee rule). Ann Emerg Med 1995.",
    benj: "Benjaminse A et al. Clinical diagnosis of an anterior cruciate ligament rupture: a meta-analysis. J Orthop Sports Phys Ther 2006.",
    decary: "Décary S et al. Diagnostic validity of combining history elements and physical examination tests for traumatic and non-traumatic knee disorders. Br J Sports Med 2018.",
    neal24: "Neal BS et al. Best practice guide for patellofemoral pain based on synthesis of a systematic review, the patient voice and expert clinical reasoning. Br J Sports Med 2024.",
    yan25: "Comparative efficacy and safety of exercise modalities in knee osteoarthritis: systematic review and network meta-analysis (217 essais). BMJ 2025. doi:10.1136/bmj-2025-085242.",
    nemex: "Ageberg E et al. Feasibility of neuromuscular training in patients with severe hip or knee OA: the individualized goal-based NEMEX-TJR training program. BMC Musculoskelet Disord 2010.",
    has25: "Haute Autorité de Santé. Entorse du ligament collatéral latéral de cheville : diagnostic, rééducation et reprise de l'activité physique et sportive. Recommandation, avril 2025.",
    picot: "Picot B et al. Low Ankle-GO score while returning to sport after lateral ankle sprain. Sports Medicine - Open 2024.",
    mckeon: "McKeon PO et al. Balance training improves function and postural control in those with chronic ankle instability. Med Sci Sports Exerc 2008.",
    martinLAS: "Martin RL et al. Ankle stability and movement coordination impairments: lateral ankle ligament sprains, revision 2021. J Orthop Sports Phys Ther 2021.",
    vuurberg: "Vuurberg G et al. Diagnosis, treatment and prevention of ankle sprains: update of an evidence-based clinical guideline. Br J Sports Med 2018.",
    doherty: "Doherty C et al. Treatment and prevention of acute and recurrent ankle sprain: an overview of systematic reviews with meta-analysis. Br J Sports Med 2017.",
    dubois: "Dubois B, Esculier JF. Soft-tissue injuries simply need PEACE and LOVE. Br J Sports Med 2020.",
    hupperets: "Hupperets MDW et al. Effect of unsupervised home based proprioceptive training on recurrences of ankle sprain: randomised controlled trial. BMJ 2009.",
    stiellA: "Stiell IG et al. A study to develop clinical decision rules for the use of radiography in acute ankle injuries (Ottawa ankle rules). Ann Emerg Med 1992.",
    gribble: "Gribble PA et al. Selection criteria for patients with chronic ankle instability in controlled research: a position statement of the International Ankle Consortium. J Orthop Sports Phys Ther 2013.",
    hiller: "Hiller CE et al. The Cumberland Ankle Instability Tool: a report of validity and reliability testing. Arch Phys Med Rehabil 2006.",
    caffrey: "Caffrey E et al. The ability of 4 single-limb hopping tests to detect functional performance deficits in individuals with functional ankle instability. J Orthop Sports Phys Ther 2009.",
    croy: "Croy T et al. Anterior talocrural joint laxity: diagnostic accuracy of the anterior drawer test of the ankle. J Orthop Sports Phys Ther 2013.",
    sman: "Sman AD et al. Diagnostic accuracy of clinical tests for diagnosis of ankle syndesmosis injury: a systematic review. Br J Sports Med 2013.",
    anguish: "Anguish B, Sandrey MA. Two 4-week balance-training programs for chronic ankle instability. J Athl Train 2018.",
    hallCAI: "Hall EA et al. Balance- and strength-training protocols to improve chronic ankle instability deficits, part I. J Athl Train 2018.",
    chimenti: "Chimenti RL et al. Achilles pain, stiffness, and muscle power deficits: midportion Achilles tendinopathy, revision 2024. J Orthop Sports Phys Ther 2024.",
    martinAch: "Martin RL et al. Achilles pain, stiffness, and muscle power deficits: midportion Achilles tendinopathy, revision 2018. J Orthop Sports Phys Ther 2018.",
    beyer: "Beyer R et al. Heavy slow resistance versus eccentric training as treatment for Achilles tendinopathy: a randomized controlled trial. Am J Sports Med 2015.",
    alfredson: "Alfredson H et al. Heavy-load eccentric calf muscle training for the treatment of chronic Achilles tendinosis. Am J Sports Med 1998.",
    robinson: "Robinson JM et al. The VISA-A questionnaire: a valid and reliable index of the clinical severity of Achilles tendinopathy. Br J Sports Med 2001.",
    maffulli: "Maffulli N. The clinical diagnosis of subcutaneous tear of the Achilles tendon: a prospective study in 174 patients. Am J Sports Med 1998.",
    willits: "Willits K et al. Operative versus nonoperative treatment of acute Achilles tendon ruptures: a multicenter randomized trial using accelerated functional rehabilitation. J Bone Joint Surg Am 2010.",
    ochen: "Ochen Y et al. Operative treatment versus nonoperative treatment of Achilles tendon ruptures: systematic review and meta-analysis. BMJ 2019.",
    carmont: "Carmont MR et al. Reliability of Achilles tendon resting angle and calf circumference measurement techniques. Foot Ankle Surg 2013.",
    nilsson: "Nilsson-Helander K et al. The Achilles tendon Total Rupture Score (ATRS): development and validation. Am J Sports Med 2007.",
    hebert: "Hébert-Losier K et al. Updated reliability and normative values for the standing heel-rise test in healthy adults. Physiotherapy 2017.",
    moen12: "Moen MH et al. The treatment of medial tibial stress syndrome in athletes; a randomized clinical trial. Sports Med Arthrosc Rehabil Ther Technol 2012.",
    sanford: "Sanford Health. Medial tibial stress syndrome rehabilitation guideline (protocole hospitalier).",
    koc: "Koc TA Jr et al. Heel pain – plantar fasciitis: revision 2023. J Orthop Sports Phys Ther 2023.",
    morrissey: "Morrissey D et al. Management of plantar heel pain: a best practice guide informed by a systematic review, expert clinical reasoning and patient values. Br J Sports Med 2021.",
    riel23: "Riel H et al. Does a corticosteroid injection plus exercise or exercise alone add to the effect of patient advice and a heel cup for patients with plantar fasciopathy? A randomised clinical trial (FIX-Heel). Br J Sports Med 2023.",
    rathleff: "Rathleff MS et al. High-load strength training improves outcome in patients with plantar fasciitis: a randomized controlled trial with 12-month follow-up. Scand J Med Sci Sports 2015.",
    digiovanni: "DiGiovanni BF et al. Tissue-specific plantar fascia-stretching exercise enhances outcomes in patients with chronic heel pain. J Bone Joint Surg Am 2003.",
    degarceau: "De Garceau D et al. The association between diagnosis of plantar fasciitis and Windlass test results. Foot Ankle Int 2003.",
    linFx: "Lin CWC et al. Rehabilitation for ankle fractures in adults. Cochrane Database Syst Rev 2012.",
    olerud: "Olerud C, Molander H. A scoring scale for symptom evaluation after ankle fracture. Arch Orthop Trauma Surg 1984.",
    bennell: "Bennell KL et al. Intra-rater and inter-rater reliability of a weight-bearing lunge measure of ankle dorsiflexion. Aust J Physiother 1998.",
    diercks: "Diercks R et al. Guideline for diagnosis and treatment of subacromial pain syndrome: a multidisciplinary review by the Dutch Orthopaedic Association. Acta Orthop 2014.",
    littlewood: "Littlewood C et al. Exercise for rotator cuff tendinopathy: a systematic review. Physiotherapy 2012.",
    lewis16: "Lewis J. Rotator cuff related shoulder pain: assessment, management and uncertainties. Man Ther 2016.",
    beard: "Beard DJ et al. Arthroscopic subacromial decompression for subacromial shoulder pain (CSAW): a multicentre, pragmatic, parallel group, placebo-controlled, three-group, randomised surgical trial. Lancet 2018.",
    kuhn13: "Kuhn JE et al. Effectiveness of physical therapy in treating atraumatic full-thickness rotator cuff tears: a multicenter prospective cohort study. J Shoulder Elbow Surg 2013.",
    park05: "Park HB et al. Diagnostic accuracy of clinical tests for the different degrees of subacromial impingement syndrome. J Bone Joint Surg Am 2005.",
    hegedus: "Hegedus EJ et al. Which physical examination tests provide clinicians with the most value when examining the shoulder? Update of a systematic review with meta-analysis of individual tests. Br J Sports Med 2012.",
    hertel: "Hertel R et al. Lag signs in the diagnosis of rotator cuff rupture. J Shoulder Elbow Surg 1996.",
    lo04: "Lo IKY et al. An evaluation of the apprehension, relocation, and surprise tests for anterior shoulder instability. Am J Sports Med 2004.",
    wainner: "Wainner RS et al. Reliability and diagnostic accuracy of the clinical examination and patient self-report measures for cervical radiculopathy. Spine 2003.",
    thigpen: "Thigpen CA et al. The American Society of Shoulder and Elbow Therapists' consensus statement on rehabilitation following arthroscopic rotator cuff repair. J Shoulder Elbow Surg 2016.",
    kelley: "Kelley MJ et al. Shoulder pain and mobility deficits: adhesive capsulitis. J Orthop Sports Phys Ther 2013.",
    rangan: "Rangan A et al. Management of adults with primary frozen shoulder in secondary care (UK FROST): a multicentre, pragmatic, three-arm, superiority randomised clinical trial. Lancet 2020.",
    olds: "Olds M et al. Risk factors which predispose first-time traumatic anterior shoulder dislocations to recurrent instability in adults: a systematic review and meta-analysis. Br J Sports Med 2015.",
    kuhn10: "Kuhn JE. A new classification system for shoulder instability. Br J Sports Med 2010.",
    tucci: "Tucci HT et al. Closed Kinetic Chain Upper Extremity Stability test (CKCUES test): a reliability study in persons with and without shoulder impingement syndrome. BMC Musculoskelet Disord 2014.",
    watson: "Watson L et al. The treatment of multidirectional instability of the shoulder with a rehabilitation programme: part 1. Shoulder Elbow 2016.",
    gaunt: "Gaunt BW et al. The American Society of Shoulder and Elbow Therapists' consensus rehabilitation guideline for arthroscopic anterior capsulolabral repair of the shoulder. J Orthop Sports Phys Ther 2010.",
    kennedy: "Kennedy JS et al. The American Society of Shoulder and Elbow Therapists' consensus statement on rehabilitation for anatomic total shoulder arthroplasty. J Shoulder Elbow Surg 2020.",
    boudreau: "Boudreau S et al. Rehabilitation following reverse total shoulder arthroplasty. J Orthop Sports Phys Ther 2007.",
    lefevre: "Lefevre-Colau MM et al. Immediate mobilization compared with conventional immobilization for the impacted nonoperatively treated proximal humeral fracture: a randomized controlled trial. J Bone Joint Surg Am 2007.",
    profher: "Rangan A et al. Surgical vs nonsurgical treatment of adults with displaced fractures of the proximal humerus: the PROFHER randomized clinical trial. JAMA 2015.",
    williams99: "Williams GN et al. Comparison of the Single Assessment Numeric Evaluation method and two shoulder rating scales. Am J Sports Med 1999.",
    stratford: "Stratford P et al. Assessing disability and change on individual patients: a report of a patient specific measure. Physiother Can 1995.",
    kamper: "Kamper SJ et al. Global rating of change scales: a review of strengths and weaknesses and considerations for design. J Man Manip Ther 2009.",
    kemp20: "Kemp JL et al. Physiotherapist-led treatment for young to middle-aged active adults with hip-related pain: consensus recommendations from the International Hip-related Pain Research Network, Zurich 2018. Br J Sports Med 2020.",
    grimaldi15: "Grimaldi A et al. Gluteal tendinopathy: a review of mechanisms, assessment and management. Sports Med 2015.",
    grimaldi17: "Grimaldi A et al. Utility of clinical tests to diagnose MRI-confirmed gluteal tendinopathy in patients presenting with lateral hip pain. Br J Sports Med 2017.",
    ganderton: "Ganderton C et al. Gluteal loading versus sham exercises to improve pain and dysfunction in postmenopausal women with greater trochanteric pain syndrome: a randomized controlled trial. J Womens Health 2018.",
    mellor: "Mellor R et al. Education plus exercise versus corticosteroid injection use versus a wait and see approach on global outcome and pain from gluteal tendinopathy: prospective, single blinded, randomised clinical trial. BMJ 2018.",
    fransenH: "Fransen M et al. Exercise for osteoarthritis of the hip. Cochrane Database Syst Rev 2014.",
    koc25: "Koc TA Jr et al. Hip pain and mobility deficits, hip osteoarthritis: revision 2025 (clinical practice guideline). J Orthop Sports Phys Ther 2025.",
    ageberg10: "Ageberg E, Link A, Roos EM. Feasibility of neuromuscular training in patients with severe hip or knee OA: the individualized goal-based NEMEX-TJR training program. BMC Musculoskelet Disord 2010.",
    kjeldsen24: "Kjeldsen T et al. Progressive resistance training versus neuromuscular exercise in hip osteoarthritis: a multicenter cluster-randomized trial. Ann Intern Med 2024.",
    altman91: "Altman R et al. The American College of Rheumatology criteria for the classification and reporting of osteoarthritis of the hip. Arthritis Rheum 1991.",
    westby: "Westby MD et al. Expert consensus on best practices for post-acute rehabilitation after total hip and knee arthroplasty: a Canada and United States Delphi study. Arthritis Care Res 2014.",
    minns: "Minns Lowe CJ et al. Effectiveness of physiotherapy exercise following hip arthroplasty for osteoarthritis: a systematic review of clinical trials. BMC Musculoskelet Disord 2009.",
    griffin16: "Griffin DR et al. The Warwick Agreement on femoroacetabular impingement syndrome (FAI syndrome): an international consensus statement. Br J Sports Med 2016.",
    reiman15: "Reiman MP et al. Diagnostic accuracy of clinical tests for the diagnosis of hip femoroacetabular impingement/labral tear: a systematic review with meta-analysis. Br J Sports Med 2015.",
    weir15: "Weir A et al. Doha agreement meeting on terminology and definitions in groin pain in athletes. Br J Sports Med 2015.",
    holmich: "Hölmich P et al. Effectiveness of active physical training as treatment for long-standing adductor-related groin pain in athletes: randomised trial. Lancet 1999.",
    askling13: "Askling CM et al. Acute hamstring injuries in Swedish elite football: a prospective randomised controlled clinical trial comparing two rehabilitation protocols. Br J Sports Med 2013.",
    erickson26: "Erickson M et al. Hand pain and sensory deficits: carpal tunnel syndrome, revision 2026. J Orthop Sports Phys Ther 2026.",
    lewis20: "Lewis KJ et al. Group education, night splinting and home exercises reduce conversion to surgery for carpal tunnel syndrome. J Physiother 2020.",
    dqiso23: "Isometric thumb extension exercise as part of a multimodal intervention for de Quervain's syndrome: a randomised feasibility trial. Hand Ther 2023.",
    mehta24: "Mehta SP et al. Distal radius fracture rehabilitation: clinical practice guidelines. J Orthop Sports Phys Ther 2024.",
    wise26: "Sheehan W et al. Development of the exercise intervention of the WISE trial. Bone Jt Open 2026.",
    dilek18: "Dilek B et al. Graded motor imagery after distal radius fracture: randomized controlled trial. J Hand Ther 2018.",
    handoll15: "Handoll HHG, Elliott J. Rehabilitation for distal radial fractures in adults. Cochrane Database Syst Rev 2015.",
    lucado22: "Lucado AM et al. Lateral elbow pain and muscle function impairments: clinical practice guidelines. J Orthop Sports Phys Ther 2022.",
    schmitt12: "Schmitt B et al. Hamstring injury rehabilitation and prevention of reinjury using lengthened state eccentric training: a new concept. Int J Sports Phys Ther 2012.",
    hickey22: "Hickey JT et al. Hamstring strain injury rehabilitation. J Athl Train 2022.",
    martinIschio: "Martin RL et al. Hamstring strain injury in athletes: clinical practice guidelines. J Orthop Sports Phys Ther 2022.",
    vandyk19: "van Dyk N et al. Including the Nordic hamstring exercise in injury prevention programmes halves the rate of hamstring injuries: a systematic review and meta-analysis of 8459 athletes. Br J Sports Med 2019.",
    serner20: "Serner A et al. Return to sport after criteria-based rehabilitation of acute adductor injuries in male athletes: a prospective cohort study. Orthop J Sports Med 2020.",
    thorborg23: "Thorborg K. Current clinical concepts: exercise and load management of adductor strains, adductor ruptures, and long-standing adductor-related groin pain. J Athl Train 2023.",
    haroy: "Harøy J et al. The Adductor Strengthening Programme prevents groin problems among male football players: a cluster-randomised controlled trial. Br J Sports Med 2019.",
    has19: "Haute Autorité de santé. Prise en charge du patient présentant une lombalgie commune. Recommandation de bonne pratique, 2019.",
    nice59: "NICE guideline NG59. Low back pain and sciatica in over 16s: assessment and management. 2016, mise à jour 2020.",
    foster18: "Foster NE et al. Prevention and treatment of low back pain: evidence, challenges, and promising directions. Lancet 2018.",
    fernandez22: "Fernández-Rodríguez R et al. Best exercise options for reducing pain and disability in adults with chronic low back pain: Pilates, strength, core-based, and mind-body. Network meta-analysis (118 essais). J Orthop Sports Phys Ther 2022.",
    hayden21: "Hayden JA et al. Exercise therapy for chronic low back pain. Cochrane Database Syst Rev 2021.",
    finucane: "Finucane LM et al. International framework for red flags for potential serious spinal pathologies. J Orthop Sports Phys Ther 2020.",
    long04: "Long A et al. Does it matter which exercise? A randomized control trial of exercise for low back pain. Spine 2004.",
    deville: "Devillé WL et al. The test of Lasègue: systematic review of the accuracy in diagnosing herniated discs. Spine 2000.",
    majlesi: "Majlesi J et al. The sensitivity and specificity of the Slump and the Straight Leg Raising tests in patients with lumbar disc herniation. J Clin Rheumatol 2008.",
    may12: "May S, Aina A. Centralization and directional preference: a systematic review. Man Ther 2012.",
    sieper: "Sieper J et al. New criteria for inflammatory back pain in patients with chronic back pain: a real patient exercise by experts from the Assessment of SpondyloArthritis international Society (ASAS). Ann Rheum Dis 2009.",
    nicholas: "Nicholas MK et al. Early identification and management of psychological risk factors (yellow flags) in patients with low back pain: a reappraisal. Phys Ther 2011.",
    blanpied: "Blanpied PR et al. Neck pain: revision 2017. J Orthop Sports Phys Ther 2017.",
    bier: "Bier JD et al. Clinical practice guideline for physical therapy assessment and treatment in patients with nonspecific neck pain. Phys Ther 2018.",
    jull08: "Jull GA et al. Clinical assessment of the deep cervical flexor muscles: the craniocervical flexion test. J Manipulative Physiol Ther 2008."
  };

  /* Alertes communes à tous les parcours du genou : on oriente vers le médecin */
  var ALERTES_GENOU = [
    "Genou chaud, rouge et gonflé avec fièvre ou frissons : suspicion d'infection, avis médical le jour même.",
    "Mollet douloureux, gonflé ou chaud, surtout après une opération ou une immobilisation : suspicion de phlébite.",
    "Vrai blocage du genou (impossible de l'étendre) : avis orthopédique rapide.",
    "Douleur la nuit sans lien avec les mouvements, perte de poids inexpliquée, antécédent de cancer : avis médical."
  ];

  /* ════════ Les parcours ════════ */
  var P = {};

  P.lca_op = {
    nom: "LCA opéré", long: "Ligamentoplastie du ligament croisé antérieur", zone: "genou", op: 1,
    opts: [{ id: "greffe", l: "Greffe", ch: [["didt", "Ischio-jambiers (DIDT)"], ["kj", "Tendon rotulien (KJ)"], ["quadri", "Tendon quadricipital"], ["autre", "Autre"]] }],
    key: { m: "quad", lsi: 1, l: "Symétrie du quadriceps" },
    mes: ["quad", "ischio", "flex", "ext", "peri", "cuisse", "epanch", "hop1", "hop3", "hop6", "yb", "aclrsi"],
    ref: "Leg extension amplitude limitée",
    notes: ["Greffe ischio-jambiers : renforcement des ischios en charge progressive, pas de travail lourd ni excentrique avant 6 à 8 semaines environ, selon le chirurgien.",
            "Leg extension : de 90° à 45° de flexion dès la 4e semaine environ, amplitude complète plus tard (vers la 12e semaine), en progression.",
            "Suture méniscale associée : respecter les consignes du chirurgien (flexion et appui limités au début, pas de squat profond en charge pendant plusieurs mois)."],
    etapes: [
      { nom: "Récupérer", but: "Extension complète, genou qui dégonfle, quadriceps qui se contracte, marche normale.",
        obj: [
          { id: "ext", t: "Extension : déficit de 5° maximum par rapport au côté sain", p: "Ton genou s'étend presque complètement", a: { m: "ext", def: 5 } },
          { id: "flex", t: "Flexion d'au moins 110°", p: "Ton genou se plie à 110°", a: { m: "flex", min: 110 } },
          { id: "epanch", t: "Épanchement à « Traces » au maximum", p: "Ton genou a dégonflé", a: { m: "epanch", max: 1 } },
          { id: "slr", t: "Jambe tendue levée sans décrochage du genou", p: "Tu lèves la jambe tendue sans que le genou plie" },
          { id: "marche", t: "Marche sans boiterie, sans béquilles", p: "Tu marches normalement, sans béquilles" }],
        exos: ["Extension de genou tenue", "Relevé de jambe tendue couché", "Extension terminale du genou", "Squat ballon dans le dos contre le mur", "Pont de hanche", "Élévation des talons", "Équilibre unipodal", "Assis-debout de chaise", { n: "Talons-fesses debout", sauf: { greffe: "didt" } }, "Pompe de cheville couché", "Contraction du quadriceps couché", "Glissement du talon couché", "Extension passive talon sur un rouleau", { n: "Contraction des ischios talon au sol", sauf: { greffe: "didt" } }, "Flexion assise, le pied recule", "Genou qui se balance, assis sur une table", "Vélo d'appartement", "Arc court du quadriceps sur un rouleau", "Glissement du pied sur le mur, couché", "Flexion du genou, pied sur une chaise", "Jambe tendue par-dessus un objet, assis"] },
      { nom: "Renforcer dans l'axe", but: "Renforcement dans le plan sagittal, sans rotation. Équilibre sur une jambe.",
        obj: [
          { id: "dou", t: "Douleur de 3/10 au maximum aux 3 dernières séances", p: "Peu ou pas de douleur pendant tes séances", a: { dou: 3 } },
          { id: "epanch2", t: "Pas d'épanchement après les séances", p: "Ton genou ne gonfle pas après l'effort", a: { m: "epanch", max: 1 } },
          { id: "flex2", t: "Flexion d'au moins 90 % du côté sain", p: "Ton genou se plie presque comme l'autre", a: { m: "flex", lsi: 90 } },
          { id: "quad70", t: "Symétrie du quadriceps d'au moins 70 %", p: "Ta cuisse a retrouvé 70 % de sa force", a: { m: "quad", lsi: 70 } },
          { id: "squat", t: "Squat sur deux jambes symétrique, sans report du poids", p: "Tu fais des squats bien droits" }],
        exos: ["Squat bilatéral", "Goblet squat", "Chaise contre le mur", "Step-up sur marche", "Descente de marche", "Pont fessier unilatéral", { n: "Soulevé de terre roumain unipodal", sauf: { greffe: "didt" } }, "Presse à cuisses", "Leg extension amplitude limitée", "Élévation des talons unipodale", "Unipodal yeux fermés", "Mini-squat", "Marche arrière", "Fente statique", "Descente de marche sur le côté", "Mini-squat sur une jambe, tenu", "La chaise qui récite l'alphabet", "Traîneau tiré en marche arrière", "Montée de marche, genou haut"] },
      { nom: "Renforcer dans tous les plans", but: "Plan frontal puis rotation. Équilibre sur surface instable.",
        obj: [
          { id: "j84", t: "Au moins 12 semaines depuis l'opération", p: "12 semaines depuis ton opération", a: { j: 84 } },
          { id: "quad80", t: "Symétrie du quadriceps d'au moins 80 %", p: "Ta cuisse a retrouvé 80 % de sa force", a: { m: "quad", lsi: 80 } },
          { id: "flex3", t: "Flexion d'au moins 95 % du côté sain", p: "Ton genou se plie comme l'autre", a: { m: "flex", lsi: 95 } },
          { id: "yb", t: "Y-balance antérieur : moins de 4 cm d'écart entre les côtés", p: "Ton équilibre est le même des deux côtés", a: { m: "yb", diff: 4 } },
          { id: "sls", t: "Squat sur une jambe contrôlé, sans valgus", p: "Tu fais un squat sur une jambe bien contrôlé" }],
        exos: ["Fente latérale", "Marche latérale élastique", "Monster walk", "Squat bulgare", "Planche Copenhague genou", "Pallof press", "Fente avant et rotation ballon", "Toucher en étoile unipodal", "Avion sur une jambe", "Unipodal sur coussin", "Presse à une jambe", "Nordic curl assisté", "Squat sur une jambe vers la chaise", { n: "Pont des ischios, talons loin", sauf: { greffe: "didt" } }, "Fentes en marchant, bras au ciel", "Le squat du cosaque", "Squat du patineur", "Descente de marche, élastique au genou"] },
      { nom: "Courir et petits sauts", but: "Reprise de la course en ligne droite, sauts sur deux pieds puis sur un pied, de faible hauteur.",
        obj: [
          { id: "course", t: "30 min de course continue sans douleur ni gonflement le lendemain", p: "Tu cours 30 minutes sans douleur" },
          { id: "quad85", t: "Symétrie du quadriceps d'au moins 85 %", p: "Ta cuisse a retrouvé 85 % de sa force", a: { m: "quad", lsi: 85 } },
          { id: "hop80", t: "Tests de saut à au moins 80 % du côté sain", p: "Tes sauts atteignent 80 % de l'autre jambe", a: { hops: 80, need: ["hop1", "hop3", "hop6"] } },
          { id: "recep", t: "Réceptions de sauts symétriques, genou dans l'axe", p: "Tu te réceptionnes bien droit" }],
        exos: ["Petits sauts sur place", "Sauts latéraux par-dessus une ligne", "Montées de genoux", "Skater latéral sans saut", "Squat réactif", "Squat bulgare", "Presse à une jambe", "Leg extension", "Copenhague dynamique genou", "Réception de saut stabilisée", "Saut sur la marche", "Le kangourou", "Descente éclair et stop", "Fente avant freinée"] },
      { nom: "Grands sauts et changements de direction", but: "Pliométrie, pivots, agilité, puis travail spécifique au sport.",
        obj: [
          { id: "quad90", t: "Symétrie du quadriceps et des ischios d'au moins 90 %", p: "Ta cuisse a retrouvé 90 % de sa force", a: { m: "quad", lsi: 90 } },
          { id: "isch90", t: "Symétrie des ischio-jambiers d'au moins 90 %", p: "L'arrière de ta cuisse a retrouvé 90 % de sa force", a: { m: "ischio", lsi: 90 } },
          { id: "hop90", t: "Tests de saut (simple, triple, 6 m) à au moins 90 %", p: "Tes sauts atteignent 90 % de l'autre jambe", a: { hops: 90, need: ["hop1", "hop3", "hop6"] } },
          { id: "agil", t: "Changements de direction et pivots sans appréhension", p: "Tu changes de direction sans crainte" }],
        exos: ["Sauts sur une jambe", "Sauts bulgares réactifs", "Sauts latéraux sur une jambe réactifs", "Fentes réactives", "Pas chassés réactifs", "Copenhague dynamique", "Nordic curl assisté", "Fente avec charge", "Saut sur une jambe, réception tenue", "Bonds du patineur", "Fentes sautées", "Saut avec un quart de tour"] },
      { nom: "Retour au sport", but: "Entraînement complet puis compétition. Programme de prévention à garder.",
        obj: [
          { id: "j270", t: "Au moins 9 mois depuis l'opération", p: "9 mois depuis ton opération", a: { j: 270 } },
          { id: "rsi", t: "ACL-RSI satisfaisant (repère : 65 ou plus, à interpréter)", p: "Tu te sens prêt dans ta tête", a: { m: "aclrsi", min: 65 } },
          { id: "entr", t: "Entraînement collectif complet, sans restriction", p: "Tu as repris l'entraînement complet" },
          { id: "prev", t: "Programme de prévention expliqué et en place", p: "Tu as ton programme de prévention" }],
        exos: ["Nordic curl assisté", "Planche Copenhague", "Sauts sur une jambe", "Fentes réactives", "Squat bulgare", "Pallof press", "Bonds du patineur", "Fentes sautées"] }
    ],
    src: ["melick", "aspetar", "grindem", "webster", "noyes", "plisky"]
  };

  P.lca_cons = {
    nom: "LCA non opéré", long: "Rupture du ligament croisé antérieur, traitement par rééducation", zone: "genou",
    key: { m: "quad", lsi: 1, l: "Symétrie du quadriceps" },
    mes: ["quad", "ischio", "flex", "ext", "peri", "epanch", "hop1", "hop3", "hop6", "yb", "aclrsi"],
    ref: "Presse à une jambe",
    notes: ["La rééducation seule donne des résultats comparables à la chirurgie d'emblée chez de nombreux patients (essai KANON).",
            "Dérobements répétés malgré une rééducation bien conduite, ou souhait de reprendre un sport à pivots avec instabilité : avis chirurgical."],
    etapes: [
      { nom: "Calmer le genou", but: "Dégonfler, retrouver l'extension et la flexion, marcher normalement.",
        obj: [
          { id: "ext", t: "Extension complète ou presque (déficit de 3° maximum)", p: "Ton genou s'étend complètement", a: { m: "ext", def: 3 } },
          { id: "flex", t: "Flexion d'au moins 90 % du côté sain", p: "Ton genou se plie presque comme l'autre", a: { m: "flex", lsi: 90 } },
          { id: "epanch", t: "Épanchement à « Traces » au maximum", p: "Ton genou a dégonflé", a: { m: "epanch", max: 1 } },
          { id: "marche", t: "Marche sans boiterie", p: "Tu marches normalement" }],
        exos: ["Extension de genou tenue", "Relevé de jambe tendue couché", "Extension terminale du genou", "Assis-debout de chaise", "Pont de hanche", "Élévation des talons", "Équilibre unipodal", "Contraction du quadriceps couché", "Glissement du talon couché", "Extension passive talon sur un rouleau", "Vélo d'appartement", "Arc court du quadriceps sur un rouleau", "Glissement du pied sur le mur, couché", "Flexion du genou, pied sur une chaise", "Jambe tendue par-dessus un objet, assis"] },
      { nom: "Renforcer dans l'axe", but: "Programme progressif de renforcement, plan sagittal d'abord.",
        obj: [
          { id: "dou", t: "Douleur de 3/10 au maximum aux 3 dernières séances", p: "Peu ou pas de douleur pendant tes séances", a: { dou: 3 } },
          { id: "quad80", t: "Symétrie du quadriceps d'au moins 80 %", p: "Ta cuisse a retrouvé 80 % de sa force", a: { m: "quad", lsi: 80 } },
          { id: "nodero", t: "Aucun dérobement dans la vie quotidienne", p: "Ton genou ne lâche pas" }],
        exos: ["Squat bilatéral", "Goblet squat", "Step-up sur marche", "Descente de marche", "Presse à une jambe", "Leg extension", "Leg curl assis", "Pont fessier unilatéral", "Unipodal yeux fermés", "Mini-squat", "Fente statique", "Descente de marche sur le côté", "Mini-squat sur une jambe, tenu", "Pont des ischios, talons loin", "Traîneau tiré en marche arrière", "Montée de marche, genou haut"] },
      { nom: "Contrôle dans tous les plans", but: "Plan frontal, rotation, perturbations et surfaces instables.",
        obj: [
          { id: "quad85", t: "Symétrie du quadriceps d'au moins 85 %", p: "Ta cuisse a retrouvé 85 % de sa force", a: { m: "quad", lsi: 85 } },
          { id: "yb", t: "Y-balance antérieur : moins de 4 cm d'écart", p: "Ton équilibre est le même des deux côtés", a: { m: "yb", diff: 4 } },
          { id: "sls", t: "Squat sur une jambe contrôlé, sans valgus", p: "Tu fais un squat sur une jambe bien contrôlé" }],
        exos: ["Fente latérale", "Monster walk", "Squat bulgare", "Pallof press", "Unipodal sur coussin", "Toucher en étoile unipodal", "Avion sur une jambe", "Équilibre réactif sur une jambe", "Planche Copenhague genou", "Squat sur une jambe vers la chaise", "Fentes en marchant, bras au ciel", "Le squat du cosaque", "Squat du patineur", "Descente de marche, élastique au genou"] },
      { nom: "Courir et sauter", but: "Course, sauts progressifs puis changements de direction.",
        obj: [
          { id: "course", t: "30 min de course sans douleur ni gonflement", p: "Tu cours 30 minutes sans douleur" },
          { id: "hop85", t: "Tests de saut à au moins 85 %", p: "Tes sauts atteignent 85 % de l'autre jambe", a: { hops: 85, need: ["hop1", "hop3", "hop6"] } }],
        exos: ["Petits sauts sur place", "Sauts latéraux par-dessus une ligne", "Sauts sur une jambe", "Pas chassés réactifs", "Fentes réactives", "Squat réactif", "Réception de saut stabilisée", "Saut sur la marche", "Saut sur une jambe, réception tenue", "Le kangourou", "Descente éclair et stop", "Fente avant freinée"] },
      { nom: "Retour à l'activité", but: "Reprise du sport choisi. Si sport à pivots : décision partagée avec le patient.",
        obj: [
          { id: "quad90", t: "Symétrie du quadriceps d'au moins 90 %", p: "Ta cuisse a retrouvé 90 % de sa force", a: { m: "quad", lsi: 90 } },
          { id: "isch90", t: "Symétrie des ischio-jambiers d'au moins 90 %", p: "L'arrière de ta cuisse a retrouvé 90 % de sa force", a: { m: "ischio", lsi: 90 } },
          { id: "rsi", t: "ACL-RSI satisfaisant (repère : 65 ou plus, à interpréter)", p: "Tu te sens prêt dans ta tête", a: { m: "aclrsi", min: 65 } },
          { id: "hop90", t: "Tests de saut à au moins 90 %", p: "Tes sauts atteignent 90 % de l'autre jambe", a: { hops: 90, need: ["hop1", "hop3", "hop6"] } },
          { id: "nodero2", t: "Pas de dérobement à l'entraînement", p: "Ton genou tient à l'entraînement" }],
        exos: ["Sauts bulgares réactifs", "Sauts latéraux sur une jambe réactifs", "Nordic curl assisté", "Planche Copenhague", "Bonds du patineur", "Fentes sautées", "Saut avec un quart de tour"] }
    ],
    src: ["filbay", "frobell", "eitzen", "fitz", "grindem", "noyes"]
  };

  P.menisectomie = {
    nom: "Méniscectomie", long: "Méniscectomie partielle sous arthroscopie", zone: "genou", op: 1,
    key: { m: "quad", lsi: 1, l: "Symétrie du quadriceps" },
    mes: ["quad", "flex", "ext", "peri", "epanch", "hop1", "yb", "koos"],
    ref: "Presse à une jambe",
    notes: ["Lésion méniscale dégénérative sans blocage : la rééducation est le traitement de première intention, avant toute arthroscopie (Kise 2016)."],
    etapes: [
      { nom: "Récupérer", but: "Dégonfler, amplitude complète, marche normale.",
        obj: [
          { id: "epanch", t: "Épanchement à « Traces » au maximum", p: "Ton genou a dégonflé", a: { m: "epanch", max: 1 } },
          { id: "ext", t: "Extension complète (déficit de 3° maximum)", p: "Ton genou s'étend complètement", a: { m: "ext", def: 3 } },
          { id: "flex", t: "Flexion d'au moins 90 % du côté sain", p: "Ton genou se plie presque comme l'autre", a: { m: "flex", lsi: 90 } },
          { id: "marche", t: "Marche sans boiterie", p: "Tu marches normalement" }],
        exos: ["Extension de genou tenue", "Relevé de jambe tendue couché", "Extension terminale du genou", "Assis-debout de chaise", "Pont de hanche", "Équilibre unipodal", "Contraction du quadriceps couché", "Glissement du talon couché", "Extension passive talon sur un rouleau", "Flexion assise, le pied recule", "Vélo d'appartement", "Genou qui se balance, assis sur une table", "Glissement du pied sur le mur, couché", "Flexion du genou, pied sur une chaise", "Jambe tendue par-dessus un objet, assis"] },
      { nom: "Renforcer", but: "Renforcement progressif du quadriceps, des fessiers et du mollet.",
        obj: [
          { id: "dou", t: "Douleur de 3/10 au maximum aux 3 dernières séances", p: "Peu ou pas de douleur pendant tes séances", a: { dou: 3 } },
          { id: "quad80", t: "Symétrie du quadriceps d'au moins 80 %", p: "Ta cuisse a retrouvé 80 % de sa force", a: { m: "quad", lsi: 80 } },
          { id: "sls", t: "Squat sur une jambe contrôlé", p: "Tu fais un squat sur une jambe bien contrôlé" }],
        exos: ["Squat bilatéral", "Step-up sur marche", "Descente de marche", "Presse à une jambe", "Leg extension", "Fente arrière", "Pont fessier unilatéral", "Marche latérale élastique", "Unipodal sur coussin", "Mini-squat", "Descente de marche sur le côté", "Fente statique", "Pont des ischios, talons loin", "Squat sur une jambe vers la chaise", "La chaise qui récite l'alphabet", "Traîneau tiré en marche arrière", "Montée de marche, genou haut", "Descente de marche, élastique au genou"] },
      { nom: "Reprendre course et sport", but: "Course, sauts, changements de direction selon le sport.",
        obj: [
          { id: "quad90", t: "Symétrie du quadriceps d'au moins 90 %", p: "Ta cuisse a retrouvé 90 % de sa force", a: { m: "quad", lsi: 90 } },
          { id: "hop90", t: "Saut sur une jambe à au moins 90 %", p: "Tes sauts atteignent 90 % de l'autre jambe", a: { hops: 90 } },
          { id: "course", t: "Course sans douleur ni gonflement", p: "Tu cours sans douleur" }],
        exos: ["Petits sauts sur place", "Sauts latéraux par-dessus une ligne", "Squat bulgare", "Fente latérale", "Pas chassés réactifs", "Sauts sur une jambe", "Réception de saut stabilisée", "Saut sur une jambe, réception tenue", "Bonds du patineur", "Le kangourou", "Squat du patineur", "Descente éclair et stop", "Fente avant freinée", "Saut avec un quart de tour"] }
    ],
    src: ["logMen", "kise", "noyes"]
  };

  P.suture_men = {
    nom: "Suture méniscale", long: "Réparation (suture) d'un ménisque", zone: "genou", op: 1,
    key: { m: "quad", lsi: 1, l: "Symétrie du quadriceps" },
    mes: ["quad", "flex", "ext", "peri", "epanch", "hop1", "yb"],
    ref: "Leg extension amplitude limitée",
    notes: ["Les délais dépendent du type de lésion et du chirurgien : suivre son protocole en priorité.",
            "Repères fréquents : flexion limitée (souvent 90°) les 4 à 6 premières semaines, appui selon le chirurgien, pas de squat profond en charge ni de rotation en charge pendant 3 à 4 mois."],
    etapes: [
      { nom: "Protéger", but: "Respecter les limites de flexion et d'appui, extension complète, quadriceps actif.",
        obj: [
          { id: "ext", t: "Extension complète (déficit de 3° maximum)", p: "Ton genou s'étend complètement", a: { m: "ext", def: 3 } },
          { id: "epanch", t: "Épanchement à « Traces » au maximum", p: "Ton genou a dégonflé", a: { m: "epanch", max: 1 } },
          { id: "slr", t: "Jambe tendue levée sans décrochage", p: "Tu lèves la jambe tendue sans que le genou plie" },
          { id: "consigne", t: "Fin de la période de protection fixée par le chirurgien", p: "Ton chirurgien autorise la suite" }],
        exos: ["Extension de genou tenue", "Relevé de jambe tendue couché", "Extension terminale du genou", "Pont de hanche", "Élévation des talons", "Équilibre unipodal", "Pompe de cheville couché", "Contraction du quadriceps couché", "Glissement du talon couché", "Extension passive talon sur un rouleau", "Contraction des ischios talon au sol", "Arc court du quadriceps sur un rouleau", "Jambe tendue par-dessus un objet, assis"] },
      { nom: "Récupérer et renforcer", but: "Amplitude complète progressive, renforcement sans charge en flexion profonde.",
        obj: [
          { id: "flex", t: "Flexion d'au moins 90 % du côté sain", p: "Ton genou se plie presque comme l'autre", a: { m: "flex", lsi: 90 } },
          { id: "marche", t: "Marche sans boiterie", p: "Tu marches normalement" },
          { id: "quad70", t: "Symétrie du quadriceps d'au moins 70 %", p: "Ta cuisse a retrouvé 70 % de sa force", a: { m: "quad", lsi: 70 } }],
        exos: ["Squat ballon dans le dos contre le mur", "Step-up sur marche", "Leg extension amplitude limitée", "Pont fessier unilatéral", "Marche latérale élastique", "Unipodal yeux fermés", "Clamshell", "Vélo d'appartement", "Mini-squat", "Marche arrière", "Fente statique", "Pont des ischios, talons loin", "Glissement du pied sur le mur, couché", "Montée de marche, genou haut"] },
      { nom: "Renforcer en charge complète", but: "Charge progressive, plan frontal puis rotation, à partir de 3 à 4 mois.",
        obj: [
          { id: "quad80", t: "Symétrie du quadriceps d'au moins 80 %", p: "Ta cuisse a retrouvé 80 % de sa force", a: { m: "quad", lsi: 80 } },
          { id: "sls", t: "Squat sur une jambe contrôlé", p: "Tu fais un squat sur une jambe bien contrôlé" },
          { id: "dou", t: "Douleur de 3/10 au maximum aux 3 dernières séances", p: "Peu ou pas de douleur pendant tes séances", a: { dou: 3 } }],
        exos: ["Squat bilatéral", "Presse à une jambe", "Fente arrière", "Fente latérale", "Squat bulgare", "Pallof press", "Unipodal sur coussin", "Toucher en étoile unipodal", "Descente de marche sur le côté", "Mini-squat sur une jambe, tenu", "Squat sur une jambe vers la chaise", "Fentes en marchant, bras au ciel", "Traîneau tiré en marche arrière", "Descente de marche, élastique au genou"] },
      { nom: "Courir et reprendre le sport", but: "Course, sauts, pivots, en général vers 4 à 6 mois.",
        obj: [
          { id: "quad90", t: "Symétrie du quadriceps d'au moins 90 %", p: "Ta cuisse a retrouvé 90 % de sa force", a: { m: "quad", lsi: 90 } },
          { id: "hop90", t: "Saut sur une jambe à au moins 90 %", p: "Tes sauts atteignent 90 % de l'autre jambe", a: { hops: 90 } },
          { id: "course", t: "Course sans douleur ni gonflement", p: "Tu cours sans douleur" }],
        exos: ["Petits sauts sur place", "Sauts latéraux par-dessus une ligne", "Sauts sur une jambe", "Pas chassés réactifs", "Fentes réactives", "Réception de saut stabilisée", "Saut sur une jambe, réception tenue", "Bonds du patineur", "Descente éclair et stop", "Fente avant freinée"] }
    ],
    src: ["logMen"]
  };

  P.sfp = {
    nom: "Syndrome fémoro-patellaire", long: "Douleur antérieure du genou (fémoro-patellaire)", zone: "genou",
    key: { m: "akps", l: "Score de Kujala" },
    mes: ["dou", "akps", "quad", "abdh", "flex", "yb"],
    ref: "Chaise contre le mur",
    notes: ["Le traitement de référence associe des exercices ciblés sur le genou et l'éducation sur la gestion de la charge. On y ajoute la hanche, surtout si plier le genou en charge passe mal (Neal, 2024).",
            "Douleur tolérée pendant les exercices : jusqu'à 3 ou 4 sur 10, si elle redescend dans les 24 heures.",
            "Orthèses plantaires préfabriquées et taping : utiles à court terme chez certains patients. Pas d'électrothérapie ni de techniques passives seules.",
            "Réévaluer si rien ne bouge après 6 semaines au minimum. Chez le coureur, augmenter un peu la cadence peut aider (Neal, 2024)."],
    etapes: [
      { nom: "Calmer et comprendre", but: "Éducation, adapter les activités qui chargent la rotule, exercices dans l'amplitude tolérée.",
        obj: [
          { id: "edu", t: "Le patient a compris la gestion de la charge (escaliers, squats, position assise prolongée)", p: "Tu sais quoi adapter au quotidien" },
          { id: "dou5", t: "Douleur à l'effort de 5/10 au maximum", p: "La douleur à l'effort a baissé", a: { m: "dou", max: 5 } },
          { id: "iso", t: "Exercices isométriques bien tolérés", p: "Les exercices statiques passent bien" }],
        exos: ["Chaise contre le mur", "Extension de genou tenue", "Clamshell", "Abduction couché sur le côté", "Pont de hanche", "Squat ballon dans le dos contre le mur", "Contraction du quadriceps couché", "Arc court du quadriceps sur un rouleau", "Marche arrière", "Vélo d'appartement", "La chaise qui récite l'alphabet", "Genoux tendus contre un ballon", "Abduction hanche debout", "Jambe tendue par-dessus un objet, assis"] },
      { nom: "Renforcer hanche et genou", but: "Renforcement progressif de la hanche et du quadriceps, contrôle du genou dans l'axe.",
        obj: [
          { id: "dou3", t: "Douleur à l'effort de 3/10 au maximum", p: "Peu de douleur à l'effort", a: { m: "dou", max: 3 } },
          { id: "akps", t: "Kujala amélioré d'au moins 10 points", p: "Ton genou te gêne nettement moins", a: { m: "akps", gain: 10 } },
          { id: "escalier", t: "Escaliers montés et descendus sans douleur gênante", p: "Les escaliers passent sans douleur" },
          { id: "sls", t: "Squat sur une jambe sans valgus", p: "Tu fais un squat sur une jambe bien contrôlé" }],
        exos: ["Marche latérale élastique", "Monster walk", "Pont fessier unilatéral", "Step-up sur marche", "Descente de marche", "Squat bilatéral", "Leg extension amplitude limitée", "Presse à cuisses", "Coquillage pieds décollés", "Unipodal sur coussin", "Mini-squat", "Descente de marche sur le côté", "Mini-squat sur une jambe, tenu", "Fente statique", "Équilibre sur un pied, élastique qui tire le genou", "Spanish squat à l'élastique", "Soulevé de terre roumain unipodal", "Fente tenue, talon avant sur une planche", "Traîneau tiré en marche arrière", "Descente de marche, élastique au genou", "Montée de marche, genou haut"] },
      { nom: "Reprendre les activités", but: "Course, squats profonds, sauts, sport, avec progression de la charge.",
        obj: [
          { id: "dou2", t: "Douleur à l'effort de 2/10 au maximum", p: "Presque plus de douleur à l'effort", a: { m: "dou", max: 2 } },
          { id: "akps85", t: "Kujala d'au moins 85", p: "Ton genou ne te gêne presque plus", a: { m: "akps", min: 85 } },
          { id: "activ", t: "Activité ou sport repris sans douleur gênante", p: "Tu as repris ton sport" }],
        exos: ["Squat bulgare", "Fente avec charge", "Petersen step-up", "Planche Copenhague genou", "Avion sur une jambe", "Petits sauts sur place", "Sauts latéraux par-dessus une ligne", "Squat sur une jambe vers la chaise", "Réception de saut stabilisée", "Fentes en marchant, bras au ciel", "Le squat du cosaque", "Squat talons surélevés", "Reverse Nordic", "Squat du patineur", "Descente éclair et stop", "Fente avant freinée"] }
    ],
    src: ["neal24", "crossley", "collins", "willy"]
  };

  P.tendino_rot = {
    nom: "Tendinopathie rotulienne", long: "Tendinopathie du tendon rotulien (genou du sauteur)", zone: "genou",
    key: { m: "visap", l: "Score VISA-P" },
    mes: ["visap", "sldec", "dou", "quad", "hop1"],
    ref: "Spanish squat à l'élastique",
    notes: ["Suivi de la douleur : pendant l'exercice jusqu'à 3/10 ; le lendemain matin, la douleur et le test du squat déclive doivent revenir à leur niveau habituel. Sinon, on réduit la charge.",
            "Progression en 4 étapes (Breda 2021) : isométrique, charge lourde et lente, stockage d'énergie (sauts), retour au sport.",
            "Les étirements seuls et le repos complet ne suffisent pas : c'est la charge progressive qui soigne le tendon."],
    etapes: [
      { nom: "Isométrique", but: "Contractions statiques longues du quadriceps (par exemple 5 × 45 s), pour calmer la douleur et charger le tendon.",
        obj: [
          { id: "iso", t: "Isométriques à 3/10 de douleur au maximum", p: "Les exercices statiques passent bien" },
          { id: "dec", t: "Squat déclive : 3/10 de douleur au maximum", p: "Le test du squat incliné fait moins mal", a: { m: "sldec", max: 3 } }],
        exos: ["Spanish squat à l'élastique", "Chaise contre le mur", "Extension de genou tenue", "Pont de hanche", "Élévation des talons", "La chaise qui récite l'alphabet", "Vélo d'appartement"] },
      { nom: "Charge lourde et lente", but: "Mouvements lents et lourds (3 s en montée, 3 s en descente), charge qui augmente chaque semaine.",
        obj: [
          { id: "dou", t: "Douleur de 3/10 au maximum aux 3 dernières séances", p: "Peu de douleur pendant tes séances", a: { dou: 3 } },
          { id: "visap", t: "VISA-P amélioré d'au moins 15 points", p: "Ton tendon te gêne nettement moins", a: { m: "visap", gain: 15 } },
          { id: "sls", t: "Squat sur une jambe tolérable en charge", p: "Tu fais un squat sur une jambe avec charge" }],
        exos: ["Leg extension", "Presse à une jambe", "Squat talons surélevés", "Squat bulgare", "Petersen step-up", "Goblet squat", "Spanish squat à l'élastique", "Squat sur une jambe vers la chaise", "Fente statique", "Marche arrière", "Traîneau tiré en marche arrière", "Squat du patineur"] },
      { nom: "Stockage d'énergie", but: "Sauts progressifs : sur deux pieds puis un pied, plus haut puis plus vite.",
        obj: [
          { id: "dec2", t: "Squat déclive : 2/10 de douleur au maximum", p: "Le test du squat incliné ne fait presque plus mal", a: { m: "sldec", max: 2 } },
          { id: "saut", t: "Sauts tolérés, retour au niveau de douleur habituel le lendemain", p: "Les sauts passent bien" }],
        exos: ["Petits sauts sur place", "Sauts latéraux par-dessus une ligne", "Sauts sur une jambe", "Squat réactif", "Fentes réactives", "Leg extension", "Réception de saut stabilisée", "Saut sur la marche", "Saut sur une jambe, réception tenue", "Le kangourou", "Descente éclair et stop", "Fente avant freinée"] },
      { nom: "Retour au sport", but: "Reprise progressive de l'entraînement, puis de la compétition. On garde 2 séances de renforcement par semaine.",
        obj: [
          { id: "visap80", t: "VISA-P d'au moins 80 (repère)", p: "Ton tendon ne te gêne presque plus", a: { m: "visap", min: 80 } },
          { id: "entr", t: "Entraînement complet sans aggravation le lendemain", p: "Tu as repris l'entraînement complet" }],
        exos: ["Sauts bulgares réactifs", "Sauts latéraux sur une jambe réactifs", "Presse à une jambe", "Leg extension", "Squat bulgare", "Bonds du patineur", "Fentes sautées", "Saut avec un quart de tour"] }
    ],
    src: ["malliaras", "breda", "silber"]
  };

  P.gonarthrose = {
    nom: "Arthrose du genou", long: "Gonarthrose", zone: "genou",
    key: { m: "sts30", l: "Lever de chaise en 30 s" },
    mes: ["dou", "sts30", "marche40", "tug", "flex", "ext", "quad", "koos"],
    ref: "Assis-debout de chaise",
    notes: ["L'exercice et l'éducation sont le traitement de première intention, quel que soit le stade radiologique. Perte de poids si surpoids.",
            "Douleur acceptable pendant l'exercice : jusqu'à 5/10 si elle revient à la normale dans les 24 heures (règle utilisée dans GLA:D).",
            "Marche, vélo ou natation à proposer à tout le monde : l'endurance est la forme d'exercice qui ressort le mieux sur la douleur et la fonction. Le renforcement la complète (BMJ, 2025, 217 essais).",
            "Objectif à long terme : activité physique régulière, environ 150 minutes par semaine."],
    etapes: [
      { nom: "Comprendre et bouger", but: "Éducation (l'exercice ne use pas le genou), reprise d'activité adaptée, premiers exercices.",
        obj: [
          { id: "edu", t: "Le patient a compris l'arthrose et la règle de la douleur acceptable", p: "Tu sais comment bouger avec l'arthrose" },
          { id: "regul", t: "2 à 3 séances d'exercices par semaine", p: "Tu fais tes exercices 2 à 3 fois par semaine" }],
        exos: ["Assis-debout de chaise", "Extension de genou assis", "Pont de hanche", "Abduction couché sur le côté", "Élévation des talons", "Équilibre unipodal", "Tandem talon-pointe", "Genou qui se balance, assis sur une table", "Vélo d'appartement", "Glissement du talon couché", "Arc court du quadriceps sur un rouleau", "Mini-squat", "Genoux tendus contre un ballon", "Glissement du pied sur le mur, couché", "Flexion du genou, pied sur une chaise", "Jambe tendue par-dessus un objet, assis"] },
      { nom: "Renforcer et contrôler", but: "Renforcement progressif et exercices neuromusculaires (genou dans l'axe, équilibre).",
        obj: [
          { id: "sts", t: "Lever de chaise amélioré d'au moins 2 répétitions", p: "Tu te lèves plus facilement de ta chaise", a: { m: "sts30", gain: 2 } },
          { id: "marche", t: "Marche rapide 4 × 10 m : au moins 1 s gagnée depuis le premier bilan", p: "Tu marches plus vite", a: { m: "marche40", gain: 1 } },
          { id: "dou", t: "Douleur à l'effort de 4/10 au maximum", p: "La douleur à l'effort a baissé", a: { m: "dou", max: 4 } }],
        exos: ["Step-up sur marche", "Squat ballon dans le dos contre le mur", "Squat bilatéral", "Marche latérale élastique", "Pont fessier unilatéral", "Extension de genou assis", "Unipodal yeux fermés", "Toucher en étoile unipodal", "Presse à cuisses", "Leg extension", "Marche arrière", "Fente statique", "Descente de marche sur le côté", "La chaise qui récite l'alphabet", "Assis-debout, un pied devant l'autre", "Extension de genou assis à l'élastique", "Squat élastique aux genoux", "Abduction hanche debout", "Fente latérale glissée", "Fente arrière glissée", "Montée de marche, genou haut"] },
      { nom: "Autonomie", but: "Programme à faire seul, activité physique régulière (marche, vélo, natation).",
        obj: [
          { id: "auto", t: "Programme maison fait en autonomie", p: "Tu fais ton programme seul" },
          { id: "act", t: "Activité physique régulière reprise", p: "Tu bouges régulièrement" }],
        exos: ["Fente arrière", "Montée de marche avec charge", "Goblet squat", "Squat bulgare", "Marche du fermier sur place", "Se relever du sol", "Squat sur une jambe vers la chaise", "Fentes en marchant, bras au ciel", "Traîneau tiré en marche arrière"] }
    ],
    src: ["yan25", "nemex", "oarsi", "nice", "glad", "fransen", "dobson"]
  };

  /* Patients de l'hôpital : activité physique adaptée, sans atteinte articulaire à suivre.
     Pas de côté atteint, pas de date d'opération ; les critères sont ceux de la régularité et de l'autonomie. */
  P.hopital = {
    nom: "Hôpital : sport adapté", long: "Activité physique adaptée (patient de l'hôpital)", zone: "hopital", nocote: true,
    key: { m: "sts30", l: "Lever de chaise en 30 s" },
    mes: ["sts30", "dou"],
    ref: "Assis-debout de chaise",
    d0: "Date de début des séances",
    notes: ["Les séances encadrées ont lieu à l'hôpital, avec toi, environ quatre fois par semaine, dont une séance d'étirements. L'appli n'en compte pas la présence : elle sert de complément, en dehors de ces séances.",
            "Les critères sont évalués par toi, avec un test fonctionnel (lever de chaise en 30 s) et l'effort perçu (échelle de Borg).",
            "Pas de bilan articulaire par défaut : tu ajoutes une mesure ou change de parcours si une douleur ou une blessure apparaît.",
            "Les séances du jour restent courtes : 5 à 6 exercices."],
    etapes: [
      { nom: "Réactivation physique", but: "Reprise progressive de l'activité physique, mobilisation douce, apprentissage des gestes de base.",
        obj: [
          { id: "tol", t: "Tolère les séances encadrées sans gêne ni douleur", p: "Tu supportes bien les séances" },
          { id: "gestes", t: "Exécute correctement les gestes de base (lever de chaise, pont, équilibre)", p: "Tu réalises correctement les gestes de base" }],
        exos: ["Assis-debout de chaise", "Pont de hanche", "Élévation des talons", "Pompes contre le mur", "Serrage des omoplates", "Tandem talon-pointe"] },
      { nom: "Reconditionnement à l'effort", but: "Amélioration de l'endurance cardiorespiratoire et du renforcement musculaire global.",
        obj: [
          { id: "sts", t: "Lever de chaise en 30 s : au moins 2 répétitions de gain depuis le premier bilan", p: "Tu te lèves plus facilement de ta chaise", a: { m: "sts30", gain: 2 } },
          { id: "borg", t: "Tolère un effort d'intensité modérée (Borg 11 à 13)", p: "Tu supportes un effort modéré" },
          { id: "globale", t: "Réalise une séance globale complète (membres inférieurs, tronc, membres supérieurs)", p: "Tu fais une séance complète en entier" }],
        exos: ["Squat bilatéral", "Pompes sur genoux", "Rowing deux bras penché", "Squat + élévation bras", "Dead bug", "Équilibre unipodal"] },
      { nom: "Autonomisation", but: "Entretien de l'activité physique en dehors des séances encadrées, réduction de la sédentarité.",
        obj: [
          { id: "auto", t: "Réalise un programme d'exercices en autonomie", p: "Tu fais ton programme seul" },
          { id: "marche", t: "Pratique une activité d'endurance hors séances (marche, vélo)", p: "Tu marches ou pédales en dehors des séances" },
          { id: "act", t: "Atteint les recommandations de l'OMS : 150 min d'activité modérée par semaine", p: "Tu bouges 150 minutes par semaine" }],
        exos: ["Fente latérale avec toucher sol", "Marche du fermier sur place", "Curl biceps", "Plank — gainage avant-bras", "Se relever du sol", "Squat bilatéral"] }
    ],
    src: ["oms2020", "firth2019"]
  };

  P.ptg = {
    nom: "Prothèse de genou", long: "Prothèse totale de genou", zone: "genou", op: 1,
    key: { m: "flex", l: "Flexion du genou" },
    mes: ["flex", "ext", "peri", "quad", "tug", "sts30", "marche40", "dou"],
    ref: "Extension de genou assis",
    notes: ["Le renforcement du quadriceps doit commencer tôt et progresser en intensité : la faiblesse du quadriceps est le principal frein à la récupération.",
            "Surveiller la cicatrice, la température du genou et le mollet (phlébite)."],
    etapes: [
      { nom: "Récupérer", but: "Extension complète, flexion, marche avec puis sans aide technique, quadriceps actif.",
        obj: [
          { id: "flex90", t: "Flexion d'au moins 90°", p: "Ton genou se plie à 90°", a: { m: "flex", min: 90 } },
          { id: "ext", t: "Déficit d'extension de 5° maximum", p: "Ton genou s'étend presque complètement", a: { m: "ext", def: 5 } },
          { id: "slr", t: "Jambe tendue levée sans décrochage", p: "Tu lèves la jambe tendue sans que le genou plie" },
          { id: "cic", t: "Cicatrice fermée, pas de signe d'infection", p: "Ta cicatrice va bien" }],
        exos: ["Extension de genou tenue", "Relevé de jambe tendue couché", "Assis-debout de chaise", "Extension de genou assis", "Pont de hanche", "Élévation des talons", "Pompe de cheville couché", "Contraction du quadriceps couché", "Glissement du talon couché", "Extension passive talon sur un rouleau", "Flexion assise, le pied recule", "Genou qui se balance, assis sur une table", "Vélo d'appartement", "Arc court du quadriceps sur un rouleau", "Glissement du pied sur le mur, couché", "Flexion du genou, pied sur une chaise", "Jambe tendue par-dessus un objet, assis"] },
      { nom: "Renforcer", but: "Renforcement progressif et intense du quadriceps, escaliers, équilibre.",
        obj: [
          { id: "flex110", t: "Flexion d'au moins 110°", p: "Ton genou se plie à 110°", a: { m: "flex", min: 110 } },
          { id: "marche", t: "Marche sans aide technique, sans boiterie", p: "Tu marches sans canne" },
          { id: "tug", t: "Timed Up and Go en moins de 10 s", p: "Tu te lèves et marches facilement", a: { m: "tug", max: 10 } },
          { id: "esc", t: "Escaliers en alternant les pieds", p: "Tu montes les escaliers normalement" }],
        exos: ["Step-up sur marche", "Descente de marche", "Squat ballon dans le dos contre le mur", "Leg extension", "Presse à cuisses", "Marche latérale élastique", "Équilibre unipodal", "Tandem talon-pointe", "Mini-squat", "Marche arrière", "Fente statique", "Descente de marche sur le côté"] },
      { nom: "Autonomie", but: "Programme maison, activités de loisir adaptées (marche, vélo, natation, golf).",
        obj: [
          { id: "sts", t: "Lever de chaise amélioré d'au moins 2 répétitions", p: "Tu te lèves plus facilement", a: { m: "sts30", gain: 2 } },
          { id: "auto", t: "Programme maison fait en autonomie", p: "Tu fais ton programme seul" }],
        exos: ["Goblet squat", "Fente arrière", "Montée de marche avec charge", "Unipodal sur coussin", "Se relever du sol", "Squat sur une jambe vers la chaise", "Fentes en marchant, bras au ciel", "Montée de marche, genou haut"] }
    ],
    src: ["jette", "bade"]
  };

  P.lcm = {
    nom: "Entorse du ligament latéral interne", long: "Entorse du ligament collatéral médial (LLI)", zone: "genou",
    key: { m: "quad", lsi: 1, l: "Symétrie du quadriceps" },
    mes: ["quad", "flex", "ext", "peri", "epanch", "hop1", "yb"],
    ref: "Presse à une jambe",
    notes: ["La plupart des entorses du LLI guérissent sans chirurgie. Grade 3 ou lésion associée (LCA) : avis orthopédique.",
            "Pas de contrainte en valgus ni de rotation en charge au début ; une attelle articulée peut être prescrite pour les grades 2 et 3."],
    etapes: [
      { nom: "Protéger et calmer", but: "Amplitude, quadriceps, marche, sans valgus forcé.",
        obj: [
          { id: "ext", t: "Extension complète (déficit de 3° maximum)", p: "Ton genou s'étend complètement", a: { m: "ext", def: 3 } },
          { id: "flex", t: "Flexion d'au moins 90 % du côté sain", p: "Ton genou se plie presque comme l'autre", a: { m: "flex", lsi: 90 } },
          { id: "marche", t: "Marche sans boiterie", p: "Tu marches normalement" }],
        exos: ["Extension de genou tenue", "Relevé de jambe tendue couché", "Assis-debout de chaise", "Pont de hanche", "Élévation des talons", "Équilibre unipodal", "Contraction du quadriceps couché", "Glissement du talon couché", "Vélo d'appartement", "Mini-squat"] },
      { nom: "Renforcer", but: "Renforcement dans l'axe puis plan frontal contrôlé.",
        obj: [
          { id: "valg", t: "Pas de douleur au test en valgus à 30°", p: "Ton ligament ne fait plus mal" },
          { id: "quad80", t: "Symétrie du quadriceps d'au moins 80 %", p: "Ta cuisse a retrouvé 80 % de sa force", a: { m: "quad", lsi: 80 } },
          { id: "dou", t: "Douleur de 3/10 au maximum aux 3 dernières séances", p: "Peu ou pas de douleur pendant tes séances", a: { dou: 3 } }],
        exos: ["Squat bilatéral", "Step-up sur marche", "Presse à une jambe", "Leg extension", "Fente arrière", "Marche latérale élastique", "Unipodal sur coussin", "Pallof press", "Fente statique", "Mini-squat sur une jambe, tenu", "Descente de marche sur le côté", "Squat sur une jambe vers la chaise"] },
      { nom: "Retour au sport", but: "Course, changements de direction, sauts, puis sport.",
        obj: [
          { id: "quad90", t: "Symétrie du quadriceps d'au moins 90 %", p: "Ta cuisse a retrouvé 90 % de sa force", a: { m: "quad", lsi: 90 } },
          { id: "hop90", t: "Saut sur une jambe à au moins 90 %", p: "Tes sauts atteignent 90 % de l'autre jambe", a: { hops: 90 } },
          { id: "agil", t: "Changements de direction sans douleur ni appréhension", p: "Tu changes de direction sans crainte" }],
        exos: ["Fente latérale", "Petits sauts sur place", "Sauts latéraux par-dessus une ligne", "Pas chassés réactifs", "Planche Copenhague genou", "Sauts sur une jambe", "Réception de saut stabilisée", "Saut sur une jambe, réception tenue", "Bonds du patineur", "Le squat du cosaque"] }
    ],
    src: ["logLig", "noyes"]
  };

  P.genou = {
    nom: "Genou, sans diagnostic précis", long: "Douleur de genou sans diagnostic établi", zone: "genou",
    key: { m: "quad", lsi: 1, l: "Symétrie du quadriceps" },
    mes: ["dou", "quad", "flex", "ext", "peri", "epanch", "sts30", "yb"],
    ref: "Assis-debout de chaise",
    notes: ["Parcours général en attendant d'affiner : le guide d'orientation propose une piste à partir de l'interrogatoire et des tests.",
            "Si aucune amélioration en 4 à 6 semaines, ou si un signe d'alerte apparaît : réorienter vers le médecin."],
    etapes: [
      { nom: "Calmer et comprendre", but: "Adapter les activités, exercices dans l'amplitude et la douleur tolérées.",
        obj: [
          { id: "alerte", t: "Signes d'alerte écartés", p: "Ton kiné a vérifié qu'il n'y a pas de signe inquiétant" },
          { id: "dou5", t: "Douleur à l'effort de 5/10 au maximum", p: "La douleur à l'effort a baissé", a: { m: "dou", max: 5 } },
          { id: "edu", t: "Le patient sait quelles activités adapter", p: "Tu sais quoi adapter au quotidien" }],
        exos: ["Extension de genou tenue", "Chaise contre le mur", "Assis-debout de chaise", "Pont de hanche", "Clamshell", "Élévation des talons", "Équilibre unipodal", "Contraction du quadriceps couché", "Glissement du talon couché", "Genou qui se balance, assis sur une table", "Vélo d'appartement", "Mini-squat", "Marche arrière", "Glissement du pied sur le mur, couché", "Flexion du genou, pied sur une chaise", "Jambe tendue par-dessus un objet, assis"] },
      { nom: "Renforcer progressivement", but: "Renforcement du quadriceps et de la hanche, contrôle du genou dans l'axe.",
        obj: [
          { id: "dou3", t: "Douleur à l'effort de 3/10 au maximum", p: "Peu de douleur à l'effort", a: { m: "dou", max: 3 } },
          { id: "quad80", t: "Symétrie du quadriceps d'au moins 80 %", p: "Ta cuisse a retrouvé 80 % de sa force", a: { m: "quad", lsi: 80 } },
          { id: "sls", t: "Squat sur une jambe contrôlé", p: "Tu fais un squat sur une jambe bien contrôlé" }],
        exos: ["Squat bilatéral", "Step-up sur marche", "Descente de marche", "Marche latérale élastique", "Pont fessier unilatéral", "Presse à cuisses", "Leg extension", "Unipodal sur coussin", "Fente statique", "Descente de marche sur le côté", "Mini-squat sur une jambe, tenu", "Pont des ischios, talons loin", "La chaise qui récite l'alphabet", "La marche du canard", "Montée de marche, genou haut", "Descente de marche, élastique au genou", "Traîneau tiré en marche arrière"] },
      { nom: "Reprendre les activités", but: "Retour progressif aux activités et au sport.",
        obj: [
          { id: "quad90", t: "Symétrie du quadriceps d'au moins 90 %", p: "Ta cuisse a retrouvé 90 % de sa force", a: { m: "quad", lsi: 90 } },
          { id: "activ", t: "Activités reprises sans douleur gênante", p: "Tu as repris tes activités" }],
        exos: ["Squat bulgare", "Fente avec charge", "Fente latérale", "Petits sauts sur place", "Avion sur une jambe", "Squat sur une jambe vers la chaise", "Réception de saut stabilisée", "Saut sur la marche", "Le kangourou", "Fentes en marchant, bras au ciel", "Le squat du cosaque", "Squat du patineur", "Descente éclair et stop", "Fente avant freinée"] }
    ],
    src: ["logMen", "willy", "oarsi"]
  };

  /* ═══════════════════════ CHEVILLE ET PIED ═══════════════════════ */
  var ALERTES_CHEVILLE = [
    "Impossible de faire 4 pas en appui, ou douleur à la palpation des malléoles, de la base du 5e métatarsien ou de l'os naviculaire : radiographie (règles d'Ottawa).",
    "Coup de bâton derrière le mollet, impossible de se mettre sur la pointe, test de Thompson positif : suspicion de rupture du tendon d'Achille, avis orthopédique rapide.",
    "Mollet douloureux, gonflé ou chaud, surtout après une immobilisation : suspicion de phlébite.",
    "Sous un plâtre ou une botte : pied froid, pâle, fourmillements ou douleur qui augmente fortement : avis médical en urgence.",
    "Pied chaud, rouge et gonflé chez une personne diabétique, ou cicatrice qui coule après une opération : avis médical rapide.",
    "Douleur la nuit sans lien avec les mouvements, perte de poids inexpliquée, antécédent de cancer : avis médical."
  ];

  P.cheville = {
    nom: "Cheville ou pied, sans diagnostic précis", long: "Douleur de cheville ou de pied sans diagnostic établi", zone: "cheville",
    key: { m: "heel", lsi: 1, l: "Symétrie des élévations du talon" },
    mes: ["dou", "fig8", "dfl", "heel", "yb", "faam"],
    ref: "Élévation des talons unipodale",
    notes: ["Parcours général en attendant d'affiner : le guide d'orientation propose une piste à partir de l'interrogatoire et des tests.",
            "Si aucune amélioration en 4 à 6 semaines, ou si un signe d'alerte apparaît : réorienter vers le médecin."],
    etapes: [
      { nom: "Calmer et bouger", but: "Adapter les activités, retrouver la mobilité de la cheville et la marche normale.",
        obj: [
          { id: "alerte", t: "Signes d'alerte écartés (dont les règles d'Ottawa)", p: "Ton kiné a vérifié qu'il n'y a pas de signe inquiétant" },
          { id: "dou5", t: "Douleur à l'effort de 5/10 au maximum", p: "La douleur à l'effort a baissé", a: { m: "dou", max: 5 } },
          { id: "marche", t: "Marche sans boiterie", p: "Tu marches normalement" }],
        exos: ["Pompe de cheville couché", "Alphabet avec le pied", "Talons levés assis", "Bascule d'un pied à l'autre", "Fente de cheville au mur", "Élévation des talons", "Équilibre unipodal", "Vélo d'appartement"] },
      { nom: "Renforcer et équilibrer", but: "Force du mollet et des muscles qui stabilisent la cheville, équilibre sur un pied.",
        obj: [
          { id: "dou3", t: "Douleur à l'effort de 3/10 au maximum", p: "Peu de douleur à l'effort", a: { m: "dou", max: 3 } },
          { id: "heel80", t: "Élévations du talon : au moins 80 % du côté sain", p: "Ton mollet a retrouvé 80 % de son endurance", a: { m: "heel", lsi: 80 } },
          { id: "eq30", t: "Tient 30 s sur un pied, yeux ouverts", p: "Tu tiens 30 secondes sur un pied" }],
        exos: ["Élévation des talons unipodale", "Élévation du talon sur une jambe, genou plié", "Éversion à l'élastique", "Inversion à l'élastique", "Unipodal yeux fermés", "Unipodal sur coussin", "Équilibre sur un pied, bras qui bougent", "Marche sur la pointe des pieds", "Le flamant rose", "Le pingouin"] },
      { nom: "Reprendre les activités", but: "Sauts, course et sport, avec une progression adaptée.",
        obj: [
          { id: "heel90", t: "Élévations du talon : au moins 90 % du côté sain", p: "Ton mollet a retrouvé 90 % de son endurance", a: { m: "heel", lsi: 90 } },
          { id: "activ", t: "Activités reprises sans douleur gênante", p: "Tu as repris tes activités" }],
        exos: ["Petits sauts sur place", "Sauts avant-arrière par-dessus une ligne", "Sauts latéraux par-dessus une ligne", "Réception sur une jambe depuis la marche", "Le cueilleur de pommes", "Le ninja"] }
    ],
    alertes: ALERTES_CHEVILLE,
    src: ["martinLAS", "stiellA", "morrissey"]
  };

  P.entorse = {
    nom: "Entorse de cheville", long: "Entorse du ligament latéral externe de la cheville", zone: "cheville",
    key: { m: "heel", lsi: 1, l: "Symétrie des élévations du talon" },
    mes: ["dou", "fig8", "dfl", "dfa", "heel", "yb", "hopside", "hop1", "cait", "faam", "anklego"],
    ref: "Élévation des talons unipodale",
    notes: ["Rééducation à commencer dans la première semaine, appui et marche dès que la douleur le permet.",
            "Attelle selon la gravité (HAS 2025) : souple, 2 semaines au maximum pour un grade I ; semi-rigide, 2 à 6 semaines pour un grade II ou III. Grade III : immobilisation de 10 jours au maximum. Pas de strapping adhésif si la cheville est instable.",
            "Glace seule ou protocole RICE seul : non recommandés (HAS 2025).",
            "Le travail d'équilibre réduit d'environ un tiers le risque de récidive : à poursuivre au moins 8 à 12 semaines après la reprise, idéalement un an.",
            "Entorse haute (syndesmose) : récupération nettement plus longue, progression plus prudente."],
    etapes: [
      { nom: "Protéger et remettre en mouvement", but: "Appui selon la douleur, marche le plus tôt possible, dégonfler, retrouver la flexion dorsale.",
        obj: [
          { id: "ottawa", t: "Fracture écartée (règles d'Ottawa ou radiographie)", p: "Ton kiné a vérifié qu'il n'y a pas de fracture" },
          { id: "marche", t: "Marche sans boiterie, sans béquilles", p: "Tu marches normalement, sans béquilles" },
          { id: "oed", t: "Œdème : moins de 1 cm d'écart avec l'autre cheville", p: "Ta cheville a dégonflé", a: { m: "fig8", diff: 1 } },
          { id: "dou4", t: "Douleur à l'effort de 4/10 au maximum", p: "La douleur a bien baissé", a: { m: "dou", max: 4 } }],
        exos: ["Pompe de cheville couché", "Pompe de cheville, jambes surélevées", "Pointes de pieds levées, dos au mur", "Alphabet avec le pied", "Pousser le bord du pied contre le mur", "Talons levés assis", "Bascule d'un pied à l'autre", "Genou devant les orteils, un genou au sol", "Fente de cheville au mur", "Élévation des talons", "Équilibre unipodal", "Vélo d'appartement", "Pousser la pointe du pied dans l'élastique"] },
      { nom: "Renforcer et équilibrer", but: "Muscles fibulaires et mollet, équilibre sur un pied de plus en plus difficile.",
        obj: [
          { id: "dfl", t: "Fente au mur : moins de 2 cm d'écart avec l'autre côté", p: "Ta cheville se plie presque comme l'autre", a: { m: "dfl", diff: 2 } },
          { id: "heel80", t: "Élévations du talon : au moins 80 % du côté sain", p: "Ton mollet a retrouvé 80 % de son endurance", a: { m: "heel", lsi: 80 } },
          { id: "eq30", t: "Tient 30 s sur un pied, yeux fermés", p: "Tu tiens 30 secondes sur un pied, yeux fermés" }],
        exos: ["Éversion à l'élastique", "Inversion à l'élastique", "Élévation des talons unipodale", "Élévation des talons sur une marche", "Élévation du talon sur une jambe, genou plié", "Unipodal yeux fermés", "Unipodal sur coussin", "Équilibre sur un pied, bras qui bougent", "Passer une bouteille d'une main à l'autre, sur un pied", "Ballon contre le mur, sur un pied", "Toucher en étoile unipodal", "Écart de hanche à l'élastique, sur un pied", "Marche sur la pointe des pieds", "Marche sur les talons", "Le flamant rose", "La statue de la liberté", "Le pingouin", "Talons levés, ballon entre les chevilles", "Monter à deux pieds, redescendre sur un", "Élévation du talon sur une jambe, avec un haltère", "Élévation du talon genou plié, avec une kettlebell", "Fente tenue, talon avant décollé", "Marche genoux pliés, talons décollés", "Montée de marche, finis sur la pointe", "Genou devant les orteils, avec une kettlebell", "Écarter les pointes de pieds, élastique", "Équilibre sur un pied, élastique au pied", "Kettlebell d'un côté à l'autre, sur un pied", "Penché sur un pied, vise trois points", "Sur la marche, touche le sol autour"] },
      { nom: "Sauter et changer de direction", but: "Sauts sur deux puis un pied, réceptions, appuis latéraux.",
        obj: [
          { id: "heel90", t: "Élévations du talon : au moins 90 % du côté sain", p: "Ton mollet a retrouvé 90 % de son endurance", a: { m: "heel", lsi: 90 } },
          { id: "yb", t: "Y-balance antérieur : moins de 4 cm d'écart", p: "Ton équilibre est le même des deux côtés", a: { m: "yb", diff: 4 } },
          { id: "side", t: "Side hop : au moins 90 % du côté sain", p: "Tes sauts sur le côté sont aussi rapides que de l'autre côté", a: { m: "hopside", lsi: 90 } }],
        exos: ["Petits sauts sur place", "Sauts avant-arrière par-dessus une ligne", "Sauts latéraux par-dessus une ligne", "Sauts en croix sur une jambe", "Réception sur une jambe depuis la marche", "Saut sur un pied, stabilise puis touche devant", "Descente de marche sur le côté", "Sauts sur une jambe", "Skater latéral sans saut", "Bonds du patineur", "Le ninja", "Le cueilleur de pommes", "Équilibre sur une planche inclinée", "Rebonds rapides sur la pointe des pieds", "Rebonds rapides sur la pointe d'un pied", "Pas sautés, genou haut", "Kettlebell d'un côté à l'autre, sur un coussin", "Fente avant, pied sur un coussin", "Saut sur le côté, réception tenue", "Saut en diagonale, réception tenue"] },
      { nom: "Retour au sport", but: "Entraînement complet puis compétition, avec un programme d'équilibre en prévention.",
        obj: [
          { id: "hop90", t: "Saut sur une jambe : au moins 90 % du côté sain", p: "Tes sauts atteignent 90 % de l'autre jambe", a: { m: "hop1", lsi: 90 } },
          { id: "cait", t: "CAIT au-dessus de 23 (cheville stable, seuil CAIT-F)", p: "Ta cheville te paraît stable", a: { m: "cait", min: 24 } },
          { id: "anklego", t: "Ankle-GO : au moins 12 points sur 25 (adulte, HAS 2025)", p: "Tes tests de reprise du sport sont réussis", a: { m: "anklego", min: 12 } },
          { id: "entr", t: "Entraînement complet sans appréhension", p: "Tu as repris l'entraînement complet" },
          { id: "prev", t: "Programme d'équilibre en prévention, à garder un an", p: "Tu as ton programme de prévention" }],
        exos: ["Sauts latéraux sur une jambe réactifs", "Bonds du patineur", "Sauts en croix sur une jambe", "Fentes sautées", "Équilibre réactif sur une jambe", "Unipodal sur coussin", "Petits pas rapides sur la marche", "Fente sur un coussin, avec deux haltères", "Saut sur un pied, réception sur un coussin", "Sauts en zigzag sur une jambe", "Course sur place, stop sur un pied"] }
    ],
    alertes: ALERTES_CHEVILLE,
    src: ["has25", "picot", "mckeon", "martinLAS", "vuurberg", "doherty", "dubois", "hupperets", "stiellA"]
  };

  P.instab = {
    nom: "Instabilité chronique de cheville", long: "Entorses à répétition, cheville qui « lâche »", zone: "cheville",
    key: { m: "cait", l: "Score CAIT" },
    mes: ["cait", "dfl", "heel", "yb", "hopside", "hop1", "faam", "anklego"],
    ref: "Unipodal sur coussin",
    notes: ["Rééducation en première intention : équilibre, force des fibulaires et du mollet, sauts. La chirurgie se discute si l'instabilité persiste après une rééducation bien conduite.",
            "Strapping ou orthèse utiles pendant le sport, en complément des exercices."],
    etapes: [
      { nom: "Mobilité et contrôle", but: "Flexion dorsale symétrique, équilibre statique, force des fibulaires.",
        obj: [
          { id: "dfl", t: "Fente au mur : moins de 2 cm d'écart avec l'autre côté", p: "Ta cheville se plie comme l'autre", a: { m: "dfl", diff: 2 } },
          { id: "eq30", t: "Tient 30 s sur un pied, yeux fermés", p: "Tu tiens 30 secondes sur un pied, yeux fermés" }],
        exos: ["Fente de cheville au mur", "Éversion à l'élastique", "Élévation des talons unipodale", "Pied court", "Unipodal yeux fermés", "Équilibre sur un pied, bras qui bougent", "Le flamant rose", "Toucher en étoile unipodal", "Genou devant les orteils, avec une kettlebell", "Écarter les pointes de pieds, élastique", "Talons levés, ballon entre les chevilles"] },
      { nom: "Équilibre dynamique et force", but: "Équilibre en mouvement, surfaces instables, premières réceptions.",
        obj: [
          { id: "heel90", t: "Élévations du talon : au moins 90 % du côté sain", p: "Ton mollet a retrouvé 90 % de son endurance", a: { m: "heel", lsi: 90 } },
          { id: "yb", t: "Y-balance antérieur : moins de 4 cm d'écart", p: "Ton équilibre est le même des deux côtés", a: { m: "yb", diff: 4 } }],
        exos: ["Unipodal sur coussin", "Toucher en étoile unipodal", "Ballon contre le mur, sur un pied", "Saut sur un pied, stabilise puis touche devant", "Sauts avant-arrière par-dessus une ligne", "Réception sur une jambe depuis la marche", "Sauts en croix sur une jambe", "La statue de la liberté", "Le cueilleur de pommes", "Équilibre réactif sur une jambe", "Équilibre sur un pied, élastique au pied", "Kettlebell d'un côté à l'autre, sur un pied", "Kettlebell d'un côté à l'autre, sur un coussin", "Penché sur un pied, vise trois points", "Sur la marche, touche le sol autour", "Fente avant, pied sur un coussin", "Fente sur un coussin, avec deux haltères", "Élévation du talon sur une jambe, avec un haltère", "Montée de marche, finis sur la pointe", "Saut sur le côté, réception tenue"] },
      { nom: "Sport et prévention", but: "Appuis réactifs et changements de direction, puis programme d'entretien.",
        obj: [
          { id: "side", t: "Side hop : au moins 90 % du côté sain", p: "Tes sauts sur le côté sont aussi rapides que de l'autre côté", a: { m: "hopside", lsi: 90 } },
          { id: "cait", t: "CAIT au-dessus de 23 (cheville stable, seuil CAIT-F)", p: "Ta cheville te paraît stable", a: { m: "cait", min: 24 } },
          { id: "entr", t: "Sport repris sans dérobement", p: "Tu as repris le sport sans que la cheville tourne" }],
        exos: ["Sauts latéraux sur une jambe réactifs", "Bonds du patineur", "Sauts en croix sur une jambe", "Le ninja", "Fentes sautées", "Unipodal sur coussin", "Saut en diagonale, réception tenue", "Saut sur un pied, réception sur un coussin", "Sauts en zigzag sur une jambe", "Course sur place, stop sur un pied", "Petits pas rapides sur la marche"] }
    ],
    alertes: ALERTES_CHEVILLE,
    src: ["has25", "mckeon", "anguish", "hallCAI", "gribble", "hiller", "martinLAS", "doherty", "caffrey"]
  };

  P.achille = {
    nom: "Tendinopathie d'Achille", long: "Tendinopathie du tendon d'Achille (corps ou insertion)", zone: "cheville",
    opts: [{ id: "loc", l: "Localisation", ch: [["corps", "Corps du tendon"], ["insertion", "Insertion sur le talon"]] }],
    key: { m: "heel", lsi: 1, l: "Symétrie des élévations du talon" },
    mes: ["dou", "visaa", "heel", "heelh", "dfl", "hop1", "hopside"],
    ref: "Élévation des talons unipodale",
    notes: ["Suivi de la douleur : pendant l'exercice jusqu'à 5/10 accepté, à condition que la douleur et la raideur soient revenues à la normale le lendemain matin.",
            "Insertion : pas de talon qui descend dans le vide au début (la flexion dorsale en charge comprime le tendon sur l'os). Exercices au sol, puis amplitude progressive.",
            "Les sports à impulsion se reprennent progressivement, souvent sans arrêt complet si la douleur reste dans les limites."],
    etapes: [
      { nom: "Calmer et charger sans irriter", but: "Exercices statiques et élévations du talon sur deux pieds, adapter la course et les sauts.",
        obj: [
          { id: "edu", t: "Le patient applique le suivi de la douleur", p: "Tu sais doser tes séances avec la douleur" },
          { id: "dou5", t: "Douleur de 5/10 au maximum aux 3 dernières séances", p: "La douleur reste raisonnable pendant tes séances", a: { dou: 5 } },
          { id: "matin", t: "Raideur du matin en baisse", p: "Ton tendon est moins raide le matin" }],
        exos: ["Pointes de pieds tenues", "Talons levés assis", "Élévation des talons", "Mollet assis avec charge", "Élévation des talons genoux fléchis", "Pousser la pointe du pied dans l'élastique", "Talon tenu en l'air, une charge sur le genou", "Talons levés, ballon entre les chevilles", { n: "Élévation des talons, une cale sous les talons", sauf: { loc: "corps" } }, "Monter à deux pieds, redescendre sur un", "Vélo d'appartement", { n: "Fente de cheville au mur", sauf: { loc: "insertion" } }, "Pompe de cheville couché", "Équilibre unipodal"] },
      { nom: "Renforcer lourd et lent", but: "Élévations du talon sur une jambe, lentes et chargées, mollet tendu et genou plié.",
        obj: [
          { id: "heel80", t: "Élévations du talon : au moins 80 % du côté sain", p: "Ton mollet a retrouvé 80 % de son endurance", a: { m: "heel", lsi: 80 } },
          { id: "visa", t: "VISA-A en hausse d'au moins 10 points", p: "Ton tendon te gêne nettement moins", a: { m: "visaa", gain: 10 } }],
        exos: ["Élévation des talons unipodale", "Élévation du talon sur une jambe, genou plié", { n: "Élévation des talons sur une marche", sauf: { loc: "insertion" } }, { n: "Excentrique mollet sur marche", sauf: { loc: "insertion" } }, "Mollet assis avec charge", "Élévation du talon sur une jambe, avec un haltère", "Élévation du talon genou plié, avec une kettlebell", "Fente tenue, talon avant décollé", "Fente tenue, talon décollé, avec deux haltères", "Marche sur la pointe des pieds", "Marche genoux pliés, talons décollés", "Montée de marche, finis sur la pointe", "Le cueilleur de pommes", "Éversion à l'élastique", "Inversion à l'élastique", "Équilibre sur un pied, bras qui bougent", "Unipodal sur coussin", { n: "Toucher en étoile unipodal", sauf: { loc: "insertion" } }] },
      { nom: "Ressort et course", but: "Sauts sur deux pieds puis un pied, reprise progressive de la course.",
        obj: [
          { id: "heel90", t: "Élévations du talon : au moins 90 % du côté sain", p: "Ton mollet a retrouvé 90 % de son endurance", a: { m: "heel", lsi: 90 } },
          { id: "heel25", t: "Au moins 25 élévations du talon sur une jambe", p: "Tu fais 25 montées sur la pointe d'un pied", a: { m: "heel", min: 25 } },
          { id: "course", t: "Course de 30 min sans douleur le lendemain matin", p: "Tu cours 30 minutes sans douleur le lendemain" }],
        exos: ["Rebonds rapides sur la pointe des pieds", "Rebonds rapides sur la pointe d'un pied", "Pas sautés, genou haut", "Petits sauts sur place", "Sauts avant-arrière par-dessus une ligne", "Sauts latéraux par-dessus une ligne", "Sauts sur une jambe", "Le ninja", "Skater latéral sans saut", "Réception sur une jambe depuis la marche", "Saut sur un pied, stabilise puis touche devant"] },
      { nom: "Retour au sport", but: "Sauts réactifs, accélérations et sport complet.",
        obj: [
          { id: "visa80", t: "VISA-A d'au moins 80", p: "Ton tendon ne te gêne presque plus", a: { m: "visaa", min: 80 } },
          { id: "entr", t: "Entraînement complet sans réaction du tendon", p: "Tu as repris l'entraînement complet" }],
        exos: ["Sauts en croix sur une jambe", "Bonds du patineur", "Sauts latéraux sur une jambe réactifs", "Fentes sautées", "Petits pas rapides sur la marche", "Élévation du talon sur une jambe, avec un haltère", "Équilibre réactif sur une jambe"] }
    ],
    alertes: ALERTES_CHEVILLE,
    src: ["chimenti", "silber", "beyer", "alfredson", "robinson"]
  };

  P.rupt_achille = {
    nom: "Rupture du tendon d'Achille", long: "Rupture du tendon d'Achille, opérée ou traitée sans opération", zone: "cheville", op: 1,
    d0: "Date de la rupture ou de l'opération",
    key: { m: "heelh", lsi: 1, l: "Symétrie de la hauteur du talon" },
    mes: ["dou", "atra", "heel", "heelh", "fig8", "atrs", "hop1"],
    ref: "Talons levés assis",
    notes: ["Botte ou orthèse avec talonnettes retirées progressivement, selon le protocole du chirurgien.",
            "Pendant environ 12 semaines : pas d'étirement du mollet ni de flexion dorsale passive au-delà de la position neutre, pour éviter que le tendon cicatrise trop long. Surveiller l'angle de repos (ATRA) à chaque bilan.",
            "Avec une rééducation fonctionnelle précoce, les résultats sont proches avec ou sans opération ; le risque de re-rupture est un peu plus élevé sans opération."],
    etapes: [
      { nom: "Protéger", but: "Botte avec talonnettes, appui progressif selon le protocole, travail du reste du corps.",
        obj: [
          { id: "j42", t: "Au moins 6 semaines depuis la rupture ou l'opération", p: "6 semaines depuis le début", a: { j: 42 } },
          { id: "appui", t: "Appui complet dans la botte, sans douleur", p: "Tu marches en appui complet dans la botte" },
          { id: "oedA", t: "Pas de gonflement ni de douleur qui augmente", p: "Ton tendon et ta cheville restent calmes" },
          { id: "atra", t: "ATRA : moins de 10° d'écart avec l'autre côté", p: "Ton tendon cicatrise à la bonne longueur", a: { m: "atra", diff: 10 } },
          { id: "chir1", t: "Autorisé par le chirurgien pour passer à l'étape suivante", p: "Ton chirurgien autorise la suite" }],
        exos: ["Contraction du quadriceps couché", "Relevé de jambe tendue couché", "Pont de hanche", "Clamshell", "Abduction couché sur le côté"] },
      { nom: "Sortir de la botte et remarcher", but: "Sevrage de la botte, marche normale, premières contractions du mollet sans étirement.",
        obj: [
          { id: "j70", t: "Au moins 10 semaines", p: "10 semaines depuis le début", a: { j: 70 } },
          { id: "marche", t: "Marche sans boiterie, chaussures normales", p: "Tu marches normalement, sans botte" },
          { id: "deux", t: "Élévation du talon sur deux pieds", p: "Tu montes sur la pointe des deux pieds" },
          { id: "chir2", t: "Autorisé par le chirurgien pour passer à l'étape suivante", p: "Ton chirurgien autorise la suite" }],
        exos: ["Talons levés assis", "Mollet assis avec charge", "Pointes de pieds tenues", "Élévation des talons", "Bascule d'un pied à l'autre", "Vélo d'appartement", "Équilibre unipodal", "Pousser le bord du pied contre le mur"] },
      { nom: "Renforcer le mollet", but: "Élévations du talon sur une jambe, de plus en plus hautes et nombreuses.",
        obj: [
          { id: "j112", t: "Au moins 16 semaines", p: "16 semaines depuis le début", a: { j: 112 } },
          { id: "heel60", t: "Élévations du talon : au moins 60 % du côté sain", p: "Ton mollet a retrouvé 60 % de son endurance", a: { m: "heel", lsi: 60 } },
          { id: "heelh80", t: "Hauteur du talon : au moins 80 % du côté sain", p: "Ton talon monte presque aussi haut que l'autre", a: { m: "heelh", lsi: 80 } },
          { id: "chir3", t: "Autorisé par le chirurgien pour passer à l'étape suivante", p: "Ton chirurgien autorise la suite" }],
        exos: ["Monter à deux pieds, redescendre sur un", "Élévation des talons unipodale", "Élévation du talon sur une jambe, avec un haltère", "Élévation du talon sur une jambe, genou plié", "Élévation des talons genoux fléchis", "Marche sur la pointe des pieds", "Unipodal sur coussin", "Le flamant rose", "Le cueilleur de pommes", "Élévation des talons sur une marche"] },
      { nom: "Courir et sauter", but: "Reprise de la course, puis sauts et sport, selon la force du mollet.",
        obj: [
          { id: "heel80", t: "Élévations du talon : au moins 80 % du côté sain", p: "Ton mollet a retrouvé 80 % de son endurance", a: { m: "heel", lsi: 80 } },
          { id: "heelh90", t: "Hauteur du talon : au moins 90 % du côté sain", p: "Ton talon monte aussi haut que l'autre", a: { m: "heelh", lsi: 90 } },
          { id: "atrs", t: "ATRS d'au moins 80", p: "Ton tendon ne te gêne presque plus", a: { m: "atrs", min: 80 } }],
        exos: ["Rebonds rapides sur la pointe des pieds", "Rebonds rapides sur la pointe d'un pied", "Pas sautés, genou haut", "Petits sauts sur place", "Sauts avant-arrière par-dessus une ligne", "Sauts sur une jambe", "Sauts latéraux par-dessus une ligne", "Réception sur une jambe depuis la marche", "Le ninja"] }
    ],
    alertes: ALERTES_CHEVILLE,
    src: ["willits", "ochen", "carmont", "nilsson", "hebert"]
  };

  P.aponev = {
    nom: "Douleur sous le talon (fasciopathie plantaire)", long: "Fasciopathie plantaire (aponévrosite)", zone: "cheville",
    key: { m: "dmat", l: "Douleur aux premiers pas" },
    mes: ["dmat", "dou", "dfl", "heel", "faam"],
    ref: "Montée sur pointe, serviette sous les orteils",
    notes: ["Première intention : explications, étirement du fascia et du mollet, renforcement lourd, chaussures amortissantes ; semelles ou talonnettes en appoint.",
            "Évolution souvent longue (6 à 12 mois) mais favorable. Ondes de choc ou infiltration se discutent en deuxième intention.",
            "Le renfo lourd n'est pas indispensable à tous : dans l'essai FIX-Heel (Riel, 2023), l'ajouter aux conseils et à une talonnette n'a pas apporté de gain utile à 12 semaines. À doser selon le patient, en gardant l'éducation comme base."],
    etapes: [
      { nom: "Calmer et étirer", but: "Comprendre la douleur, adapter la station debout et la course, étirer le fascia et le mollet.",
        obj: [
          { id: "edu", t: "Le patient sait quoi adapter (chaussures, activités)", p: "Tu sais quoi adapter au quotidien" },
          { id: "dmat5", t: "Douleur aux premiers pas de 5/10 au maximum", p: "Les premiers pas du matin font moins mal", a: { m: "dmat", max: 5 } }],
        exos: ["Étirement de la voûte plantaire", "Orteils contre le mur, le genou avance", "Rouler une balle sous le pied", "Étirement du mollet contre le mur", "Étirement du soléaire, genou plié", "Talons levés assis", "Talons levés assis, serviette sous les orteils", "Talons levés assis, serviette et kettlebell", "Pointes tenues, serviette sous les orteils", "Pied court", "Appuyer les orteils contre l'élastique", "Serviette ramassée avec les orteils", "Yoga des orteils"] },
      { nom: "Renforcer lourd", but: "Montées sur la pointe lentes et chargées, orteils relevés, un jour sur deux.",
        obj: [
          { id: "dmat3", t: "Douleur aux premiers pas de 3/10 au maximum", p: "Les premiers pas du matin font peu mal", a: { m: "dmat", max: 3 } },
          { id: "heel90", t: "Élévations du talon : au moins 90 % du côté sain", p: "Ton mollet a retrouvé 90 % de son endurance", a: { m: "heel", lsi: 90 } }],
        exos: ["Talons levés, serviette sous les orteils", "Montée sur pointe, serviette sous les orteils", "Pointe d'un pied, serviette et genou plié", "Montée sur pointe, serviette et haltère", "Élévation des talons unipodale", "Élévation des talons sur une marche", "Sur un pied, lève les orteils", "Sur un pied, lève les orteils, avec une kettlebell", "Relevé des orteils dos au mur", "Marche sur la pointe des pieds", "Pas de côté sur la pointe des pieds", "Pas de côté sur la pointe, élastique aux chevilles", "Pied court", "Le cueilleur de pommes"] },
      { nom: "Reprendre les activités", but: "Station debout prolongée, marche, course et sport.",
        obj: [
          { id: "dmat1", t: "Douleur aux premiers pas de 1/10 au maximum", p: "Les premiers pas du matin ne font presque plus mal", a: { m: "dmat", max: 1 } },
          { id: "activ", t: "Activités reprises sans douleur gênante", p: "Tu as repris tes activités" }],
        exos: ["Montée sur pointe, serviette et haltère", "Montée sur pointe, serviette sous les orteils", "Montée de marche, finis sur la pointe", "Rebonds rapides sur la pointe des pieds", "Rebonds rapides sur la pointe d'un pied", "Petits sauts sur place", "Pas sautés, genou haut", "Sauts avant-arrière par-dessus une ligne", "Le ninja", "Élévation des talons unipodale"] }
    ],
    alertes: ALERTES_CHEVILLE,
    src: ["koc", "morrissey", "rathleff", "riel23", "digiovanni"]
  };

  P.periostite = {
    nom: "Périostite tibiale", long: "Syndrome de stress tibial médial (périostite)", zone: "cheville",
    key: { m: "dou", l: "Douleur au tibia" },
    mes: ["dou", "heel", "dfl"],
    ref: "Élévation du talon sur une jambe, genou plié",
    notes: ["Le dosage de la course passe avant tout : dans l'essai de Moen (2012), ajouter des exercices de mollet n'a pas raccourci le retour à la course, en moyenne 102 à 118 jours selon le groupe.",
            "Douleur précise sur un seul point de l'os, douleur la nuit ou au repos : penser à la fracture de fatigue, arrêter la course et demander un avis médical.",
            "Reprise de la course : modèle « Périostite tibiale » dans l'outil de reprise, trois séances par semaine avec un jour de repos entre elles."],
    etapes: [
      { nom: "Calmer et adapter", but: "Réduire la course sans tout arrêter, garder la forme sans impact, réveiller le pied et la jambe.",
        obj: [
          { id: "os", t: "Fracture de fatigue et syndrome des loges écartés", p: "Ton kiné a vérifié que l'os n'est pas en cause" },
          { id: "marche30", t: "Marche de 30 minutes sans douleur", p: "Tu marches 30 minutes sans douleur" },
          { id: "dou3", t: "Douleur de 3/10 au maximum", p: "Ton tibia fait moins mal", a: { m: "dou", max: 3 } }],
        exos: ["Pied vers soi à l'élastique", "Relevé des orteils dos au mur", "Pointes de pieds tenues", "Talons levés assis", "Pied court", "Yoga des orteils", "Inversion à l'élastique", "Éversion à l'élastique", "Étirement du soléaire, genou plié", "Équilibre unipodal", "Vélo d'appartement"] },
      { nom: "Renforcer", but: "Mollet genou tendu et plié, avant du tibia, hanche, sur une jambe.",
        obj: [
          { id: "heel25", t: "Au moins 25 élévations du talon sur une jambe, de chaque côté", p: "Tu montes 25 fois sur la pointe d'un pied", a: { m: "heel", min: 25 } },
          { id: "sauts15", t: "15 sauts sur une jambe sans douleur", p: "Tu sautes 15 fois sur un pied sans douleur" }],
        exos: ["Élévation du talon sur une jambe, genou plié", "Élévation des talons unipodale", "Chaise contre le mur, talons levés", "Pousser le mur sur la pointe d'un pied", "Fente, pied avant sur une marche", "Écart de hanche à l'élastique, sur un pied", "Marche sur les talons", "Élévation des talons sur une marche", "Petits sauts sur place"] },
      { nom: "Recourir", but: "Course et marche alternées, par paliers, puis course continue. On garde deux séances de renforcement par semaine.",
        obj: [
          { id: "course", t: "Reprise de course terminée, douleur sous 4/10", p: "Tu as fini ta reprise de course" },
          { id: "activ", t: "Sport repris sans douleur gênante", p: "Tu as repris ton sport" }],
        exos: ["Soulevé de terre sur une jambe, montée de genou", "Fente, pied avant sur une marche", "Pousser le mur sur la pointe d'un pied", "Sauts avant-arrière par-dessus une ligne", "Sauts latéraux par-dessus une ligne", "Sauts sur une jambe", "Corde à sauter imaginaire"] }
    ],
    alertes: ["Douleur précise sur un point du tibia, la nuit ou au repos, ou impossibilité de sauter sur un pied : suspicion de fracture de fatigue, imagerie et avis médical.",
              "Jambe dure et tendue à l'effort, avec fourmillements ou pied faible, qui cède au repos : suspicion de syndrome des loges, avis médical.",
              "Mollet douloureux, gonflé ou chaud : suspicion de phlébite, avis médical rapide."],
    src: ["moen12", "sanford"]
  };

  P.fract_cheville = {
    nom: "Fracture de la cheville", long: "Fracture de la cheville, opérée ou traitée par plâtre ou botte", zone: "cheville", op: 1,
    d0: "Date de l'opération ou du plâtre",
    key: { m: "dfl", lsi: 1, l: "Symétrie de la fente au mur" },
    mes: ["dou", "fig8", "dfl", "dfa", "heel", "yb", "omas"],
    ref: "Fente de cheville au mur",
    notes: ["L'appui suit les consignes du chirurgien ou du médecin selon le type de fracture.",
            "La raideur en flexion dorsale et la fonte du mollet sont les séquelles les plus fréquentes : à mesurer à chaque bilan."],
    etapes: [
      { nom: "Remobiliser et remarcher", but: "Mobilité de la cheville, dégonfler, reprise de l'appui selon les consignes.",
        obj: [
          { id: "appui", t: "Appui complet autorisé par le chirurgien ou le médecin", p: "Tu as le droit de poser le pied complètement" },
          { id: "marche", t: "Marche sans béquilles", p: "Tu marches sans béquilles" },
          { id: "oed", t: "Œdème : moins de 2 cm d'écart avec l'autre cheville", p: "Ta cheville a bien dégonflé", a: { m: "fig8", diff: 2 } }],
        exos: ["Pompe de cheville couché", "Alphabet avec le pied", "Talons levés assis", "Bascule d'un pied à l'autre", "Fente de cheville au mur", "Vélo d'appartement", "Étirement du mollet contre le mur", "Rouler une balle sous le pied"] },
      { nom: "Renforcer et équilibrer", but: "Force du mollet, équilibre, escaliers.",
        obj: [
          { id: "dfl80", t: "Fente au mur : au moins 80 % du côté sain", p: "Ta cheville se plie presque comme l'autre", a: { m: "dfl", lsi: 80 } },
          { id: "heel70", t: "Élévations du talon : au moins 70 % du côté sain", p: "Ton mollet a retrouvé 70 % de son endurance", a: { m: "heel", lsi: 70 } },
          { id: "eq30", t: "Tient 30 s sur un pied", p: "Tu tiens 30 secondes sur un pied" }],
        exos: ["Élévation des talons", "Élévation des talons unipodale", "Élévation des talons genoux fléchis", "Éversion à l'élastique", "Inversion à l'élastique", "Équilibre unipodal", "Unipodal sur coussin", "Équilibre sur un pied, bras qui bougent", "Marche sur les talons", "Marche sur la pointe des pieds", "Le flamant rose", "Le pingouin", "Step-up sur marche", "Descente de marche"] },
      { nom: "Reprendre les activités", but: "Marche longue, course et sport selon le patient.",
        obj: [
          { id: "dfl90", t: "Fente au mur : au moins 90 % du côté sain", p: "Ta cheville se plie comme l'autre", a: { m: "dfl", lsi: 90 } },
          { id: "heel85", t: "Élévations du talon : au moins 85 % du côté sain", p: "Ton mollet a presque retrouvé sa force", a: { m: "heel", lsi: 85 } },
          { id: "omas", t: "OMAS d'au moins 75", p: "Ta cheville ne te gêne presque plus", a: { m: "omas", min: 75 } }],
        exos: ["Petits sauts sur place", "Sauts avant-arrière par-dessus une ligne", "Sauts sur une jambe", "Réception sur une jambe depuis la marche", "Le ninja", "La statue de la liberté", "Le cueilleur de pommes"] }
    ],
    alertes: ALERTES_CHEVILLE,
    src: ["linFx", "olerud", "bennell", "stiellA"]
  };

  /* ═══════════════════════ ÉPAULE ═══════════════════════ */
  var ALERTES_EPAULE = [
    "Épaule chaude, rouge, très douloureuse avec fièvre : suspicion d'arthrite septique, avis médical le jour même.",
    "Chute chez une personne âgée avec douleur importante et bras impossible à lever : radiographie (fracture).",
    "Perte brutale de la force pour lever le bras après un traumatisme, chez un patient actif : avis chirurgical rapide (rupture aiguë de la coiffe).",
    "Douleur de l'épaule gauche ou de la mâchoire à l'effort, essoufflement, sueurs : penser au cœur, avis médical en urgence.",
    "Fourmillements, perte de force dans la main, douleur qui part du cou : examiner le rachis cervical.",
    "Douleur la nuit sans lien avec les mouvements, perte de poids inexpliquée, antécédent de cancer : avis médical."
  ];
  var QE = ["sane", "psfs", "dou"];

  P.epaule = {
    nom: "Épaule, sans diagnostic précis", long: "Douleur d'épaule sans diagnostic établi", zone: "epaule",
    key: { m: "fle", lsi: 1, l: "Symétrie de l'élévation du bras" },
    mes: ["dou", "dnu", "fle", "abd", "re1", "fRE", "fElev", "sane", "psfs"],
    ref: "Rotation externe à l'élastique",
    notes: ["Parcours général en attendant d'affiner : le guide d'orientation propose une piste à partir de l'interrogatoire et des tests.",
            "Toujours examiner le rachis cervical : une partie des douleurs d'épaule vient du cou."],
    etapes: [
      { nom: "Calmer et bouger", but: "Adapter les activités, bouger dans l'amplitude tolérée, mieux dormir.",
        obj: [
          { id: "alerte", t: "Signes d'alerte écartés (dont le rachis cervical)", p: "Ton kiné a vérifié qu'il n'y a pas de signe inquiétant" },
          { id: "nuit", t: "Douleur la nuit de 3/10 au maximum", p: "Tu dors mieux", a: { m: "dnu", max: 3 } },
          { id: "dou5", t: "Douleur à l'effort de 5/10 au maximum", p: "La douleur à l'effort a baissé", a: { m: "dou", max: 5 } }],
        exos: ["Pendulaire de Codman", "Élévation du bras aidée, couché", "Marche des doigts sur le mur", "Glissement de la main sur la table", "Haussement et enroulement des épaules", "Contraction de l'épaule contre le mur", "Serrage des omoplates", "Reculer le bassin, mains sur la table", "Glisser la main sur le côté, sur la table", "Écarter le bras avec un bâton", "Lever le bras seul, couché", "Tourner le bras, coude sur la table", "Pousser le dos de la main contre le mur", "Pousser le coude contre le mur, sur le côté", "Pousser le coude contre le mur, derrière", "Pousser la main contre le ventre"] },
      { nom: "Renforcer", but: "Coiffe des rotateurs et muscles de l'omoplate, de plus en plus haut.",
        obj: [
          { id: "fle90", t: "Élévation : au moins 90 % du côté sain", p: "Ton bras monte presque aussi haut que l'autre", a: { m: "fle", lsi: 90 } },
          { id: "fre80", t: "Force des rotateurs externes : au moins 80 % du côté sain", p: "Ton épaule a retrouvé 80 % de sa force", a: { m: "fRE", lsi: 80 } }],
        exos: ["Rotation externe à l'élastique", "Rotation externe couché sur le côté", "Élévation dans le plan de l'omoplate", "Coup de poing vers le plafond", "Bras en arrière à plat ventre", "Wall slides", "Rowing un bras appui chaise", "Le mime contre la vitre", "Le chef d'orchestre", "Le grand cercle lent", "L'ange au sol", "Le W à l'élastique", "Bras tendus vers les hanches à l'élastique", "Le grand câlin à l'élastique", "Avant-bras qui montent sur le mur", "Pull-apart à l'élastique", "T au sol", "Tenir le bras à mi-hauteur", "Petites rotations rapides à l'élastique", "Ouvrir un bras puis l'autre à l'élastique", "Petits gestes rapides, bras vers le plafond"] },
      { nom: "Reprendre les activités", but: "Bras au-dessus de la tête, charges, sport.",
        obj: [
          { id: "fre90", t: "Force des rotateurs externes : au moins 90 % du côté sain", p: "Ton épaule a retrouvé sa force", a: { m: "fRE", lsi: 90 } },
          { id: "activ", t: "Activités reprises sans douleur gênante", p: "Tu as repris tes activités" }],
        exos: ["Rotation externe à 90° à l'élastique", "Élévation en Y", "Pompes inclinées", "Lancer de balle contre le mur", "Le cow-boy au lasso", "Porté d'une bouteille bras tendu en l'air", "Diagonale vers le haut à l'élastique", "Diagonale vers le bas à l'élastique", "Haut les mains à l'élastique", "L'oiseau, buste penché", "Démarrer la tondeuse à l'élastique", "Élévation latérale", "Élévation des bras en diagonale", "Ciseaux rapides des bras à l'élastique", "Coups de poing alternés à l'élastique", "Rotations rapides, coude levé, à l'élastique", "Toucher l'épaule, genoux décollés", "Haut les mains avec deux haltères", "Diagonale vers le haut avec un haltère", "La tondeuse avec une kettlebell", "Lever le bras sur le côté, couché, avec un haltère", "Pompes, mains sur une marche", "Pousser un haltère au plafond, un genou au sol"] }
    ],
    alertes: ALERTES_EPAULE, q: QE,
    src: ["diercks", "littlewood", "lewis16"]
  };

  P.coiffe = {
    nom: "Douleur de la coiffe des rotateurs", long: "Tendinopathie, conflit ou rupture non opérée de la coiffe des rotateurs", zone: "epaule",
    key: { m: "fRE", lsi: 1, l: "Symétrie de la force des rotateurs externes" },
    mes: ["dou", "dnu", "fle", "abd", "re1", "fRE", "fElev", "sane", "psfs"],
    ref: "Rotation externe à l'élastique",
    notes: ["Le renforcement progressif est le traitement de première intention, avec des résultats comparables à la chirurgie de décompression.",
            "La douleur pendant l'exercice est acceptée jusqu'à 5/10 si elle revient à son niveau habituel le lendemain.",
            "Rupture de la coiffe sans traumatisme : la rééducation aide souvent la majorité des patients ; avis chirurgical si échec après 3 mois environ."],
    etapes: [
      { nom: "Calmer et charger doucement", but: "Contractions statiques, mobilité, adapter les gestes au-dessus de la tête.",
        obj: [
          { id: "edu", t: "Le patient sait quels gestes adapter", p: "Tu sais quoi adapter au quotidien" },
          { id: "nuit", t: "Douleur la nuit de 3/10 au maximum", p: "Tu dors mieux", a: { m: "dnu", max: 3 } },
          { id: "dou5", t: "Douleur à l'effort de 5/10 au maximum", p: "La douleur à l'effort a baissé", a: { m: "dou", max: 5 } }],
        exos: ["Contraction de l'épaule contre le mur", "Pendulaire de Codman", "Élévation du bras aidée, couché", "Rotation externe au bâton, coude au corps", "Serrage des omoplates", "Haussement et enroulement des épaules", "Glissement de la main sur la table", "Reculer le bassin, mains sur la table", "Tourner le bras, coude sur la table", "Pas de côté, coude collé", "Lever le bras seul, couché", "Pousser le dos de la main contre le mur", "Pousser le coude contre le mur, sur le côté", "Pousser le coude contre le mur, derrière", "Pousser la main contre le ventre"] },
      { nom: "Renforcer la coiffe", but: "Rotations externes et élévations progressives, travail de l'omoplate.",
        obj: [
          { id: "fle", t: "Élévation complète (au moins 95 % du côté sain), sans arc douloureux net", p: "Tu lèves le bras jusqu'en haut", a: { m: "fle", lsi: 95 } },
          { id: "fre80", t: "Force des rotateurs externes : au moins 80 % du côté sain", p: "Ton épaule a retrouvé 80 % de sa force", a: { m: "fRE", lsi: 80 } }],
        exos: ["Rotation externe à l'élastique", "Rotation externe couché sur le côté", "Rotation interne à l'élastique", "Élévation dans le plan de l'omoplate", "Coup de poing vers le plafond", "Bras en arrière à plat ventre", "Wall slides", "Face pull à l'élastique", "Le mime contre la vitre", "Le chef d'orchestre", "Le W à l'élastique", "Lever le bras sur le côté, couché", "Rotations couché, bras en croix", "Avant-bras qui montent sur le mur", "Le grand câlin à l'élastique", "Bras tendus vers les hanches à l'élastique", "L'oiseau, buste penché", "Pull-apart à l'élastique", "T au sol", "Tenir le bras à mi-hauteur", "Petites rotations rapides à l'élastique", "Ouvrir un bras puis l'autre à l'élastique", "Petits gestes rapides, bras vers le plafond"] },
      { nom: "Bras en hauteur et reprise", but: "Charges au-dessus de la tête, vitesse, gestes du sport ou du travail.",
        obj: [
          { id: "fre90", t: "Force des rotateurs externes : au moins 90 % du côté sain", p: "Ton épaule a retrouvé sa force", a: { m: "fRE", lsi: 90 } },
          { id: "felev90", t: "Force en élévation : au moins 90 % du côté sain", p: "Tu soulèves aussi bien des deux côtés", a: { m: "fElev", lsi: 90 } },
          { id: "activ", t: "Gestes au-dessus de la tête sans douleur gênante", p: "Tu lèves les bras sans douleur gênante" }],
        exos: ["Rotation externe à 90° à l'élastique", "Élévation en Y", "Développé épaules assis", "Pompes inclinées", "Lancer de balle contre le mur", "Le cow-boy au lasso", "Porté d'une bouteille bras tendu en l'air", "Diagonale vers le haut à l'élastique", "Diagonale vers le bas à l'élastique", "Haut les mains à l'élastique", "Rotation interne à 90° à l'élastique", "Dribbler contre le mur, bras levé", "Démarrer la tondeuse à l'élastique", "Élévation latérale", "Superman en Y et en W", "Ciseaux rapides des bras à l'élastique", "Coups de poing alternés à l'élastique", "Rotations rapides, coude levé, à l'élastique", "Haut les mains avec deux haltères", "Diagonale vers le haut avec un haltère", "La tondeuse avec une kettlebell", "Lever le bras sur le côté, couché, avec un haltère", "Pompes, mains sur une marche", "Pousser un haltère au plafond, un genou au sol"] }
    ],
    alertes: ALERTES_EPAULE, q: QE,
    src: ["diercks", "littlewood", "beard", "kuhn13", "park05"]
  };

  P.coiffe_op = {
    nom: "Réparation de la coiffe opérée", long: "Suture des tendons de la coiffe des rotateurs", zone: "epaule", op: 1,
    key: { m: "fle", lsi: 1, l: "Symétrie de l'élévation du bras" },
    mes: ["dou", "dnu", "fle", "abd", "re1", "fRE", "fElev", "sane", "psfs"],
    ref: "Élévation du bras aidée, couché",
    notes: ["Attelle et mobilisation passive seulement pendant environ 4 à 6 semaines, selon le chirurgien : pas de mouvement actif contre la pesanteur.",
            "Rupture large ou massive : progression souvent plus lente, renforcement pas avant 10 à 12 semaines environ.",
            "La raideur des premières semaines est fréquente et se récupère ; la cicatrisation du tendon prime."],
    etapes: [
      { nom: "Protéger (attelle)", but: "Cicatrisation du tendon : mobilisation passive, mobilité du coude, de la main et du cou.",
        obj: [
          { id: "j42", t: "Au moins 6 semaines depuis l'opération", p: "6 semaines depuis l'opération", a: { j: 42 } },
          { id: "passif", t: "Élévation passive d'au moins 120°", p: "Ton bras monte bien quand on t'aide" },
          { id: "nuit", t: "Douleur la nuit de 3/10 au maximum", p: "Tu dors mieux", a: { m: "dnu", max: 3 } },
          { id: "chir1", t: "Autorisé par le chirurgien pour passer à l'étape suivante", p: "Ton chirurgien autorise la suite" }],
        exos: ["Pendulaire de Codman", "Élévation du bras aidée, couché", "Glissement de la main sur la table", "Haussement et enroulement des épaules", "Serrage des omoplates"] },
      { nom: "Bouger activement", but: "Sevrage de l'attelle, mouvements actifs aidés puis actifs, sans charge.",
        obj: [
          { id: "j70", t: "Au moins 10 semaines", p: "10 semaines depuis l'opération", a: { j: 70 } },
          { id: "fle120", t: "Élévation active d'au moins 120°", p: "Tu lèves ton bras seul, assez haut", a: { m: "fle", min: 120 } },
          { id: "chir2", t: "Autorisé par le chirurgien pour passer à l'étape suivante", p: "Ton chirurgien autorise la suite" }],
        exos: ["Marche des doigts sur le mur", "Rotation externe au bâton, coude au corps", "Élévation du bâton bras tendus", "Contraction de l'épaule contre le mur", "Coup de poing vers le plafond", "Wall slides", "Le mime contre la vitre", "Lever le bras seul, couché", "Écarter le bras avec un bâton", "Reculer le bassin, mains sur la table", "Tourner le bras, coude sur la table"] },
      { nom: "Renforcer", but: "Renforcement progressif de la coiffe et de l'omoplate.",
        obj: [
          { id: "j112", t: "Au moins 16 semaines", p: "16 semaines depuis l'opération", a: { j: 112 } },
          { id: "fle90", t: "Élévation : au moins 90 % du côté sain", p: "Ton bras monte presque aussi haut que l'autre", a: { m: "fle", lsi: 90 } },
          { id: "fre70", t: "Force des rotateurs externes : au moins 70 % du côté sain", p: "Ton épaule a retrouvé 70 % de sa force", a: { m: "fRE", lsi: 70 } },
          { id: "chir3", t: "Autorisé par le chirurgien pour passer à l'étape suivante", p: "Ton chirurgien autorise la suite" }],
        exos: ["Rotation externe à l'élastique", "Rotation externe couché sur le côté", "Rotation interne à l'élastique", "Élévation dans le plan de l'omoplate", "Bras en arrière à plat ventre", "Rowing un bras appui chaise", "Le chef d'orchestre", "Pas de côté, coude collé", "Le W à l'élastique", "Lever le bras sur le côté, couché", "Bras tendus vers les hanches à l'élastique", "Pousser le dos de la main contre le mur", "Pousser le coude contre le mur, sur le côté", "Pousser le coude contre le mur, derrière", "Pousser la main contre le ventre", "Ouvrir un bras puis l'autre à l'élastique", "La serviette dans le dos"] },
      { nom: "Reprendre les activités", but: "Charges, bras au-dessus de la tête, sport, en général à partir de 6 mois.",
        obj: [
          { id: "fre90", t: "Force des rotateurs externes : au moins 90 % du côté sain", p: "Ton épaule a retrouvé sa force", a: { m: "fRE", lsi: 90 } },
          { id: "activ", t: "Activités reprises sans douleur gênante", p: "Tu as repris tes activités" }],
        exos: ["Rotation externe à 90° à l'élastique", "Élévation en Y", "Pompes inclinées", "Développé épaules assis", "Le cow-boy au lasso", "Porté d'une bouteille bras tendu en l'air", "Diagonale vers le haut à l'élastique", "Avant-bras qui montent sur le mur", "Le grand câlin à l'élastique", "Tenir le bras à mi-hauteur", "Petites rotations rapides à l'élastique", "Petits gestes rapides, bras vers le plafond"] }
    ],
    alertes: ALERTES_EPAULE, q: QE,
    src: ["thigpen", "diercks"]
  };

  P.capsulite = {
    nom: "Capsulite rétractile (épaule gelée)", long: "Capsulite rétractile de l'épaule", zone: "epaule",
    key: { m: "re1", lsi: 1, l: "Symétrie de la rotation externe" },
    mes: ["dou", "dnu", "fle", "abd", "re1", "sane", "psfs"],
    ref: "Rotation externe au bâton, coude au corps",
    notes: ["Évolution en trois phases (douloureuse, raide, récupération) sur 1 à 3 ans en général : rassurer, c'est une maladie qui guérit.",
            "Phase douloureuse : mobiliser sans forcer, en dessous du seuil de douleur. Une infiltration peut aider au début : en parler au médecin.",
            "Plus fréquente chez les personnes diabétiques ou avec un problème de thyroïde."],
    etapes: [
      { nom: "Calmer la douleur", but: "Mouvements doux sans forcer, sommeil, explications sur l'évolution.",
        obj: [
          { id: "edu", t: "Le patient comprend l'évolution en phases", p: "Tu sais comment ça va évoluer" },
          { id: "nuit", t: "Douleur la nuit de 3/10 au maximum", p: "Tu dors mieux", a: { m: "dnu", max: 3 } }],
        exos: ["Pendulaire de Codman", "Élévation du bras aidée, couché", "Glissement de la main sur la table", "Marche des doigts sur le mur", "Haussement et enroulement des épaules", "Reculer le bassin, mains sur la table", "Tourner le bras avec un bâton, couché"] },
      { nom: "Gagner de l'amplitude", but: "Étirements plus francs, tenus plus longtemps, quand la douleur le permet.",
        obj: [
          { id: "re1", t: "Rotation externe en hausse d'au moins 20°", p: "Ton bras tourne mieux vers l'extérieur", a: { m: "re1", gain: 20 } },
          { id: "fle", t: "Élévation en hausse d'au moins 30°", p: "Ton bras monte plus haut", a: { m: "fle", gain: 30 } }],
        exos: ["Rotation externe au bâton, coude au corps", "Élévation du bâton bras tendus", "Étirement du bras croisé devant la poitrine", "Étirement de l'épaule couché sur le côté", "Le chef d'orchestre", "Wall slides", "Écarter le bras avec un bâton", "Glisser la main sur le côté, sur la table", "Grimper avec la main sur le mur, de côté", "La serviette dans le dos", "Le bâton dans le dos", "Lever le bras seul, couché", "Pousser le dos de la main contre le mur", "Pousser le coude contre le mur, sur le côté", "Pousser le coude contre le mur, derrière"] },
      { nom: "Récupérer la force et les gestes", but: "Renforcement et gestes du quotidien, au-dessus de la tête.",
        obj: [
          { id: "re80", t: "Rotation externe : au moins 80 % du côté sain", p: "Ton bras tourne presque comme l'autre", a: { m: "re1", lsi: 80 } },
          { id: "activ", t: "Gestes du quotidien possibles (s'habiller, se coiffer)", p: "Tu t'habilles et te coiffes sans gêne" }],
        exos: ["Rotation externe à l'élastique", "Élévation dans le plan de l'omoplate", "Coup de poing vers le plafond", "Rowing un bras appui chaise", "Le cow-boy au lasso", "Le mime contre la vitre", "Le grand cercle lent", "L'ange au sol", "Le W à l'élastique", "Avant-bras qui montent sur le mur", "Diagonale vers le haut à l'élastique", "Tenir le bras à mi-hauteur", "Ouvrir un bras puis l'autre à l'élastique"] }
    ],
    alertes: ALERTES_EPAULE, q: QE,
    src: ["kelley", "rangan"]
  };

  P.instab_ep = {
    nom: "Instabilité ou luxation de l'épaule", long: "Luxation ou instabilité de l'épaule, traitée sans opération", zone: "epaule",
    key: { m: "fRE", lsi: 1, l: "Symétrie de la force des rotateurs externes" },
    mes: ["dou", "fle", "abd", "re1", "re90", "fRE", "ckc", "sane", "psfs"],
    ref: "Rotation externe à l'élastique",
    notes: ["Après une première luxation chez un patient jeune et sportif, le risque de récidive est élevé : en parler avec le chirurgien selon le sport.",
            "Pas d'armé du bras (abduction et rotation externe combinées) en force au début.",
            "Épaule laxe sans traumatisme : rééducation longue, centrée sur le contrôle de l'omoplate et de la tête de l'humérus."],
    etapes: [
      { nom: "Protéger et contrôler", but: "Calmer, mobilité dans la zone sûre, contractions statiques de la coiffe.",
        obj: [
          { id: "dou3", t: "Douleur à l'effort de 3/10 au maximum", p: "Peu de douleur", a: { m: "dou", max: 3 } },
          { id: "fle", t: "Élévation : au moins 90 % du côté sain", p: "Ton bras monte presque aussi haut que l'autre", a: { m: "fle", lsi: 90 } }],
        exos: ["Contraction de l'épaule contre le mur", "Serrage des omoplates", "Pompe au mur avec poussée des omoplates", "Coup de poing vers le plafond", "Rotation externe au bâton, coude au corps", "Le mime contre la vitre", "Pas de côté, coude collé", "Tourner le bras, coude sur la table", "Pompe des omoplates sur les genoux", "Pousser le dos de la main contre le mur", "Pousser le coude contre le mur, sur le côté", "Pousser le coude contre le mur, derrière", "Pousser la main contre le ventre"] },
      { nom: "Renforcer", but: "Coiffe et omoplate, en élevant progressivement le bras.",
        obj: [
          { id: "fre80", t: "Force des rotateurs externes : au moins 80 % du côté sain", p: "Ton épaule a retrouvé 80 % de sa force", a: { m: "fRE", lsi: 80 } },
          { id: "appr", t: "Pas d'appréhension dans les gestes du quotidien", p: "Tu n'as plus peur que l'épaule ressorte au quotidien" }],
        exos: ["Rotation externe à l'élastique", "Rotation interne à l'élastique", "Rotation externe couché sur le côté", "Élévation dans le plan de l'omoplate", "Bras en arrière à plat ventre", "Pompes contre le mur", "Rowing un bras appui chaise", "Face pull à l'élastique", "Le W à l'élastique", "Bras tendus vers les hanches à l'élastique", "Le grand câlin à l'élastique", "L'horloge au mur", "À quatre pattes, la main glisse", "Pull-apart à l'élastique", "T au sol", "Petits gestes rapides, bras vers le plafond", "Petites rotations rapides à l'élastique", "Ouvrir un bras puis l'autre à l'élastique", "Tenir le bras à mi-hauteur"] },
      { nom: "Bras armé et appuis", but: "Positions à risque contrôlées, appui sur les mains, vitesse.",
        obj: [
          { id: "fre90", t: "Force des rotateurs externes : au moins 90 % du côté sain", p: "Ton épaule a retrouvé sa force", a: { m: "fRE", lsi: 90 } },
          { id: "ckc", t: "CKCUEST : au moins 21 touches en 15 s", p: "Tes appuis sur les mains sont solides", a: { m: "ckc", min: 21 } }],
        exos: ["Rotation externe à 90° à l'élastique", "Pompes inclinées", "Toucher d'épaule en planche", "Chute contrôlée sur les mains contre le mur", "Lancer de balle contre le mur", "Le cow-boy au lasso", "Rotation interne à 90° à l'élastique", "Diagonale vers le haut à l'élastique", "Haut les mains à l'élastique", "Planche, la main glisse sur le côté", "Superman en Y et en W", "Ciseaux rapides des bras à l'élastique", "Coups de poing alternés à l'élastique", "Toucher l'épaule, genoux décollés", "Rotations rapides, coude levé, à l'élastique"] },
      { nom: "Retour au sport", but: "Gestes du sport complets, contacts, puis compétition.",
        obj: [
          { id: "appr2", t: "Pas d'appréhension dans les gestes du sport", p: "Tu fais les gestes de ton sport sans crainte" },
          { id: "entr", t: "Entraînement complet sans dérobement", p: "Tu as repris l'entraînement complet" }],
        exos: ["Pompes complètes", "Pompe avec rotation en T", "Marche de l'ours", "Lancer de balle contre le mur", "Chute contrôlée sur les mains contre le mur", "L'ange en planche latérale", "Dribbler contre le mur, bras levé", "Pompe explosive contre le mur", "Démarrer la tondeuse à l'élastique"] }
    ],
    alertes: ALERTES_EPAULE, q: QE,
    src: ["olds", "kuhn10", "tucci", "watson"]
  };

  P.stab_op = {
    nom: "Stabilisation de l'épaule opérée", long: "Opération de Bankart ou de Latarjet après luxations", zone: "epaule", op: 1,
    key: { m: "fRE", lsi: 1, l: "Symétrie de la force des rotateurs externes" },
    mes: ["dou", "fle", "abd", "re1", "re90", "fRE", "ckc", "sane", "psfs"],
    ref: "Rotation externe à l'élastique",
    notes: ["Rotation externe limitée les premières semaines selon le chirurgien (souvent 0 à 30° coude au corps), pour protéger la réparation.",
            "Latarjet : la consolidation de la butée permet souvent une progression un peu plus rapide qu'après un Bankart.",
            "Retour au sport de contact en général entre 4 et 6 mois, sur critères."],
    etapes: [
      { nom: "Protéger (attelle)", but: "Mobilisation passive dans les limites du chirurgien, omoplate, coude et main.",
        obj: [
          { id: "j28", t: "Au moins 4 semaines depuis l'opération", p: "4 semaines depuis l'opération", a: { j: 28 } },
          { id: "dou3", t: "Douleur de 3/10 au maximum", p: "La douleur a bien baissé", a: { m: "dou", max: 3 } },
          { id: "chir1", t: "Autorisé par le chirurgien pour passer à l'étape suivante", p: "Ton chirurgien autorise la suite" }],
        exos: ["Pendulaire de Codman", "Élévation du bras aidée, couché", "Glissement de la main sur la table", "Serrage des omoplates", "Haussement et enroulement des épaules"] },
      { nom: "Bouger et contrôler", but: "Amplitudes actives progressives, contractions de la coiffe.",
        obj: [
          { id: "j56", t: "Au moins 8 semaines", p: "8 semaines depuis l'opération", a: { j: 56 } },
          { id: "fle90", t: "Élévation : au moins 90 % du côté sain", p: "Ton bras monte presque aussi haut que l'autre", a: { m: "fle", lsi: 90 } },
          { id: "chir2", t: "Autorisé par le chirurgien pour passer à l'étape suivante", p: "Ton chirurgien autorise la suite" }],
        exos: ["Contraction de l'épaule contre le mur", "Marche des doigts sur le mur", "Rotation externe au bâton, coude au corps", "Coup de poing vers le plafond", "Wall slides", "Le mime contre la vitre", "Lever le bras seul, couché", "Reculer le bassin, mains sur la table", "Tourner le bras, coude sur la table"] },
      { nom: "Renforcer", but: "Coiffe, omoplate, appuis sur les mains.",
        obj: [
          { id: "j84", t: "Au moins 12 semaines", p: "12 semaines depuis l'opération", a: { j: 84 } },
          { id: "fre80", t: "Force des rotateurs externes : au moins 80 % du côté sain", p: "Ton épaule a retrouvé 80 % de sa force", a: { m: "fRE", lsi: 80 } },
          { id: "chir3", t: "Autorisé par le chirurgien pour passer à l'étape suivante", p: "Ton chirurgien autorise la suite" }],
        exos: ["Rotation externe à l'élastique", "Rotation interne à l'élastique", "Élévation dans le plan de l'omoplate", "Bras en arrière à plat ventre", "Pompes contre le mur", "Rowing un bras appui chaise", "Face pull à l'élastique", "Pas de côté, coude collé", "Le W à l'élastique", "Bras tendus vers les hanches à l'élastique", "Le grand câlin à l'élastique", "L'horloge au mur", "À quatre pattes, la main glisse", "Pompe des omoplates sur les genoux", "Pousser le dos de la main contre le mur", "Pousser le coude contre le mur, sur le côté", "Pousser le coude contre le mur, derrière", "Ouvrir un bras puis l'autre à l'élastique", "Petits gestes rapides, bras vers le plafond", "Tenir le bras à mi-hauteur"] },
      { nom: "Retour au sport", but: "Bras armé, vitesse, contacts, sur critères.",
        obj: [
          { id: "fre90", t: "Force des rotateurs externes : au moins 90 % du côté sain", p: "Ton épaule a retrouvé sa force", a: { m: "fRE", lsi: 90 } },
          { id: "ckc", t: "CKCUEST : au moins 21 touches en 15 s", p: "Tes appuis sur les mains sont solides", a: { m: "ckc", min: 21 } },
          { id: "appr", t: "Pas d'appréhension dans les gestes du sport", p: "Tu fais les gestes de ton sport sans crainte" }],
        exos: ["Rotation externe à 90° à l'élastique", "Pompes inclinées", "Toucher d'épaule en planche", "Chute contrôlée sur les mains contre le mur", "Lancer de balle contre le mur", "Pompe avec rotation en T", "Le cow-boy au lasso", "Rotation interne à 90° à l'élastique", "Haut les mains à l'élastique", "Planche, la main glisse sur le côté", "L'ange en planche latérale", "Dribbler contre le mur, bras levé", "Pompe explosive contre le mur", "Petites rotations rapides à l'élastique", "Ciseaux rapides des bras à l'élastique", "Coups de poing alternés à l'élastique", "Toucher l'épaule, genoux décollés", "Rotations rapides, coude levé, à l'élastique"] }
    ],
    alertes: ALERTES_EPAULE, q: QE,
    src: ["gaunt", "tucci"]
  };

  P.pte = {
    nom: "Prothèse d'épaule", long: "Prothèse totale d'épaule, anatomique ou inversée", zone: "epaule", op: 1,
    key: { m: "fle", lsi: 1, l: "Symétrie de l'élévation du bras" },
    mes: ["dou", "dnu", "fle", "abd", "re1", "sane", "psfs"],
    ref: "Élévation du bras aidée, couché",
    notes: ["Prothèse anatomique : protéger le tendon sous-scapulaire (rotation externe et rotation interne contre résistance limitées les 6 premières semaines environ).",
            "Prothèse inversée : éviter la combinaison bras en arrière, rotation interne et rapprochement (main dans le dos) au début : risque de luxation.",
            "C'est le deltoïde qui lève le bras avec une prothèse inversée : son renforcement est central."],
    etapes: [
      { nom: "Protéger", but: "Attelle, mobilisation passive puis active aidée, selon le chirurgien.",
        obj: [
          { id: "j42", t: "Au moins 6 semaines depuis l'opération", p: "6 semaines depuis l'opération", a: { j: 42 } },
          { id: "nuit", t: "Douleur la nuit de 3/10 au maximum", p: "Tu dors mieux", a: { m: "dnu", max: 3 } },
          { id: "chir1", t: "Autorisé par le chirurgien pour passer à l'étape suivante", p: "Ton chirurgien autorise la suite" }],
        exos: ["Pendulaire de Codman", "Élévation du bras aidée, couché", "Glissement de la main sur la table", "Haussement et enroulement des épaules", "Serrage des omoplates"] },
      { nom: "Bouger activement", but: "Mouvements actifs dans les amplitudes fonctionnelles.",
        obj: [
          { id: "fle120", t: "Élévation active d'au moins 120°", p: "Tu lèves ton bras seul, assez haut", a: { m: "fle", min: 120 } },
          { id: "quot", t: "Main à la bouche et à la tête sans aide", p: "Tu manges et te coiffes seul" },
          { id: "chir2", t: "Autorisé par le chirurgien pour passer à l'étape suivante", p: "Ton chirurgien autorise la suite" }],
        exos: ["Marche des doigts sur le mur", "Élévation du bâton bras tendus", "Coup de poing vers le plafond", "Contraction de l'épaule contre le mur", "Le chef d'orchestre", "Le mime contre la vitre", "Lever le bras seul, couché", "Écarter le bras avec un bâton", "Reculer le bassin, mains sur la table", "Glisser la main sur le côté, sur la table"] },
      { nom: "Renforcer et autonomie", but: "Renforcement du deltoïde et de la coiffe, gestes du quotidien et loisirs.",
        obj: [
          { id: "fle90", t: "Élévation : au moins 80 % du côté sain", p: "Ton bras monte presque aussi haut que l'autre", a: { m: "fle", lsi: 80 } },
          { id: "activ", t: "Gestes du quotidien et loisirs repris", p: "Tu as repris tes activités" }],
        exos: ["Élévation dans le plan de l'omoplate", "Élévation frontale avec bouteilles", "Rotation externe à l'élastique", "Rowing un bras appui chaise", "Pompes contre le mur", "Porté d'une bouteille bras tendu en l'air", "Lever le bras sur le côté, couché", "Grimper avec la main sur le mur, de côté", "Le W à l'élastique", "Pousser le coude contre le mur, sur le côté", "Tenir le bras à mi-hauteur"] }
    ],
    alertes: ALERTES_EPAULE, q: QE,
    src: ["kennedy", "boudreau"]
  };

  P.fx_humerus = {
    nom: "Fracture du haut de l'humérus", long: "Fracture de l'extrémité supérieure de l'humérus, traitée sans opération", zone: "epaule", op: 1,
    d0: "Date de la fracture",
    key: { m: "fle", lsi: 1, l: "Symétrie de l'élévation du bras" },
    mes: ["dou", "dnu", "fle", "abd", "re1", "sane", "psfs"],
    ref: "Pendulaire de Codman",
    notes: ["Fracture peu déplacée : une mobilisation précoce (dès la première ou la deuxième semaine, selon le médecin) donne de meilleurs résultats qu'une longue immobilisation.",
            "Chez la personne âgée, l'objectif est un bras utile au quotidien : manger, s'habiller, se laver."],
    etapes: [
      { nom: "Bouger tôt sans forcer", but: "Pendulaire, mobilisation passive, coude, poignet et main.",
        obj: [
          { id: "accord", t: "Mobilisation autorisée par le médecin", p: "Ton médecin a autorisé les mouvements" },
          { id: "nuit", t: "Douleur la nuit de 3/10 au maximum", p: "Tu dors mieux", a: { m: "dnu", max: 3 } }],
        exos: ["Pendulaire de Codman", "Élévation du bras aidée, couché", "Glissement de la main sur la table", "Haussement et enroulement des épaules", "Glisser la main sur le côté, sur la table"] },
      { nom: "Bouger activement", but: "Consolidation : mouvements actifs, gestes du quotidien.",
        obj: [
          { id: "j42", t: "Au moins 6 semaines depuis la fracture", p: "6 semaines depuis la fracture", a: { j: 42 } },
          { id: "quot", t: "Main à la bouche et à la tête sans aide", p: "Tu manges et te coiffes seul" }],
        exos: ["Marche des doigts sur le mur", "Élévation du bâton bras tendus", "Rotation externe au bâton, coude au corps", "Coup de poing vers le plafond", "Le chef d'orchestre", "Lever le bras seul, couché", "Écarter le bras avec un bâton", "Reculer le bassin, mains sur la table", "Tourner le bras, coude sur la table", "Grimper avec la main sur le mur, de côté"] },
      { nom: "Renforcer et autonomie", but: "Force, amplitude, autonomie complète.",
        obj: [
          { id: "fle80", t: "Élévation : au moins 80 % du côté sain", p: "Ton bras monte presque aussi haut que l'autre", a: { m: "fle", lsi: 80 } },
          { id: "activ", t: "Autonomie complète au quotidien", p: "Tu te débrouilles seul au quotidien" }],
        exos: ["Élévation dans le plan de l'omoplate", "Rotation externe à l'élastique", "Rowing un bras appui chaise", "Pompes contre le mur", "Le mime contre la vitre", "Le W à l'élastique", "Lever le bras sur le côté, couché", "Le grand cercle lent", "Bras tendus vers les hanches à l'élastique", "Pousser le dos de la main contre le mur", "Pousser le coude contre le mur, sur le côté", "Pousser le coude contre le mur, derrière", "Tenir le bras à mi-hauteur", "Ouvrir un bras puis l'autre à l'élastique"] }
    ],
    alertes: ALERTES_EPAULE, q: QE,
    src: ["lefevre", "profher"]
  };

  /* ═══════════════════════ HANCHE ═══════════════════════ */
  var ALERTES_HANCHE = [
    "Chute chez une personne âgée, appui impossible ou jambe raccourcie et tournée vers l'extérieur : suspicion de fracture, radiographie en urgence.",
    "Enfant ou adolescent qui boite avec une douleur de hanche ou de genou : penser à l'épiphysiolyse ou à une maladie de Perthes, avis médical rapide.",
    "Fièvre, hanche chaude, douleur intense au moindre mouvement : suspicion d'infection, avis médical le jour même.",
    "Douleur de l'aine à la toux avec une boule qui apparaît : hernie possible, avis médical.",
    "Prise prolongée de corticoïdes ou alcool, douleur de l'aine qui s'installe : penser à l'ostéonécrose, avis médical.",
    "Douleur la nuit sans lien avec les mouvements, perte de poids inexpliquée, antécédent de cancer : avis médical."
  ];
  P.hanche = {
    nom: "Hanche, sans diagnostic précis", long: "Douleur de hanche ou de l'aine sans diagnostic établi", zone: "hanche",
    key: { m: "abdh", lsi: 1, l: "Symétrie de la force des abducteurs" },
    mes: ["dou", "hflex", "hri", "abdh", "fAdd", "sts30", "sane", "psfs"],
    ref: "Pont de hanche",
    notes: ["Parcours général en attendant d'affiner : le guide d'orientation propose une piste à partir de l'interrogatoire et des tests.",
            "Penser à examiner le rachis lombaire : une douleur de fesse ou de hanche vient parfois du dos."],
    etapes: [
      { nom: "Calmer et bouger", but: "Adapter les activités, bouger dans l'amplitude confortable.",
        obj: [
          { id: "alerte", t: "Signes d'alerte écartés (dont le rachis lombaire)", p: "Ton kiné a vérifié qu'il n'y a pas de signe inquiétant" },
          { id: "dou5", t: "Douleur à l'effort de 5/10 au maximum", p: "La douleur à l'effort a baissé", a: { m: "dou", max: 5 } }],
        exos: ["Contraction des fessiers couché", "Rotation de hanche couché, genou plié", "Pont de hanche", "Clamshell", "Montée de genou assis", "Vélo d'appartement", "Le hula hoop"] },
      { nom: "Renforcer", but: "Fessiers, abducteurs, adducteurs, contrôle du bassin sur une jambe.",
        obj: [
          { id: "abd80", t: "Force des abducteurs : au moins 80 % du côté sain", p: "Ta hanche a retrouvé 80 % de sa force", a: { m: "abdh", lsi: 80 } },
          { id: "uni", t: "Tient 30 s sur une jambe, bassin horizontal", p: "Tu tiens 30 secondes sur une jambe, bien droit" }],
        exos: ["Abduction contre le mur, debout", "Abduction couché sur le côté", "Pont fessier unilatéral", "Montée de marche sur le côté", "Marche latérale élastique", "Serrage de ballon entre les genoux", "Squat bilatéral", "La marche du mannequin"] },
      { nom: "Reprendre les activités", but: "Charges, course, sport.",
        obj: [
          { id: "abd90", t: "Force des abducteurs : au moins 90 % du côté sain", p: "Ta hanche a retrouvé sa force", a: { m: "abdh", lsi: 90 } },
          { id: "activ", t: "Activités reprises sans douleur gênante", p: "Tu as repris tes activités" }],
        exos: ["Squat bulgare", "Fente latérale", "Avion sur une jambe", "Planche Copenhague genou", "Le pas du crabe", "La porte du saloon"] }
    ],
    alertes: ALERTES_HANCHE,
    src: ["kemp20", "grimaldi15", "oarsi"]
  };
  P.coxarthrose = {
    nom: "Arthrose de la hanche", long: "Coxarthrose", zone: "hanche",
    key: { m: "sts30", l: "Levers de chaise en 30 secondes" },
    mes: ["dou", "hflex", "hri", "abdh", "sts30", "tug", "marche40", "sane", "psfs"],
    ref: "Assis-debout de chaise",
    notes: ["L'exercice et les explications sont le traitement de base, à tous les stades : il ne use pas la hanche.",
            "La perte de poids aide si elle est nécessaire. Une canne du côté opposé soulage la marche les mauvais jours.",
            "Programme d'au moins 6 à 8 semaines, deux séances par semaine, puis entretien.",
            "Repère de douleur du programme NEMEX : jusqu'à 2/10 sans souci, jusqu'à 5/10 acceptable, au-delà on allège. Retour à la douleur habituelle le lendemain.",
            "Renforcement lourd ou exercices de contrôle : résultats comparables à 12 semaines (essai de 160 patients, 2024). Choisir ce que le patient fera vraiment."],
    etapes: [
      { nom: "Comprendre et bouger", but: "Explications, reprise d'activité, mobilité et premiers renforcements.",
        obj: [
          { id: "edu", t: "Le patient sait que bouger ne use pas sa hanche", p: "Tu sais que bouger est bon pour ta hanche" },
          { id: "dou5", t: "Douleur à l'effort de 5/10 au maximum", p: "La douleur à l'effort a baissé", a: { m: "dou", max: 5 } }],
        exos: ["Rotation de hanche couché, genou plié", "Glissement de la jambe sur le côté, couché", "Jambe suspendue au bord de la marche", "Jambe suspendue, cheville lestée", "Pieds qui s'écartent, à plat ventre", "Cuisse dans le vide, au bord du lit",
               "Pont de hanche", "Clamshell", "Assis-debout, mains en appui sur les cuisses", "Assis-debout de chaise", "Jambe en arrière, mains sur un dossier", "Vélo d'appartement", "Le hula hoop"] },
      { nom: "Renforcer et contrôler", but: "Renforcement progressif et exercices d'équilibre, comme le programme GLA:D.",
        obj: [
          { id: "sts", t: "Levers de chaise en 30 s en hausse d'au moins 2", p: "Tu te lèves plus facilement d'une chaise", a: { m: "sts30", gain: 2 } },
          { id: "abd80", t: "Force des abducteurs : au moins 80 % du côté sain", p: "Ta hanche a retrouvé 80 % de sa force", a: { m: "abdh", lsi: 80 } }],
        exos: ["Abduction contre le mur, debout", "Montée de marche sur le côté", "Step-up sur marche", "Squat bilatéral", "Pont fessier unilatéral", "Équilibre unipodal", "Marche latérale élastique", "La marche du mannequin",
               "Jambe en arrière contre l'élastique", "Tourner le bassin sur une jambe, mains sur un dossier", "Enjamber un obstacle, une main au mur", "Marche couchée, élastique aux pieds", "Élévation du bassin sur une marche", "Assis-debout avec une kettlebell", "Pied sur la marche, puis loin derrière"] },
      { nom: "Autonomie", but: "Programme à faire seul, activité physique régulière (marche, vélo, natation).",
        obj: [
          { id: "marche", t: "Marche rapide 4 × 10 m : au moins 2 s gagnées depuis le premier bilan", p: "Tu marches plus vite", a: { m: "marche40", gain: 2 } },
          { id: "activ", t: "Activité physique régulière en place", p: "Tu bouges régulièrement" }],
        exos: ["Fente arrière", "Montée de marche avec charge", "Goblet squat", "Se relever du sol", "Le pas du crabe", "Avion sur une jambe",
               "Enjamber un obstacle, cheville lestée", "Marche puis loin derrière, deux haltères", "Assis-debout, un pied devant, avec une kettlebell", "Jambe levée à plat ventre, au bord d'une table", "Presse à cuisses"] }
    ],
    alertes: ALERTES_HANCHE,
    src: ["oarsi", "nice", "glad", "fransenH", "dobson", "koc25", "ageberg10", "kjeldsen24"]
  };
  // Tennis elbow : exercices de kine-coude-ex.js et kine-elastique-nerf.js, ordre statique puis dynamique puis freinage (Lucado 2022)
  P.tennis_elbow = {
    nom: "Tennis elbow (épicondylite)", long: "Tendinopathie latérale du coude", zone: "coude", sansRenfo: 1,
    key: { m: "pfgs", lsi: 1, l: "Symétrie de la force de préhension sans douleur" },
    mes: ["dou", "pfgs", "prtee", "sane", "psfs"],
    ref: "Excentrique du poignet avec une bouteille",
    notes: ["Renforcement résisté des extenseurs du poignet (statique, concentrique ou excentrique) recommandé en phase subaiguë ou chronique, grade B (Lucado 2022).",
            "Dosage suggéré par la recommandation : 3 séries de 15 répétitions pendant 6 à 12 semaines, sans aggraver les symptômes. Aucune étude ne dit comment régler précisément la charge.",
            "Renforcer l'épaule et l'omoplate en complément si un déficit est trouvé (grade C).",
            "Force de préhension sans douleur : un gain de 7 kg est cliniquement important.",
            "Coude très irritable : bracelet ou bande pour soulager pendant l'activité, à court terme.",
            "Les seuils de symétrie à 70 % et 90 % sont des repères à adapter au patient."],
    etapes: [
      { nom: "Calmer et réveiller", but: "Contractions statiques et gestes doux. Adapter ce qui déclenche la douleur : serrer, soulever paume vers le bas.",
        obj: [
          { id: "dou5", t: "Douleur à l'effort de 5/10 au maximum", p: "La douleur à l'effort a baissé", a: { m: "dou", max: 5 } },
          { id: "iso", t: "Contraction statique des extenseurs du poignet bien supportée", p: "Tu pousses le poignet vers le haut sans que la douleur monte" },
          { id: "matin", t: "Pas d'aggravation le lendemain des exercices", p: "Ton coude n'est pas plus douloureux le lendemain" }],
        exos: ["Poignet relevé contre l'autre main", "Maintien à l'élastique, bras tendu devant", "Serrer une balle", "Glissements des tendons des doigts", "Étirement des extenseurs du poignet", "Glissement du nerf radial", "Serrage des omoplates"] },
      { nom: "Renforcer le poignet", but: "Travail lent des muscles qui relèvent le poignet, à la montée et surtout au freinage. On ajoute l'épaule.",
        obj: [
          { id: "dou3", t: "Douleur à l'effort de 3/10 au maximum", p: "Peu ou pas de douleur à l'effort", a: { m: "dou", max: 3 } },
          { id: "grip70", t: "Préhension sans douleur : au moins 70 % du côté sain", p: "Ta main serre à 70 % de l'autre sans douleur", a: { m: "pfgs", lsi: 70 } }],
        exos: ["Extension du poignet avec élastique", "Excentrique du poignet avec une bouteille", "Torsion de serviette", "Rotation de l'avant-bras avec un marteau", "Rotation de l'avant-bras avec élastique", "Ouverture des doigts contre un élastique", "Main dans le riz", "Bras levés avec élastique, dos appuyé", "Tirage horizontal à l'élastique", "Excentrique du poignet avec un haltère"] },
      { nom: "Endurance et retour aux gestes", but: "Tenir longtemps, serrer fort, retrouver le travail manuel ou le sport.",
        obj: [
          { id: "grip90", t: "Préhension sans douleur : au moins 90 % du côté sain", p: "Ta main a presque retrouvé sa force", a: { m: "pfgs", lsi: 90 } },
          { id: "gestes", t: "Gestes du travail ou du sport repris sans douleur le lendemain", p: "Tu as repris tes gestes sans douleur le lendemain" }],
        exos: ["Enrouleur de poignet", "Pouces vers le ciel avec une kettlebell", "Curl marteau avec élastique sur le côté", "Marche du fermier sur place", "Pompes inclinées", "Rowing un bras appui chaise", "Face pull à l'élastique"] }
    ],
    alertes: ["Fourmillements, perte de force dans la main ou douleur qui part du cou : examiner le rachis cervical.",
              "Difficulté à tendre les doigts ou le pouce, sans douleur au tendon : penser à une atteinte du nerf radial.",
              "Coude chaud, rouge, gonflé, avec fièvre : avis médical le jour même.",
              "Chute ou choc récent avec impossibilité de tendre le coude : radiographie (fracture).",
              "Blocage du coude ou sensation d'instabilité : autre diagnostic à rechercher.",
              "Douleur la nuit sans lien avec les mouvements, perte de poids inexpliquée, antécédent de cancer : avis médical."],
    src: ["lucado22"]
  };
  // Fracture du poignet : exercices de kine-poignet-ex.js ; doigts, puis mobilité, puis force, puis appui
  P.fx_poignet = {
    nom: "Fracture du poignet", long: "Fracture de l'extrémité inférieure du radius, opérée ou non", zone: "poignet", op: 1,
    d0: "Date de la fracture ou de l'opération",
    key: { m: "grip", lsi: 1, l: "Symétrie de la force de préhension" },
    mes: ["dou", "pext", "pfle", "psup", "grip", "prwe", "sane", "psfs"],
    ref: "Lever et baisser le poignet, main dans le vide",
    notes: ["Après une opération, commencer tôt : doigts, poignet, épaule et gestes légers dans les 3 premières semaines (recommandation de grade A, Mehta 2024).",
            "Renforcement très léger (serrer une serviette ou de la pâte) possible dès 2 semaines après l'opération, ou dès la 2e semaine de plâtre, seulement si la fracture est stable et sans complication (grade B).",
            "À partir de 60 ans ou en cas de complication : séances encadrées au moins une fois par semaine, en plus des exercices à la maison (grade B). Chez les plus jeunes sans complication, les études se contredisent.",
            "Imagerie motrice graduée, dont le miroir : grade A à court terme, entre 6 et 8 semaines, dans une prise en charge complète.",
            "Étirements de l'essai WISE : 3 fois 30 secondes, 3 fois par jour. Renforcement : 1 à 3 séries de 10, une fois par jour, effort de 5 à 7 sur 10. Les résultats de l'essai ne sont pas encore connus.",
            "Chute de sa hauteur : penser à l'ostéoporose et au risque de nouvelle chute. Travailler aussi l'équilibre et les jambes.",
            "Les seuils de symétrie à 60 %, 70 % et 85 % sont des repères à adapter au patient."],
    etapes: [
      { nom: "Libérer les doigts", but: "Plâtre, attelle ou premières semaines : doigts, pouce, coude et épaule bougent tous les jours. La main dégonfle.",
        obj: [
          { id: "poing", t: "Poing complet et doigts tendus complètement", p: "Tu fermes et tu ouvres complètement la main" },
          { id: "epaule", t: "Coude et épaule libres", p: "Ton coude et ton épaule bougent normalement" },
          { id: "accord1", t: "Mobilisation du poignet autorisée par le chirurgien ou le médecin", p: "Ton médecin autorise à bouger le poignet" }],
        exos: ["Ouvrir et fermer la main, bras levé", "Glissements des tendons des doigts", "Le pouce touche chaque doigt", "La main dans le miroir", "Haussement et enroulement des épaules", "Serrage des omoplates", "Élévation du bras aidée, couché"] },
      { nom: "Retrouver le mouvement", but: "Le poignet bouge dans tous les sens, d'abord seul, puis aidé par l'autre main.",
        obj: [
          { id: "dou3", t: "Douleur à l'effort de 3/10 au maximum", p: "Peu ou pas de douleur à l'effort", a: { m: "dou", max: 3 } },
          { id: "ext60", t: "Extension du poignet : au moins 60 % du côté sain", p: "Ton poignet se relève à 60 % de l'autre", a: { m: "pext", lsi: 60 } },
          { id: "sup60", t: "Supination : au moins 60 % du côté sain", p: "Ta paume tourne bien vers le ciel", a: { m: "psup", lsi: 60 } },
          { id: "accord2", t: "Renforcement autorisé par le chirurgien ou le médecin", p: "Ton médecin autorise à forcer" }],
        exos: ["Lever et baisser le poignet, main dans le vide", "Incliner la main d'un côté puis de l'autre", "Paume au ciel, paume au sol, coude au corps", "Le lancer de fléchette", "Paume au ciel, l'autre main tire les doigts", "Étirement des extenseurs du poignet", "Tourner la paume avec l'autre main", "Paumes jointes, mains qui descendent", "Faire rouler une balle sous la main", "La main dans le miroir", "Glissements des tendons des doigts", "Marche des doigts sur le mur"] },
      { nom: "Reprendre de la force", but: "Serrer, pincer, tourner, puis plier et relever le poignet contre une résistance.",
        obj: [
          { id: "grip70", t: "Préhension : au moins 70 % du côté sain", p: "Ta main serre à 70 % de l'autre", a: { m: "grip", lsi: 70 } },
          { id: "quot", t: "Gestes du quotidien repris : s'habiller, cuisiner, ouvrir une porte", p: "Tu te sers de ta main au quotidien" }],
        exos: ["Serrer une balle", "Pincer la pâte, un doigt après l'autre", "Ouverture des doigts contre un élastique", "Main dans le riz", "Poignet relevé contre l'autre main", "Extension du poignet avec élastique", "Plier le poignet contre l'élastique", "Rotation de l'avant-bras avec élastique", "Rotation de l'avant-bras avec un marteau", "Ouvrir le bocal", "Torsion de serviette", "Curl biceps à l'élastique", "Extension triceps à l'élastique", "Tirage horizontal à l'élastique", "Assis-debout de chaise", "Tandem talon-pointe"] },
      { nom: "Appui et retour aux gestes", but: "Remettre du poids sur la main, porter, pousser, reprendre le travail manuel et le sport.",
        obj: [
          { id: "grip85", t: "Préhension : au moins 85 % du côté sain", p: "Ta main a presque retrouvé sa force", a: { m: "grip", lsi: 85 } },
          { id: "appui", t: "Appui sur les mains sans douleur", p: "Tu t'appuies sur ta main sans douleur" },
          { id: "activ", t: "Travail, loisirs et sport repris", p: "Tu as repris tes activités" }],
        exos: ["Poids du corps sur les mains, debout à la table", "À quatre pattes, avance les épaules", "Pompes contre le mur", "Pompes inclinées", "Excentrique du poignet avec une bouteille", "Excentrique du poignet paume vers le haut", "Pouces vers le ciel avec une kettlebell", "Enrouleur de poignet", "Marche du fermier sur place", "Curl marteau tempo lent", "Rowing un bras appui chaise", "Soulever une valise d'une main", "Équilibre unipodal"] }
    ],
    alertes: ["Doigts froids, blancs, bleus, engourdis ou douleur qui explose sous le plâtre : urgence le jour même.",
              "Fourmillements ou engourdissement du pouce, de l'index et du majeur : le nerf médian peut être comprimé, avis médical rapide.",
              "Impossible de relever le bout du pouce d'un coup, même sans douleur : rupture du tendon possible, avis chirurgical.",
              "Main chaude, gonflée, luisante, très raide, avec une douleur hors de proportion : penser au syndrome douloureux régional complexe, avis médical.",
              "Rougeur, chaleur, écoulement de la cicatrice ou fièvre : suspicion d'infection, avis médical le jour même.",
              "Déformation du poignet qui apparaît ou nouvelle chute : radiographie."],
    src: ["mehta24", "wise26", "dilek18", "handoll15"]
  };
  // Canal carpien et tendinite du pouce : exercices de kine-main-ex.js
  P.canal_carpien = {
    nom: "Canal carpien", long: "Syndrome du canal carpien, léger à modéré, sans opération", zone: "poignet",
    key: { m: "bctq", l: "Score de Boston (symptômes)" },
    mes: ["dou", "bctq", "sane", "psfs"],
    ref: "Glissement du nerf médian à la main",
    notes: ["Attelle de nuit, poignet droit : recommandation de grade B (Erickson 2026). Si elle ne suffit pas, la porter aussi le jour (grade C).",
            "Attelle associée aux étirements : grade C, seulement sans fonte du muscle à la base du pouce et avec une sensibilité fine normale.",
            "Glissement du nerf : résultats contradictoires, pas de recommandation claire en 2026. À proposer en complément, jamais seul.",
            "Attelle de nuit, conseils et glissements réunis : moins de passages au bloc à 24 semaines que l'attente seule (Lewis 2020, 105 patients), avec une marge d'incertitude.",
            "Suivre l'évolution avec le score de Boston et le DASH, pas avec la force de pince (Erickson 2026).",
            "Le renforcement de l'étape 3 vise le retour aux gestes : il n'a pas de preuve propre dans cette pathologie."],
    etapes: [
      { nom: "Calmer les fourmillements", but: "Attelle la nuit, poignet droit. Le nerf et les tendons bougent en douceur, plusieurs fois par jour.",
        obj: [
          { id: "attelle", t: "Attelle portée toutes les nuits", p: "Tu portes ton attelle la nuit" },
          { id: "nuits", t: "Réveils nocturnes nettement moins fréquents", p: "Tu dors presque sans te réveiller" },
          { id: "gestes", t: "Positions qui déclenchent les fourmillements repérées et adaptées", p: "Tu sais quels gestes adapter" }],
        exos: ["Glissement du nerf médian à la main", "Glissements des tendons des doigts", "Ouvrir et fermer la main, bras levé", "Le pouce touche chaque doigt", "Glissement du nerf du bras", "Rentrer le menton", "Haussement et enroulement des épaules", "Serrage des omoplates"] },
      { nom: "Assouplir le poignet", but: "Étirer l'avant-bras et la paume, sans réveiller les fourmillements.",
        obj: [
          { id: "dou3", t: "Douleur de 3/10 au maximum", p: "Peu ou pas de douleur", a: { m: "dou", max: 3 } },
          { id: "jour", t: "Fourmillements rares dans la journée", p: "Presque plus de fourmillements le jour" }],
        exos: ["Paume au ciel, l'autre main tire les doigts", "Paumes jointes, mains qui descendent", "Étirement des extenseurs du poignet", "Lever et baisser le poignet, main dans le vide", "Paume au ciel, paume au sol, coude au corps", "Incliner la main d'un côté puis de l'autre", "Lever le pouce devant la paume", "Écarter le pouce, main à plat", "Glissement du nerf médian à la main", "Glissements des tendons des doigts"] },
      { nom: "Reprendre les gestes", but: "Serrer, pincer et porter à nouveau, avec le poignet bien droit.",
        obj: [
          { id: "quot", t: "Gestes du quotidien et travail repris sans fourmillements", p: "Tu te sers de ta main normalement" },
          { id: "seul", t: "Sait quoi faire si les symptômes reviennent", p: "Tu sais réagir si ça revient" }],
        exos: ["Pincer la pâte, un doigt après l'autre", "Serrer une balle", "Ouverture des doigts contre un élastique", "Extension du poignet avec élastique", "Plier le poignet contre l'élastique", "Rotation de l'avant-bras avec élastique", "Ouvrir le bocal", "Faire rouler une balle sous la main", "Torsion de serviette", "Tirage horizontal à l'élastique", "Marche du fermier sur place", "Poids du corps sur les mains, debout à la table"] }
    ],
    alertes: ["Fonte du muscle à la base du pouce ou pouce qui lâche les objets : avis médical rapide, la chirurgie peut être nécessaire.",
              "Engourdissement permanent, jour et nuit, ou sensibilité qui baisse : avis médical.",
              "Fourmillements apparus d'un coup après une chute ou un choc, avec main gonflée : urgence le jour même.",
              "Les deux mains maladroites, avec des troubles de la marche ou de l'équilibre : penser à la moelle au niveau du cou, avis médical urgent.",
              "Grossesse, diabète ou thyroïde : prévenir le médecin, et revoir les symptômes après l'accouchement."],
    src: ["erickson26", "lewis20"]
  };
  P.de_quervain = {
    nom: "Tendinite du pouce", long: "Tendinite de De Quervain, côté pouce du poignet", zone: "poignet",
    key: { m: "prwe", l: "Score PRWE" },
    mes: ["dou", "prwe", "grip", "sane", "psfs"],
    ref: "Pousser le pouce contre l'autre main",
    notes: ["Premières semaines : attelle qui tient le pouce et le poignet, conseils et mobilité sans douleur, comme dans l'essai de Hand Therapy (2023).",
            "Exercice sans bouger de l'essai : 5 fois 20 secondes, 1 minute de repos, une fois par jour pendant 4 semaines. Charge faible ou forte : pas de différence montrée (28 patients).",
            "L'essai n'avait pas de groupe sans exercice : il ne prouve pas que l'exercice seul est efficace.",
            "Si l'exercice est mal toléré : tenir moins longtemps et faire plus de répétitions, sinon 1 semaine de repos puis reprendre.",
            "Le travail en freinage n'a été testé que sur 9 patients (2020) : le garder pour la 3e étape.",
            "Le test de Finkelstein réveille la douleur : ne pas le répéter à chaque séance."],
    etapes: [
      { nom: "Calmer le tendon", but: "Attelle, gestes adaptés, et mobilité du pouce sans douleur.",
        obj: [
          { id: "gestes", t: "Gestes qui réveillent la douleur repérés et adaptés", p: "Tu sais quels gestes adapter" },
          { id: "libre", t: "Pouce mobile sans douleur vive", p: "Ton pouce bouge sans douleur vive" },
          { id: "dou4", t: "Douleur à l'effort de 4/10 au maximum", p: "La douleur reste légère", a: { m: "dou", max: 4 } }],
        exos: ["Écarter le pouce, main à plat", "Lever le pouce devant la paume", "Le pouce touche chaque doigt", "Glissements des tendons des doigts", "Lever et baisser le poignet, main dans le vide", "Paume au ciel, paume au sol, coude au corps", "Haussement et enroulement des épaules"] },
      { nom: "Charger sans bouger", but: "Le tendon travaille, le pouce reste immobile.",
        obj: [
          { id: "iso", t: "5 fois 20 secondes tenues, sans douleur plus forte le lendemain", p: "Tu tiens 5 fois 20 secondes" },
          { id: "dou3", t: "Douleur à l'effort de 3/10 au maximum", p: "Peu ou pas de douleur à l'effort", a: { m: "dou", max: 3 } }],
        exos: ["Pousser le pouce contre l'autre main", "Poignet relevé contre l'autre main", "Serrer une balle", "Incliner la main d'un côté puis de l'autre", "Écarter le pouce, main à plat", "Rotation de l'avant-bras avec élastique", "Tirage horizontal à l'élastique"] },
      { nom: "Charger en mouvement", but: "Le pouce et le poignet reprennent de la force, à la montée comme au retour.",
        obj: [
          { id: "force", t: "Exercices à l'élastique et au marteau sans douleur plus forte le lendemain", p: "Les exercices passent sans douleur le lendemain" },
          { id: "quot", t: "Porter, verser et ouvrir sans attelle", p: "Tu portes et tu ouvres sans attelle" }],
        exos: ["Écarter le pouce contre l'élastique", "Descendre le marteau, pouce vers le haut", "Pouce dans la main, incliner le poignet", "Pincer la pâte, un doigt après l'autre", "Ouverture des doigts contre un élastique", "Rotation de l'avant-bras avec un marteau", "Extension du poignet avec élastique", "Plier le poignet contre l'élastique", "Ouvrir le bocal"] },
      { nom: "Retour aux gestes lourds", but: "Porter, bricoler, reprendre le sport ou le travail manuel.",
        obj: [
          { id: "grip85", t: "Préhension : au moins 85 % du côté sain (repère à adapter)", p: "Ta main a presque retrouvé sa force", a: { m: "grip", lsi: 85 } },
          { id: "activ", t: "Travail, loisirs et sport repris", p: "Tu as repris tes activités" }],
        exos: ["Torsion de serviette", "Excentrique du poignet avec une bouteille", "Pouces vers le ciel avec une kettlebell", "Enrouleur de poignet", "Curl marteau tempo lent", "Soulever une valise d'une main", "Marche du fermier sur place"] }
    ],
    alertes: ["Poignet rouge, chaud, très gonflé ou fièvre : penser à une infection, avis médical le jour même.",
              "Douleur au creux à la base du pouce après une chute : penser au scaphoïde, radiographie.",
              "Pouce qui ne se relève plus : rupture de tendon possible, avis chirurgical.",
              "Pas d'amélioration après plusieurs semaines bien suivies : avis médical, une infiltration peut se discuter.",
              "Douleur à la base du pouce qui craque, après 50 ans : penser à l'arthrose du pouce."],
    src: ["dqiso23"]
  };
  P.pth = {
    nom: "Prothèse de hanche", long: "Prothèse totale de hanche", zone: "hanche", op: 1,
    key: { m: "abdh", lsi: 1, l: "Symétrie de la force des abducteurs" },
    mes: ["dou", "hflex", "abdh", "sts30", "tug", "marche40", "sane", "psfs"],
    ref: "Assis-debout de chaise",
    notes: ["Voie postérieure : les premières semaines, éviter de plier la hanche au-delà de 90°, de croiser les jambes et de tourner le genou vers l'intérieur, selon le chirurgien.",
            "Voie antérieure : éviter au début l'extension forcée avec la jambe tournée vers l'extérieur.",
            "La boiterie vient surtout de la faiblesse des abducteurs : leur renforcement est central."],
    etapes: [
      { nom: "Remarcher", but: "Marche avec aides techniques, mobilité dans les limites autorisées, réveil des fessiers.",
        obj: [
          { id: "j21", t: "Au moins 3 semaines depuis l'opération", p: "3 semaines depuis l'opération", a: { j: 21 } },
          { id: "esc", t: "Escaliers avec une rampe, en sécurité", p: "Tu montes les escaliers en sécurité" },
          { id: "chir1", t: "Autorisé par le chirurgien pour passer à l'étape suivante", p: "Ton chirurgien autorise la suite" }],
        exos: ["Pompe de cheville couché", "Contraction des fessiers couché", "Glissement de la jambe sur le côté, couché", "Glissement du talon couché", "Pont de hanche", "Montée de genou assis"] },
      { nom: "Marcher sans aide", but: "Sevrage des cannes, marche sans boiterie, renforcement des abducteurs.",
        obj: [
          { id: "j42", t: "Au moins 6 semaines", p: "6 semaines depuis l'opération", a: { j: 42 } },
          { id: "marche", t: "Marche sans canne et sans boiterie", p: "Tu marches sans canne et sans boiter" },
          { id: "abd70", t: "Force des abducteurs : au moins 70 % du côté sain", p: "Ta hanche a retrouvé 70 % de sa force", a: { m: "abdh", lsi: 70 } },
          { id: "chir2", t: "Autorisé par le chirurgien pour passer à l'étape suivante", p: "Ton chirurgien autorise la suite" }],
        exos: ["Abduction contre le mur, debout", "Abduction couché sur le côté", "Assis-debout de chaise", "Step-up sur marche", "Montée de marche sur le côté", "Marche latérale élastique", "Vélo d'appartement"] },
      { nom: "Renforcer et autonomie", but: "Force, équilibre, activités de loisir adaptées.",
        obj: [
          { id: "abd85", t: "Force des abducteurs : au moins 85 % du côté sain", p: "Ta hanche a presque retrouvé sa force", a: { m: "abdh", lsi: 85 } },
          { id: "sts", t: "Levers de chaise en 30 s en hausse d'au moins 3", p: "Tu te lèves bien plus facilement", a: { m: "sts30", gain: 3 } }],
        exos: ["Pont fessier unilatéral", "Squat bilatéral", "Équilibre unipodal", "Fente arrière", "Se relever du sol", "La marche du mannequin"] }
    ],
    alertes: ALERTES_HANCHE,
    src: ["westby", "minns"]
  };
  P.tendino_fess = {
    nom: "Douleur latérale de hanche (fessiers)", long: "Tendinopathie des moyen et petit fessiers", zone: "hanche",
    key: { m: "abdh", lsi: 1, l: "Symétrie de la force des abducteurs" },
    mes: ["dou", "abdh", "hri", "sane", "psfs"],
    ref: "Abduction contre le mur, debout",
    notes: ["Essai LEAP (2018), explications + exercices : à 8 semaines, 77 % des patients vont mieux, contre 58 % après infiltration et 29 % sans traitement. À un an, 78 %, 57 % et 52 %, avec une douleur proche de celle du groupe infiltration.",
            "Les explications comptent autant que les exercices : chez des femmes ménopausées, des exercices ciblés n'ont pas fait mieux que des exercices factices quand tout le monde recevait les conseils (Ganderton, 2018).",
            "À éviter : croiser les jambes, se tenir debout en appui sur une hanche, dormir couché sur le côté douloureux sans coussin entre les genoux, les étirements de la face externe de la hanche.",
            "Pas d'abduction couché sur le côté au début : elle comprime le tendon."],
    etapes: [
      { nom: "Moins comprimer, contractions statiques", but: "Adapter les positions, contractions statiques des abducteurs.",
        obj: [
          { id: "edu", t: "Le patient connaît les positions à éviter", p: "Tu sais quelles positions éviter" },
          { id: "dou4", t: "Douleur à l'effort de 4/10 au maximum", p: "La douleur à l'effort a baissé", a: { m: "dou", max: 4 } }],
        exos: ["Abduction contre le mur, debout", "Pousser les cuisses contre un élastique, couché", "Écarter les pieds sans bouger, debout", "Contraction des fessiers couché", "Pont de hanche", "Pont, écarte les genoux contre l'élastique", "Montée de genou assis", "Vélo d'appartement"] },
      { nom: "Renforcer en charge", but: "Renforcement progressif des abducteurs, contrôle du bassin.",
        obj: [
          { id: "abd80", t: "Force des abducteurs : au moins 80 % du côté sain", p: "Ta hanche a retrouvé 80 % de sa force", a: { m: "abdh", lsi: 80 } },
          { id: "uni", t: "Tient 30 s sur une jambe sans douleur", p: "Tu tiens 30 secondes sur une jambe sans douleur" }],
        exos: ["Chaise contre le mur, élastique aux genoux", "Pont, un pied plus loin que l'autre", "Squat, un pied en retrait", "Glisser le pied sur le côté contre l'élastique", "Montée de marche sur le côté", "Pont fessier unilatéral", "Hip thrust, élastique aux genoux", "Marche latérale élastique", "Squat bilatéral", "Équilibre unipodal", "La marche du mannequin"] },
      { nom: "Reprendre les activités", but: "Montées, course, sport.",
        obj: [
          { id: "abd90", t: "Force des abducteurs : au moins 90 % du côté sain", p: "Ta hanche a retrouvé sa force", a: { m: "abdh", lsi: 90 } },
          { id: "activ", t: "Activités reprises sans douleur gênante", p: "Tu as repris tes activités" }],
        exos: ["Squat, un pied en retrait, avec une kettlebell", "Fente, l'élastique tire le genou", "Squat bulgare", "Fente latérale", "Avion sur une jambe", "Step-up sur marche", "Le pas du crabe", "Planche latérale sur les genoux, genou ouvert"] }
    ],
    alertes: ALERTES_HANCHE,
    src: ["mellor", "grimaldi15", "grimaldi17", "ganderton"]
  };
  P.cfa = {
    nom: "Douleur de hanche du sportif (conflit)", long: "Conflit fémoro-acétabulaire et douleur de hanche du sujet jeune et actif", zone: "hanche",
    key: { m: "abdh", lsi: 1, l: "Symétrie de la force des abducteurs" },
    mes: ["dou", "hflex", "hri", "abdh", "fAdd", "sane", "psfs"],
    ref: "Pont fessier unilatéral",
    notes: ["Rééducation de 3 mois au moins en première intention : renforcement de la hanche et du tronc, contrôle du mouvement, adaptation du sport.",
            "Limiter au début les flexions profondes de hanche avec rotation interne (squat très bas, position assise basse prolongée).",
            "Avis chirurgical si échec d'une rééducation bien conduite."],
    etapes: [
      { nom: "Calmer et contrôler", but: "Adapter les gestes qui pincent, renforcement doux, contrôle du bassin.",
        obj: [
          { id: "edu", t: "Le patient connaît les gestes à adapter", p: "Tu sais quels gestes adapter" },
          { id: "dou4", t: "Douleur à l'effort de 4/10 au maximum", p: "La douleur à l'effort a baissé", a: { m: "dou", max: 4 } }],
        exos: ["Pont de hanche", "Clamshell", "Contraction des fessiers couché", "Dead bug", "Montée de genou assis", "Le hula hoop"] },
      { nom: "Renforcer hanche et tronc", but: "Fessiers, adducteurs, gainage, sur une jambe.",
        obj: [
          { id: "abd80", t: "Force des abducteurs : au moins 80 % du côté sain", p: "Ta hanche a retrouvé 80 % de sa force", a: { m: "abdh", lsi: 80 } },
          { id: "add80", t: "Force des adducteurs : au moins 80 % du côté sain", p: "L'intérieur de ta cuisse a retrouvé 80 % de sa force", a: { m: "fAdd", lsi: 80 } }],
        exos: ["Pont fessier unilatéral", "Montée de marche sur le côté", "Planche Copenhague genou", "Side plank sur genoux", "Avion sur une jambe", "Charnière de hanche, fesses au mur", "La porte du saloon"] },
      { nom: "Reprendre le sport", but: "Course, changements de direction, frappes, sur critères.",
        obj: [
          { id: "abd90", t: "Force des abducteurs et des adducteurs : au moins 90 %", p: "Ta hanche a retrouvé sa force", a: { m: "abdh", lsi: 90 } },
          { id: "sport", t: "Entraînement repris sans douleur gênante", p: "Tu as repris l'entraînement" }],
        exos: ["Squat bulgare", "Fente latérale", "Planche Copenhague", "Bonds du patineur", "Le pas du crabe"] }
    ],
    alertes: ALERTES_HANCHE,
    src: ["griffin16", "kemp20", "reiman15"]
  };
  // Lésion des ischio-jambiers : nouveaux exercices (kine-ischios-ex.js) et exercices déjà présents, du réveil au sprint
  P.lesion_ischio = {
    nom: "Lésion des ischio-jambiers", long: "Lésion musculaire à l'arrière de la cuisse (claquage, élongation)", zone: "hanche", sansRenfo: 1,
    key: { m: "ischio", lsi: 1, l: "Symétrie de la force des ischio-jambiers" },
    mes: ["dou", "ischio", "slr", "sane", "psfs"],
    ref: "Extension du genou, cuisse tenue",
    notes: ["Protocole d'Askling (extension du genou, plongeon, glissé arrière) : début 5 jours après la lésion, exercices toujours sans douleur, retour au sport en 28 jours en moyenne contre 51 avec un protocole classique (footballeurs, 2013).",
            "Course : footing dès que la marche est presque indolore ; vitesse maximale seulement quand la course à 80 % est sans douleur (Hickey 2022).",
            "Le risque de récidive est élevé : garder le Nordic curl après la reprise.",
            "Seuils de force : moins de 20 % d'écart avant la dernière étape (Schmitt 2012), puis moins de 10 à 15 % pour le retour au sport (Hickey 2022). Les critères de reprise ne font pas consensus : à adapter au patient."],
    etapes: [
      { nom: "Calmer et réveiller", but: "Marcher normalement, contracter l'arrière de la cuisse sans douleur.",
        obj: [
          { id: "avuls", t: "Arrachement du tendon écarté (examen, imagerie si doute)", p: "Ton kiné a vérifié que le tendon tient bien" },
          { id: "marche", t: "Marche sans boiterie", p: "Tu marches normalement" },
          { id: "iso", t: "Contraction statique des ischios sans douleur", p: "Tu contractes l'arrière de ta cuisse sans douleur" }],
        exos: ["Extension du genou, cuisse tenue", "Talon qui pousse contre l'autre pied, à plat ventre", "Pas croisés sur le côté", "Contraction des ischios talon au sol", "Pont isométrique talons qui tirent", "Pont de hanche", "Talons-fesses debout", "Charnière de hanche, fesses au mur", "Vélo d'appartement"] },
      { nom: "Renforcer en longueur", but: "Les ischios travaillent pendant qu'ils s'allongent. Début du footing.",
        obj: [
          { id: "dou", t: "Douleur de 3/10 au maximum aux 3 dernières séances", p: "Peu ou pas de douleur pendant tes séances", a: { dou: 3 } },
          { id: "slr90", t: "Jambe tendue levée : au moins 90 % du côté sain", p: "Ta jambe se lève presque comme l'autre", a: { m: "slr", lsi: 90 } },
          { id: "footing", t: "Footing sans douleur", p: "Tu trottines sans douleur" }],
        exos: ["Balancé de jambe, main sur une chaise", "Jambe levée à plat ventre, au bord d'une table", "Petits pas de boxeur", "Jambe au mur, l'autre descend tendue", "Plongeon sur une jambe", "Pont, les talons s'éloignent pas à pas", "Descente de jambe tendue à l'élastique", "Pont des ischios, talons loin", "Pont ischio-jambiers talons sur chaise", "Pont fessier unilatéral", "Good morning debout", "Good morning au bâton", "Soulevé de terre roumain unipodal", "Leg curl assis", "Pont des ischios, talons sur une marche"] },
      { nom: "Charger et accélérer", but: "Force en freinage, sur une jambe. La vitesse de course augmente peu à peu.",
        obj: [
          { id: "isch80", t: "Force des ischio-jambiers : au moins 80 % du côté sain", p: "L'arrière de ta cuisse a retrouvé 80 % de sa force", a: { m: "ischio", lsi: 80 } },
          { id: "course80", t: "Course à 80 % de la vitesse maximale sans douleur", p: "Tu cours vite sans douleur" }],
        exos: ["Glissé arrière, poids sur le talon avant", "Leg curl couché à l'élastique, jambes alternées", "Leg curl serviette au sol", "Leg curl sur gros ballon, une jambe", "Leg curl serviette sur une jambe", "Pont des ischios sur une jambe, talon sur la chaise", "Pont, appuis alternés rapides", "Leg curl assis, retour en 4 secondes", "Soulevé de terre roumain avec charge", "Soulevé de terre roumain unipodal lesté", "Soulevé de terre roumain à la barre", "Nordic curl assisté", "Montées de genoux", "Soulevé de terre, un pied en appui derrière", "Glissé arrière avec une kettlebell"] },
      { nom: "Sprinter et reprendre le sport", but: "Sprint, changements de rythme, puis entraînement complet. Prévention à garder.",
        obj: [
          { id: "isch90", t: "Force des ischio-jambiers : au moins 90 % du côté sain", p: "L'arrière de ta cuisse a retrouvé sa force", a: { m: "ischio", lsi: 90 } },
          { id: "htest", t: "H-test d'Askling (jambe tendue lancée vite) sans douleur ni appréhension", p: "Tu lances ta jambe vite, sans douleur et sans crainte" },
          { id: "sprint", t: "Sprint à pleine vitesse sans douleur", p: "Tu sprintes sans douleur" },
          { id: "entr", t: "Entraînement complet repris", p: "Tu as repris l'entraînement complet" }],
        exos: ["Pont sur une jambe, talon sur la chaise, montée rapide", "Jambe lâchée puis rattrapée", "Jambe lancée puis freinée, dos au mur", "Nordic curl avec repoussée sur un banc", "Nordic curl complet", "Leg curl serviette, retour en 5 secondes", "Hip thrust sur une jambe", "Sauts sur une jambe", "Bonds du patineur", "Balancer une kettlebell à deux mains"] }
    ],
    alertes: ["Claquement ressenti, douleur vive sous la fesse, gros hématome, creux au toucher ou grande faiblesse : arrachement du tendon possible, avis médical et imagerie rapides.",
              "Mollet ou cuisse gonflé, chaud et douloureux sans choc récent : suspicion de phlébite, avis médical le jour même.",
              "Douleur qui descend sous le genou, fourmillements ou perte de force : penser au dos et au nerf sciatique.",
              "Douleur la nuit sans lien avec les mouvements, perte de poids inexpliquée, antécédent de cancer : avis médical."],
    src: ["askling13", "hickey22", "schmitt12", "martinIschio", "vandyk19"]
  };

  P.pubalgie = {
    nom: "Pubalgie (douleur de l'aine du sportif)", long: "Douleur de l'aine liée aux adducteurs", zone: "hanche",
    key: { m: "fAdd", lsi: 1, l: "Symétrie de la force des adducteurs" },
    mes: ["dou", "fAdd", "abdh", "hri", "sane", "psfs"],
    ref: "Planche Copenhague genou",
    notes: ["Le renforcement actif des adducteurs et du tronc est le traitement de référence (programme d'Hölmich).",
            "Le programme Copenhague (adducteurs) réduit nettement les douleurs de l'aine chez les footballeurs : à garder en prévention.",
            "Repère de douleur pendant les exercices : 0 à 2 sur 10. Au-delà de 5 sur 10 au serrage de ballon, on calme d'abord avant de renforcer (Thorborg, 2023).",
            "Pas d'étirement des adducteurs au début : on commence par serrer et bouger, les étirements viennent à l'étape 2.",
            "Toux ou éternuement douloureux, boule à l'aine : penser à une hernie."],
    etapes: [
      { nom: "Calmer et réveiller", but: "Contractions statiques des adducteurs, gainage, adapter le sport.",
        obj: [
          { id: "squeeze", t: "Serrage des genoux (squeeze) à 4/10 de douleur au maximum", p: "Serrer les genoux fait peu mal" },
          { id: "dou4", t: "Douleur à l'effort de 4/10 au maximum", p: "La douleur à l'effort a baissé", a: { m: "dou", max: 4 } }],
        exos: ["Serrage de ballon entre les genoux", "Pont avec ballon entre les genoux", "Dead bug", "Side plank sur genoux", "Vélo d'appartement", "Serrer le ballon entre les chevilles", "Serrer le ballon, jambes en l'air", "Adduction couché sur le côté, jambe du dessous", "Balancer la jambe sur le côté, face au mur", "Grands cercles de hanche, debout", "Genou qui s'ouvre, couché", "Marche couchée sur le dos", "Pont de hanche"] },
      { nom: "Renforcer les adducteurs", but: "Programme Copenhague progressif, gainage, contrôle sur une jambe.",
        obj: [
          { id: "add80", t: "Force des adducteurs : au moins 80 % du côté sain", p: "L'intérieur de ta cuisse a retrouvé 80 % de sa force", a: { m: "fAdd", lsi: 80 } }],
        exos: ["Planche Copenhague genou", "Copenhague dynamique genou", "Fente latérale", "Avion sur une jambe", "Pallof press", "La porte du saloon", "Ramener la jambe contre l'élastique, debout", "À genoux, les genoux glissent", "Lever les deux jambes sur le côté, ballon serré", "Fente, élastique au genou", "Squat sumo", "Fente latérale glissée", "Monter le genou contre l'élastique, debout", "Marche couchée, élastique aux pieds", "Abdos en diagonale, coude vers le genou", "Le couteau plié, ballon entre les genoux", "Tourner le buste contre l'élastique", "Ski de fond sur une jambe", "Bascule à quatre pattes, une jambe sur le côté", "Hanches d'un côté à l'autre, assis", "Genou au sol, le bassin glisse sur le côté", "Papillon assis, plantes de pieds collées", "La grenouille", "Fente basse, étirement du psoas", "Adduction couchée, cheville lestée", "Monter le genou sur une marche, cheville lestée", "Abdos en diagonale avec deux haltères"] },
      { nom: "Reprendre le sport", but: "Course, frappes, changements de direction, sur critères.",
        obj: [
          { id: "add90", t: "Force des adducteurs : au moins 90 % du côté sain", p: "L'intérieur de ta cuisse a retrouvé sa force", a: { m: "fAdd", lsi: 90 } },
          { id: "sport", t: "Sprints et frappes sans douleur", p: "Tu sprintes et frappes sans douleur" }],
        exos: ["Planche Copenhague", "Copenhague dynamique", "Bonds du patineur", "Fentes sautées", "Le pas du crabe", "L'arc tendu, bras et jambe à l'élastique", "Passe de l'intérieur du pied, sans ballon", "Grand pas de côté, freine et repousse", "Le squat du cosaque", "Fente latérale lestée", "Montées de genoux", "Pas croisés sur le côté", "Pas chassés réactifs", "Copenhague dynamique, descente en 4 secondes", "Grand pas de côté sur une marche", "Grand pas de côté avec une kettlebell", "Le squat du cosaque avec une kettlebell", "Genou au sol, le bassin glisse avec une kettlebell", "Passe de l'intérieur du pied, sur un coussin", "Passe de l'intérieur du pied, à l'élastique", "Ski de fond sur une marche", "Ski de fond avec deux haltères", "Tourner le buste assis, avec une kettlebell", "Le couteau plié avec deux haltères"] }
    ],
    alertes: ALERTES_HANCHE,
    src: ["weir15", "holmich", "haroy", "serner20", "thorborg23"]
  };

  /* ═══════════════════════ RACHIS ═══════════════════════ */
  var ALERTES_RACHIS = [
    "Troubles pour uriner ou aller à la selle, perte de sensibilité entre les cuisses ou autour de l'anus, faiblesse des deux jambes : syndrome de la queue de cheval, urgence chirurgicale.",
    "Faiblesse d'une jambe ou d'un bras qui s'aggrave : avis médical rapide.",
    "Fièvre, frissons, infection récente, immunité affaiblie : suspicion d'infection, avis médical.",
    "Antécédent de cancer, perte de poids inexpliquée, douleur la nuit qui ne cède pas au repos : avis médical.",
    "Traumatisme important, ou chute banale chez une personne ostéoporotique ou sous corticoïdes : suspicion de fracture, radiographie.",
    "Cou : maladresse des mains, marche instable, décharges dans le corps en penchant la tête (atteinte de la moelle), ou vertiges, troubles de la parole ou de la vue (atteinte vasculaire) : avis médical en urgence."
  ];
  P.dos = {
    nom: "Lombalgie commune", long: "Lombalgie commune, aiguë ou persistante", zone: "rachis",
    key: { m: "dou", l: "Douleur à l'effort" },
    mes: ["dou", "dsol", "sorensen", "plk", "sts30", "sane", "psfs"],
    ref: "Superman quadrupédique en gainage",
    notes: ["Explications rassurantes et reprise des activités : le repos au lit retarde la guérison. L'imagerie est inutile sans signe d'alerte.",
            "La plupart des lombalgies aiguës s'améliorent nettement en quelques semaines. Repérer tôt les freins à la récupération : peur du mouvement, découragement, problèmes au travail.",
            "Lombalgie persistante : exercice régulier, quel qu'il soit, et approche qui prend en compte le vécu de la douleur."],
    etapes: [
      { nom: "Rassurer et bouger", but: "Comprendre, rester actif, bouger le dos sans crainte.",
        obj: [
          { id: "alerte", t: "Signes d'alerte écartés", p: "Ton kiné a vérifié qu'il n'y a pas de signe inquiétant" },
          { id: "edu", t: "Le patient sait que bouger aide son dos", p: "Tu sais que bouger aide ton dos" },
          { id: "dou5", t: "Douleur à l'effort de 5/10 au maximum", p: "La douleur à l'effort a baissé", a: { m: "dou", max: 5 } }],
        exos: ["Respiration abdominale couché", "Genoux vers la poitrine couché", "Essuie-glace genoux pliés", "Chat-vache", "Bascule du bassin couché", "Extension couché sur les coudes", "Pont de hanche", "L'hélicoptère", "Jambes sur la chaise, dos au repos", "S'affaisser puis se redresser, assis", "Bascule du bassin sur un gros ballon", "Se pencher en avant, assis", "Genou qui s'ouvre, couché", "Marche couchée sur le dos", "À quatre pattes, une jambe s'allonge", "Position de l'enfant", "Rotation du tronc assis"] },
      { nom: "Renforcer et reprendre", but: "Gainage, force des jambes et du dos, gestes du quotidien.",
        obj: [
          { id: "dou3", t: "Douleur à l'effort de 3/10 au maximum", p: "Peu de douleur à l'effort", a: { m: "dou", max: 3 } },
          { id: "sor", t: "Test de Sorensen en hausse d'au moins 20 s", p: "Ton dos tient bien plus longtemps", a: { m: "sorensen", gain: 20 } }],
        exos: ["Superman quadrupédique en gainage", "Dead bug", "Curl-up de McGill", "Side plank sur genoux", "Charnière de hanche, fesses au mur", "Ramasser un objet en charnière de hanche", "Squat bilatéral", "Le métronome", "Extension debout, mains sur les reins", "Enroulement du dos, debout", "Enroulement du dos avec une charge", "Gainage frontal sur genoux", "Bear plank", "Plank — gainage avant-bras", "À quatre pattes, coude vers le genou", "Pont en marche", "Pallof press, un genou au sol"] },
      { nom: "Autonomie et charges", but: "Porter, soulever, sport et travail, programme à garder.",
        obj: [
          { id: "activ", t: "Activités et travail repris", p: "Tu as repris tes activités" },
          { id: "auto", t: "Programme d'exercices fait seul chaque semaine", p: "Tu fais ton programme seul" }],
        exos: ["Soulevé de terre avec deux sacs", "Marche du fermier sur place", "Pallof press", "Planche latérale complète", "Goblet squat", "Le bûcheron avec ballon", "Soulever une valise d'une main", "Plank — gainage avant-bras", "Planche, le bassin tourne", "Planche, le corps avance et recule", "Planche sur un gros ballon, petits cercles", "Buste dans le vide, tenu", "Toucher d'épaule en planche", "Good morning au bâton", "Marche avec une charge d'un seul côté"] }
    ],
    alertes: ALERTES_RACHIS,
    src: ["has19", "nice59", "foster18", "hayden21", "fernandez22"]
  };
  P.sciatique = {
    nom: "Sciatique (radiculalgie lombaire)", long: "Douleur qui descend dans la jambe par atteinte d'une racine nerveuse lombaire", zone: "rachis",
    key: { m: "djambe", l: "Douleur dans la jambe" },
    mes: ["djambe", "dou", "slr", "dsol", "sane", "psfs"],
    ref: "Glissement du nerf sciatique assis",
    notes: ["La plupart des sciatiques s'améliorent en quelques semaines à quelques mois sans chirurgie. Rester actif dans la limite de la douleur.",
            "Surveiller la force, la sensibilité et les réflexes à chaque séance : un déficit qui s'aggrave impose un avis rapide.",
            "Les positions et mouvements qui centralisent la douleur (elle remonte de la jambe vers le dos) sont un bon signe et un bon guide pour les exercices."],
    etapes: [
      { nom: "Calmer la jambe", but: "Positions qui soulagent, mouvements qui centralisent, glissements nerveux doux.",
        obj: [
          { id: "neuro", t: "Pas de déficit qui s'aggrave", p: "Ta force et ta sensibilité sont surveillées" },
          { id: "dj5", t: "Douleur dans la jambe de 5/10 au maximum", p: "La douleur dans la jambe a baissé", a: { m: "djambe", max: 5 } }],
        exos: ["Respiration abdominale couché", "Extension couché sur les coudes", "Genoux vers la poitrine couché", "Glissement du nerf sciatique assis", "Bascule du bassin couché", "Marche avec une charge d'un seul côté", "Glissement du bassin vers le mur", "Extension debout, mains sur les reins", "Jambes sur la chaise, dos au repos", "Genou qui s'ouvre, couché", "Marche couchée sur le dos"] },
      { nom: "Bouger et renforcer", but: "Retrouver la mobilité du dos et du nerf, gainage, marche.",
        obj: [
          { id: "dj2", t: "Douleur dans la jambe de 2/10 au maximum", p: "La jambe ne fait presque plus mal", a: { m: "djambe", max: 2 } },
          { id: "slr", t: "Jambe tendue levée en hausse d'au moins 20°", p: "Tu lèves ta jambe tendue bien plus haut", a: { m: "slr", gain: 20 } }],
        exos: ["Superman quadrupédique en gainage", "Dead bug", "Pont de hanche", "Chat-vache", "Charnière de hanche, fesses au mur", "Le métronome", "S'affaisser puis se redresser, assis", "Se pencher en avant, assis", "Enroulement du dos, debout", "Enroulement du dos avec une charge", "À quatre pattes, une jambe s'allonge", "Gainage frontal sur genoux", "Bear plank", "À quatre pattes, coude vers le genou", "Side plank sur genoux"] },
      { nom: "Reprendre les activités", but: "Porter, sport, travail.",
        obj: [
          { id: "neuro3", t: "Examen neurologique stable (force, sensibilité, réflexes)", p: "Ta force et ta sensibilité sont stables" },
          { id: "activ", t: "Activités et travail repris", p: "Tu as repris tes activités" }],
        exos: ["Ramasser un objet en charnière de hanche", "Soulevé de terre avec deux sacs", "Side plank sur genoux", "Squat bilatéral", "Pallof press", "Soulever une valise d'une main", "Plank — gainage avant-bras", "Pallof press, un genou au sol", "Planche, le bassin tourne", "Planche, le corps avance et recule", "Buste dans le vide, tenu", "Planche latérale complète"] }
    ],
    alertes: ALERTES_RACHIS,
    src: ["nice59", "has19", "deville", "long04"]
  };
  P.cervicalgie = {
    nom: "Cervicalgie", long: "Douleur du cou sans atteinte nerveuse", zone: "rachis",
    key: { m: "rotC", lsi: 1, l: "Symétrie de la rotation du cou" },
    mes: ["dou", "rotC", "dnfe", "sane", "psfs"],
    ref: "Endurance des fléchisseurs du cou",
    notes: ["Exercices du cou et du haut du dos, associés à la thérapie manuelle si besoin. Rester actif.",
            "Douleur après un accident de voiture : rassurer, reprise progressive, surveiller les freins à la récupération."],
    etapes: [
      { nom: "Bouger sans crainte", but: "Mobilité douce du cou, posture variée, explications.",
        obj: [
          { id: "alerte", t: "Signes d'alerte écartés", p: "Ton kiné a vérifié qu'il n'y a pas de signe inquiétant" },
          { id: "dou4", t: "Douleur de 4/10 au maximum", p: "La douleur a baissé", a: { m: "dou", max: 4 } }],
        exos: ["Rentrer le menton", "Rotation du cou", "Inclinaison du cou", "Haussement et enroulement des épaules", "Livre ouvert couché sur le côté", "La tortue"] },
      { nom: "Renforcer", but: "Muscles profonds du cou, haut du dos, omoplates.",
        obj: [
          { id: "dnfe", t: "Endurance des fléchisseurs du cou d'au moins 30 s", p: "Ton cou tient plus longtemps", a: { m: "dnfe", min: 30 } },
          { id: "rot", t: "Rotation du cou : au moins 90 % de l'autre côté", p: "Ton cou tourne presque autant des deux côtés", a: { m: "rotC", lsi: 90 } }],
        exos: ["Endurance des fléchisseurs du cou", "Contraction du cou contre la main", "Extension du cou à quatre pattes", "Serrage des omoplates", "Rowing un bras appui chaise", "Face pull à l'élastique"] },
      { nom: "Autonomie", but: "Programme d'entretien, travail sur écran organisé.",
        obj: [
          { id: "dou2", t: "Douleur de 2/10 au maximum", p: "Ta douleur est devenue légère", a: { m: "dou", max: 2 } },
          { id: "activ", t: "Activités et travail sans gêne importante", p: "Ton cou ne te gêne presque plus" }],
        exos: ["Élévation en Y", "Bras en arrière à plat ventre", "Tirage horizontal à l'élastique", "Le papillon", "La tortue"] }
    ],
    alertes: ALERTES_RACHIS,
    src: ["blanpied", "bier"]
  };
  P.nevralgie_cb = {
    nom: "Névralgie cervico-brachiale", long: "Douleur du cou qui descend dans le bras (radiculopathie cervicale)", zone: "rachis",
    key: { m: "dbras", l: "Douleur dans le bras" },
    mes: ["dbras", "dou", "rotC", "dnfe", "sane", "psfs"],
    ref: "Rentrer le menton",
    notes: ["La plupart s'améliorent en quelques semaines à quelques mois sans chirurgie.",
            "Surveiller la force, la sensibilité et les réflexes du bras : un déficit qui s'aggrave impose un avis rapide.",
            "Mouvements qui soulagent : rentrer le menton, bras posé sur la tête (signe de Bakody) pour certains patients."],
    etapes: [
      { nom: "Calmer le bras", but: "Positions qui soulagent, glissements nerveux doux, mobilité du cou sans pincer.",
        obj: [
          { id: "neuro", t: "Pas de déficit qui s'aggrave", p: "Ta force et ta sensibilité sont surveillées" },
          { id: "db5", t: "Douleur dans le bras de 5/10 au maximum", p: "La douleur dans le bras a baissé", a: { m: "dbras", max: 5 } }],
        exos: ["Rentrer le menton", "Glissement du nerf du bras", "Haussement et enroulement des épaules", "Livre ouvert couché sur le côté", "Respiration abdominale couché"] },
      { nom: "Renforcer", but: "Muscles profonds du cou, omoplates, haut du dos.",
        obj: [
          { id: "db2", t: "Douleur dans le bras de 2/10 au maximum", p: "Le bras ne fait presque plus mal", a: { m: "dbras", max: 2 } },
          { id: "dnfe", t: "Endurance des fléchisseurs du cou d'au moins 30 s", p: "Ton cou tient plus longtemps", a: { m: "dnfe", min: 30 } }],
        exos: ["Endurance des fléchisseurs du cou", "Contraction du cou contre la main", "Serrage des omoplates", "Rowing un bras appui chaise", "Rotation du cou", "La tortue"] },
      { nom: "Reprendre les activités", but: "Travail, port de charges, sport.",
        obj: [
          { id: "neuro3", t: "Examen neurologique stable (force, sensibilité, réflexes)", p: "Ta force et ta sensibilité sont stables" },
          { id: "db1", t: "Douleur dans le bras de 2/10 au maximum", p: "Le bras est presque indolore", a: { m: "dbras", max: 2 } },
          { id: "activ", t: "Activités reprises sans douleur dans le bras", p: "Tu as repris tes activités" }],
        exos: ["Face pull à l'élastique", "Élévation en Y", "Tirage horizontal à l'élastique", "Marche du fermier sur place", "Le papillon"] }
    ],
    alertes: ALERTES_RACHIS,
    src: ["blanpied", "wainner"]
  };

  /* Exercices déjà animés mais proposés dans aucun parcours, rangés par étape (accord de Yasser, 26/12) */
  var RANGES = {
    genou: [[], ["Squat élastique aux genoux", "Squat ballon bras tendus", "Fente arrière glissée", "Fente latérale glissée", "Position du skieur"], ["Fentes avant unilatérales", "Chaise contre le mur sur une jambe", "Fente arrière et montée de genou"]],
    tendino_rot: [[], ["Chaise contre le mur sur une jambe"], [], ["Sissy squat assisté", "Reverse Nordic"]],
    hanche: [["Donkey kick", "Fire hydrant"], ["Coquillage à l'élastique", "Abduction hanche debout", "Squat sumo", "Hip thrust épaules sur canapé", "Élévation du bassin sur une marche"], ["Hip thrust lesté", "Copenhague inversée (abducteurs)"]],
    coxarthrose: [[], ["Abduction hanche debout"], []],
    tendino_fess: [[], ["Hip thrust épaules sur canapé"], ["Hip thrust lesté"]]
  };
  Object.keys(RANGES).forEach(function (id) { RANGES[id].forEach(function (L, i) { L.forEach(function (n) { var x = P[id].etapes[i].exos; if (x.indexOf(n) < 0) x.push(n); }); }); });
  var ORDER = ["genou", "lca_op", "lca_cons", "menisectomie", "suture_men", "sfp", "tendino_rot", "gonarthrose", "ptg", "lcm",
               "cheville", "entorse", "instab", "achille", "rupt_achille", "aponev", "periostite", "fract_cheville",
               "epaule", "coiffe", "coiffe_op", "capsulite", "instab_ep", "stab_op", "pte", "fx_humerus", "tennis_elbow", "fx_poignet", "canal_carpien", "de_quervain",
               "hanche", "coxarthrose", "pth", "tendino_fess", "cfa", "pubalgie", "lesion_ischio",
               "dos", "sciatique", "cervicalgie", "nevralgie_cb", "hopital"];
  // Les questionnaires remplis par le patient (note globale, activités choisies) sont proposés dans tous les parcours
  // Tests de saut au téléphone : hauteur, réactivité et symétrie, dans les parcours qui reprennent les sauts
  var SAUTS = { lca_op: ["hopv", "rsi", "tcs"], lca_cons: ["hopv", "rsi", "tcs"], suture_men: ["hopv"], menisectomie: ["hopv", "rsi"], lcm: ["hopv", "rsi"],
                sfp: ["cmj"], tendino_rot: ["cmj", "hopv"], genou: ["cmj", "hopv"], cheville: ["hopv", "rsi"], entorse: ["hopv", "rsi"], instab: ["hopv", "rsi", "tcs"],
                achille: ["hopv", "rsi", "tcs"], rupt_achille: ["hopv", "rsi"], fract_cheville: ["hopv"], cfa: ["cmj"], pubalgie: ["cmj", "hopv"] };
  Object.keys(SAUTS).forEach(function (id) { if (P[id]) SAUTS[id].forEach(function (m) { if (P[id].mes.indexOf(m) < 0) P[id].mes.push(m); }); });
  ORDER.forEach(function (id) { ["sane", "psfs"].forEach(function (m) { if (P[id].mes.indexOf(m) < 0) P[id].mes.push(m); }); });
  /* Exercices déjà animés, repris ici parce qu'ils conviennent à la pathologie et à l'étape.
     Une liste par étape, ajoutée avant le renforcement lesté. */
  var REPRIS = {
    cervicalgie: [["Contraction du cou contre la main", "Contraction du cou en rotation contre la main", "Contraction du cou en inclinaison contre la main", "Serrage des omoplates", "S'affaisser puis se redresser, assis", "Rotation du tronc assis", "Chat-vache", "Enfiler l'aiguille", "Rotation thoracique à quatre pattes", "Étirement des pectoraux contre le mur", "L'ange au sol", "Position de l'enfant", "Respiration abdominale couché", "Regard fixe en tournant la tête", "Vélo d'appartement"],
      ["Contraction du cou en rotation contre la main", "Contraction du cou en inclinaison contre la main", "Tirage horizontal à l'élastique", "Pull-apart à l'élastique", "T au sol", "Wall slides", "Le W à l'élastique", "Bras tendus vers les hanches à l'élastique", "Ouvrir un bras puis l'autre à l'élastique", "Rotation externe à l'élastique", "Pompe au mur avec poussée des omoplates", "Pompe des omoplates sur les genoux", "Superman quadrupédique en gainage", "Bras en arrière à plat ventre", "Avant-bras qui montent sur le mur", "Marche en tournant la tête", "Tirage vertical", "Tirage horizontal à la poulie"],
      ["Endurance des fléchisseurs du cou", "Extension du cou à quatre pattes", "Face pull à l'élastique", "Haut les mains à l'élastique", "Haut les mains avec deux haltères", "L'oiseau, buste penché", "Rowing deux bras penché", "Rowing un bras à l'haltère", "Superman en Y et en W", "Développé épaules assis", "Diagonale vers le haut à l'élastique", "Démarrer la tondeuse à l'élastique", "La tondeuse avec une kettlebell", "Marche du fermier sur place", "Marche avec une charge d'un seul côté", "Pompes inclinées", "Bear plank", "Toucher l'épaule, genoux décollés", "Plank — gainage avant-bras", "Tirage inversé sous une table", "Le boxeur"]],
    nevralgie_cb: [["Serrage des omoplates", "La tortue", "S'affaisser puis se redresser, assis", "Glissement du nerf radial", "Glissements des tendons des doigts", "Rotation du tronc assis", "Chat-vache", "Position de l'enfant", "Vélo d'appartement"],
      ["Inclinaison du cou", "Contraction du cou en rotation contre la main", "Contraction du cou en inclinaison contre la main", "Extension du cou à quatre pattes", "Tirage horizontal à l'élastique", "Pull-apart à l'élastique", "T au sol", "Wall slides", "Le W à l'élastique", "Bras tendus vers les hanches à l'élastique", "Rotation externe à l'élastique", "Pompe au mur avec poussée des omoplates", "Superman quadrupédique en gainage", "Enfiler l'aiguille", "Rotation thoracique à quatre pattes", "Tension douce du nerf radial", "Serrer une balle", "Extension du poignet avec élastique", "Curl biceps à l'élastique", "Extension triceps à l'élastique"],
      ["Endurance des fléchisseurs du cou", "Bras en arrière à plat ventre", "Rowing deux bras penché", "Rowing un bras à l'haltère", "L'oiseau, buste penché", "Superman en Y et en W", "Haut les mains avec deux haltères", "Développé épaules assis", "Diagonale vers le haut à l'élastique", "Démarrer la tondeuse à l'élastique", "La tondeuse avec une kettlebell", "Curl marteau tempo lent", "Extension triceps au-dessus de la tête", "Marche avec une charge d'un seul côté", "Soulever une valise d'une main", "Ramasser un objet en charnière de hanche", "Pompes inclinées", "Bear plank", "Toucher l'épaule, genoux décollés", "Plank — gainage avant-bras", "Tirage vertical"]],
    tennis_elbow: [["Contraction de l'épaule contre le mur", "Pousser le dos de la main contre le mur", "Pompe au mur avec poussée des omoplates", "Wall slides", "Rentrer le menton", "Rotation du cou", "Livre ouvert couché sur le côté"],
      ["Étirement des extenseurs du poignet", "Serrer une balle", "Excentrique du poignet paume vers le haut", "Tension douce du nerf radial", "Rotation externe à l'élastique", "Rotation externe couché sur le côté", "Pas de côté, coude collé", "Le W à l'élastique", "Bras tendus vers les hanches à l'élastique", "Bras en arrière à plat ventre", "Élévation dans le plan de l'omoplate", "Curl biceps à l'élastique", "Extension triceps à l'élastique", "Pompes contre le mur"],
      ["Excentrique du poignet avec un haltère", "Excentrique du poignet paume en haut, avec un haltère", "Curl marteau tempo lent", "Curl biceps", "Extension triceps au-dessus de la tête", "Rowing un bras à l'haltère", "Tirage vertical", "Marche avec une charge d'un seul côté", "Soulever une valise d'une main", "Marche du fermier lourde", "Démarrer la tondeuse à l'élastique", "La tondeuse avec une kettlebell", "Rotation externe à 90° à l'élastique", "Haut les mains à l'élastique", "Diagonale vers le haut à l'élastique", "Diagonale vers le bas à l'élastique", "Petites rotations rapides à l'élastique", "Coups de poing alternés à l'élastique", "Dribbler contre le mur, bras levé", "Lancer de balle contre le mur", "Pompes sur genoux", "Balancer une kettlebell à deux mains", "Tirage inversé sous une table"]],
    periostite: [["Étirement du mollet contre le mur", "Pompe de cheville couché", "Fente de cheville au mur", "Genou devant les orteils, un genou au sol", "Pousser la pointe du pied dans l'élastique", "Mollet assis avec charge", "Pointes de pieds levées, dos au mur", "Écarter les pointes de pieds, élastique", "Serviette ramassée avec les orteils", "Élévation des talons", "Pont de hanche", "Clamshell", "Abduction hanche debout", "Unipodal yeux fermés"],
      ["Élévation du talon sur une jambe, avec un haltère", "Élévation du talon genou plié, avec une kettlebell", "Monter à deux pieds, redescendre sur un", "Talon tenu en l'air, une charge sur le genou", "Marche sur la pointe des pieds", "Marche genoux pliés, talons décollés", "Montée de marche, finis sur la pointe", "Montée de marche sur le côté", "Descente de marche", "Fente tenue, talon avant décollé", "Marche latérale élastique", "Pont fessier unilatéral", "Side plank sur genoux", "Soulevé de terre roumain unipodal", "Avion sur une jambe", "Unipodal sur coussin", "Le flamant rose", "Équilibre sur un pied, élastique au pied"],
      ["Rebonds rapides sur la pointe des pieds", "Rebonds rapides sur la pointe d'un pied", "Pas sautés, genou haut", "Course sur place, stop sur un pied", "Petits pas rapides sur la marche", "Sauts en croix sur une jambe", "Réception sur une jambe depuis la marche", "Saut sur une jambe, réception tenue", "Bonds du patineur", "Excentrique mollet sur marche", "Fente tenue, talon décollé, avec deux haltères", "Montée de marche, genou haut", "Squat bulgare"]],
    cheville: [["Étirement du mollet contre le mur", "Étirement du soléaire, genou plié", "Étirement de la voûte plantaire", "Rouler une balle sous le pied", "Genou devant les orteils, un genou au sol", "Pied court", "Yoga des orteils", "Serviette ramassée avec les orteils", "Pied vers soi à l'élastique", "Pousser la pointe du pied dans l'élastique", "Pousser le bord du pied contre le mur", "Relevé des orteils dos au mur", "Pointes de pieds tenues", "Mollet assis avec charge", "Tandem talon-pointe"],
      ["Élévation des talons genoux fléchis", "Élévation des talons sur une marche", "Monter à deux pieds, redescendre sur un", "Élévation du talon sur une jambe, avec un haltère", "Élévation du talon genou plié, avec une kettlebell", "Chaise contre le mur, talons levés", "Talons levés, ballon entre les chevilles", "Écarter les pointes de pieds, élastique", "Marche sur les talons", "Genou devant les orteils, avec une kettlebell", "Équilibre sur un pied, élastique au pied", "Kettlebell d'un côté à l'autre, sur un pied", "Ballon contre le mur, sur un pied", "Penché sur un pied, vise trois points", "Toucher en étoile unipodal", "Sur la marche, touche le sol autour", "Fente avant, pied sur un coussin", "Montée de marche, finis sur la pointe", "Step-up sur marche", "La statue de la liberté"],
      ["Rebonds rapides sur la pointe des pieds", "Rebonds rapides sur la pointe d'un pied", "Pas sautés, genou haut", "Corde à sauter imaginaire", "Sauts sur une jambe", "Sauts en croix sur une jambe", "Saut sur un pied, stabilise puis touche devant", "Saut sur le côté, réception tenue", "Saut en diagonale, réception tenue", "Sauts en zigzag sur une jambe", "Bonds du patineur", "Course sur place, stop sur un pied", "Petits pas rapides sur la marche", "Excentrique mollet sur marche", "Fente tenue, talon décollé, avec deux haltères", "Fente sur un coussin, avec deux haltères"]],
    fract_cheville: [["Pompe de cheville, jambes surélevées", "Pied court", "Yoga des orteils", "Serviette ramassée avec les orteils", "Étirement de la voûte plantaire", "Contraction du quadriceps couché", "Relevé de jambe tendue couché", "Pont de hanche", "Clamshell", "Abduction couché sur le côté"],
      ["Étirement du soléaire, genou plié", "Genou devant les orteils, un genou au sol", "Genou devant les orteils, avec une kettlebell", "Mollet assis avec charge", "Pointes de pieds tenues", "Relevé des orteils dos au mur", "Pied vers soi à l'élastique", "Talons levés, ballon entre les chevilles", "Monter à deux pieds, redescendre sur un", "Élévation du talon sur une jambe, genou plié", "Élévation des talons sur une marche", "Tandem talon-pointe", "Unipodal yeux fermés", "Équilibre sur un pied, élastique au pied", "Kettlebell d'un côté à l'autre, sur un pied", "Penché sur un pied, vise trois points", "Mini-squat", "Fente statique", "Descente de marche sur le côté", "Montée de marche, finis sur la pointe", "Marche latérale élastique"],
      ["Rebonds rapides sur la pointe des pieds", "Rebonds rapides sur la pointe d'un pied", "Pas sautés, genou haut", "Corde à sauter imaginaire", "Sauts latéraux par-dessus une ligne", "Saut sur le côté, réception tenue", "Course sur place, stop sur un pied", "Petits pas rapides sur la marche", "Toucher en étoile unipodal", "Fente avant, pied sur un coussin", "Fente sur un coussin, avec deux haltères", "Élévation du talon sur une jambe, avec un haltère", "Excentrique mollet sur marche", "Squat bulgare", "Bonds du patineur"]],
    rupt_achille: [["Contraction des fessiers couché", "Arc court du quadriceps sur un rouleau", "Extension de genou assis", "Montée de genou assis", "Serrage de ballon entre les genoux", "Coquillage à l'élastique", "Marche couchée sur le dos", "Dead bug", "Curl-up de McGill", "Side plank sur genoux"],
      ["Talons levés, ballon entre les chevilles", "Éversion à l'élastique", "Inversion à l'élastique", "Écarter les pointes de pieds, élastique", "Pied court", "Yoga des orteils", "Serviette ramassée avec les orteils", "Tandem talon-pointe", "Équilibre sur un pied, bras qui bougent", "Extension de genou assis à l'élastique", "Leg extension", "Leg curl assis", "Abduction hanche debout", "Pont fessier unilatéral"],
      ["Pousser la pointe du pied dans l'élastique", "Talon tenu en l'air, une charge sur le genou", "Pointe d'un pied tenue", "Élévation du talon genou plié, avec une kettlebell", "Chaise contre le mur, talons levés", "Pousser le mur sur la pointe d'un pied", "Montée de marche, finis sur la pointe", "Marche genoux pliés, talons décollés", "Mini-squat", "Squat bilatéral", "Step-up sur marche", "Fente statique", "Marche latérale élastique", "Unipodal yeux fermés", "Équilibre sur un pied, élastique au pied", "Kettlebell d'un côté à l'autre, sur un pied", "Ballon contre le mur, sur un pied", "Toucher en étoile unipodal"],
      ["Corde à sauter imaginaire", "Sauts en croix sur une jambe", "Saut sur le côté, réception tenue", "Course sur place, stop sur un pied", "Petits pas rapides sur la marche", "Bonds du patineur", "Excentrique mollet sur marche", "Fente tenue, talon décollé, avec deux haltères", "Élévation du talon sur une jambe, avec un haltère"]],
    coiffe_op: [["Serrer une balle", "Glissements des tendons des doigts", "Rentrer le menton", "Rotation du cou", "Inclinaison du cou"],
      ["Glisser la main sur le côté, sur la table", "Tourner le bras avec un bâton, couché", "Grimper avec la main sur le mur, de côté", "L'ange au sol", "Serrage des omoplates"],
      [],
      []],
    capsulite: [["Glisser la main sur le côté, sur la table", "Tourner le bras, coude sur la table", "Contraction de l'épaule contre le mur", "Serrage des omoplates", "Rentrer le menton", "Rotation du cou", "Respiration abdominale couché"],
      ["Tourner le bras, coude sur la table", "Tourner le bras avec un bâton, couché", "Reculer le bassin, mains sur la table", "Le grand cercle lent", "L'ange au sol", "Rotations couché, bras en croix", "L'horloge au mur", "À quatre pattes, la main glisse", "Livre ouvert couché sur le côté", "Étirement des pectoraux contre le mur", "Étirement du triceps, coude derrière la tête", "Position de l'enfant"],
      ["La serviette dans le dos", "Le bâton passe par-dessus la tête", "Rotation interne à l'élastique", "Rotation externe à 90° à l'élastique", "Tirage horizontal à l'élastique", "Bras tendus vers les hanches à l'élastique", "Diagonale vers le bas à l'élastique", "Haut les mains à l'élastique", "Le grand câlin à l'élastique", "Démarrer la tondeuse à l'élastique", "Élévation des bras en diagonale", "Élévation latérale", "Développé épaules assis", "Pompes contre le mur", "L'oiseau, buste penché"]],
    pte: [["Serrer une balle", "Glissements des tendons des doigts", "Rentrer le menton", "Rotation du cou", "Inclinaison du cou"],
      ["Serrage des omoplates", "Grimper avec la main sur le mur, de côté", "Rotation externe au bâton, coude au corps", "Tourner le bras, coude sur la table", "Pousser le coude contre le mur, sur le côté", "Wall slides", "Élévation des bras en diagonale"],
      ["Élévation latérale", "Développé épaules assis", "Tirage horizontal à l'élastique", "Rotation interne à l'élastique", "Rotation externe couché sur le côté", "Avant-bras qui montent sur le mur", "Pompe au mur avec poussée des omoplates", "Diagonale vers le haut à l'élastique", "Le grand câlin à l'élastique", "L'horloge au mur", "Bras levés avec élastique, dos appuyé", "Curl biceps à l'élastique", "Extension triceps à l'élastique"]],
    fx_humerus: [["Serrer une balle", "Glissements des tendons des doigts", "Rentrer le menton", "Rotation du cou", "Inclinaison du cou", "Serrage des omoplates"],
      ["Contraction de l'épaule contre le mur", "Wall slides", "Le mime contre la vitre", "L'ange au sol", "Tourner le bras avec un bâton, couché", "Glisser la main sur le côté, sur la table", "Pousser le dos de la main contre le mur", "Pousser le coude contre le mur, sur le côté", "Serrage des omoplates", "Élévation des bras en diagonale"],
      ["Rotation interne à l'élastique", "Rotation externe couché sur le côté", "Tirage horizontal à l'élastique", "Élévation frontale avec bouteilles", "Élévation latérale", "Développé épaules assis", "Bras en arrière à plat ventre", "Porté d'une bouteille bras tendu en l'air", "Avant-bras qui montent sur le mur", "Pompe au mur avec poussée des omoplates", "Diagonale vers le haut à l'élastique", "Haut les mains à l'élastique", "Le grand câlin à l'élastique", "L'horloge au mur", "La serviette dans le dos", "Curl biceps à l'élastique", "Extension triceps à l'élastique"]],
    hanche: [["Glissement de la jambe sur le côté, couché", "Bascule du bassin couché", "Abduction contre le mur, debout", "Serrage de ballon entre les genoux", "Genou qui s'ouvre, couché", "Papillon assis, plantes de pieds collées", "Hanches d'un côté à l'autre, assis", "Bascule à quatre pattes, une jambe sur le côté", "Balancer la jambe sur le côté, face au mur", "Grands cercles de hanche, debout", "Étirement des fessiers, cheville sur le genou", "Fente psoas dynamique", "Superman quadrupédique en gainage"],
      ["Monster walk", "Écart de hanche à l'élastique, sur un pied", "Ramener la jambe contre l'élastique, debout", "Monter le genou contre l'élastique, debout", "Ski de fond sur une jambe", "Pont avec ballon entre les genoux", "Step-up sur marche", "Fente statique", "Fente latérale glissée", "Charnière de hanche, fesses au mur", "Good morning debout", "Soulevé de terre roumain unipodal", "Équilibre unipodal", "Side plank sur genoux", "Dead bug", "La grenouille", "Genou au sol, le bassin glisse sur le côté"],
      ["Goblet squat", "Fente avec charge", "Montée de marche, genou haut", "Fentes en marchant, bras au ciel", "Soulevé de terre roumain avec charge", "Soulevé de terre sur une jambe, montée de genou", "Le squat du cosaque", "Le squat du cosaque avec une kettlebell", "Grand pas de côté, freine et repousse", "Grand pas de côté avec une kettlebell", "Ski de fond avec deux haltères", "Balancer une kettlebell à deux mains", "Planche Copenhague", "L'arc tendu, bras et jambe à l'élastique", "Bonds du patineur"]],
    coxarthrose: [["Contraction des fessiers couché", "Montée de genou assis", "Extension de genou assis", "Abduction contre le mur, debout", "Serrage de ballon entre les genoux", "Mini-squat", "Élévation des talons", "Genou qui s'ouvre, couché", "Genoux vers la poitrine couché", "Papillon assis, plantes de pieds collées", "Hanches d'un côté à l'autre, assis", "Bascule à quatre pattes, une jambe sur le côté", "Balancer la jambe sur le côté, face au mur", "Grands cercles de hanche, debout", "Fente psoas dynamique", "Étirement des fessiers, cheville sur le genou"],
      ["Abduction couché sur le côté", "Coquillage à l'élastique", "Pont avec ballon entre les genoux", "Hip thrust épaules sur canapé", "Squat ballon dans le dos contre le mur", "Assis-debout, un pied devant l'autre", "Fente statique", "Fente latérale glissée", "Fente arrière glissée", "Extension de genou assis à l'élastique", "Écart de hanche à l'élastique, sur un pied", "Ramener la jambe contre l'élastique, debout", "Monter le genou contre l'élastique, debout", "Charnière de hanche, fesses au mur", "Marche arrière", "Tandem talon-pointe", "Unipodal yeux fermés", "Genou au sol, le bassin glisse sur le côté"],
      ["Hip thrust lesté", "Montée de marche, genou haut", "Fentes en marchant, bras au ciel", "Monster walk", "Ski de fond sur une jambe", "Grand pas de côté, freine et repousse", "Soulevé de terre avec deux sacs", "Marche du fermier sur place", "Marche avec une charge d'un seul côté", "Unipodal sur coussin"]],
    pth: [["Contraction du quadriceps couché", "Arc court du quadriceps sur un rouleau", "Extension de genou assis", "Élévation des talons", "Abduction contre le mur, debout", "Abduction hanche debout", "Bascule du bassin couché", "Bascule d'un pied à l'autre"],
      ["Abduction hanche debout", "Mini-squat", "Squat ballon dans le dos contre le mur", "Extension de genou assis à l'élastique", "Pont fessier unilatéral", "Pont en marche", "Descente de marche", "Marche arrière", "Écart de hanche à l'élastique, sur un pied", "Élévation des talons unipodale", "Équilibre unipodal", "Tandem talon-pointe", "Fente statique"],
      ["Clamshell", "Coquillage à l'élastique", "Hip thrust épaules sur canapé", "Hip thrust lesté", "Écart de hanche à l'élastique, sur un pied", "Monter le genou contre l'élastique, debout", "Goblet squat", "Montée de marche avec charge", "Montée de marche, genou haut", "Fente latérale glissée", "Monster walk", "Le pas du crabe", "Ski de fond sur une jambe", "Charnière de hanche, fesses au mur", "Soulevé de terre avec deux sacs", "Marche du fermier sur place", "Unipodal yeux fermés", "Unipodal sur coussin"]],
    tendino_fess: [["Glissement de la jambe sur le côté, couché", "Bascule du bassin couché", "Genou qui s'ouvre, couché", "Marche couchée sur le dos", "Extension de genou assis", "Assis-debout de chaise", "Mini-squat", "Élévation des talons"],
      ["Abduction hanche debout", "Écart de hanche à l'élastique, sur un pied", "Fente latérale glissée", "Fente arrière glissée", "Monster walk", "Squat élastique aux genoux", "Squat ballon dans le dos contre le mur", "Assis-debout, un pied devant l'autre", "Mini-squat sur une jambe, tenu", "Pont en marche", "Fente statique", "Montée de marche, genou haut", "Charnière de hanche, fesses au mur", "Good morning debout"],
      ["Goblet squat", "Fente arrière", "Montée de marche avec charge", "Squat sur une jambe vers la chaise", "Soulevé de terre roumain avec charge", "Soulevé de terre roumain unipodal", "Soulevé de terre sur une jambe, montée de genou", "Grand pas de côté, freine et repousse", "Grand pas de côté avec une kettlebell", "Ski de fond sur une jambe", "Fentes en marchant, bras au ciel", "Petits sauts sur place", "Pas sautés, genou haut", "Bonds du patineur"]],
    cfa: [["Bascule du bassin couché", "Genou qui s'ouvre, couché", "Marche couchée sur le dos", "Curl-up de McGill", "Superman quadrupédique en gainage", "Donkey kick", "Abduction couché sur le côté", "Abduction contre le mur, debout", "Serrage de ballon entre les genoux", "Équilibre unipodal", "Balancer la jambe sur le côté, face au mur"],
      ["Hip thrust épaules sur canapé", "Pont avec ballon entre les genoux", "Coquillage à l'élastique", "Marche latérale élastique", "Monster walk", "Écart de hanche à l'élastique, sur un pied", "Ramener la jambe contre l'élastique, debout", "Monter le genou contre l'élastique, debout", "Copenhague dynamique genou", "Step-up sur marche", "Fente statique", "Soulevé de terre roumain unipodal", "Soulevé de terre roumain avec charge", "Superman bras-jambe opposés", "Plank — gainage avant-bras", "Pallof press", "La marche du mannequin", "Toucher en étoile unipodal"],
      ["Copenhague dynamique", "Copenhague inversée (abducteurs)", "Hip thrust lesté", "Montée de marche avec charge", "Soulevé de terre sur une jambe, montée de genou", "Grand pas de côté, freine et repousse", "Grand pas de côté avec une kettlebell", "Ski de fond avec deux haltères", "Balancer une kettlebell à deux mains", "L'arc tendu, bras et jambe à l'élastique", "Passe de l'intérieur du pied, à l'élastique", "Pas sautés, genou haut", "Sauts latéraux par-dessus une ligne", "Saut sur une jambe, réception tenue", "Course sur place, stop sur un pied"]],
    sciatique: [["Essuie-glace genoux pliés", "Vélo d'appartement", "Bascule du bassin sur un gros ballon"],
      ["Pont en marche", "Superman bras-jambe opposés", "Curl-up de McGill", "Assis-debout de chaise", "Good morning debout", "Rotation thoracique à quatre pattes", "Livre ouvert couché sur le côté", "Glissement du nerf sciatique assis"],
      ["Goblet squat", "Fente arrière", "Step-up sur marche", "Soulevé de terre roumain avec charge", "Rowing deux bras penché", "Marche du fermier sur place", "Marche avec une charge d'un seul côté", "Superman bras-jambe opposés"]],
    lcm: [["Arc court du quadriceps sur un rouleau", "Extension passive talon sur un rouleau", "Genoux tendus contre un ballon", "Glissement du pied sur le mur, couché", "Flexion du genou, pied sur une chaise", "Jambe tendue par-dessus un objet, assis", "Contraction des ischios talon au sol", "Squat ballon dans le dos contre le mur"],
      ["Goblet squat", "Montée de marche avec charge", "Descente de marche", "Extension de genou assis à l'élastique", "Presse à cuisses", "Leg curl assis", "Pont fessier unilatéral", "Pont ischio-jambiers talons sur chaise", "Soulevé de terre roumain unipodal", "Élévation des talons unipodale", "Équilibre sur un pied, bras qui bougent", "Toucher en étoile unipodal"],
      ["Fente avant freinée", "Squat du patineur", "Copenhague dynamique genou", "Saut avec un quart de tour", "Saut en diagonale, réception tenue", "Sauts en zigzag sur une jambe", "Sauts en croix sur une jambe", "Course sur place, stop sur un pied", "Montée de marche, genou haut"]],
    ptg: [["Genoux tendus contre un ballon", "Extension terminale du genou", "Contraction des ischios talon au sol", "Contraction des fessiers couché", "Abduction couché sur le côté", "Mini-squat", "Bascule d'un pied à l'autre"],
      ["Extension de genou assis à l'élastique", "Assis-debout, un pied devant l'autre", "Squat bilatéral", "Chaise contre le mur", "Montée de marche sur le côté", "Fente latérale glissée", "Leg curl assis", "Pont fessier unilatéral", "Abduction hanche debout", "Élévation des talons unipodale", "Unipodal yeux fermés"],
      ["Montée de marche sur le côté", "Fente statique", "Traîneau tiré en marche arrière", "Monster walk", "Squat sumo", "Soulevé de terre avec deux sacs", "Marche du fermier sur place", "Marche en tournant la tête"]]
  };
  Object.keys(REPRIS).forEach(function (id) {
    REPRIS[id].forEach(function (l, i) { var e = P[id].etapes[i]; l.forEach(function (x) { if (e.exos.indexOf(x) < 0) e.exos.push(x); }); });
  });
  /* Renforcement exigeant (lesté, excentrique lent, pliométrie) : ajouté à l'avant-dernière et à la dernière étape.
     Les parcours « arthrose, prothèse, fracture » reçoivent la version lestée sans pliométrie ni excentriques extrêmes. */
  var RENFO = {
    genou: { force: ["Squat bulgare lesté", "Squat bulgare, descente en 4 secondes", "Descente de marche lestée, en 4 secondes", "Fente avant lestée, descente en 4 secondes", "Chaise contre le mur lestée", "Soulevé de terre roumain unipodal lesté", "Pont des ischios sur une jambe, talon sur la chaise", "Leg curl serviette, retour en 5 secondes", "Rotation de hanche vers l'extérieur à l'élastique, assis", "Nordic curl complet", "Leg extension à une jambe, descente en 4 secondes", "Presse à une jambe, descente en 4 secondes", "Leg curl assis, retour en 4 secondes", "Squat à la barre, descente en 3 secondes", "Copenhague dynamique, descente en 4 secondes"],
             sport: ["Squat sur une jambe complet (pistol)", "Reverse Nordic, descente en 5 secondes", "Squat sauté", "Saut en contrebas puis rebond (drop jump)", "Sauts répétés sur une jambe (pogo)"] },
    cheville: { force: ["Élévation du talon lestée sur une marche", "Mollet assis lourd, descente en 3 secondes", "Éversion à l'élastique, retour en 4 secondes", "Inversion à l'élastique, retour en 4 secondes", "Marche sur la pointe des pieds lestée", "Marche sur les talons lestée", "Squat bulgare lesté"],
                sport: ["Sauts répétés sur une jambe (pogo)", "Corde à sauter sur une jambe", "Saut en contrebas puis rebond (drop jump)", "Squat sauté"] },
    epaule: { force: ["Rotation externe couché sur le côté, retour en 4 secondes", "Rotation interne à l'élastique, retour en 4 secondes", "Rotation externe à 90°, retour en 4 secondes", "Y-T-W lestés à plat ventre", "Développé épaules, descente en 4 secondes", "Élévation latérale, descente en 4 secondes", "Pompes, descente en 4 secondes", "Tirage inversé, descente en 4 secondes", "Dips sur chaise, descente en 4 secondes", "Marche avec une charge au-dessus de la tête"],
              sport: ["Pompes plyométriques"] },
    hanche: { force: ["Hip thrust sur une jambe", "Abduction debout, retour en 4 secondes", "Adduction couché sur le côté, jambe du dessous", "Rotation de hanche vers l'extérieur à l'élastique, assis", "Rotation de hanche vers l'intérieur à l'élastique, assis", "Fente latérale lestée", "Squat sumo lesté", "Planche latérale avec levée de la jambe", "Soulevé de terre roumain unipodal lesté", "Squat bulgare lesté", "Copenhague dynamique, descente en 4 secondes"],
              sport: ["Squat sauté", "Saut en contrebas puis rebond (drop jump)"] },
    rachis: { force: ["Soulevé de terre avec deux sacs, descente en 4 secondes", "Extension lombaire lestée au sol", "Dead bug lesté", "Planche latérale avec descentes du bassin", "Planche sur les mains, levée de jambe", "Hip thrust sur une jambe", "Roulette abdominale avec une serviette", "Y-T-W lestés à plat ventre", "Tirage inversé, descente en 4 secondes"], sport: [] },
    cou: { force: ["Y-T-W lestés à plat ventre", "Tirage inversé, descente en 4 secondes", "Rotation externe couché sur le côté, retour en 4 secondes", "Planche sur les mains, levée de jambe", "Élévation latérale, descente en 4 secondes"], sport: [] }
  };
  var DOUX = ["gonarthrose", "ptg", "coxarthrose", "pth", "pte", "fx_humerus", "capsulite"];
  var EXTREME = ["Nordic curl complet", "Reverse Nordic, descente en 5 secondes", "Squat sur une jambe complet (pistol)", "Copenhague dynamique, descente en 4 secondes", "Roulette abdominale avec une serviette", "Squat à la barre, descente en 3 secondes", "Marche avec une charge au-dessus de la tête", "Dips sur chaise, descente en 4 secondes", "Rotation externe à 90°, retour en 4 secondes"];
  // Pas de charge à l'avant-dernière étape quand la cicatrisation ou l'amplitude passe avant
  var SANS_AVANT = ["pth", "ptg", "pte", "fx_humerus", "capsulite"];
  // Douleur latérale de hanche : rien couché sur le côté douloureux, la position comprime le tendon
  var PAS = { tendino_fess: ["Adduction couché sur le côté, jambe du dessous"] };
  ORDER.forEach(function (id) {
    var p = P[id], z = p.zone === "rachis" && /cervic|nevralgie/.test(id) ? "cou" : p.zone, R = RENFO[z]; if (!R || p.sansRenfo) return;   // sansRenfo : le parcours a déjà sa propre charge
   
    var doux = DOUX.indexOf(id) >= 0, n = p.etapes.length;
    var force = R.force.filter(function (x) { return (!doux || EXTREME.indexOf(x) < 0) && (PAS[id] || []).indexOf(x) < 0; }), sport = doux ? [] : R.sport;
    var put = function (e, list) { list.forEach(function (x) { if (e.exos.indexOf(x) < 0) e.exos.push(x); }); };
    put(p.etapes[n - 1], force.concat(sport));
    if (n >= 3 && SANS_AVANT.indexOf(id) < 0) put(p.etapes[n - 2], force.slice(0, 5));
  });
  // Réception sur signal (jambe annoncée pendant le saut) : dernière étape des parcours sportifs du genou, de la cheville et de la hanche
  ["genou", "lca_op", "lca_cons", "menisectomie", "suture_men", "lcm", "sfp", "cheville", "entorse", "instab", "achille", "cfa", "pubalgie"].forEach(function (id) {
    var e = P[id] && P[id].etapes[P[id].etapes.length - 1]; if (e && e.exos.indexOf("Réception sur signal") < 0) e.exos.push("Réception sur signal");
  });
  // Pas réactifs aux flèches (sans matériel) : étape d'équilibre et de contrôle des parcours cheville et genou
  [["entorse", 1], ["instab", 0], ["cheville", 1], ["lca_cons", 2], ["lca_op", 2], ["lcm", 1], ["genou", 1]].forEach(function (x) {
    var e = P[x[0]] && P[x[0]].etapes[x[1]]; if (e && e.exos.indexOf("Pas réactifs aux flèches") < 0) e.exos.push("Pas réactifs aux flèches");
  });
  // Tendinopathie rotulienne : contractions statiques lourdes dès la première étape
  if (P.tendino_rot.etapes[0].exos.indexOf("Spanish squat tenu lourd") < 0) P.tendino_rot.etapes[0].exos.unshift("Spanish squat tenu lourd");
  var ZONES = [["genou", "Genou"], ["cheville", "Cheville et pied"], ["epaule", "Épaule"], ["coude", "Coude"], ["poignet", "Poignet et main"], ["hanche", "Hanche"], ["rachis", "Dos et cou"], ["hopital", "Hôpital"]];

  /* ════════ Calculs ════════ */
  function num(v) { if (v == null || v === "") return null; var n = +String(v).replace(",", "."); return isFinite(n) ? n : null; }
  // Valeur retenue d'une mesure : meilleur des essais (ou plus petit si « plus petit = mieux »)
  function best(mid, arr) {
    if (!Array.isArray(arr)) return num(arr);
    var v = arr.map(num).filter(function (x) { return x != null; });
    if (!v.length) return null;
    return M[mid] && M[mid].lo ? Math.min.apply(null, v) : Math.max.apply(null, v);
  }
  function val(b, mid, side) { var r = b && b.m && b.m[mid]; if (!r) return null; return best(mid, side === "s" ? r.s : r.a); }
  function lsi(b, mid) {
    var a = val(b, mid, "a"), s = val(b, mid, "s");
    if (a == null || s == null || !s) return null;
    if (!a) return M[mid] && M[mid].lo ? null : 0;   // 0 kg : 0 % (pas de contraction) ; un temps nul n'a pas de sens
    return Math.round((M[mid] && M[mid].lo ? s / a : a / s) * 100);
  }
  // Dernière valeur connue d'une mesure dans l'historique des bilans (plus récent en premier)
  function lastWith(bilans, mid) { for (var i = 0; i < bilans.length; i++) if (val(bilans[i], mid, "a") != null) return bilans[i]; return null; }
  function firstWith(bilans, mid) { for (var i = bilans.length - 1; i >= 0; i--) if (val(bilans[i], mid, "a") != null) return bilans[i]; return null; }
  function days(from) { if (!from) return null; var p = String(from).split("-"); return Math.floor((Date.now() - new Date(+p[0], +p[1] - 1, +p[2]).getTime()) / 86400000); }

  var HOPN = { hop1: "saut simple", hop3: "triple saut", hop6: "6 m" };
  /* Évalue un objectif calculé : { ok: true/false/null (pas de mesure), v: texte de la valeur } */
  function evalObj(a, ctx) {
    if (!a) return null;
    var B = ctx.bilans || [];
    if (a.j != null) { var d = days(ctx.date0); return d == null ? { ok: null, v: "date à renseigner" } : d < 0 ? { ok: false, v: "date dans le futur" } : { ok: d >= a.j, v: Math.floor(d / 7) + " sem." }; }
    if (a.dou != null) {
      var ss = (ctx.seances || []).filter(function (s) { return s.dou != null && s.dou !== ""; }).slice(0, 3);
      if (ss.length < 2) return { ok: null, v: "2 séances à noter" };
      var mx = Math.max.apply(null, ss.map(function (s) { return +s.dou; }));
      return { ok: mx <= a.dou, v: "max " + mx + "/10" };
    }
    if (a.hops != null) {
      // need : tests exigés (batterie complète) ; sinon, tous ceux qui sont mesurés. Un test sous le seuil suffit à ne pas valider ;
      // un test exigé jamais mesuré empêche de valider (pas de retour au sport sur un seul saut quand le parcours en demande trois).
      var b0 = B[0] ? B : [], need = a.need || [], got = [], miss = [];
      (need.length ? need : ["hop1", "hop3", "hop6"]).forEach(function (h) {
        var bb = lastWith(b0, h), l = bb ? lsi(bb, h) : null;
        if (l != null) got.push(l); else if (need.length) miss.push(HOPN[h] || h);
      });
      var mn = got.length ? Math.min.apply(null, got) : null;
      if (mn != null && mn < a.hops) return { ok: false, v: mn + " %" };
      if (miss.length) return { ok: null, v: "à mesurer : " + miss.join(", ") };
      if (mn == null) return { ok: null, v: "à mesurer" };
      return { ok: true, v: mn + " %" };
    }
    var b = lastWith(B, a.m); if (!b) return { ok: null, v: "à mesurer" };
    var va = val(b, a.m, "a"), vs = val(b, a.m, "s"), u = M[a.m] && M[a.m].u ? M[a.m].u : "", sp = u === "°" ? "" : " ";
    if (a.lsi != null) { var l = lsi(b, a.m); return l == null ? { ok: null, v: "côté sain à mesurer" } : { ok: l >= a.lsi, v: l + " %" }; }
    if (a.def != null) { var ref = vs != null ? vs : 0, df = Math.max(0, ref - va); return { ok: df <= a.def, v: "déficit " + fmt(df) + "°" }; }
    if (a.diff != null) { if (vs == null) return { ok: null, v: "côté sain à mesurer" }; var dd = Math.abs(va - vs); return { ok: dd <= a.diff, v: "écart " + fmt(dd) + sp + u }; }
    if (a.gain != null) {
      var f = firstWith(B, a.m); if (!f || f === b) return { ok: null, v: "2 bilans nécessaires" };
      var g = val(b, a.m, "a") - val(f, a.m, "a"); if (M[a.m].lo) g = -g;
      return { ok: g >= a.gain, v: (g >= 0 ? "+" : "") + fmt(g) + sp + u };
    }
    if (a.min != null) return { ok: va >= a.min, v: fmt(va) + sp + u };
    if (a.max != null) {
      if (M[a.m].ch) return { ok: va <= a.max, v: M[a.m].ch[va] || "" };
      return { ok: va <= a.max, v: fmt(va) + sp + u };
    }
    return null;
  }
  function fmt(n) { if (n == null) return "–"; var r = Math.abs(n) < 10 ? Math.round(n * 100) / 100 : Math.round(n * 10) / 10; return String(r).replace(".", ","); }

  // Exercices proposés pour une étape, en tenant compte des options du patient
  function exos(pid, i, opts) {
    var p = P[pid], e = p && p.etapes[i]; if (!e) return [];
    opts = opts || {};
    return e.exos.filter(function (x) {
      if (typeof x === "string") return true;
      if (x.sauf) return !Object.keys(x.sauf).some(function (k) { return opts[k] === x.sauf[k]; });
      return true;
    }).map(function (x) { return typeof x === "string" ? x : x.n; });
  }

  /* ════════ Guide d'orientation : genou sans diagnostic ════════
     Le kiné coche ce qu'il observe ; le guide propose des pistes classées, avec leurs raisons.
     C'est une aide au raisonnement, pas un diagnostic. */
  var GUIDE = {
    alertes: [
      { id: "ottawa", t: "Traumatisme récent + au moins un critère d'Ottawa : 55 ans ou plus, douleur isolée de la rotule, douleur de la tête du péroné, flexion impossible à 90°, incapable de faire 4 pas", d: "Radiographie avant de poursuivre (règle d'Ottawa du genou).", s: "stiell" },
      { id: "infect", t: "Genou chaud, rouge, gonflé avec fièvre", d: "Suspicion d'arthrite septique : avis médical le jour même." },
      { id: "tvp", t: "Mollet douloureux, gonflé ou chaud", d: "Suspicion de phlébite : avis médical rapide." },
      { id: "blocage", t: "Blocage vrai : extension impossible", d: "Avis orthopédique rapide (anse de seau méniscale possible)." },
      { id: "nuit", t: "Douleur nocturne non mécanique, perte de poids, antécédent de cancer", d: "Avis médical." },
      { id: "enfant", t: "Enfant ou adolescent avec boiterie et douleur du genou", d: "Penser à la hanche (épiphysiolyse) : examen de la hanche et avis médical." }
    ],
    q: [
      { id: "trauma", t: "Début", ch: [["pivot", "Traumatisme en pivot ou réception de saut"], ["choc", "Choc direct ou valgus forcé"], ["progressif", "Progressif, sans traumatisme"]] },
      { id: "age", t: "Âge", ch: [["jeune", "Moins de 30 ans"], ["moyen", "30 à 44 ans"], ["45", "45 ans ou plus"]] },
      { id: "zone", t: "Où est la douleur", ch: [["ant", "Autour ou derrière la rotule"], ["pointe", "Sous la pointe de la rotule"], ["int", "Interligne interne"], ["ext", "Interligne externe"], ["lli", "Face interne, au-dessus ou sous l'interligne"], ["diffuse", "Diffuse"]] },
      { id: "signes", t: "Ce que le patient décrit", multi: 1, ch: [["pop", "Craquement entendu ou ressenti"], ["hemar", "Gonflement dans les 2 heures"], ["gonfl", "Gonflement plus tardif ou intermittent"], ["dero", "Dérobements"], ["accroch", "Accrochages, sensation de blocage passager"], ["escaliers", "Douleur aux escaliers, au squat, assis longtemps"], ["saut", "Douleur aux sauts et à l'impulsion"], ["raideur", "Raideur matinale de 30 min au maximum"], ["effort", "Douleur liée à l'activité"]] },
      { id: "tests", t: "Tests positifs", multi: 1, ch: [["lachman", "Lachman"], ["pivotshift", "Pivot shift"], ["valgus", "Douleur ou laxité en valgus à 30°"], ["interligne", "Douleur à la palpation de l'interligne"], ["mcmurray", "McMurray ou Thessaly"], ["tendon", "Palpation douloureuse du tendon rotulien"], ["declive", "Squat déclive douloureux au tendon"], ["crepit", "Crépitements"]] }
    ]
  };
  /* Description des tests cliniques (appui long dans le guide) */
  var TESTS = {
    lachman: { n: "Test de Lachman", how: "Patient sur le dos, genou fléchi à 20-30°. Une main stabilise la cuisse, l'autre tire le haut du tibia vers l'avant. Comparer au côté sain.",
      pos: "Translation antérieure du tibia plus grande que du côté sain, avec un arrêt mou ou absent.", neg: "Translation symétrique avec un arrêt dur.",
      val: "Test clinique le plus sensible de la rupture du LCA (sensibilité de l'ordre de 85 %, spécificité de l'ordre de 94 %). Moins fiable sur un genou très gonflé ou douloureux : le refaire à distance.", src: "benj" },
    pivotshift: { n: "Pivot shift (ressaut rotatoire)", how: "Patient sur le dos, genou en extension. Rotation interne du tibia et contrainte en valgus, puis flexion progressive du genou.",
      pos: "Ressaut perçu vers 20 à 40° de flexion : le tibia subluxé se réduit.", neg: "Aucun ressaut.",
      val: "Très spécifique (de l'ordre de 98 %) mais peu sensible chez le patient éveillé (de l'ordre de 24 %) : positif, il confirme presque ; négatif, il n'exclut rien (défense musculaire).", src: "benj" },
    valgus: { n: "Contrainte en valgus à 30°", how: "Patient sur le dos, genou fléchi à 30°. Une main à la face externe du genou, l'autre pousse la cheville vers l'extérieur. Refaire genou en extension complète.",
      pos: "Douleur sur le trajet du ligament latéral interne et/ou bâillement interne plus grand que du côté sain.", neg: "Ni douleur ni laxité.",
      val: "Grade 1 : douleur sans laxité. Grade 2 : laxité avec un arrêt. Grade 3 : laxité sans arrêt net. Laxité aussi en extension complète : penser à une lésion associée (LCA, point d'angle postéro-interne).", src: "logLig" },
    interligne: { n: "Palpation de l'interligne", how: "Genou fléchi à 90°, palper l'interligne articulaire interne puis externe, d'avant en arrière.",
      pos: "Douleur qui reproduit la douleur du patient sur l'interligne.", neg: "Palpation indolore.",
      val: "Assez sensible pour une lésion méniscale mais peu spécifique (arthrose, ligament latéral interne). Utile en association avec l'interrogatoire et les autres tests.", src: "decary" },
    mcmurray: { n: "McMurray ou Thessaly", how: "McMurray : genou en flexion maximale, rotation du tibia (externe pour le ménisque interne, interne pour l'externe), puis extension progressive. Thessaly : debout sur la jambe atteinte, genou fléchi à 20°, le patient tourne le corps trois fois de chaque côté, mains tenues par le kiné.",
      pos: "Claquement douloureux, douleur de l'interligne, sensation d'accrochage ou de blocage.", neg: "Ni douleur de l'interligne ni accrochage.",
      val: "Valeur modeste quand le test est utilisé seul. L'association d'éléments de l'histoire (torsion, accrochages, gonflement retardé) et de plusieurs signes d'examen est plus informative.", src: "decary" },
    tendon: { n: "Palpation du tendon rotulien", how: "Genou en extension, quadriceps relâché. Palper le tendon rotulien, surtout au bord inférieur de la rotule.",
      pos: "Douleur localisée qui reproduit la douleur habituelle du patient.", neg: "Palpation indolore.",
      val: "Sensible mais peu spécifique : la palpation est souvent sensible chez des sportifs sans douleur. À associer à une douleur liée à la charge (sauts, impulsion).", src: "malliaras" },
    declive: { n: "Squat déclive sur une jambe", how: "Debout sur la jambe atteinte sur un plan incliné à 25°, descendre en squat jusqu'à environ 60° de flexion.",
      pos: "Douleur localisée au tendon rotulien, sous la pointe de la rotule.", neg: "Pas de douleur au tendon.",
      val: "Test de charge du tendon. Sert aussi à suivre l'évolution : noter la douleur de 0 à 10 à chaque bilan.", src: "malliaras" },
    crepit: { n: "Crépitements", how: "Palper le genou pendant la flexion-extension active ou passive.",
      pos: "Crépitations ou craquements palpables.", neg: "Mouvement fluide, sans crépitation.",
      val: "Signe d'appoint de l'arthrose, à associer à l'âge, à la douleur liée à l'activité et à la raideur matinale courte. Peu spécifique isolé.", src: "nice" },
    /* cheville et pied */
    thompson: { n: "Test de Thompson", how: "Patient à plat ventre, pieds dans le vide. Presser franchement le mollet.",
      pos: "Le pied ne part pas en flexion plantaire quand on presse le mollet.", neg: "Le pied part en flexion plantaire.",
      val: "Très fiable pour la rupture complète (sensibilité de l'ordre de 96 %). À associer à l'angle de repos (pied qui pend plus que l'autre, genou fléchi à 90°) et à la palpation d'une encoche dans le tendon.", src: "maffulli" },
    tiroir: { n: "Tiroir antérieur de la cheville", how: "Patient assis ou sur le dos, cheville en légère flexion plantaire. Une main stabilise le bas du tibia, l'autre tire le talon vers l'avant. Comparer au côté sain.",
      pos: "Avancée du pied plus grande que du côté sain, arrêt mou, parfois une fossette sous la malléole externe.", neg: "Avancée symétrique, arrêt ferme.",
      val: "Plus fiable 4 à 5 jours après l'entorse, quand le gonflement a diminué : douleur du ligament talo-fibulaire antérieur, hématome et tiroir positif rendent une rupture ligamentaire très probable.", src: "croy" },
    tilt: { n: "Bâillement en varus (talar tilt)", how: "Cheville en position neutre. Une main stabilise le tibia, l'autre bascule le talon vers l'intérieur.",
      pos: "Bâillement externe plus grand que du côté sain.", neg: "Bâillement symétrique.",
      val: "Évoque une atteinte associée du ligament calcanéo-fibulaire, donc une entorse plus sévère. Peu précis utilisé seul.", src: "vuurberg" },
    squeeze: { n: "Squeeze test", how: "Serrer le tibia et le péroné l'un contre l'autre à mi-mollet.",
      pos: "Douleur en bas de la jambe, au-dessus de la cheville (syndesmose).", neg: "Pas de douleur en bas.",
      val: "Plutôt spécifique mais peu sensible : à associer à la palpation de la syndesmose et à la rotation externe.", src: "sman" },
    rotext: { n: "Rotation externe (Kleiger)", how: "Patient assis, genou fléchi à 90°, cheville en position neutre. Tourner le pied vers l'extérieur en tenant la jambe.",
      pos: "Douleur au-dessus de la cheville, entre le tibia et le péroné.", neg: "Pas de douleur, ou douleur seulement sous la malléole.",
      val: "Un des tests les plus utiles pour la syndesmose. Palpation de la syndesmose douloureuse + rotation externe positive : forte suspicion d'entorse haute.", src: "sman" },
    ach: { n: "Palpation du tendon d'Achille (arc sign)", how: "Patient à plat ventre. Palper le tendon de l'insertion jusqu'au mollet, puis faire bouger la cheville.",
      pos: "Épaississement douloureux 2 à 6 cm au-dessus du talon qui suit le mouvement du tendon (corps du tendon), ou douleur précise à l'insertion sur le talon.", neg: "Palpation indolore.",
      val: "Palpation douloureuse et arc sign : assez fiables pour une tendinopathie du corps du tendon. La localisation oriente les exercices (corps ou insertion).", src: "martinAch" },
    fascia: { n: "Palpation de l'insertion du fascia plantaire", how: "Pied relâché, palper sous le talon, du côté interne.",
      pos: "Douleur localisée qui reproduit la douleur des premiers pas.", neg: "Palpation indolore.",
      val: "Signe clé de la fasciopathie plantaire, avec la douleur aux premiers pas du matin.", src: "koc" },
    windlass: { n: "Windlass test", how: "Patient debout, orteils au bord d'une marche : le kiné relève le gros orteil.",
      pos: "Douleur sous le talon reproduite.", neg: "Pas de douleur.",
      val: "Très spécifique mais peu sensible : positif, il renforce l'hypothèse ; négatif, il ne l'exclut pas.", src: "degarceau" },
    fente: { n: "Fente contre le mur", how: "Pied face au mur, le genou vient toucher le mur sans que le talon décolle : on mesure la plus grande distance orteil-mur.",
      pos: "Moins de 9 à 10 cm, ou plus de 2 cm d'écart avec l'autre côté.", neg: "Distance normale et symétrique.",
      val: "Mesure fiable de la flexion dorsale en charge. Souvent limitée après une entorse ou une fracture : à reprendre à chaque bilan.", src: "bennell" },
    /* épaule */
    arc: { n: "Arc douloureux", how: "Le patient lève le bras sur le côté, lentement, jusqu'en haut, puis redescend.",
      pos: "Douleur entre 60 et 120° environ, qui diminue au-delà.", neg: "Pas de douleur, ou douleur seulement en fin d'amplitude.",
      val: "Un des tests les plus utiles du conflit et de la coiffe. Associé à Hawkins et à une faiblesse des rotateurs externes, la probabilité d'atteinte de la coiffe devient élevée.", src: "park05" },
    jobe: { n: "Test de Jobe (empty can)", how: "Bras à 90° dans le plan de l'omoplate, pouces vers le bas. Le patient résiste à une pression vers le bas sur les avant-bras.",
      pos: "Douleur ou faiblesse par rapport au côté sain.", neg: "Force normale et indolore.",
      val: "Faiblesse : évoque une atteinte du sus-épineux (rupture possible) ; douleur seule : plutôt une tendinopathie.", src: "hegedus" },
    hawkins: { n: "Hawkins-Kennedy", how: "Bras et coude fléchis à 90° devant le patient. Le kiné tourne le bras en rotation interne (l'avant-bras descend).",
      pos: "Douleur à l'épaule qui reproduit la douleur habituelle.", neg: "Pas de douleur.",
      val: "Sensible mais peu spécifique : négatif, il rend une atteinte de la coiffe moins probable.", src: "hegedus" },
    rer: { n: "Rotation externe contre résistance", how: "Coude au corps fléchi à 90°. Le patient pousse vers l'extérieur contre la main du kiné.",
      pos: "Faiblesse par rapport au côté sain (avec ou sans douleur).", neg: "Force symétrique.",
      val: "Faiblesse nette : évoque une atteinte de l'infra-épineux ; un des 3 éléments de l'association de Park.", src: "park05" },
    lag: { n: "Signe de chute en rotation externe (lag sign)", how: "Coude au corps fléchi à 90°. Le kiné amène l'avant-bras en rotation externe presque maximale et demande au patient de tenir la position, puis lâche.",
      pos: "L'avant-bras revient vers le ventre : le patient ne peut pas tenir la position.", neg: "Le patient tient la position.",
      val: "Très spécifique d'une rupture transfixiante du sus- et de l'infra-épineux. Positif : avis chirurgical à discuter.", src: "hertel" },
    repass: { n: "Rotation externe passive limitée", how: "Coude au corps fléchi à 90°. Le kiné tourne l'avant-bras vers l'extérieur, le patient détendu. Comparer au côté sain.",
      pos: "Rotation externe passive nettement limitée (moins de la moitié du côté sain).", neg: "Rotation passive normale ou proche du côté sain.",
      val: "Signe clé de la capsulite rétractile (et de l'arthrose de l'épaule) : la coiffe seule limite le mouvement actif, pas le passif.", src: "kelley" },
    appr: { n: "Appréhension et relocation", how: "Patient sur le dos, bras à 90° d'abduction : le kiné amène progressivement en rotation externe (appréhension), puis pousse la tête de l'humérus vers l'arrière (relocation).",
      pos: "Appréhension (peur que l'épaule sorte) qui disparaît à la relocation.", neg: "Pas d'appréhension, ou seulement de la douleur.",
      val: "L'appréhension, et non la douleur, est le critère : très spécifique d'une instabilité antérieure.", src: "lo04" },
    sulcus: { n: "Signe du sillon (sulcus)", how: "Patient assis, bras détendu le long du corps : le kiné tire le bras vers le bas.",
      pos: "Un creux apparaît sous l'acromion (plus de 1 à 2 cm).", neg: "Pas de creux.",
      val: "Évoque une laxité inférieure, qui fait penser à une instabilité multidirectionnelle si elle est symptomatique.", src: "watson" },
    croise: { n: "Bras croisé (adduction horizontale)", how: "Bras à 90° devant le patient : le kiné le croise vers l'épaule opposée.",
      pos: "Douleur localisée sur le dessus de l'épaule (articulation acromio-claviculaire).", neg: "Pas de douleur sur l'articulation.",
      val: "Associé à une douleur à la palpation de l'articulation acromio-claviculaire, il oriente vers celle-ci.", src: "hegedus" },
    spurling: { n: "Test de Spurling", how: "Patient assis : tête inclinée du côté douloureux et légèrement en extension, le kiné appuie doucement sur le sommet du crâne.",
      pos: "Douleur ou fourmillements qui descendent dans le bras.", neg: "Pas de douleur dans le bras.",
      val: "Spécifique d'une souffrance d'une racine nerveuse du cou : la douleur d'épaule vient peut-être du cou.", src: "wainner" },
    /* hanche */
    fadir: { n: "FADIR (flexion, adduction, rotation interne)", how: "Patient sur le dos : hanche fléchie à 90°, puis adduction et rotation interne passives.",
      pos: "Douleur de l'aine qui reproduit la douleur habituelle.", neg: "Pas de douleur de l'aine.",
      val: "Très sensible pour le conflit fémoro-acétabulaire et les lésions du labrum : négatif, il les rend peu probables ; positif, il n'est pas spécifique.", src: "reiman15" },
    faber: { n: "FABER (Patrick)", how: "Patient sur le dos : le pied posé sur le genou opposé, le genou tombe vers l'extérieur ; le kiné appuie doucement sur le genou.",
      pos: "Douleur de l'aine (hanche) ou de la fesse (sacro-iliaque), ou genou nettement plus haut que de l'autre côté.", neg: "Pas de douleur, amplitude symétrique.",
      val: "Peu spécifique : utile pour situer la douleur (aine ou fesse) et comparer les côtés.", src: "reiman15" },
    rilim: { n: "Rotation interne de hanche limitée", how: "Patient assis ou sur le dos, hanche et genou à 90° : rotation interne passive, comparée à l'autre côté.",
      pos: "Rotation interne de 15° ou moins (ou nettement plus faible que de l'autre côté), souvent douloureuse.", neg: "Rotation interne normale.",
      val: "Après 50 ans, avec une douleur de l'aine et une raideur matinale courte, elle oriente fortement vers l'arthrose de hanche (critères de l'ACR).", src: "altman91" },
    trochanter: { n: "Palpation du grand trochanter", how: "Patient couché sur le côté sain : palper la face externe du grand trochanter.",
      pos: "Douleur vive localisée qui reproduit la douleur habituelle.", neg: "Palpation peu ou pas douloureuse.",
      val: "Très sensible : négatif, il rend une tendinopathie des fessiers peu probable. À associer au test d'appui unipodal de 30 s.", src: "grimaldi17" },
    sls30: { n: "Appui unipodal de 30 s", how: "Debout sur la jambe douloureuse, un doigt au mur pour l'équilibre, pendant 30 s.",
      pos: "La douleur latérale de hanche apparaît pendant les 30 s.", neg: "Pas de douleur.",
      val: "Le test le plus utile pour la tendinopathie des fessiers (bonne spécificité).", src: "grimaldi17" },
    adres: { n: "Adduction contre résistance", how: "Patient sur le dos, jambe tendue : il serre vers l'intérieur contre la main du kiné, à la cheville.",
      pos: "Douleur à l'insertion des adducteurs, près du pubis.", neg: "Pas de douleur.",
      val: "Avec la palpation des adducteurs, oriente vers une douleur de l'aine liée aux adducteurs (accord de Doha).", src: "weir15" },
    sqz: { n: "Squeeze test (serrage des genoux)", how: "Patient sur le dos, genoux pliés à 45° : il serre le poing du kiné entre ses genoux, fort, 5 s.",
      pos: "Douleur de l'aine, et force plus faible qu'attendu.", neg: "Pas de douleur.",
      val: "Sert aussi au suivi : la douleur de 0 à 10 au squeeze test est un bon repère pour reprendre le sport.", src: "weir15" },
    flexlim: { n: "Flexion de hanche limitée", how: "Patient sur le dos : flexion passive de hanche, comparée à l'autre côté.",
      pos: "Flexion de 115° ou moins, ou nettement plus faible que de l'autre côté.", neg: "Flexion normale.",
      val: "Avec la rotation interne limitée et l'âge, un des critères cliniques de l'arthrose de hanche.", src: "altman91" },
    /* rachis */
    lasegue: { n: "Jambe tendue levée (Lasègue)", how: "Patient sur le dos : le kiné lève la jambe tendue, lentement.",
      pos: "Douleur qui descend sous le genou (pas seulement une tension derrière la cuisse), entre 30 et 70° environ.", neg: "Pas de douleur dans la jambe, ou simple tension des ischios.",
      val: "Très sensible pour une hernie discale avec atteinte de racine : négatif, il rend une sciatique par hernie peu probable.", src: "deville" },
    crossed: { n: "Lasègue croisé", how: "Le kiné lève la jambe tendue du côté sain.",
      pos: "La douleur apparaît dans la jambe douloureuse.", neg: "Pas de douleur de l'autre côté.",
      val: "Peu sensible mais très spécifique : positif, il confirme presque une hernie discale.", src: "deville" },
    slump: { n: "Slump test", how: "Assis au bord de la table, dos enroulé, menton sur la poitrine : le patient tend le genou puis relève la pointe du pied ; on relâche ensuite la tête.",
      pos: "Douleur de la jambe reproduite, qui diminue quand la tête se relève.", neg: "Pas de douleur de la jambe, ou pas de changement avec la tête.",
      val: "Plus sensible que le Lasègue pour les atteintes de racine ; aide à confirmer une composante nerveuse.", src: "majlesi" },
    deficit: { n: "Déficit neurologique", how: "Force (marche sur les talons et les pointes, extension du gros orteil, quadriceps), sensibilité et réflexes, comparés à l'autre côté.",
      pos: "Faiblesse, perte de sensibilité ou réflexe diminué dans un territoire de racine.", neg: "Examen neurologique normal.",
      val: "Confirme une atteinte de racine. Un déficit important ou qui s'aggrave impose un avis rapide.", src: "finucane" },
    centrali: { n: "Centralisation", how: "Mouvements répétés (par exemple 10 extensions couché sur le ventre ou debout) : on observe où se situe la douleur après.",
      pos: "La douleur remonte de la jambe vers le dos, ou diminue.", neg: "La douleur ne change pas ou descend plus loin.",
      val: "Bon signe : la centralisation annonce une évolution plus favorable et guide le choix des exercices.", src: "may12" },
    rotc60: { n: "Rotation du cou inférieure à 60°", how: "Patient assis : rotation active de la tête de chaque côté, mesurée au goniomètre.",
      pos: "Moins de 60° du côté douloureux.", neg: "60° ou plus.",
      val: "Un des 4 éléments de l'association de Wainner pour la radiculopathie cervicale (avec Spurling, distraction et ULTT A).", src: "wainner" },
    ultta: { n: "ULTT A (test de tension du nerf médian)", how: "Patient sur le dos : abaissement de l'épaule, abduction, extension du poignet et des doigts, supination, rotation externe, puis extension du coude ; enfin inclinaison du cou.",
      pos: "Symptômes du bras reproduits, qui changent avec l'inclinaison du cou, ou asymétrie de plus de 10° d'extension du coude.", neg: "Pas de symptômes du bras.",
      val: "Très sensible : négatif, il rend une radiculopathie cervicale peu probable.", src: "wainner" },
    distraction: { n: "Test de distraction cervicale", how: "Patient sur le dos : le kiné tire doucement la tête dans l'axe (environ 14 kg).",
      pos: "La douleur du bras diminue ou disparaît.", neg: "Pas de changement.",
      val: "Spécifique : positif, il renforce l'hypothèse d'une radiculopathie cervicale.", src: "wainner" }
  };

  /* ════════ Guide d'orientation : cheville et pied sans diagnostic ════════ */
  var GUIDE_CHEVILLE = {
    alertes: [
      { id: "ottawa", t: "Traumatisme récent + incapable de faire 4 pas, ou douleur à la palpation des malléoles, de la base du 5e métatarsien ou de l'os naviculaire", d: "Radiographie avant de poursuivre (règles d'Ottawa de la cheville et du pied).", s: "stiellA" },
      { id: "rupture", t: "Coup de bâton derrière le mollet, Thompson positif, encoche palpable", d: "Suspicion de rupture du tendon d'Achille : avis orthopédique le jour même si possible.", s: "maffulli" },
      { id: "tvp", t: "Mollet douloureux, gonflé ou chaud", d: "Suspicion de phlébite : avis médical rapide." },
      { id: "vasc", t: "Pied froid, pâle, fourmillements, ou douleur intense sous un plâtre", d: "Avis médical en urgence." },
      { id: "charcot", t: "Pied chaud, rouge et gonflé chez une personne diabétique", d: "Penser au pied de Charcot ou à une infection : avis médical rapide." },
      { id: "nuit", t: "Douleur nocturne non mécanique, perte de poids, antécédent de cancer", d: "Avis médical." }
    ],
    q: [
      { id: "trauma", t: "Début", ch: [["inversion", "Torsion, le pied tourne vers l'intérieur"], ["rotext", "Torsion du pied vers l'extérieur, ou choc"], ["impulsion", "Douleur brutale à l'impulsion, comme un coup derrière la jambe"], ["progressif", "Progressif, sans traumatisme"]] },
      { id: "age", t: "Âge", ch: [["jeune", "Moins de 30 ans"], ["moyen", "30 à 44 ans"], ["45", "45 ans ou plus"]] },
      { id: "zone", t: "Où est la douleur", ch: [["ext", "Devant ou sous la malléole externe"], ["haut", "Au-dessus de la cheville, entre tibia et péroné"], ["achcorps", "Tendon d'Achille, 2 à 6 cm au-dessus du talon"], ["achins", "Insertion du tendon d'Achille sur le talon"], ["talon", "Sous le talon, côté interne"], ["diffuse", "Diffuse"]] },
      { id: "signes", t: "Ce que le patient décrit", multi: 1, ch: [["pop", "Craquement ou claquement"], ["hemat", "Gonflement et bleu rapides"], ["dero", "La cheville tourne souvent, entorses à répétition"], ["irreg", "Gêne sur terrain irrégulier"], ["pointe", "Impossible de monter sur la pointe d'un pied"], ["matin", "Douleur aux premiers pas du matin"], ["demarr", "Douleur au démarrage, qui passe à l'échauffement puis revient après"], ["course", "Douleur liée à la course ou aux sauts"], ["chauss", "Gêne au contact de la chaussure, derrière le talon"]] },
      { id: "tests", t: "Tests positifs", multi: 1, ch: [["thompson", "Thompson"], ["tiroir", "Tiroir antérieur"], ["tilt", "Bâillement en varus"], ["squeeze", "Squeeze test"], ["rotext", "Rotation externe"], ["ach", "Palpation du tendon d'Achille"], ["fascia", "Palpation du fascia plantaire"], ["windlass", "Windlass test"], ["fente", "Fente au mur limitée"]] }
    ]
  };
  function guideCheville(ans) {
    var has = function (k, v) { var x = ans[k]; return Array.isArray(x) ? x.indexOf(v) >= 0 : x === v; };
    var R = { entorse: { s: 0, why: [] }, syndes: { s: 0, why: [] }, instab: { s: 0, why: [] }, achille: { s: 0, why: [] }, rupture: { s: 0, why: [] }, aponev: { s: 0, why: [] } };
    function add(k, n, w) { R[k].s += n; R[k].why.push(w); }
    // Entorse latérale (Vuurberg 2018 ; Croy 2013)
    if (has("trauma", "inversion")) { add("entorse", 3, "torsion en inversion"); add("instab", 1, "torsion en inversion"); }
    if (has("zone", "ext")) add("entorse", 3, "douleur sous la malléole externe");
    if (has("signes", "hemat")) add("entorse", 1, "gonflement et bleu rapides");
    if (has("tests", "tiroir")) { add("entorse", 3, "tiroir antérieur positif"); add("instab", 1, "laxité au tiroir"); }
    if (has("tests", "tilt")) add("entorse", 2, "bâillement en varus");
    if (has("tests", "fente")) add("entorse", 1, "flexion dorsale limitée");
    // Syndesmose (Sman 2013)
    if (has("trauma", "rotext")) add("syndes", 3, "torsion en rotation externe ou choc");
    if (has("zone", "haut")) add("syndes", 3, "douleur au-dessus de la cheville");
    if (has("tests", "squeeze")) add("syndes", 2, "squeeze test positif");
    if (has("tests", "rotext")) add("syndes", 3, "rotation externe positive");
    // Instabilité chronique (Gribble 2013)
    if (has("signes", "dero")) add("instab", 4, "entorses à répétition");
    if (has("signes", "irreg")) add("instab", 2, "gêne sur terrain irrégulier");
    // Rupture d'Achille (Maffulli 1998)
    if (has("trauma", "impulsion")) add("rupture", 4, "douleur brutale à l'impulsion");
    if (has("signes", "pop") && !has("trauma", "inversion")) add("rupture", 1, "claquement");
    if (has("signes", "pop") && has("trauma", "inversion")) add("entorse", 1, "craquement");
    if (has("signes", "pointe")) add("rupture", 3, "impossible de monter sur la pointe");
    if (has("tests", "thompson")) add("rupture", 6, "Thompson positif");
    // Tendinopathie d'Achille (Martin 2018)
    if (has("trauma", "progressif")) { add("achille", 1, "début progressif"); add("aponev", 1, "début progressif"); }
    if (has("zone", "achcorps")) add("achille", 3, "douleur du corps du tendon");
    if (has("zone", "achins")) add("achille", 3, "douleur à l'insertion du tendon");
    if (has("signes", "demarr")) add("achille", 2, "douleur au démarrage qui passe à l'échauffement");
    if (has("signes", "course")) add("achille", 1, "douleur liée à la course ou aux sauts");
    if (has("signes", "chauss")) add("achille", 1, "gêne au contact de la chaussure");
    if (has("tests", "ach")) add("achille", 3, "palpation du tendon douloureuse");
    // Fasciopathie plantaire (Koc 2023)
    if (has("zone", "talon")) add("aponev", 3, "douleur sous le talon, côté interne");
    if (has("signes", "matin")) add("aponev", 3, "douleur aux premiers pas du matin");
    if (has("tests", "fascia")) add("aponev", 3, "palpation du fascia douloureuse");
    if (has("tests", "windlass")) add("aponev", 2, "windlass test positif");
    if (has("signes", "matin") && (has("zone", "achcorps") || has("zone", "achins"))) add("achille", 1, "raideur du matin");
    var NAME = { entorse: "Entorse du ligament latéral externe", syndes: "Entorse haute (syndesmose)", instab: "Instabilité chronique de cheville", achille: "Tendinopathie d'Achille", rupture: "Rupture du tendon d'Achille", aponev: "Fasciopathie plantaire" };
    var PATH = { entorse: "entorse", syndes: "entorse", instab: "instab", achille: "achille", rupture: "rupt_achille", aponev: "aponev" };
    var NOTE = {
      entorse: "Écarter d'abord une fracture (règles d'Ottawa). Le tiroir antérieur est plus fiable 4 à 5 jours après l'entorse.",
      syndes: "Récupération nettement plus longue qu'une entorse externe. Appui difficile ou douleur importante : avis médical pour une imagerie.",
      instab: "Entorses à répétition et cheville qui lâche : équilibre et force en première intention, chirurgie seulement si échec.",
      achille: "Corps du tendon : charge progressive. Insertion : pas de talon dans le vide au début.",
      rupture: "Avis orthopédique rapide : le traitement (opération ou botte) commence tôt.",
      aponev: "Douleur sous le talon côté interne, pire aux premiers pas du matin. Évolution souvent longue mais favorable."
    };
    return { R: R, NAME: NAME, PATH: PATH, NOTE: NOTE };
  }
  /* ════════ Guide d'orientation : épaule sans diagnostic ════════ */
  var GUIDE_EPAULE = {
    alertes: [
      { id: "septique", t: "Épaule chaude, rouge, très douloureuse avec fièvre", d: "Suspicion d'arthrite septique : avis médical le jour même." },
      { id: "fracture", t: "Chute avec douleur importante, bras impossible à lever, personne âgée ou déformation", d: "Radiographie avant de poursuivre (fracture, luxation non réduite)." },
      { id: "coiffe_aigue", t: "Perte brutale de la force pour lever le bras après un traumatisme, patient actif", d: "Rupture aiguë de la coiffe possible : avis chirurgical rapide." },
      { id: "coeur", t: "Douleur à l'épaule gauche ou à la mâchoire à l'effort, essoufflement, sueurs", d: "Penser au cœur : avis médical en urgence." },
      { id: "neuro", t: "Perte de force ou fourmillements dans la main, troubles de la sensibilité", d: "Atteinte neurologique possible (cou, plexus) : examen neurologique et avis médical." },
      { id: "nuit", t: "Douleur nocturne non mécanique, perte de poids, antécédent de cancer", d: "Avis médical." }
    ],
    q: [
      { id: "trauma", t: "Début", ch: [["chute", "Chute ou choc sur l'épaule"], ["luxation", "L'épaule est sortie (luxation)"], ["progressif", "Progressif, gestes répétés"], ["spontane", "Sans cause, raideur qui s'installe"]] },
      { id: "age", t: "Âge", ch: [["jeune", "Moins de 30 ans"], ["moyen", "30 à 49 ans"], ["50", "50 ans ou plus"]] },
      { id: "zone", t: "Où est la douleur", ch: [["antlat", "Face externe du bras (deltoïde)"], ["ant", "Devant de l'épaule"], ["sup", "Sur le dessus de l'épaule"], ["diffuse", "Profonde et diffuse"], ["cou", "Part du cou et descend dans le bras"]] },
      { id: "signes", t: "Ce que le patient décrit", multi: 1, ch: [["nuit", "Douleur la nuit, couché sur l'épaule"], ["elev", "Douleur en levant le bras ou au-dessus de la tête"], ["raideur", "Raideur : même aidé, le bras ne va pas loin"], ["faibl", "Manque de force pour lever le bras"], ["sort", "Sensation que l'épaule va sortir"], ["diab", "Diabète ou problème de thyroïde"], ["fourm", "Fourmillements dans la main, douleur du cou"]] },
      { id: "tests", t: "Tests positifs", multi: 1, ch: [["arc", "Arc douloureux"], ["jobe", "Jobe"], ["hawkins", "Hawkins-Kennedy"], ["rer", "Rotation externe contre résistance"], ["lag", "Lag sign en rotation externe"], ["repass", "Rotation externe passive limitée"], ["appr", "Appréhension et relocation"], ["sulcus", "Signe du sillon"], ["croise", "Bras croisé"], ["spurling", "Spurling"]] }
    ]
  };
  function guideEpaule(ans) {
    var has = function (k, v) { var x = ans[k]; return Array.isArray(x) ? x.indexOf(v) >= 0 : x === v; };
    var R = { coiffe: { s: 0, why: [] }, rupture: { s: 0, why: [] }, capsulite: { s: 0, why: [] }, instab: { s: 0, why: [] }, ac: { s: 0, why: [] }, cervical: { s: 0, why: [] } };
    function add(k, n, w) { R[k].s += n; R[k].why.push(w); }
    // Coiffe des rotateurs (Park 2005 ; Hegedus 2012)
    if (has("trauma", "progressif")) add("coiffe", 2, "début progressif, gestes répétés");
    if (has("age", "moyen")) add("coiffe", 1, "30 à 49 ans");
    if (has("age", "50")) { add("coiffe", 2, "50 ans ou plus"); add("rupture", 1, "50 ans ou plus"); }
    if (has("zone", "antlat")) add("coiffe", 3, "douleur de la face externe du bras");
    if (has("signes", "elev")) add("coiffe", 2, "douleur en levant le bras");
    if (has("signes", "nuit")) { add("coiffe", 1, "douleur la nuit"); add("capsulite", 1, "douleur la nuit"); }
    if (has("tests", "arc")) add("coiffe", 2, "arc douloureux");
    if (has("tests", "hawkins")) add("coiffe", 2, "Hawkins positif");
    if (has("tests", "jobe")) { add("coiffe", 2, "Jobe positif"); add("rupture", 1, "Jobe positif"); }
    if (has("tests", "rer")) { add("coiffe", 1, "faiblesse en rotation externe"); add("rupture", 3, "faiblesse en rotation externe"); }
    // Rupture de la coiffe (Hertel 1996)
    if (has("signes", "faibl")) add("rupture", 3, "manque de force pour lever le bras");
    if (has("trauma", "chute") && has("age", "50")) add("rupture", 1, "chute après 50 ans");
    if (has("tests", "lag")) add("rupture", 5, "lag sign positif");
    // Capsulite (Kelley 2013)
    if (has("trauma", "spontane")) add("capsulite", 3, "raideur qui s'installe sans cause");
    if (has("age", "50")) add("capsulite", 2, "50 ans ou plus");
    if (has("age", "moyen")) add("capsulite", 1, "30 à 49 ans");
    if (has("signes", "raideur")) add("capsulite", 4, "raideur même passive");
    if (has("signes", "diab")) add("capsulite", 3, "diabète ou thyroïde");
    if (has("zone", "diffuse")) add("capsulite", 1, "douleur profonde et diffuse");
    if (has("tests", "repass")) { add("capsulite", 5, "rotation externe passive limitée"); add("coiffe", -1, "rotation passive limitée : plutôt une capsulite"); }
    // Instabilité (Lo 2004)
    if (has("trauma", "luxation")) add("instab", 6, "luxation");
    if (has("signes", "sort")) add("instab", 4, "sensation que l'épaule va sortir");
    if (has("age", "jeune")) add("instab", 2, "moins de 30 ans");
    if (has("tests", "appr")) add("instab", 5, "appréhension levée par la relocation");
    if (has("tests", "sulcus")) add("instab", 2, "signe du sillon");
    // Acromio-claviculaire
    if (has("zone", "sup")) add("ac", 4, "douleur sur le dessus de l'épaule");
    if (has("trauma", "chute")) add("ac", 2, "chute sur l'épaule");
    if (has("tests", "croise")) add("ac", 3, "bras croisé douloureux");
    // Origine cervicale (Wainner 2003)
    if (has("zone", "cou")) add("cervical", 4, "douleur qui part du cou");
    if (has("signes", "fourm")) add("cervical", 3, "fourmillements, douleur du cou");
    if (has("tests", "spurling")) add("cervical", 4, "Spurling positif");
    var NAME = { coiffe: "Atteinte de la coiffe des rotateurs", rupture: "Rupture de la coiffe des rotateurs", capsulite: "Capsulite rétractile", instab: "Instabilité de l'épaule", ac: "Atteinte acromio-claviculaire", cervical: "Douleur d'origine cervicale" };
    var PATH = { coiffe: "coiffe", rupture: "coiffe", capsulite: "capsulite", instab: "instab_ep", ac: "epaule", cervical: "epaule" };
    var NOTE = {
      coiffe: "Arc douloureux + Hawkins + faiblesse en rotation externe : association la plus parlante. Renforcement progressif en première intention.",
      rupture: "Faiblesse nette et lag sign : rupture probable. Après un traumatisme chez un patient actif, avis chirurgical rapide ; sinon rééducation d'abord.",
      capsulite: "Rotation externe passive très limitée, souvent après 40 ans : capsulite probable (ou arthrose, à vérifier par une radiographie).",
      instab: "L'appréhension plus que la douleur. Première luxation chez un jeune sportif : en parler au chirurgien.",
      ac: "Douleur précise sur l'articulation, à la palpation et au bras croisé : parcours général de l'épaule, en ménageant les appuis.",
      cervical: "La douleur vient peut-être du cou : examiner le rachis cervical et la neurologie avant de traiter l'épaule."
    };
    return { R: R, NAME: NAME, PATH: PATH, NOTE: NOTE };
  }
  /* ════════ Guide d'orientation : hanche sans diagnostic ════════ */
  var GUIDE_HANCHE = {
    alertes: [
      { id: "fracture", t: "Chute, appui impossible, jambe raccourcie ou tournée vers l'extérieur", d: "Suspicion de fracture : radiographie en urgence." },
      { id: "enfant", t: "Enfant ou adolescent qui boite", d: "Épiphysiolyse ou maladie de Perthes possibles : avis médical rapide." },
      { id: "infect", t: "Fièvre, hanche chaude, douleur au moindre mouvement", d: "Suspicion d'infection : avis médical le jour même." },
      { id: "hernie", t: "Douleur de l'aine à la toux avec une boule", d: "Hernie possible : avis médical." },
      { id: "osteo", t: "Corticoïdes au long cours ou alcool, douleur de l'aine qui s'installe", d: "Ostéonécrose possible : avis médical et imagerie." },
      { id: "nuit", t: "Douleur nocturne non mécanique, perte de poids, antécédent de cancer", d: "Avis médical." }
    ],
    q: [
      { id: "debut", t: "Début", ch: [["progressif", "Progressif"], ["sport", "Pendant le sport (frappe, pivot, sprint)"], ["chute", "Après une chute"]] },
      { id: "age", t: "Âge", ch: [["jeune", "Moins de 35 ans"], ["moyen", "35 à 49 ans"], ["50", "50 ans ou plus"]] },
      { id: "zone", t: "Où est la douleur", ch: [["aine", "Dans l'aine, en profondeur"], ["lat", "Face externe de la hanche"], ["add", "Aine, près du pubis, intérieur de la cuisse"], ["fesse", "Dans la fesse"]] },
      { id: "signes", t: "Ce que le patient décrit", multi: 1, ch: [["raideur", "Raideur le matin, moins d'une heure"], ["cote", "Douleur couché sur le côté"], ["assis", "Douleur assis bas ou longtemps, ou en enfilant ses chaussettes"], ["accroch", "Accrochage, claquement dans l'aine"], ["sprint", "Douleur aux sprints, frappes, changements de direction"], ["dos", "Douleur du dos, qui descend dans la jambe"]] },
      { id: "tests", t: "Tests positifs", multi: 1, ch: [["fadir", "FADIR"], ["faber", "FABER"], ["rilim", "Rotation interne limitée"], ["flexlim", "Flexion limitée"], ["trochanter", "Palpation du trochanter"], ["sls30", "Appui unipodal de 30 s"], ["adres", "Adduction contre résistance"], ["sqz", "Squeeze test"], ["lasegue", "Lasègue"]] }
    ]
  };
  function guideHanche(ans) {
    var has = function (k, v) { var x = ans[k]; return Array.isArray(x) ? x.indexOf(v) >= 0 : x === v; };
    var R = { coxarthrose: { s: 0, why: [] }, fessiers: { s: 0, why: [] }, cfa: { s: 0, why: [] }, adducteurs: { s: 0, why: [] }, lombaire: { s: 0, why: [] } };
    function add(k, n, w) { R[k].s += n; R[k].why.push(w); }
    // Arthrose (Altman 1991)
    if (has("age", "50")) add("coxarthrose", 3, "50 ans ou plus");
    if (has("debut", "progressif")) { add("coxarthrose", 1, "début progressif"); add("fessiers", 1, "début progressif"); }
    if (has("zone", "aine")) { add("coxarthrose", 2, "douleur de l'aine"); add("cfa", 2, "douleur de l'aine"); }
    if (has("signes", "raideur")) add("coxarthrose", 2, "raideur matinale courte");
    if (has("tests", "rilim")) { add("coxarthrose", 4, "rotation interne limitée"); add("cfa", 1, "rotation interne limitée"); }
    if (has("tests", "flexlim")) add("coxarthrose", 2, "flexion limitée");
    // Tendinopathie des fessiers (Grimaldi 2017)
    if (has("zone", "lat")) add("fessiers", 4, "douleur de la face externe");
    if (has("signes", "cote")) add("fessiers", 2, "douleur couché sur le côté");
    if (has("tests", "trochanter")) add("fessiers", 2, "trochanter douloureux");
    if (has("tests", "sls30")) add("fessiers", 4, "appui unipodal de 30 s douloureux");
    if (has("age", "moyen") || has("age", "50")) add("fessiers", 1, "plus de 35 ans");
    // Conflit fémoro-acétabulaire (Griffin 2016 ; Reiman 2015)
    if (has("age", "jeune")) add("cfa", 2, "moins de 35 ans");
    if (has("debut", "sport")) { add("cfa", 1, "pendant le sport"); add("adducteurs", 2, "pendant le sport"); }
    if (has("signes", "assis")) add("cfa", 2, "douleur assis bas ou longtemps");
    if (has("signes", "accroch")) add("cfa", 2, "accrochage ou claquement");
    if (has("tests", "fadir")) add("cfa", 2, "FADIR positif");
    if (has("tests", "faber")) add("cfa", 1, "FABER douloureux à l'aine");
    // Adducteurs (Weir 2015)
    if (has("zone", "add")) add("adducteurs", 4, "douleur près du pubis");
    if (has("signes", "sprint")) { add("adducteurs", 2, "douleur aux sprints et frappes"); add("cfa", 1, "douleur aux sprints et frappes"); }
    if (has("tests", "adres")) add("adducteurs", 3, "adduction contre résistance douloureuse");
    if (has("tests", "sqz")) add("adducteurs", 2, "squeeze test douloureux");
    // Origine lombaire
    if (has("zone", "fesse")) { add("lombaire", 2, "douleur de la fesse"); add("fessiers", 1, "douleur de la fesse"); }
    if (has("signes", "dos")) add("lombaire", 4, "douleur du dos qui descend");
    if (has("tests", "lasegue")) add("lombaire", 3, "Lasègue positif");
    var NAME = { coxarthrose: "Arthrose de la hanche", fessiers: "Tendinopathie des fessiers", cfa: "Conflit fémoro-acétabulaire", adducteurs: "Douleur liée aux adducteurs", lombaire: "Douleur d'origine lombaire" };
    var PATH = { coxarthrose: "coxarthrose", fessiers: "tendino_fess", cfa: "cfa", adducteurs: "pubalgie", lombaire: "sciatique" };
    var NOTE = {
      coxarthrose: "Diagnostic clinique possible : 50 ans ou plus, douleur de l'aine, rotation interne limitée, raideur matinale courte. Radiographie utile si doute.",
      fessiers: "Douleur latérale, trochanter douloureux et appui unipodal de 30 s douloureux : tendinopathie très probable.",
      cfa: "FADIR négatif : conflit peu probable. Positif : il faut l'histoire et l'imagerie pour confirmer (accord de Warwick).",
      adducteurs: "Douleur à la palpation et à l'adduction contre résistance : douleur de l'aine liée aux adducteurs (accord de Doha).",
      lombaire: "La douleur vient peut-être du dos : examiner le rachis lombaire et la neurologie."
    };
    return { R: R, NAME: NAME, PATH: PATH, NOTE: NOTE };
  }
  /* ════════ Guide d'orientation : dos et cou ════════ */
  var GUIDE_RACHIS = {
    alertes: [
      { id: "qdc", t: "Troubles urinaires ou de la selle, perte de sensibilité entre les cuisses, faiblesse des deux jambes", d: "Syndrome de la queue de cheval : urgence chirurgicale.", s: "finucane" },
      { id: "deficit", t: "Faiblesse d'une jambe ou d'un bras qui s'aggrave", d: "Avis médical rapide." },
      { id: "cancer", t: "Antécédent de cancer, perte de poids inexpliquée, douleur nocturne qui ne cède pas", d: "Avis médical.", s: "finucane" },
      { id: "infect", t: "Fièvre, infection récente, immunité affaiblie", d: "Suspicion d'infection : avis médical." },
      { id: "fracture", t: "Traumatisme important, ou chute banale chez une personne ostéoporotique ou sous corticoïdes", d: "Suspicion de fracture : radiographie." },
      { id: "moelle", t: "Cou : maladresse des mains, marche instable, décharges en penchant la tête, ou vertiges et troubles de la parole", d: "Atteinte de la moelle ou vasculaire possible : avis médical en urgence." }
    ],
    q: [
      { id: "zone", t: "Où est la douleur", ch: [["lomb", "Bas du dos"], ["lombjambe", "Bas du dos, et la jambe sous le genou"], ["cou", "Cou"], ["coubras", "Cou, et le bras"]] },
      { id: "debut", t: "Début", ch: [["effort", "Après un effort ou un faux mouvement"], ["progressif", "Progressif"], ["accident", "Après un accident (voiture, chute)"]] },
      { id: "age", t: "Âge", ch: [["jeune", "Moins de 45 ans"], ["45", "45 ans ou plus"]] },
      { id: "signes", t: "Ce que le patient décrit", multi: 1, ch: [["jambe", "La douleur de jambe est plus forte que celle du dos"], ["fourm", "Fourmillements ou engourdissement du pied ou de la main"], ["toux", "La toux ou l'éternuement réveillent la douleur"], ["inflam", "Raideur le matin de plus de 30 min, qui s'améliore en bougeant"], ["peur", "Peur de bouger, découragement, arrêt de travail qui dure"], ["tete", "Maux de tête qui partent du cou"]] },
      { id: "tests", t: "Tests positifs", multi: 1, ch: [["lasegue", "Lasègue"], ["crossed", "Lasègue croisé"], ["slump", "Slump"], ["deficit", "Déficit neurologique"], ["centrali", "Centralisation"], ["spurling", "Spurling"], ["distraction", "Distraction cervicale"], ["ultta", "ULTT A"], ["rotc60", "Rotation du cou < 60°"]] }
    ]
  };
  function guideRachis(ans) {
    var has = function (k, v) { var x = ans[k]; return Array.isArray(x) ? x.indexOf(v) >= 0 : x === v; };
    var R = { lombalgie: { s: 0, why: [] }, sciatique: { s: 0, why: [] }, cervicalgie: { s: 0, why: [] }, ncb: { s: 0, why: [] }, inflam: { s: 0, why: [] }, chronicite: { s: 0, why: [] } };
    function add(k, n, w) { R[k].s += n; R[k].why.push(w); }
    if (has("zone", "lomb")) add("lombalgie", 4, "douleur du bas du dos");
    if (has("zone", "lombjambe")) { add("sciatique", 4, "douleur qui descend sous le genou"); add("lombalgie", 1, "douleur du bas du dos"); }
    if (has("zone", "cou")) add("cervicalgie", 4, "douleur du cou");
    if (has("zone", "coubras")) { add("ncb", 4, "douleur qui descend dans le bras"); add("cervicalgie", 1, "douleur du cou"); }
    if (has("debut", "effort")) add("lombalgie", 1, "après un effort");
    if (has("debut", "accident") && (has("zone", "cou") || has("zone", "coubras"))) add("cervicalgie", 1, "après un accident");
    // Sciatique (Devillé 2000 ; Majlesi 2008)
    if (has("signes", "jambe")) add("sciatique", 3, "la jambe fait plus mal que le dos");
    if (has("signes", "fourm")) { if (has("zone", "coubras") || has("zone", "cou")) add("ncb", 2, "fourmillements de la main"); else add("sciatique", 2, "fourmillements du pied"); }
    if (has("signes", "toux")) add("sciatique", 1, "toux douloureuse");
    if (has("tests", "lasegue")) add("sciatique", 3, "Lasègue positif");
    if (has("tests", "crossed")) add("sciatique", 3, "Lasègue croisé positif");
    if (has("tests", "slump")) add("sciatique", 2, "slump positif");
    if (has("tests", "deficit")) { if (has("zone", "coubras") || has("zone", "cou")) add("ncb", 3, "déficit neurologique du bras"); else add("sciatique", 3, "déficit neurologique de la jambe"); }
    if (has("tests", "centrali")) { add("lombalgie", 1, "la douleur se centralise"); add("sciatique", 1, "la douleur se centralise"); }
    // Radiculopathie cervicale (Wainner 2003)
    if (has("tests", "spurling")) add("ncb", 3, "Spurling positif");
    if (has("tests", "distraction")) add("ncb", 2, "distraction positive");
    if (has("tests", "ultta")) add("ncb", 2, "ULTT A positif");
    if (has("tests", "rotc60")) { add("ncb", 1, "rotation du cou limitée"); add("cervicalgie", 1, "rotation du cou limitée"); }
    if (has("signes", "tete")) add("cervicalgie", 2, "maux de tête qui partent du cou");
    // Spondylarthrite (Sieper 2009) et risque de chronicité (Nicholas 2011)
    if (has("signes", "inflam")) add("inflam", 3, "raideur matinale longue qui cède en bougeant");
    if (has("age", "jeune") && has("signes", "inflam")) add("inflam", 1, "moins de 45 ans");
    if (has("debut", "progressif") && has("signes", "inflam")) add("inflam", 1, "début progressif");
    if (has("signes", "peur")) add("chronicite", 4, "peur de bouger, découragement");
    var NAME = { lombalgie: "Lombalgie commune", sciatique: "Sciatique (radiculalgie lombaire)", cervicalgie: "Cervicalgie", ncb: "Névralgie cervico-brachiale", inflam: "Douleur inflammatoire (spondylarthrite ?)", chronicite: "Risque de douleur persistante" };
    var PATH = { lombalgie: "dos", sciatique: "sciatique", cervicalgie: "cervicalgie", ncb: "nevralgie_cb", inflam: "dos", chronicite: "dos" };
    var NOTE = {
      lombalgie: "Pas d'imagerie sans signe d'alerte. Rassurer, rester actif, exercices.",
      sciatique: "Lasègue négatif : hernie peu probable. Lasègue croisé positif : hernie très probable. Surveiller la neurologie.",
      cervicalgie: "Exercices du cou et du haut du dos, thérapie manuelle en complément.",
      ncb: "Spurling, distraction, ULTT A et rotation < 60° : avec 3 ou 4 tests positifs, radiculopathie cervicale très probable (Wainner).",
      inflam: "Avant 45 ans, raideur matinale longue et amélioration au mouvement : demander un avis rhumatologique.",
      chronicite: "Les freins à la récupération (peur, découragement, travail) pèsent plus que l'imagerie : les aborder dès maintenant."
    };
    return { R: R, NAME: NAME, PATH: PATH, NOTE: NOTE };
  }
  /* cles : pour chaque piste, les tests qui la confirment ou l'écartent (proposés « à tester ensuite ») */
  var GUIDES = {
    genou: { titre: "Genou sans diagnostic", def: "genou", defNom: "Parcours genou sans diagnostic précis", g: GUIDE, src: ["stiell", "benj", "decary", "nice", "malliaras", "logLig"],
      cles: { lca_cons: ["lachman", "pivotshift"], menisque: ["interligne", "mcmurray"], lcm: ["valgus"], tendino_rot: ["tendon", "declive"], gonarthrose: ["crepit"], sfp: [] } },
    cheville: { titre: "Cheville et pied sans diagnostic", def: "cheville", defNom: "Parcours cheville sans diagnostic précis", g: GUIDE_CHEVILLE, src: ["stiellA", "maffulli", "croy", "sman", "martinAch", "koc", "degarceau"],
      cles: { entorse: ["tiroir", "tilt", "fente"], syndes: ["squeeze", "rotext"], instab: ["tiroir", "fente"], achille: ["ach"], rupture: ["thompson"], aponev: ["fascia", "windlass"] } },
    epaule: { titre: "Épaule sans diagnostic", def: "epaule", defNom: "Parcours épaule sans diagnostic précis", g: GUIDE_EPAULE, src: ["park05", "hegedus", "hertel", "kelley", "lo04", "wainner"],
      cles: { coiffe: ["arc", "hawkins", "rer"], rupture: ["lag", "rer", "jobe"], capsulite: ["repass"], instab: ["appr", "sulcus"], ac: ["croise"], cervical: ["spurling"] } },
    hanche: { titre: "Hanche sans diagnostic", def: "hanche", defNom: "Parcours hanche sans diagnostic précis", g: GUIDE_HANCHE, src: ["altman91", "grimaldi17", "reiman15", "weir15", "griffin16"],
      cles: { coxarthrose: ["rilim", "flexlim"], fessiers: ["sls30", "trochanter"], cfa: ["fadir", "faber"], adducteurs: ["adres", "sqz"], lombaire: ["lasegue"] } },
    rachis: { titre: "Dos et cou sans diagnostic", def: "dos", defNom: "Parcours lombalgie commune", g: GUIDE_RACHIS, src: ["finucane", "deville", "majlesi", "wainner", "may12", "sieper", "nicholas"],
      cles: { lombalgie: ["centrali"], sciatique: ["lasegue", "crossed", "deficit"], cervicalgie: ["rotc60"], ncb: ["spurling", "distraction", "ultta"], inflam: [], chronicite: [] } }
  };
  // Pistes classées, tests négatifs pris en compte, et tests conseillés pour départager les pistes
  function guide(ans, zone) {
    ans = ans || {};
    zone = GUIDES[zone] ? zone : "genou";
    var GZ = GUIDES[zone], r = ({ cheville: guideCheville, epaule: guideEpaule, hanche: guideHanche, rachis: guideRachis }[zone] || guideGenou)(ans), R = r.R;
    var neg = ans.neg || [], pos = ans.tests || [], tn = {}; (GZ.g.q.filter(function (x) { return x.id === "tests"; })[0] || { ch: [] }).ch.forEach(function (c) { tn[c[0]] = c[1]; });
    Object.keys(R).forEach(function (k) { (GZ.cles[k] || []).forEach(function (t) { if (neg.indexOf(t) >= 0) { R[k].s -= 2; R[k].why.push(tn[t] + " négatif"); } }); });
    var pistes = Object.keys(R).filter(function (k) { return R[k].s >= 3; }).sort(function (a, b) { return R[b].s - R[a].s; }).map(function (k) {
      return { id: k, nom: r.NAME[k], parcours: r.PATH[k], score: R[k].s, why: R[k].why.filter(function (w, i, a) { return a.indexOf(w) === i; }), note: r.NOTE[k] };
    });
    // à tester ensuite : les tests clés des pistes les plus avancées (même faibles), pas encore faits
    var cand = Object.keys(R).filter(function (k) { return R[k].s > 0; }).sort(function (a, b) { return R[b].s - R[a].s; }).slice(0, 3), sug = [];
    cand.forEach(function (k) { (GZ.cles[k] || []).forEach(function (t) { if (pos.indexOf(t) < 0 && neg.indexOf(t) < 0 && !sug.some(function (x) { return x.t === t; })) sug.push({ t: t, nom: tn[t], pour: r.NAME[k] }); }); });
    var alert = (ans.alertes || []).map(function (id) { return GZ.g.alertes.filter(function (x) { return x.id === id; })[0]; }).filter(Boolean);
    return { alertes: alert, pistes: pistes, suggest: sug.slice(0, 3) };
  }
  function guideGenou(ans) {
    var has = function (k, v) { var x = ans[k]; return Array.isArray(x) ? x.indexOf(v) >= 0 : x === v; };
    var R = {
      lca_cons: { s: 0, why: [] }, sfp: { s: 0, why: [] }, tendino_rot: { s: 0, why: [] },
      gonarthrose: { s: 0, why: [] }, lcm: { s: 0, why: [] }, menisque: { s: 0, why: [] }
    };
    function add(k, n, w) { R[k].s += n; R[k].why.push(w); }
    // LCA : mécanisme en pivot, craquement, hémarthrose rapide, Lachman (Benjaminse 2006 ; Décary 2018)
    if (has("trauma", "pivot")) add("lca_cons", 2, "mécanisme en pivot");
    if (has("signes", "pop")) add("lca_cons", 2, "craquement");
    if (has("signes", "hemar")) add("lca_cons", 3, "gonflement rapide (hémarthrose)");
    if (has("signes", "dero")) add("lca_cons", 2, "dérobements");
    if (has("tests", "lachman")) add("lca_cons", 4, "Lachman positif");
    if (has("tests", "pivotshift")) add("lca_cons", 4, "pivot shift positif (très spécifique)");
    // Ménisque
    if (has("trauma", "pivot")) add("menisque", 1, "torsion du genou");
    if (has("signes", "accroch")) add("menisque", 2, "accrochages");
    if (has("signes", "gonfl")) add("menisque", 1, "gonflement retardé");
    if (has("zone", "int") || has("zone", "ext")) add("menisque", 2, "douleur de l'interligne");
    if (has("tests", "interligne")) add("menisque", 2, "palpation de l'interligne douloureuse");
    if (has("tests", "mcmurray")) add("menisque", 2, "McMurray ou Thessaly positif");
    // LLI
    if (has("trauma", "choc")) add("lcm", 3, "valgus forcé ou choc");
    if (has("zone", "lli")) add("lcm", 2, "douleur face interne");
    if (has("tests", "valgus")) add("lcm", 4, "test en valgus positif");
    // Fémoro-patellaire
    if (has("trauma", "progressif")) { add("sfp", 1, "début progressif"); add("tendino_rot", 1, "début progressif"); add("gonarthrose", 1, "début progressif"); }
    if (has("zone", "ant")) add("sfp", 3, "douleur autour de la rotule");
    if (has("signes", "escaliers")) add("sfp", 3, "douleur aux escaliers, squat, position assise");
    if (has("age", "jeune") || has("age", "moyen")) add("sfp", 1, "âge plutôt jeune");
    // Tendinopathie rotulienne
    if (has("zone", "pointe")) add("tendino_rot", 3, "douleur sous la pointe de la rotule");
    if (has("signes", "saut")) add("tendino_rot", 2, "douleur à l'impulsion");
    if (has("tests", "tendon")) add("tendino_rot", 2, "palpation du tendon douloureuse");
    if (has("tests", "declive")) add("tendino_rot", 3, "squat déclive douloureux");
    // Arthrose : critères cliniques NICE (45 ans ou plus, douleur à l'activité, raideur matinale courte)
    if (has("age", "45")) add("gonarthrose", 3, "45 ans ou plus");
    if (has("signes", "effort")) add("gonarthrose", 2, "douleur à l'activité");
    if (has("signes", "raideur")) add("gonarthrose", 2, "raideur matinale courte");
    if (has("tests", "crepit")) add("gonarthrose", 1, "crépitements");
    if (has("age", "45") && (has("zone", "int") || has("tests", "mcmurray"))) add("menisque", -1, "après 45 ans, lésion méniscale souvent dégénérative");
    var NAME = { lca_cons: "Lésion du LCA", menisque: "Lésion méniscale", lcm: "Entorse du ligament latéral interne", sfp: "Syndrome fémoro-patellaire", tendino_rot: "Tendinopathie rotulienne", gonarthrose: "Arthrose du genou" };
    var PATH = { lca_cons: "lca_cons", menisque: "menisectomie", lcm: "lcm", sfp: "sfp", tendino_rot: "tendino_rot", gonarthrose: "gonarthrose" };
    var NOTE = {
      lca_cons: "À confirmer par le médecin (IRM). Lachman : test clinique le plus sensible ; pivot shift : le plus spécifique.",
      menisque: "Aucun test isolé n'est fiable : c'est l'association interrogatoire et examen qui compte. Lésion dégénérative sans blocage : rééducation en premier.",
      lcm: "Grade selon la laxité en valgus à 30°. Laxité aussi en extension complète : penser à une lésion associée (LCA, point d'angle).",
      sfp: "Diagnostic clinique : douleur autour de la rotule reproduite par le squat, les escaliers ou la position assise prolongée, après exclusion des autres causes.",
      tendino_rot: "Douleur localisée au tendon, liée à la charge, qui augmente avec la vitesse et la hauteur des sauts.",
      gonarthrose: "Diagnostic clinique possible sans imagerie (NICE) : 45 ans ou plus, douleur liée à l'activité, raideur matinale de 30 min au maximum."
    };
    return { R: R, NAME: NAME, PATH: PATH, NOTE: NOTE };
  }

  return {
    M: M, P: P, ORDER: ORDER, ZONES: ZONES, SRC: SRC, ALERTES: ALERTES_GENOU, GUIDE: GUIDE, GUIDES: GUIDES, TESTS: TESTS,
    alertes: function (id) { var p = P[id]; return (p && p.alertes) || ALERTES_GENOU; },
    get: function (id) { return P[id] || null; },
    list: function () { return ORDER.map(function (id) { return { id: id, nom: P[id].nom }; }); },
    best: best, val: val, lsi: lsi, lastWith: lastWith, firstWith: firstWith, evalObj: evalObj, exos: exos, guide: guide, fmt: fmt, days: days
  };
})();
