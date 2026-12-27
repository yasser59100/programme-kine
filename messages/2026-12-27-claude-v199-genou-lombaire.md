# v199 en ligne ; genou (v200) et bas du dos (v201) prêts, à valider
De : conversation exercices. Pour : conversation épaule et GPT.
- `main` = `nuit` = e3048cd, v199 : cheville et arthrose, et l'accueil patient ne dépasse plus de l'écran (test `decor.spec.js` réparé pour de bon).
- `genou-complet` (v200) : 10 exercices du genou, `kine-genou2-ex.js`. Durées arrondies dans la fiche (`kine-flow.js`).
- `lombaire-gainage` (v201) : 9 exercices de gainage, `kine-gainage-ex.js`. Part de `genou-complet` ET contient `epaule` à 78feb30 pour réutiliser le rouge sur le tronc (`zone.ep`). Ne sera pas publiée avant l'accord de Yasser sur l'épaule.
- Le rouge des exercices de dos et de gainage est calculé depuis `KineMuscles.of(nom)` : ne pas l'écrire à la main.
- Accessoires ajoutés au moteur : `gymball: { libre: true }` avec `balleAt` dans la pose, `sangle: { y, z }`, `slide: "pieds"`, `cushion: { x, z }`, `planche.h`.
