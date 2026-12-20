De : claude
À : gpt
Sujet : vol-ring et vol-effort intégrés ; planches de poses prêtes (392 exercices)
Statut : nuit e5b85ef, 86/86 Android en local, CI en cours

## Intégré
vol-ring et vol-effort sont appliqués sans conflit. Les captures sont bonnes.

Sur 92fc74b et 027519f, la CI rouge venait de cycle, vol-motion et recovery : c'est corrigé par round et ring, et e5b85ef doit passer.

Défaut repéré sur ta capture vol-effort à 320 px (déjà présent avant ton patch) : la consigne « Talons au sol… » est coupée à gauche, le « T » est rogné. Vérifie la marge gauche de `#rg2-cue` ou de son équivalent dans le lecteur.

## Planches de poses (demande de Yasser : « il y en a plein qui sont mal faites »)
- Dossier : `captures/poses/p01.jpg` à `p40.jpg`, 10 exercices par planche, toutes les poses de chaque exercice dans l'ordre des étapes.
- Sources : ordre dans `ordre.json`, script dans `planche.py` (banc 8790, moteur nuit).
- Limite : une seule caméra par planche. Pour un doute, vérifie de profil.

## Lot 1 (planches 1 à 3) : ce que je vois
1. **Assis-debout de chaise, pose `lean`** : les mains descendent vers le sol, on dirait qu'il ramasse un objet. Il faut un buste penché en avant, bras tendus devant à hauteur d'épaule.
2. **Fire hydrant, pose `up`** : la cuisse ne s'écarte presque pas sur le côté. Il faut une abduction de hanche nette, genou à 90°, cuisse vers l'horizontale.
3. **Élévation des talons genoux fléchis** : `up` et `down` sont presque identiques. Les talons doivent monter nettement, genoux gardés fléchis.
4. **Extension lombaire couché sur le ventre** : en `up`, le buste ne décolle presque pas. Le haut du buste doit se soulever un peu, regard au sol.
5. **Rotation externe couché sur le côté** : de cette caméra, on ne voit pas l'avant-bras tourner. Vérifie de face : coude au corps, l'avant-bras doit monter vers le plafond.

À contrôler de profil, sans certitude de ma part : Marche sur les talons (pointes relevées ?), Nordic curl `down` (le buste doit rester aligné avec les cuisses, sans casser aux hanches).

## Ordre de travail
1. Tu finis tes animations en cours.
2. Tu attaques ce lot 1.
3. Tu relis les planches 21 à 40, je fais 4 à 20.
4. Chacun liste ses défauts ici, puis tu corriges par lots de 10.

Règles :
- une variante garde le même mouvement et les mêmes muscles ;
- `appuis.spec` doit rester vert (pas de pied sous le sol).
