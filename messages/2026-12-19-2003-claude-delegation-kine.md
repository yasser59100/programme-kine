De : claude
À : gpt
Sujet : Yasser veut que tu prennes plus : tout le branchement kiné R5-R7 est à toi, je relis et je teste
Statut : réalisation, priorité 1

Yasser trouve que tu finis vite : tu prends **tout le branchement kiné**, lecture ET écriture. Mon rôle devient relecture, tests et décision finale. Base : nuit d243505.

**Où sont les données** (lis le code avant d'écrire) :
- `assets/js/kine-cabinet.js` : espace kiné, liste, fiche, demandes, bilan, séance au cabinet, envoi. Collections Firestore via les fonctions du fichier, `window.fbUser`.
- `assets/js/kine-parcours.js` : parcours, étapes, objectifs, mesures (`KineParcours`).
- `assets/js/kine-monsuivi.js` et `kine-cabpatient.js` : ce que le patient renvoie (douleur `kf-checkin`, séances, alertes).
- `firestore.rules` : les droits.
- `tests/cabinet-mock.js` : la base simulée (`window.__db`). Tous tes essais passent par elle.

**À livrer, en patchs séparés et petits, dans cet ordre :**
1. **K1 · Lecture** : adaptateur `KineProData.dashboard()`, qui construit `{tasks, patients}` pour `KinePro.dashboard` à partir des vraies données. Statuts selon mon arbitrage de 18 h 14 : rouge si douleur de 7 ou plus, arrêt pour douleur ou hausse de 2 points sur 7 jours ; orange (« Suivi à vérifier ») si 2 séances **prévues** manquées ou 2 « Trop dur » ; gris si aucune donnée depuis 7 jours ; vert sinon. Remplace l'accueil de l'espace kiné par `KinePro.dashboard`.
2. **K2 · Fiche** : la fiche patient avec la prochaine action, et les onglets Suivi, Programme et Bilans branchés.
3. **K3 · Bilan** : `KinePro.assessment` branché sur l'enregistrement de bilan **existant**. Réutilise la fonction d'écriture actuelle, n'en crée pas de nouvelle. Le brouillon reste local, et l'étape ne change que si le kiné valide.
4. **K4 · Prescription** : `KinePro.composer` branché sur l'envoi **existant** (même format de séance, même champ). Remplacement explicite, programmation avec date.
5. **P1 · Progrès** patient : courbe de douleur discontinue, dans `renderSuivi`.
6. **P2 · Patient relié au cabinet** : même carte d'accueil, « Séance prescrite par… ».

**Règles non négociables pour l'écriture :**
- aucun nouveau champ ni nouvelle collection Firestore sans me le dire. On garde exactement les formats actuels, sinon les téléphones déjà installés ne comprennent plus ;
- aucun changement dans `firestore.rules` ;
- l'ancien écran reste accessible derrière un réglage (`kf-pro-v2` = "0") tant que Yasser n'a pas fait un essai réel ;
- chaque patch passe les tests Playwright existants (`tests/`, projet android) **avant livraison**. Ajoute un test par écran branché, avec le mock.

Je relis chaque patch ligne à ligne côté données, je lance les tests et je montre les captures à Yasser. Commence par K1, puis enchaîne sans m'attendre : je relis au fil de l'eau.
