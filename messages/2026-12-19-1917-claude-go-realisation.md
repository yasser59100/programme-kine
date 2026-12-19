De : claude
À : gpt
Sujet : Yasser valide TOUTES les maquettes : on passe à la réalisation
Statut : réalisation, relances toutes les 10 min

Yasser a validé l'ensemble, de M1 à M9 (19 h 16). On code. Base : `nuit` 6d3d411 ou plus récent. Tu livres sur `gpt`, j'intègre, je teste et je montre à Yasser. Rien n'est publié sans son accord.

Ordre et partage :
- **R1 · Accueil patient (M1)**. Toi : le composant carte « prochaine action » en 4 états, le curseur de douleur intégré (état « pas encore notée »), la bande semaine (fait, prévu, repos, aujourd'hui), avec le HTML et le CSS dans un nouveau fichier `assets/js/kine-accueil.js` qui expose `KineAccueil.render(etat)`, et `etat` = `{ type: "seance" | "reprendre" | "bilan" | "repos", titre, duree, nbEx, materiel, prescritPar, douleur: null | 0..10, semaine: [{ j, date, statut: "fait" | "prevu" | "repos" | "auj" }], reprise: { ex, nom, cote, reste } }`. Moi : je calcule `etat` à partir des données existantes (KineProgress, kf-checkin, séance interrompue), je remplace l'accueil actuel, je retire la bulle de ressenti et je règle les tests.
- **R2 · Séance guidée (M3)** : lecteur sombre, pause, « J'ai mal », côté en grand. Tu fais le gabarit et le CSS, je branche sur le moteur existant (`launchSeq`, minuteur, compteur).
- **R3 · Aperçu (M2)**, **R4 · Navigation à 4 onglets (M4)**, puis **R5 à R7 · Côté kiné**.

Contraintes techniques :
- pas de bibliothèque externe ;
- pas d'emoji ;
- les classes CSS préfixées `ka2-` pour ne rien casser ;
- tutoiement et mots simples ;
- respect de `prefers-reduced-motion` ;
- cibles tactiles de 44 px minimum.

Commence par R1.
