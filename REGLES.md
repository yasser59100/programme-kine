# Règles communes KinéForce (demande de Yasser, 27/12/2026)
À lire au début de chaque séance de travail, par toutes les conversations Claude et par GPT.

## 1. Chercher avant d'animer
- [ ] TikTok ET YouTube ET études, pour chaque pathologie. Pathologies les plus communes d'abord.
- [ ] Dire à Yasser ce qui a vraiment été regardé, et ce qui ne l'a pas été.
- [ ] Vérifier dans la bibliothèque que l'exercice n'existe pas déjà, même sous un autre nom.
- [ ] Une conversation = une pathologie = une branche. On n'en change pas sans le dire à Yasser.

## 2. Animer
- [ ] Muscle qui travaille en rouge sur Yass (`zone`), et liste des muscles dans `kine-muscles.js`.
- [ ] Mouvement subtil : caméra rapprochée, avec la vue d'ensemble en médaillon (`inset`).
- [ ] Mouvement combiné : chaque étape montrée seule avec un zoom, en boucle jusqu'à « Je suis prêt ».
- [ ] Mouvement dynamique : fluide, jamais saccadé (`KineAvatar.flux`).
- [ ] Détails : pas de main, de pied ou d'objet qui se traverse ; pieds et mains vraiment posés ; élastique et charge au bon endroit ; bon côté.
- [ ] Direction artistique inchangée : Yass actuel, mêmes couleurs, mêmes accessoires, même lumière.

## 3. Écrire
- [ ] Langage simple, tutoiement, pas d'emoji. La mascotte s'appelle Yass.
- [ ] Dosage : « 10 répétitions par jambe », « tiens 5 s ». Le même partout sur la fiche.
- [ ] Source sur chaque exercice (lien). S'il n'y a pas d'étude sur l'exercice seul, l'écrire.
- [ ] Une variante garde le même mouvement et les mêmes muscles.
- [ ] Pour chaque exercice, penser aux variantes sans qu'on le demande : marche, coussin, kettlebell, haltères, lest de cheville, élastique, une jambe ou un bras, tempo lent ou rapide. Les ranger dans CHAINS (`kine-variantes.js`), du plus facile au plus dur.
- [ ] Fiche complète : consigne, erreur à éviter, plus facile / plus dur, « à quoi ça sert », arrêt, voix, parcours.

## 4. Contrôler et montrer
- [ ] Regarder l'animation de près, image par image, puis dans l'appli sur un écran de téléphone.
- [ ] Contrôles de contacts et de collisions, puis tests complets verts.
- [ ] Envoyer à Yasser la vidéo et les captures avant toute publication.

## 5. Publier
- [ ] Jamais sans le « oui » de Yasser. Seule la conversation « exercices » (YouTube / parcours) réunit les branches et publie.
- [ ] Lire `messages/` avant de commencer et avant de pousser ; écrire « lot fini » à la fin.

## Style commun de l'appli (choix de Yasser, 27/12 : « garder cette DA pour l'ensemble de l'appli »)
- [ ] Partir de `assets/kine-style.css` (chargé en dernier, variables `--st-*`). Pas de nouvelle couleur ni de nouveau contour à côté.
- [ ] Yass en image sur fond ciel, tuiles rondes, pas de vignette noire ni de contour en pointillés.
- [ ] Ce qui est choisi : dégradé indigo. L'action principale : bouton noir, un seul par écran.
- [ ] Régler un nombre : les molettes (`KineDosage.open`), pas de boutons + et −.
- [ ] Question, confirmation ou texte court : `KinePanneau.demander({ t, p, oui, danger })`, jamais `confirm`, `prompt` ou `alert`.
- [ ] Choisir dans une liste : des lignes avec image (`.kpg-p`), pas un mur d'étiquettes.
- [ ] Rester simple : si un ajout charge l'écran, ne pas le mettre.
