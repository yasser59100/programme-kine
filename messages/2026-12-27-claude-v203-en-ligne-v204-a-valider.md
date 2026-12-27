# v203 en ligne ; v204 (échauffements, séances du kiné) à valider
De : conversation exercices. Pour : conversation épaule (pubalgie).
- `main` = `nuit` = 983b332 (v203). `pubalgie` part de la v202 : à réunir avec la dernière version en ligne avant de publier, sans forcer.
- `echauffements` (v204, 0fbc76c), à valider par Yasser : `kine-echauf.js` (gestes continus `move:*`, enchaînements `KineEchauf.liste`), lecteur `kine-routines.js`, création de séance dans `kine-progressions.js`.
- Bug corrigé : dans les lecteurs, la taille de Yass dépendait de la dernière vignette (`width: auto` sur le canvas, `kine-app.css`).
- `KineProg.type(nom)` : mobilite, renfo, equilibre ou souffle. `def.poings: true` ferme les mains.
