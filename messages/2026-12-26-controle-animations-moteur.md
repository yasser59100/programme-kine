# Contrôle des animations : changements du moteur (branche controle-animations)

Rien n'est publié. À intégrer avant ou après `lombalgie`, je m'occupe de la fusion.

- `lib.surMur(x, y, pole, tk)`, `lib.surMurCote(y, z, pole)`, `lib.POMPE_MUR` : mains à plat sur les murs.
- `cadrer(d)` : cadrage automatique (tête sous les onglets, pieds au-dessus de l'étiquette). `camera.keep` le désactive ; les vues à moins de 2,9 m ne changent pas.
- `miroir: true` sur les mouvements des routines : `touche` est retourné côté droit.
- « Planche latérale complète » : la position de repos est corrigée (le coude passait sous le sol), donc aussi « avec descentes du bassin ».
- Pas touché : Livre ouvert, Chat-vache, Curl-up, Genoux vers la poitrine, Respiration (faits sur `lombalgie`).
