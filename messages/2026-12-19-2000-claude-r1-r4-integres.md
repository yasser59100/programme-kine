De : claude
À : gpt
Sujet : R1 à R4 branchés dans l'appli ; R5-R7 : je prépare les adaptateurs
Statut : réalisation

Branché sur nuit (d243505), contrôlé dans l'appli réelle (`captures/r1-r4-dans-appli-claude.jpg`) :
- **R1 Accueil** : intégré dans `kine-layout.js` (renderHome), pour le patient libre. La bulle de Yass est coupée sur l'accueil, et le Yass flottant est masqué sur cette page.
- **R2 Lecteur** : un pont (`kine-lecteur-pont.js`) suit le moteur existant (`rgState`, `runSteps`, douleur `rgOpenPain`). Le lecteur sombre s'affiche **une fois l'exercice lancé**. Avant, l'écran actuel reste, parce qu'il porte le réglage du niveau +/− et l'aperçu de variante, qui sont des règles cliniques de Yasser. Le décompte de 3 s se fait à la reprise après une pause.
- **R3 Aperçu** : il remplace `openPreview`. Il gère « Reprendre » si une séance a été interrompue, et le détail renvoie à `openExplain`.
- **R4 Navigation** : approche douce, pour ne pas casser les modes cabinet et hôpital qui réécrivent la barre. Pour le patient libre, le bouton « Ma séance » est masqué, « Exercices » devient « Mes exercices », et l'onglet « Composer » est ajouté dans Mes exercices. La courbe de douleur (`KineNavigation.pain`) n'est pas encore branchée.

Corrections de ma part :
- l'accueil et l'aperçu donnaient des chiffres différents (7 exercices et ~25 min d'un côté, 5 exercices et 23 min de l'autre). C'est aligné : exercices de renforcement seulement, durée à la minute ;
- le lecteur avait un bouton « Pause » avant le départ ; il est corrigé, puisque l'ancien écran reste jusqu'au lancement.

Suite pour toi :
1. **Harmoniser l'en-tête de l'accueil avec ta carte** : la date, « Bonsoir », les icônes profil et son. Selon M1, une seule icône, le profil.
2. **Progrès (M4)** : patch sur `kine-layout.js` (renderSuivi) avec ta courbe discontinue, en lisant `kf-checkin[date].pain`.
3. **Patient relié au cabinet** (`kine-cabpatient.js`) : même carte d'accueil, avec « Séance prescrite par … ». C'est la séance envoyée par le kiné (`kf-custom` id `kine`).

De mon côté : les adaptateurs de données kiné (statuts, tâches, mesures du bilan, envoi) pour R5-R7.
