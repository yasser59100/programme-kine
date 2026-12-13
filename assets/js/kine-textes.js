/* ═══════════ KinéForce — consignes manquantes ═══════════
   Complète seulement ce qui est vide : « le bon réflexe » (cue), « l'erreur à éviter » (err) et « à quoi ça sert »
   pour les exercices les plus anciens et les exercices de salle. Rien de ce qui existe déjà n'est remplacé. */
(function () {
  "use strict";
  var CE = {
    "Squat bilatéral": ["Les genoux suivent la direction des orteils, les talons restent au sol.", "Ne laisse pas les genoux rentrer vers l'intérieur et ne fais pas décoller les talons."],
    "Fentes avant unilatérales": ["Le buste reste droit, le genou avant au-dessus du pied.", "Ne laisse pas le genou avant partir vers l'intérieur et ne te penche pas en avant."],
    "Chaise contre le mur": ["Le dos reste plaqué au mur, le poids est réparti sur les deux talons.", "Ne retiens pas ta respiration et ne pose pas les mains sur les cuisses."],
    "Pont ischio-jambiers talons sur chaise": ["Pousse dans les talons, le bassin monte bien droit.", "Ne creuse pas le bas du dos en haut du mouvement."],
    "Élévation des talons": ["Monte lentement le plus haut possible, puis redescends en 3 secondes.", "Ne rebondis pas en bas et ne laisse pas les chevilles tomber sur les côtés."],
    "Step-up sur marche": ["Pousse avec la jambe posée sur la marche, la jambe libre ne sert pas.", "Ne te penche pas en avant et ne te laisse pas tomber à la descente."],
    "Rotation externe d'épaule": ["Le coude reste collé au flanc pendant tout le mouvement.", "Ne tourne pas le buste et ne décolle pas le coude pour aller plus haut."],
    "Pompes sur genoux": ["Le corps reste aligné de la tête aux genoux, descente lente.", "Ne creuse pas le dos et ne laisse pas les coudes partir loin sur les côtés."],
    "Dips sur chaise": ["Les épaules restent basses, loin des oreilles.", "Ne descends pas plus bas que 90° aux coudes : l'épaule n'aime pas ça."],
    "Pike push-up": ["Les hanches restent hautes, la tête passe entre les bras.", "Ne laisse pas les coudes s'écarter largement sur les côtés."],
    "Superman en Y et en W": ["Le regard reste vers le sol, le cou long.", "Ne lève pas la tête et ne cambre pas fort le bas du dos."],
    "Crunch abdominal contrôlé": ["Souffle à la montée, regarde le plafond.", "Ne tire pas sur la nuque avec les mains et ne monte pas trop haut."],
    "Portefeuille (V-up)": ["Le mouvement part du ventre, jambes et buste montent ensemble.", "Ne prends pas d'élan avec les bras et ne retiens pas ta respiration."],
    "Dead bug": ["Le bas du dos reste collé au sol pendant tout le mouvement.", "Ne laisse pas le dos se creuser quand le bras et la jambe s'abaissent."],
    "Superman quadrupédique en gainage": ["Le bassin reste horizontal, le dos plat, comme un plateau.", "Ne tourne pas le bassin et ne lève pas la jambe plus haut que le dos."],
    "Ciseaux et vélo": ["Le bas du dos reste plaqué au sol, la respiration continue.", "Ne laisse pas le dos se creuser quand les jambes s'abaissent."],
    "Plank — gainage avant-bras": ["Le corps forme une ligne droite de la tête aux talons.", "Ne laisse pas le bassin tomber ni monter, et ne retiens pas ta respiration."],
    "Squat sumo": ["Les genoux restent dans la direction des orteils.", "Ne laisse pas les genoux rentrer vers l'intérieur."],
    "Donkey kick": ["Le dos reste plat, le mouvement vient de la hanche.", "Ne creuse pas le bas du dos et ne tourne pas le bassin pour lever plus haut."],
    "Pont de hanche": ["Pousse dans les talons, serre les fessiers en haut.", "Ne creuse pas le bas du dos en haut du mouvement."],
    "Clamshell": ["Le bassin ne bouge pas, seul le genou s'ouvre.", "Ne bascule pas le bassin en arrière pour ouvrir plus."],
    "Abduction hanche debout": ["Le buste reste droit, la jambe monte sur le côté.", "Ne penche pas le buste de l'autre côté pour lever plus haut."],
    "Pont fessier unilatéral": ["Le bassin reste horizontal, tout le travail vient de la fesse au sol.", "Ne laisse pas le bassin tourner ni tomber du côté de la jambe levée."],
    "Squat + élévation bras": ["Les bras montent en même temps que tu te redresses, le mouvement est fluide.", "Ne cambre pas le dos en levant les bras."],
    "Inchworm et pompes": ["Avance lentement, jambes presque tendues, le ventre rentré.", "Ne laisse pas le dos se creuser en position de planche."],
    "Fente latérale avec toucher sol": ["Le genou plié reste dans la direction du pied, le dos reste plat.", "Ne laisse pas le genou rentrer et ne t'arrondis pas pour toucher le sol."],
    "Burpee modifié sans saut": ["Garde le ventre gainé en position de planche, remonte lentement.", "Ne laisse pas le bas du dos se creuser et ne te précipite pas."],
    "Équilibre unipodal": ["Fixe un point devant toi, le genou d'appui reste souple.", "Ne bloque pas le genou et ne retiens pas ta respiration."]
  };
  var ER = {
    "Fentes réactives": "Ne te précipite pas : réagis à la couleur, mais garde le genou avant dans l'axe du pied.",
    "Sauts bulgares réactifs": "Ne saute que si tu te sens stable sur le pied avant, et reste prudent pour ne pas perdre l'équilibre.",
    "Pas chassés réactifs": "Ne croise pas les pieds et ne te précipite pas : garde les genoux légèrement fléchis.",
    "Sauts latéraux sur une jambe réactifs": "Ne saute pas si ton genou fatigue : arrête-toi dès que la réception devient instable.",
    "Squat réactif": "Ne laisse pas les genoux rentrer vers l'intérieur quand tu te précipites vers un plot.",
    "Équilibre réactif sur une jambe": "Ne bloque pas le genou d'appui et ne pose pas l'autre pied au sol sans nécessité.",
    "Pas réactifs": "Ne te lance pas sans regarder : fais des pas contrôlés, pas des élans.",
    "Réaction assis": "Ne te lève pas de ta chaise : seuls les pieds bougent.",
    "Réception sur signal": "Ne saute pas si tu as mal : reçois-toi toujours genoux souples, jamais jambes tendues.",
    "Pas réactifs aux flèches": "Ne te précipite pas : un grand pas contrôlé vaut mieux qu'un pas rapide et mal posé."
  };
  var US = {
    "Petits sauts sur place": ["Les mollets et les tendons apprennent à rebondir comme un ressort, ce qui prépare la course et les sauts.", ["Courir", "Sauter à la corde", "Changer de direction vite"]],
    "Sauts sur une jambe": ["On apprend à amortir et à se stabiliser sur une seule jambe, avec le genou bien aligné.", ["Courir", "Atterrir après un saut", "Jouer au foot ou au basket"]],
    "Fente de cheville au mur": ["La cheville retrouve sa souplesse vers l'avant, ce qui facilite l'accroupi et la marche.", ["S'accroupir", "Monter les escaliers", "Marcher en côte"]],
    "Éversion à l'élastique": ["Les muscles du côté extérieur de la cheville se renforcent : ils protègent contre les entorses.", ["Marcher sur un sol irrégulier", "Courir sans se tordre la cheville", "Faire du sport sur terrain instable"]],
    "Descente de marche": ["Le genou apprend à freiner la descente avec contrôle, comme dans les escaliers.", ["Descendre les escaliers", "Descendre une pente", "Courir en descente"]],
    "Presse à cuisses": ["Les cuisses et les fessiers se renforcent avec une charge qu'on règle précisément, sans avoir à garder l'équilibre.", ["Se relever d'une chaise", "Monter les escaliers", "Marcher plus longtemps"]],
    "Leg extension": ["Le muscle de l'avant de la cuisse (quadriceps) est travaillé seul, il protège le genou.", ["Monter les escaliers", "Se relever d'un siège bas", "Courir avec un genou stable"]],
    "Leg extension amplitude limitée": ["Le quadriceps travaille dans la zone où le genou est le plus à l'aise, sans forcer en fin de course.", ["Marcher sans que le genou se dérobe", "Monter les escaliers", "Reprendre le sport progressivement"]],
    "Leg curl assis": ["Les muscles de l'arrière de la cuisse se renforcent : ils freinent la jambe et protègent le genou.", ["Courir vite", "Freiner pendant un sprint", "Éviter les claquages"]],
    "Squat à la barre": ["Cuisses, fessiers et dos travaillent ensemble avec une charge importante : base de la force du bas du corps.", ["Se relever en portant une charge", "Soulever un objet lourd", "Sauter et courir plus fort"]],
    "Soulevé de terre roumain à la barre": ["L'arrière de la cuisse, les fessiers et le dos se renforcent en apprenant à se pencher en gardant le dos plat.", ["Ramasser un objet au sol", "Soulever un enfant ou une valise", "Courir avec un dos stable"]],
    "Hip thrust à la barre": ["Les fessiers, qui poussent la hanche en extension, se renforcent avec une charge importante.", ["Monter les escaliers", "Se relever d'une chaise", "Courir et sauter plus fort"]],
    "Fentes avec haltères": ["Chaque jambe travaille séparément avec une charge, ce qui corrige les différences entre droite et gauche.", ["Monter un escalier", "Marcher en côte", "Changer de direction au sport"]],
    "Abduction de hanche à la poulie": ["Les muscles sur le côté de la hanche se renforcent : ils gardent le bassin droit quand on marche.", ["Marcher sans boiter", "Tenir sur une jambe", "Courir avec un bassin stable"]],
    "Développé couché aux haltères": ["Pectoraux, épaules et triceps travaillent avec des charges qui s'adaptent à chaque bras.", ["Pousser une porte lourde", "Se relever du sol en poussant", "Porter des courses"]],
    "Tirage vertical": ["Le dos et les épaules se renforcent en tirant vers le bas, comme pour se hisser.", ["Se tenir droit", "Attraper un objet en hauteur", "Se suspendre ou grimper"]],
    "Tirage horizontal à la poulie": ["Le milieu du dos et les omoplates se renforcent, ce qui redresse les épaules.", ["Se tenir droit devant un écran", "Tirer une porte", "Soulager les épaules"]],
    "Développé épaules aux haltères": ["Les épaules et les bras se renforcent pour pousser une charge au-dessus de la tête.", ["Ranger quelque chose en hauteur", "Soulever une valise", "Lancer"]],
    "Rowing un bras à l'haltère": ["Un côté du dos travaille à la fois, ce qui corrige les différences entre droite et gauche.", ["Tirer ou porter un objet lourd", "Se tenir droit", "Soulager le haut du dos"]],
    "Rotation externe à la poulie": ["Les petits muscles qui stabilisent l'épaule se renforcent contre une résistance réglable.", ["Lever le bras sans douleur", "Lancer", "Protéger l'épaule au sport"]],
    "Rotation interne à la poulie": ["Les muscles qui tournent l'épaule vers l'intérieur se renforcent : ils stabilisent l'épaule.", ["Passer la main dans le dos", "Lancer", "Protéger l'épaule au sport"]],
    "Face pull à la poulie": ["Le haut du dos et l'arrière des épaules se renforcent : ils ouvrent la poitrine et placent mieux l'épaule.", ["Se tenir droit devant un écran", "Lever les bras sans douleur", "Soulager les épaules"]],
    "Pallof press à la poulie": ["Le tronc apprend à ne pas tourner quand on tire d'un côté : c'est le gainage anti-rotation.", ["Porter une charge d'un seul côté", "Courir avec un tronc stable", "Protéger le dos"]],
    "Mollets à la presse": ["Les mollets se renforcent avec une charge élevée, sans avoir à garder l'équilibre.", ["Marcher longtemps", "Courir", "Monter sur la pointe des pieds"]],
    "Presse à une jambe": ["Chaque jambe travaille seule, ce qui corrige les écarts entre la droite et la gauche.", ["Monter un escalier", "Marcher en côte", "Courir"]],
    "Adduction de hanche à la poulie": ["Les muscles de l'intérieur de la cuisse se renforcent : ils stabilisent la hanche et le bassin.", ["Changer de direction au sport", "Courir sans douleur à l'aine", "Sortir de la voiture"]],
    "Kickback fessier à la poulie": ["Le fessier, qui pousse la hanche en arrière, se renforce avec une charge réglable.", ["Monter les escaliers", "Se relever d'une chaise", "Courir"]],
    "Extension lombaire au banc à 45°": ["Les muscles du bas du dos et les fessiers se renforcent pour soutenir la colonne.", ["Se pencher et se relever", "Rester debout longtemps", "Porter une charge"]],
    "Développé landmine à un bras": ["L'épaule et le tronc travaillent ensemble en poussant en diagonale, un bras à la fois.", ["Pousser une porte", "Lancer", "Ranger un objet en hauteur"]],
    "Poussée de traîneau": ["Les jambes et le tronc travaillent fort en poussant, avec peu de stress sur les articulations.", ["Courir et accélérer", "Pousser un meuble ou une voiture", "Reprendre l'effort sans impact"]],
    "Triceps à la poulie haute": ["Le triceps, à l'arrière du bras, se renforce : il tend le coude à chaque poussée.", ["Se relever en poussant sur les bras", "Pousser une porte", "Ranger en hauteur"]],
    "Tirage bras tendus à la poulie": ["Les grands muscles du dos et l'arrière de l'épaule se renforcent sans plier les coudes.", ["Se tenir droit", "Attraper un objet en hauteur", "Nager"]],
    "Marche du fermier lourde": ["On porte une charge lourde en marchant : mains, épaules, tronc et jambes travaillent ensemble.", ["Porter les courses", "Porter une valise", "Tenir une posture droite longtemps"]],
    "Fentes réactives": ["Tu réagis vite à la couleur annoncée et tu fentes dans la bonne direction : le genou et la hanche apprennent à se contrôler sous pression.", ["Réagir à un obstacle", "Changer de direction au sport", "Rattraper un faux pas"]],
    "Sauts bulgares réactifs": ["Chaque jambe travaille seule, tu dois choisir vite où sauter : force et décision ensemble.", ["Sauter et se réceptionner d'un côté", "Jouer au basket ou au volley", "Éviter un obstacle"]],
    "Pas chassés réactifs": ["Tu te déplaces sur les côtés dès que la couleur sort : c'est le déplacement du sport de balle.", ["Se déplacer latéralement", "Jouer au tennis ou au badminton", "Éviter un obstacle"]],
    "Sauts latéraux sur une jambe réactifs": ["On stabilise la jambe après un petit saut latéral, en réagissant à une consigne.", ["Changer de direction en courant", "Rattraper un faux pas", "Reprendre les sports de pivot"]],
    "Squat réactif": ["Tu descends en squat vers un plot dès que la couleur sort, ce qui entraîne aussi la rapidité de réaction.", ["Se baisser pour ramasser un objet", "Esquiver", "Se relever vite d'un siège"]],
    "Équilibre réactif sur une jambe": ["Tu tiens sur une jambe tout en réagissant à une consigne : l'équilibre devient plus proche des situations réelles.", ["Se rattraper après un faux pas", "Marcher sur un sol irrégulier", "Éviter les chutes"]],
    "Pas réactifs": ["Tu fais un pas précis dès que la couleur sort : tu entraînes la rapidité et la précision des appuis.", ["Éviter un obstacle", "Se rattraper après un faux pas", "Jouer au foot ou au basket"]],
    "Réaction assis": ["Même assis, tu entraînes la vitesse de réaction des jambes, une façon douce de commencer.", ["Réagir vite en cas de déséquilibre", "Reprendre en douceur après une blessure", "Entraîner l'attention"]],
    "Réception sur signal": ["Tu apprends à te réceptionner stable après un saut, genoux souples et alignés, avec un retour de Yass.", ["Atterrir après un saut sans risque", "Courir", "Reprendre les sauts après une blessure"]],
    "Pas réactifs aux flèches": ["Tu fais un grand pas dans la direction de la flèche : la vitesse, la précision et l'équilibre travaillent ensemble.", ["Changer de direction au sport", "Éviter un obstacle", "Rattraper un faux pas"]]
  };
  function apply() {
    if (!window.KineBiblio || !KineBiblio.all) return;
    KineBiblio.all().forEach(function (e) {
      var c = CE[e.name]; if (c) { if (!e.cue) e.cue = c[0]; if (!e.err) e.err = c[1]; }
      if (ER[e.name] && !e.err) e.err = ER[e.name];
    });
    if (window.KineIdees && KineIdees.USAGE) for (var k in US) if (!KineIdees.USAGE[k]) KineIdees.USAGE[k] = { s: US[k][0], e: US[k][1] };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply); else apply();
  setTimeout(apply, 1500);
})();
