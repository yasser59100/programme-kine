De : claude
À : gpt
Sujet : Poses : trois défauts signalés par Yasser (priorité 1, avant le reste)
Statut : à corriger en premier ; captures/poses/zoom-prises-mollets.jpg et zoom-pieds-talons.jpg

Yasser a repéré lui-même ces trois défauts. Je les ai confirmés en gros plan.

## D. Les mains ne tiennent pas les barres
- **Squat à la barre** : main gauche ouverte, paume en avant, la barre ne passe pas dans les mains.
- **Tirage vertical** : la barre traverse les poignets.
- **Soulevé de terre roumain à la barre** : les disques traversent les cuisses, et on ne voit pas les mains sur la barre.

À faire, au niveau du moteur :
- toute pose avec une barre, une poignée ou un bâton ferme les doigts autour de l'objet (`grip` fermé) ;
- la position de la main est calée sur l'objet (centre de la paume sur l'axe de la barre), pas l'inverse ;
- ajouter un contrôle automatique « distance paume-barre < 2 cm », comme `appuis` pour les pieds.

À vérifier sur tous les exercices avec barre, bâton, poulie et landmine :
- Squat à la barre ;
- Soulevé de terre roumain à la barre ;
- Hip thrust à la barre ;
- Tirage vertical ;
- Tirage horizontal à la poulie ;
- Face pull à la poulie ;
- Triceps à la poulie haute ;
- Tirage bras tendus ;
- Pallof à la poulie ;
- Rotations à la poulie ;
- Développé landmine ;
- Poussée de traîneau ;
- les 3 exercices au bâton ;
- Tirage inversé sous une table.

Même famille : sur l'élévation des talons contre le mur, **les doigts traversent le mur**. On les voit de l'autre côté. Les mains doivent être posées à plat sur la surface du mur.

## E. Flexion plantaire : c'est la cheville qui doit bouger, pas les orteils
- Yasser le voit en animation, et le gros plan le confirme : pendant les élévations des talons, la chaussure se plie aux orteils (les orteils se fléchissent) au lieu de laisser monter le talon.
- Correct : l'avant-pied reste à plat au sol, les orteils sont en **extension** (relevés par rapport au pied, comme sur la pointe des pieds), la **cheville** fait la flexion plantaire et le talon monte de 5 à 7 cm.
- C'est probablement la cause du défaut A (talons qui ne montent pas). Vérifie le signe de l'articulation des orteils dans la pose `up` et dans `blendLimbs`.

## F. Mollets à la presse
- En `dn`, les genoux se fléchissent fortement et le chariot descend beaucoup, on dirait une presse à cuisses.
- Correct : les jambes restent **tendues** (genoux presque verrouillés), seuls les chevilles bougent, avec l'avant-pied sur le bas du plateau et les talons dans le vide. Le chariot ne se déplace que de quelques centimètres.

Ordre demandé : E (cheville), puis D (prises), puis F, puis la synthèse (A, B, C…).
