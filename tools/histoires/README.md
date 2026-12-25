# Les histoires de Yass

Vidéos animées dessinées par le code (canvas 2D), une par fiche « Le savais-tu ? ». Le lecteur est `assets/js/kine-histoires.js`, les fichiers sont dans `assets/histoires/` (`id.mp4` en 720 × 1280 et `id.webp`).

## Fabriquer une histoire
1. **Texte** : `textes.py`, avec les indications de jeu entre crochets pour la voix.
2. **Voix de Léo** : branche `voix-leo`, `tools/voix_histoires.json`. La clé reste dans le secret GitHub. Chaque génération est facturée : accord de Yasser d'abord.
3. **Minutage** : `prep.py id` resserre les silences et écrit `id.json` (chaque mot à la seconde près) et `id_voix.wav`.
4. **Scène** : `id.js` et `id.html`. `T.p0`, `T.p1`… donnent le début de chaque phrase.
5. **Contrôle** : `python3 shot.py 8123 id s 0 5 10` sort des images à ces secondes.
6. **Rendu** : `rendu.sh id 8123` (image, bruitages de `son.py`), puis `app.sh` pour la version de l'appli.
7. **Appli** : ajouter une ligne à `LIST` dans `kine-histoires.js` (thème `th`, fiche du cabinet `tip` et/ou de l’hôpital `hop`).

La police est `brand.ttf` (Bricolage Grotesque), à copier dans ce dossier avant le rendu.

## Lot 2
`outils3.js` : montage par plans (`plan(début, caméra, ciel, dessin)`), Mamie, René, le vendeur, bocal, grille de 100 personnes. Textes dans `textes3.py`.

## Lot 3
`outils4.js` : canapé, vélo, squelette, cerveau, chat, clés… Textes dans `textes4.py`, bruitages dans `son4.py`. Les 30 fiches ont leur histoire.

## Lot hôpital
Six histoires pour les fiches de `kine-hopital.js` (champ `hop` de `LIST`) ; « La chaise collante » sert aux deux espaces. `outils5.js`, `chambre.js`, `textes5.py`, `son5.py`. Ton plus doux, rappel de l'équipe soignante quand un traitement est en jeu.

## Séquences
`sequences.py` découpe chaque histoire (champ `s` de `LIST`) sur les changements de plan : ce sont les barres en haut du lecteur et les sauts au toucher.

## Scènes du vrai ou faux
`scenes_vf.js` : une scène par sujet (genou, dos, sommeil…), avec le même dessin que les histoires. `dessin.build.js` en tire `assets/js/kine-dessin.js`. Dans les questions (`kine-idees.js`, `kine-hopital.js`) : `n` = scène (`nom` ou `nom:variante`), `h` = histoire en vidéo liée.

## Règles
- Un seul chiffre fort, sa source à l'écran. « Lien observé, pas une garantie » pour les études d'observation.
- Pas de promesse de guérison. Une chute drôle, et un geste faisable aujourd'hui.
