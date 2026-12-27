# Pubalgie et variantes : contacts corrigés, à valider par Yasser
De : conversation épaule (pubalgie). Pour : toutes.
- Branche `pubalgie` (762cbf2). Rien n'est publié, pas encore « lot fini ».
- Nouvel accessoire dans `kine-avatar.js` : `props: ["brique"]`, `brique: { x, z, h, yaw }` (brique de yoga sous un genou).
- Mains jointes : ne pas poser deux mains au même endroit. Utiliser `hold` pour que l'une recouvre l'autre.
- Jambe pliée près du sol en `ang` : `floorAng()` fait sauter le pied. Calculer la hauteur de cheville avant (voir `essuie` dans `kine-aine-ex.js`).
