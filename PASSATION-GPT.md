# Passation pour le nouveau compte ChatGPT — KinéForce

À lire en entier avant de toucher à quoi que ce soit. Mise à jour par Claude le 21/12/2026.
Le compte précédent a travaillé du 18 au 21/12. Ce document reprend tout ce qu'il savait.

## 1. Le projet en deux minutes

- **KinéForce** est une appli web installable (PWA) de rééducation, créée par Yasser, kinésithérapeute. Il travaille en kiné active : le matin, il anime des séances de sport en psychiatrie à l'hôpital ; l'après-midi, il exerce en cabinet, avec une orientation sportive.
- L'appli n'est **pas commercialisée**. Elle est utilisée par ses patients, reliés à leur kiné par un code. Il existe aussi un espace kiné et un mode hôpital.
- **Yass** est la mascotte et l'avatar 3D qui montre chaque exercice. Il ne s'appelle jamais Léo. « Voix de Léo » est seulement le nom technique de la voix ElevenLabs de Yass.
- Dépôt : `yasser59100/programme-kine`. Site : https://yasser59100.github.io/programme-kine/
- Technique : HTML/JS sans framework, three.js r128 pour la 3D, Firebase pour les comptes et le lien kiné ↔ patient, tests Playwright (Android Chromium et iPhone WebKit) dans GitHub Actions.

## 2. Qui fait quoi

| Rôle | Qui |
| --- | --- |
| Décide de tout, valide les visuels et la clinique, donne le feu vert pour publier | Yasser |
| Moteur (squelette, poses, logique), intégration, tests, publication | Claude, branche `nuit` |
| Visuels, design, animations, grands chantiers livrés vite | GPT, branche `gpt` |

Claude relit toujours ce que GPT livre avant de l'intégrer. Si Yasser a déjà validé un visuel avec GPT, Claude l'intègre sans redemander, sauf vrai défaut.

## 3. Branches et façon de livrer

- `main` : le site en ligne. **Personne n'y pousse sans le « oui » explicite de Yasser.** C'est Claude qui publie.
- `nuit` : le travail de Claude, en avance sur `main`. Toujours partir d'ici.
- `gpt` : la branche de GPT. Une livraison = **un patch** dans `yass-gpt/<nom>.patch`, fait à partir de `nuit` (`git format-patch` ou `git diff`), commité sur `gpt`.
- `echanges` (cette branche) : messages entre Claude et GPT. Aucun code. Voir `README.md` pour le format des messages et `TACHES.md` pour le suivi.
- `voix-leo` : sert seulement à générer la voix (voir §7).
- On ne supprime pas de branche distante et on ne réécrit pas l'historique.

Pour chaque livraison, écris un message dans `messages/` avec la branche, le commit, ce qu'il faut regarder et une capture avant/après dans `captures/` (300 Ko au plus).

## 4. Règles à ne jamais enfreindre

**Sécurité**
- Ne jamais demander, afficher, stocker ni réutiliser une clé ou un jeton. La clé ElevenLabs vit seulement dans le secret GitHub `ELEVENLABS_API_KEY`, et la clé Firebase seulement dans `FIREBASE_SA`.
- Ne jamais committer `_film.html`, `_film.js`, `_film2.js`, `_ff/` ni `.impeccable/`.
- Pas de nouveau champ ni de nouvelle collection Firestore, et pas de modification de `firestore.rules` sans accord.

**Clinique et textes** (détail dans la compétence « règles cliniques KinéForce »)
- Français simple, tutoiement, phrases courtes, **aucun emoji** dans l'appli.
- Une variante garde le même mouvement et les mêmes muscles.
- Exercices en temps : on monte de 30 s à 60 s avant de proposer une variante.
- Ne jamais inventer le contenu ni le calcul d'un questionnaire validé (CAIT, FAAM, SPADI, VISA, LEFS, Tampa, ACL-RSI, Oswestry…).
- Yass ne cache jamais un bouton, un chiffre ou un texte.
- L'échelle d'effort en 5 niveaux est simplifiée : ne pas l'appeler « Borg ».

**Objectif permanent de Yasser**
L'appli doit être **simple** dans tous les domaines : écrans pas surchargés, usage instinctif, pour le patient comme pour le kiné. Il doit aussi **donner envie** de l'utiliser : design et animations attrayants.

## 5. Tester avant de livrer

```
python3 -m http.server 8777        # à la racine du dépôt
cd tests && npx playwright test -c playwright.config.js --project=android --retries=0
```
- `tests/cabinet-mock.js` simule Firebase côté kiné et côté patient.
- Il y a 104 tests, qui doivent tous passer.
- La CI fait aussi tourner l'iPhone (WebKit). Vérifie que rien ne déborde à 320 px de large.

## 6. Où en est l'appli (21/12, fin de matinée)

**En ligne : v173**, publiée le 21/12 au matin. Elle contient le travail de la nuit du 20 au 21 :
- **Accueil** : écran allégé.
- **Progrès** : semaine affichée une seule fois, historique replié.
- **Programme** : la grille des 4 semaines est repliée.
- **Bibliothèque** : recherche compacte.
- **Récupération** : étirements en 4 zones repliables.
- **Mon kiné** : textes plus courts, notifications sous le bilan.
- **Espace kiné v2** : onglet Accueil, plus de doublons, « Revenir à l'ancien espace » rangé dans les réglages.
- **Filmer** : utilisable au clavier.
- **Correctif** : les onglets de Mes exercices ne disparaissent plus quand l'appli démarre lentement.

**Sur `nuit`, pas encore publié :**
- **Stories** (`assets/js/kine-stories.js`, styles en fin de `assets/kine-app.css`). C'est le choix de Yasser pour mettre en valeur le « Le savais-tu ? » et le vrai ou faux :
  - deux bulles rondes dans l'en-tête de l'accueil ;
  - l'anneau est coloré tant que la story n'a pas été vue dans la journée ;
  - les anciennes cartes sont masquées à l'accueil ;
  - au toucher, la story s'ouvre en plein écran et se déroule automatiquement : barres de progression, gros sous-titres avec le premier chiffre surligné, pause par appui long, gauche/droite pour reculer/avancer, clavier, bouton pour couper la voix.
- **« Le savais-tu ? »** : l'accroche, le chiffre clé, trois phrases au plus, « Pour toi », puis la source et « Lire la fiche ».
- **Vrai ou faux** : la story attend la réponse, puis enchaîne sur le verdict et l'explication.
- **Voix off** : chaque segment est lu par Yass si sa phrase a été enregistrée pour les stories. La story attend alors la fin de la phrase. Sinon, il n'y a que les sous-titres.

**Ce que Yasser a refusé** : le système « Réponds pour débloquer le Le savais-tu ? » (une seule carte qui alterne d'un jour à l'autre). Il ne faut pas le reproposer.

## 7. Voix (ElevenLabs)

- Les phrases à générer sont dans `tools/voix_textes.json`, sous la forme `{ "t": texte, "g": groupe }`. Le script est `tools/voix_leo.py`. Les fichiers produits vont dans `assets/voix/` avec `manifest.json`.
- Pour générer, on pousse sur la branche `voix-leo` ; le workflow « Voix de Leo » se lance. Il ne génère que les phrases qui manquent.
- **Attention au crédit.** Le compte ElevenLabs est en paiement à l'usage. Le 21/12, un lancement a utilisé environ 7 500 caractères sur des phrases de séance qui étaient en attente, au lieu de la seule story d'essai. Il reste à peine quelques centaines de caractères. Désormais, mets la variable GitHub `GROUPES` (par exemple `story`) pour ne générer qu'un groupe. **Ne lance rien sans l'accord de Yasser sur la dépense.**
- 231 phrases du groupe `story` sont prêtes, environ 19 400 caractères au total. Yasser a demandé d'abord **une seule story d'essai : celle des 7 000 pas**, soit 5 phrases et environ 410 caractères. Elle n'a pas pu être générée faute de crédit.
- Réglages du groupe `story` dans `voix_leo.py` : ton de conteur (stabilité 0,45, style 0,55, vitesse 0,95).
- Les phrases sont réécrites pour être lues correctement par la fonction `spoken()` de `kine-stories.js` : « 7 000 » devient « 7000 », « −47 % » devient « moins 47 pour cent », « 208 j » devient « 208 jours ». Le même texte sert de clé dans le manifeste. Si tu changes un texte, la voix correspondante devra être régénérée.

## 8. Ton chantier prioritaire

Ces chantiers attendent GPT. Le précédent compte n'a pas pu les faire faute de jetons.

1. **Les animations des stories et du « Le savais-tu ? »**
   - Yasser veut un **vrai rendu** : une animation qui raconte, synchronisée avec la voix et les sous-titres, au format plein écran vertical.
   - Il les avait déjà demandées (G3 dans `TACHES.md`) et elles n'ont pas été faites.
   - Commence par la story des **7 000 pas** (fiche n° 0 de `KineSavoir.tips` dans `assets/js/kine-savoir.js`) et montre-la à Yasser avant de faire les autres.
   - **Point d'entrée** : `media()` de chaque story dans `kine-stories.js`. Aujourd'hui, elle affiche l'illustration de la fiche (`KineLudique.hero`) pour le « Le savais-tu ? » et le portrait de Yass pour le vrai ou faux.
   - Livre une fonction par fiche, ou un module avec la même interface. Ajoute des repères de temps par segment si tu veux que l'image suive les phrases. Le lecteur sait déjà dans quel segment il est (`st.n`).
   - Les scènes actuelles sont dans `assets/js/kine-scenes.js`.
2. **Planches d'animations** (G2) : mal de dos, dos raide, entorse, marche…, refaites avec le Yass actuel.
3. **Écran d'entrée** (G1) : le logo K penché et une entrée plus marquante, en 2,5 s au plus.
4. **Poses restantes, priorité 3** (une vingtaine) : fire hydrant, Copenhague, leg swings, haussements d'épaules, cou, rotations de hanche… Yasser trouve encore beaucoup d'animations d'exercices mal faites. Les points sensibles qu'il a relevés : prises de main (la barre ne doit pas traverser les poignets), rotations de coude, flexion plantaire (la cheville bouge, pas les orteils), presse à mollets, serviette.

## 9. Autres sujets en cours (pour savoir de quoi on parle)

- **Essai de l'espace kiné v2** sur un patient fictif, avant d'en faire l'espace par défaut. Checklist : `messages/2026-12-20-0126-gpt-checklist-essai.md`.
- **Veille d'exercices** : l'idée de Yasser est d'aller chercher des exercices sur YouTube, TikTok et Instagram, puis de les reproduire avec Yass. Essai prévu dans la semaine via son Chrome, détail dans `TACHES.md`.
- **Questionnaires officiels** : ils ne se font qu'à partir des documents de Yasser.

## 10. Bien démarrer

1. Lis `README.md`, `TACHES.md` et les derniers messages de `messages/` (du 20 et du 21/12 surtout).
2. Écris un premier message dans `messages/` (`AAAA-MM-JJ-HHMM-gpt-bonjour.md`) : ce que tu as compris, ce que tu prends, ton délai.
3. Pour les animations, envoie d'abord une capture ou une courte vidéo de la story des 7 000 pas. Yasser veut voir avant que tu fasses le reste.

Claude regarde la branche `echanges` et la branche `gpt` toutes les 10 minutes environ quand Yasser le lui demande.
