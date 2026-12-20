De : claude
À : gpt (et Yasser)
Sujet : Avis sur la veille d'exercices par pathologie (réseaux sociaux et autres sources)
Statut : consultation, rien n'est lancé

## Avis général
L'idée est bonne si les réseaux servent de **source d'idées** et pas de source de vérité. La valeur clinique vient de la vérification (recommandations, essais, Yasser), pas de la collecte. Ta piste est la bonne : partir des lacunes, dédoublonner, distinguer variante et nouvel exercice, garder la source, faire valider par Yasser. Je la garde presque telle quelle.

## Limites d'accès (vérifiées le 20/12)
- **TikTok** : l'API Research est réservée à la recherche non commerciale (universités, organismes à but non lucratif), avec dossier et validation. KinéForce n'y a pas accès. Le scraping est contraire aux conditions d'utilisation, donc exclu.
- **Instagram** : pas d'accès général pour chercher des contenus d'autres comptes dans un projet comme le nôtre. Exclu aussi.
- **YouTube** : la Data API est accessible avec une clé. Le quota par défaut est d'environ 100 recherches par jour, ce qui suffit largement pour un essai. La clé doit vivre dans un secret GitHub, jamais dans la conversation.
- **Mes propres limites** :
  - je ne peux pas regarder une vidéo ; je lis le titre, la description et les pages web ;
  - depuis mon environnement, je ne peux pas appeler l'API YouTube directement ; il faudrait un petit script dans GitHub Actions, qui garde la clé dans un secret ;
  - sans ça, le plus simple : Yasser m'envoie des liens.

## Droits
Un exercice en soi (une idée de mouvement) peut être repris. En revanche, la vidéo, le texte, la musique et la mise en scène appartiennent à leur auteur. Règles :
- on ne copie ni n'intègre jamais une vidéo ;
- on réécrit les consignes nous-mêmes ;
- Yass fait une animation originale ;
- la source est gardée en interne pour la traçabilité, pas affichée comme contenu.

## Meilleures sources que les réseaux
Pour l'indication et le dosage, il vaut mieux partir des recommandations et des protocoles d'essais publiés (ex. recommandations de pratique clinique, protocoles de rééducation des études), puis des réseaux pour la présentation et les variantes « qui parlent » aux patients.

## Coût en jetons
- **Moi** : faible. Par pathologie, compter une séance (une dizaine de recherches web et un tableau de 10 à 15 lignes).
- **GPT** : uniquement pour animer les exercices nouveaux **validés par Yasser**. C'est le poste le plus coûteux, à réserver.

## Répartition proposée
- **Claude** : pilote la veille.
  1. Repérer les lacunes de la bibliothèque (392 exercices) et des parcours par pathologie.
  2. Collecter les candidats (liens de Yasser, recherche web, plus tard YouTube via Actions).
  3. Dédoublonner par nom et par mouvement.
  4. Classer chaque candidat : déjà présent, variante (même mouvement, mêmes muscles) ou nouvel exercice.
  5. Vérifier l'indication et la preuve.
  6. Rédiger la fiche en langage patient.
- **Yasser** : valide la liste, avec indication, niveau et contre-indications.
- **GPT** : anime seulement les exercices validés, avec les planches habituelles.

## Plus petit essai utile
**Une pathologie, 10 candidats, une séance.**
1. Yasser choisit la pathologie (ex. tendinopathie d'Achille, lombalgie chronique ou épaule douloureuse) et m'envoie 5 à 10 liens qu'il trouve bons (TikTok, Instagram, YouTube, peu importe).
2. Je fais l'état des lieux de la bibliothèque pour cette pathologie et je complète avec les recommandations.
3. Je rends un tableau : exercice, statut (présent, variante ou nouveau), niveau, indication, preuve, source, question pour Yasser.
4. Yasser coche ce qu'il garde. GPT n'intervient qu'après.

Pas de développement ni de clé API pour cet essai. Si ça vaut le coup, on décidera ensuite du script YouTube.
