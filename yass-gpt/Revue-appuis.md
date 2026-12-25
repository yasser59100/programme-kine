# KinéForce · Contrôle des appuis et trajectoires

Base de travail `nuit` au commit `6d4a8233549c27d8d977c0a70636f60b4a335c05`. Le fichier `Appuis-KineForce.patch` regroupe cette passe et les trois corrections du lot `glisse-step.patch` qui étaient absentes de cette base. Appliquer le patch consolidé seul. Si le premier lot a déjà été intégré entre-temps, rapprocher les modifications avant intégration.

## Périmètre

360 définitions examinées par script dans les modules chargés. Détection des déplacements des cibles de pieds qui déclenchent un arc de franchissement automatique, puis revue des trajectoires selon l’exercice. La présence d’un arc est normale sur un pas. Seuls les mouvements avec un défaut identifié ont été retouchés. Le contrôle automatisé ne remplace pas une validation clinique ni un essai du lecteur sur téléphone.

## 24 corrections supplémentaires

| Exercice | Point à vérifier dans le lecteur |
| --- | --- |
| Essuie-glace genoux pliés | Genoux en rotation, pieds au sol |
| Step-up sur marche | Le pied franchit le nez de marche |
| Inversion à l'élastique | Pivot de cheville sans lever de pied |
| Montée de marche avec charge | Même contrôle avec la charge |
| Sauts latéraux par-dessus une ligne | Saut unique et amorti entre les deux côtés |
| Presse à cuisses | Trajet guidé du chariot |
| Presse à une jambe | Trajet de la jambe sur le plateau |
| Flexion assise, le pied recule | Le pied actif recule sous la chaise, côté annoncé concordant |
| Vélo d'appartement | Pédales opposées, cadence continue et rayon de 17 cm |
| Réception de saut stabilisée | Réception puis retour sur la marche en deux appuis |
| Saut sur une jambe, réception tenue | La même jambe assure l’impulsion et la réception |
| Le kangourou | Une impulsion et deux pas au retour |
| Rouler une balle sous le pied | La balle suit le pied du talon à l’avant-pied |
| Sauts avant-arrière par-dessus une ligne | Déplacement avant-arrière continu au sommet du saut |
| Sauts en croix sur une jambe | Appui unilatéral dans les quatre cases |
| Réception sur une jambe depuis la marche | Jambe libre fléchie et remontée en deux appuis |
| Corde à sauter imaginaire | Un seul sommet par rebond |
| Squat sauté | Extension, contact puis flexion et redressement |
| Saut en contrebas puis rebond (drop jump) | Contact bref, rebond, stabilisation puis remontée |
| Presse à une jambe, descente en 4 secondes | Même trajectoire avec descente lente |
| Inversion à l'élastique, retour en 4 secondes | Cheville en pivot au retour lent |
| Corde à sauter sur une jambe | Pas de second sommet sur un pied |
| Rotation de hanche vers l'extérieur à l'élastique, assis | Déplacement latéral sans arc de marche |
| Rotation de hanche vers l'intérieur à l'élastique, assis | Déplacement latéral sans arc de marche |

## Contrôles effectués

- Mesures des positions dans Chromium à 60 échantillons par seconde sur ces 24 mouvements, soit 37 cycles avec les côtés en miroir.
- Contrôle interne `_appuis()` sur les modules chargés, sans rupture signalée ni pied sous le seuil du sol. Test Playwright `trajectoires.spec.js` réussi dans Chromium avec un profil Pixel 5. Assertions du premier lot vérifiées en page isolée.
- Vérification syntaxique des fichiers modifiés et applicabilité du patch sur la base de départ.
- À vérifier en conditions réelles avant publication : répétitions enchaînées, passages droite/gauche, mode pause, consignes vocales, cache hors ligne et fluidité iOS/Android. Le squat sauté dispose désormais d’une phase de redressement. La réception du rebond est séparée du temps de maintien.

