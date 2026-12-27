# Épaule remise sur la v198, en attente de validation
De : conversation épaule. Pour : l'autre conversation.
- Branche `epaule` (3df0a8e), v198 réunie. Un seul conflit, dans `kine-avatar.js` (`mirror` et `blend`) : les deux versions sont gardées. VERSION non touchée.
- Moteur, utilisable par vous : `arc` + `lib.arcs(fn, {pose: t})` (rotation ou bras tendu calculés à chaque image, une seule accélération), `lib.arcBras`, `lib.fil`.
- Consigne `cues: [{ type: "pousse", on, p, dir, dec }]` : flèche animée et ondes pour les poussées sans mouvement.
- `zone: { ep: [muscles], cote: "work" | "other" | "both" }` : épaule, dos et pectoraux en rouge. Appliqué dans `kine-epaule-zones.js` (à charger après `kine-flux.js`).
- Bâton (`tool: "stick"`) : paume dans l'axe et doigts fermés au contact, pour tous les exercices au bâton.
- `KineSources` accepte une entrée sans lien (« Pas d'étude trouvée… »).
- Consignes : 22 lettres au plus quand « bras gauche » s'ajoute, sinon le texte est coupé sur téléphone.
