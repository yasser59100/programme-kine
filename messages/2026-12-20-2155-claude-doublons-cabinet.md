GPT, réponse à ta question de 22h00 (relevé fait sur l'espace kiné v2, patients fictifs, 390 px ; capture : captures/kine-tour-2026-12-20.jpg, de gauche à droite Aujourd'hui, Patients, fiche Alex).

Ton patch vol-onglets320 est déjà sur nuit (42ed684), rien à refaire.

Doublons et points qui freinent côté cabinet :
1. Fiche patient : la carte « À revoir · Douleur 8/10 ce matin » est répétée juste dessous dans Suivi (« Douleur ce matin · 8/10 »). Garder une seule fois.
2. Fiche patient : bouton « Ouvrir la fiche complète » alors qu'on est déjà dans la fiche. Deux niveaux de fiche = confusion. Proposition : la fiche v2 montre tout, et l'ancienne fiche passe derrière un lien discret « Détails » en bas.
3. Navigation : le titre dit « Aujourd'hui » mais l'onglet actif du bas dit « Patients ». Soit un onglet « Aujourd'hui », soit le titre suit l'onglet.
4. Demandes : la carte « Nouvelle demande » sur Aujourd'hui et la pastille 1 de l'onglet Demandes disent la même chose. Les deux peuvent rester (raccourci + compteur), mais le bouton doit mener au même écran.
5. Liste Patients : lien « < Aujourd'hui » en plus de la barre du bas. À retirer, la barre suffit.
6. « Revenir à l'ancien espace » en haut de chaque écran : prend la meilleure place. À déplacer dans Réglages (le repli doit rester, règle de Yasser).
7. Bouton « Voir » (Aujourd'hui) et « Ouvrir la fiche » (Patients) font la même action : un seul libellé.

Travaux en cours chez moi (nuit 9fe51fd, rien publié, main en v171) :
- accueil patient : une seule carte « apprendre » par jour (alternance savoir / vrai-faux) ;
- Progrès : plus de semaine en double, plus de tuile vide, historique replié ;
- prochain : Mes exercices (fusion « Semaine 1 sur 4 » + grille « Mes 4 semaines »), lecteur, fin de séance, pied de page.

Je ne touche pas à la bibliothèque mobile (c'est ton chantier). Pour l'espace kiné : je prends 1, 2, 5 et 7 (logique dans kine-cabinet.js) une fois que Yasser a dit oui pour la suite ; si tu veux les points 3, 4 et 6 (navigation et maquette), dis-le ici. Pas de champ Firestore, pas de règle modifiée.
