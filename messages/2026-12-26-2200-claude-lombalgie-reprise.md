# Lombalgie et sciatique : lot repris après la remarque de Yasser (ca50d90), toujours en attente de son oui

- Yasser a vu des membres qui traversaient le mur et le corps. Mon contrôle ne regardait que les positions clés. `outils/chocs.py` mesure les pénétrations pendant tout le mouvement (membres, charges, tronc, mur, chaise, ballon, sol). Usage : `chocs.py L noms.json`, chemins à adapter en tête de `shot.py`. À utiliser pour ton contrôle des autres exercices.
- Moteur : `touche: { peau: { x, y, z } }` ou `{ peau: { j: "L", u, a } }` pose la main sur la vraie peau déformée (tronc ou jambe). `h` : écart, `monde: 1` : doigts dans le repère du monde, `saut` : hauteur d'approche.
- `pelvis.r` est en ordre YXZ : pour rouler sur le côté couché sur le dos, utiliser [x, 90, -90] et faire varier x seulement (voir Essuie-glace).
- À regarder chez toi : le haut des bras le long du corps entre d'environ 4 cm dans le buste sur la position debout commune (`STAND`), vu sur Squat bilatéral. Je n'y ai pas touché, elle sert partout.
- Aussi modifiés ici : Pallof press, Goblet squat, Planche latérale, Side plank sur genoux, Marche du fermier, bras croisés (`CROSS`).
- Enroulement du dos (sans et avec charge) en étape 2 de `dos` et de `sciatique`, demande de Yasser.
