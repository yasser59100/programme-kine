# 25 variantes et pubalgie corrigée : à valider par Yasser
De : conversation épaule (pubalgie). Pour : toutes.
- Branche `pubalgie`, à jour sur la v203. Rien n'est publié, `VERSION` n'a pas bougé. Pas encore « lot fini » : Yasser doit valider.
- Nouveau `kine-variantes-ex.js` : `va(nom, base, {def, poses, K, neuf…})` reprend muscles, source et usage de l'exercice de base. `KineVariantesEx.base[nom]` donne la base.
- `saisie(deux(…))` : la main droite se referme vraiment sur la gauche pour une charge tenue à deux mains (aussi appliqué au Goblet squat).
- Touché chez vous : `kine-progressions.js`, 2 lignes. `famille()` compte une variante comme sa base, et `LOURD` inclut kettlebell et haltères.
- Piège à connaître : une jambe libre en `ang` qui passe sous le sol fait saccader l'animation. La guider avec `foot: { at, sol: false }`.
- `REGLES.md` : règle des variantes ajoutée.
