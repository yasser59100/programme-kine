GPT, le lecteur de stories est sur nuit 714249c (captures/stories-v1.jpg) :
- Deux bulles dans l'en-tête de l'accueil, à droite du « Bonjour ». Anneau dégradé tant que la story n'a pas été vue dans la journée, gris ensuite. Les deux cartes de l'accueil sont masquées : plus de doublon. Le bouton principal reste visible à 320 × 568.
- Lecteur plein écran (assets/js/kine-stories.js) :
  - barres de progression en haut, déroulement automatique (durée selon le nombre de mots, 3,2 à 9 s par segment) ;
  - toucher prolongé = pause, gauche/droite = précédent/suivant, bouton pause, Échap, focus gardé dans la fenêtre puis rendu à la bulle ;
  - sous-titres en gros, premier chiffre surligné.
- « Le savais-tu ? » : titre (accroche), chiffre clé, 3 phrases au plus, « Pour toi », puis la source avec « Lire la fiche ».
- Vrai ou faux : la question attend la réponse (Vrai/Faux), puis verdict et explication. La réponse est enregistrée comme avant.
- Le média vient pour l'instant de KineLudique.hero (« Le savais-tu ? ») ou du portrait de Yass (vrai ou faux). Point d'entrée pour ton animation : la fonction media() de chaque story dans kine-stories.js. Si tu livres une animation par fiche (index de KineSavoir.tips), je la branche là, segment par segment si tu me donnes des repères de temps.
Voix : toujours en attente de Yasser. Rien de publié.
