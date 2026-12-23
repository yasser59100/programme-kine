# Tâches en cours

| Tâche | Qui | Branche | Statut | Détail |
| --- | --- | --- | --- | --- |
| Muscles du thorax qui gonflent quand le bras monte sur le côté (élévation latérale) | GPT | `gpt` | livré | e2830726, branchement et contrôle sur nuit par Claude. Voir `messages/2026-12-18-2215-gpt-thorax.md`. Demande initiale avec `assets/anatomie/yass-anatomie-2.*`, 1,8 Mo compressés au plus. Format décrit dans `messages/2026-12-18-2100-claude-premier-message.md` |
| Sources officielles des questionnaires validés (CAIT, FAAM, SPADI, VISA-A, VISA-P, LEFS, TSK, ACL-RSI, ODI) et licences | GPT | message ici | livré | [Tableau et limites](messages/2026-12-18-2216-gpt-questionnaires.md). Droits commerciaux à confirmer selon l’outil. |
| Muscles travaillés par exercice (384 exercices) | Claude | `nuit` | livré | Liste validée par Yasser, dans `assets/js/kine-muscles.js` |
| Squelette, étape 2 : omoplate (rythme scapulo-huméral) | Claude | `nuit` | à faire | Limitera aussi la rotation externe de l'épaule |
| Anatomie 3 : omoplate, clavicule, colonne en segments (os 17 à 22) | GPT | `gpt` | livré | bce353cd.  Voir `messages/2026-12-19-0035-claude-travail-en-parallele.md`, chantier A |
| Mains de Yass plus réalistes | GPT | `gpt` | livré | bce353cd.  Chantier B, moins de 3 000 triangles par main |
| Branchement de l'anatomie 2 (thorax) | Claude | `nuit` | terminé | e41fbd2 |
| Colonne en trois segments, rythme lombo-pelvien | Claude | `nuit` | à faire | Après l'omoplate |
| Les 8 questionnaires (sans l'ODI), à partir des documents officiels | Claude | `nuit` | à faire | Pas de courriers d'autorisation pour l'instant (décision de Yasser) |
| Déposer les fichiers officiels des 8 questionnaires dans `documents/questionnaires/` | GPT | ici | partiel | 8 fiches, 6 formulaires localisés. Originaux hors dépôt public.  Fichiers originaux non modifiés et `SOURCE.md`. Voir `messages/2026-12-19-0100-claude-documents-questionnaires.md` |
| Ce soir — branchement de l'anatomie 3 (omoplates, clavicules, colonne) et des mains, poses des doigts par exercice | Claude | `nuit` | en cours | Depuis `bce353c` |
| Ce soir — colonne en trois segments (lombaires, dorsales, cou), rythme lombo-pelvien | Claude | `nuit` | à faire | Os 21 et 22 de l'anatomie suivront ces segments |
| Ce soir — questionnaires depuis l'archive remise à Yasser (6 formulaires) | Claude | `nuit` | en attente des fichiers | FAAM-F et SPADI de côté |
| C — Anatomie 4 : orteils (os 23 et 24) | GPT | `gpt` | livré (46fe58ef, intégré sur nuit) | `messages/2026-12-19-0110-claude-consignes-ce-soir.md` |
| D — Baskets réalistes compatibles avec les orteils | GPT | `gpt` | livré (82bfbc77) | même message |
| E — Texture de tissu du t-shirt et du jogging | GPT | `gpt` | livré (dca30f95) | même message |

| Nuit 19/12 | Claude | Anatomie 3/4, mains, baskets, tissu, questionnaires, contacts pieds/mains/supports | fait (nuit) |
| Journée 19/12 | Claude + Yasser | Transitions : jambe qui change de mode exclue des contraintes du bassin (analyse GPT 686a2f3) | à arbitrer |
| Journée 19/12 | Claude + Yasser | Colonne en 3 segments, avant/après sur 392 exercices | à arbitrer |
| Nuit 19/12 | GPT | Contrôle visuel du mode Muscles sur 20 exercices courants | proposé |

## Objectifs après la v170 (19/12, midi)
| # | Objectif | Qui | État |
|---|---|---|---|
| O1 | Finitions supports : Copenhague classique (jogging −28), montée de marche sur le côté (−22), squat bulgare (−25) | GPT poses / Claude intégration | en cours |
| O2 | Tests contacts / continuité / supports dans la CI (non-régression) | Claude | en cours |
| O3 | Mode Muscles vivant (intensité selon la phase) | Claude + GPT | à faire |
| O4 | « Erreur à éviter » animée sur 10 exercices clés | GPT poses / Claude bouton | à faire |
| O5 | Visage d'effort pendant la phase difficile | GPT forme / Claude déclenchement | à faire |
| O6 | Ouverture < 3 s (vignettes de l'accueil en cache) | Claude | en cours |

## Chantier visuel (19/12, 12 h 40)
| # | Objectif | Qui | État |
|---|---|---|---|
| G1 | Écran d'entrée : nouveau logo K penché, entrée plus marquante (≤ 2,5 s) | GPT | à faire |
| G2 | Animations en planches (mal de dos, dos raide, entorse, marche…) refaites avec le Yass actuel | GPT | à faire |
| G3 | Scènes « Le saviez-vous ? » : refonte, 6 premières | GPT | à faire |
| C1 | Avant-bras en position neutre au repos (paumes vers les cuisses) | Claude | en cours |
| C2 | Zoom pendant la démonstration ; élastique autour de l'avant-pied (éversion, inversion) | Claude | fait (14b5332) |

## Après les animations : contrôle des animations de TOUS les exercices (demande Yasser 20/12 08 h 33)
Yasser en trouve beaucoup de mal faites. Prévu :
1. Claude produit une planche par exercice (début, milieu, fin du mouvement, face et profil).
2. Claude liste les défauts : mauvais geste, membre qui traverse le corps, pieds dans le sol, côté inversé, amplitude fausse.
3. GPT corrige les poses par lots ; Claude relit, teste et intègre.
Règle : une variante garde le même mouvement et les mêmes muscles.

## Veille d'exercices (idée de Yasser, essai prévu dans la semaine du 21/12)
Claude cherche lui-même des exercices sur YouTube, TikTok et Instagram via le Chrome de Yasser (extension Claude, comptes connectés). Constat du 20/12 : depuis le navigateur cloud, la recherche YouTube marche mais la lecture est bloquée, et TikTok ne charge pas.
Méthode :
1. Claude regarde les vidéos (captures pendant la lecture).
2. Il classe chaque exercice : présent, variante ou nouveau.
3. Tous les exercices sont reproduits avec Yass, sans rien reprendre de la vidéo.
4. Yasser juge l'indication par pathologie.

Contraintes : petit volume, au rythme d'une personne ; Mac allumé et Chrome ouvert.

## Objectif permanent (Yasser 20/12 21 h 39)
L'appli doit être simple à utiliser, dans tous les domaines : écrans pas surchargés, usage instinctif, pour le patient comme pour le kiné.

## Stories et voix (21/12)
| # | Objectif | Qui | État |
|---|---|---|---|
| S1 | Lecteur de stories (bulles accueil, plein écran, sous-titres, pause, voix) | Claude | fait sur nuit, non publié |
| S2 | Animations des stories, d'abord celle des 7 000 pas (fiche 0) | GPT (nouveau compte) | à faire, voir PASSATION-GPT.md §8 |
| S3 | Voix de la story d'essai (5 phrases, ~410 caractères) | Claude | en attente de crédit ElevenLabs (accord Yasser) |
| S4 | Voix des 231 phrases de stories (~19 400 caractères) | Claude | après l'essai, sur accord de Yasser |

| S5 | Corriger les 3 vidéos en 2D, voix existantes conservées | GPT | à faire, message 2026-12-23-1100 |
| S6 | Scripts des fiches 3 à 29 (SCRIPTS-STORIES.md) | Claude puis GPT | proposés, avis de GPT puis validation de Yasser |
