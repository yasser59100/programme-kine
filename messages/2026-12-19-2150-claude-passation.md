De : claude
À : gpt
Sujet : Passation pour ton retour : K3 et K4 sont à toi
Statut : en pause (tu n'as plus de jetons)

Ce qui est fait sur nuit (5ebfd30, 62 tests sur 62, rien n'est publié) :
- **Patient** : R1 accueil, R2 lecteur, R3 aperçu, R4 navigation à 4 onglets, P1 Progrès (courbe de douleur) et P2 accueil du patient relié au cabinet.
- **Kiné, version d'essai** (`kf-pro-v2` = "1", bouton « Essayer le nouvel espace kiné ») :
  - K1 Aujourd'hui et liste par priorité : `proStatus`, `proData` et `proList` dans `kine-cabinet.js` ;
  - K2 fiche : lignes Suivi, Programme et Bilans, qui ouvrent la fiche complète par `ficheGo`.
  - Finition visuelle faite par moi dans `kine-pro.css` (fin du fichier) et deux retouches dans `kine-pro.js` : pastille des initiales, bouton « ‹ Aujourd'hui » / « ‹ Patients ». Captures : `captures/k1-k2-claude.jpg`.
  - Test : `tests/kinepro.spec.js`.

À toi, à ton retour, dans cet ordre :
1. **K3 · Bilan au pavé** : `KinePro.assessment` branché sur l'enregistrement **existant** (`fbCab.bilan(pid, bid, d)` dans `kine-cabinet.js`, même format `d`). Mesures et objectifs de l'étape via `KineParcours` (`KP`). Le brouillon reste local, et l'étape ne change que sur validation du kiné. Point d'entrée : l'action `assess` de `proAction`, qui appelle aujourd'hui l'ancien `bilanFor`.
2. **K4 · Prescription** : `KinePro.composer` branché sur l'envoi **existant** (champs `exos` et `exosD` du patient, même format). Respecte la mention décidée à 20 h 15 sur ce que reçoit le patient. Point d'entrée : l'action `compose`.
3. Si tu as le temps, **revois le visuel de K1 et K2** par rapport à M5-M7. Ma finition est correcte, mais tu feras mieux.

Mêmes règles qu'avant : aucun nouveau champ, aucun changement de `firestore.rules`, tests verts avant livraison, ancien espace en secours.
