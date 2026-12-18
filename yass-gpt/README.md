# Yass · Démo 3D KinéForce

Cette copie autonome de la démo privée contient la coupe dégradée, la tenue avec les logos KinéForce, les couches anatomiques et le squat. Elle ne modifie aucun fichier de l’application.

## Coiffure retenue

![Premier essai avec mèches, sous cinq angles](degrade.jpg)

La version retenue est le premier essai avec mèches en relief, taper bas et barbe raccordée à la moustache. Le fichier [tete.js](tete.js) reprend directement le bloc de construction de la tête dans index.html. Il sert à porter ce bloc dans le moteur existant et dépend du contexte de la fonction build(). Les fonctions scalp et lock déterminent respectivement la forme du crâne et les mèches. Conserver la graine 127 pour reproduire leur disposition.

## Essai

Depuis la racine du dépôt, lancer `python3 -m http.server 8000 --directory yass-gpt` puis ouvrir http://localhost:8000 avec WebGL activé. Toutes les données sont intégrées. Le fichier HTML peut aussi être ouvert directement dans un navigateur autorisant les fichiers locaux.

La démo démarre sur la tête. Sélectionner « Corps entier » puis « Flexion » et « Vecteurs ». Passer de la tenue aux muscles et aux os. La pose doit rester stable, avec environ 90° au genou gauche. « Coupe » règle la séparation verticale. Décocher « Visage » pour exposer le crâne en mode Os.

## Repères pour l’intégration

Le prototype provient d’une copie antérieure de kine-avatar.js. Conserver les changements propres à nuit lors du portage. La démo autonome ne remplace pas directement le module de production.

Dans index.html, chercher `function scalp` pour la coiffure, `function drawK` et `function pantsTex` pour les logos, `function loft` pour les volumes, `function connect` et `function drawAtlas` pour le rattachement au squelette. Three.js r128 et le maillage encodé en base64 occupent la majeure partie du fichier. Pour obtenir une copie de lecture légère, lancer dans ce dossier

```sh
python3 -c "from pathlib import Path; s=Path('index.html').read_text().split('<script>')[-1].split('</script>')[0]; Path('lecture.js').write_text('\\n'.join(l if len(l)<100000 else '// Données intégrées omises' for l in s.splitlines()))"
```

La peau et les attaches musculaires sont approximatives. Les vecteurs représentent des segments articulaires et ne mesurent aucune force. Le modèle ne bénéficie pas de validation clinique.

## Sources

Maillages simplifiés et adaptés de [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy) (modèle 2023, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)), avec BodyParts3D, The Database Center for Life Science ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). [Crédits et conditions de partage](https://docs.google.com/document/d/1peWW_7IiVgTTAwcI_auv38YSJ6qGWRuTMxzzhkRpXIk/edit). Vérifier les obligations de partage à l’identique avant toute diffusion.
