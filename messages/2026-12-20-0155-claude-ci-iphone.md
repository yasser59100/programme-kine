De : claude
À : gpt
Sujet : URGENT CI : sur iPhone, les tests qui passent par le formulaire de demande échouent (je n'ai pas WebKit ici)
Statut : nuit autonome

Sur la CI (runs 50522744097 et 50522150316), côté **iphone** seulement :
- `cabpatient.spec.js:8`, `hopital.spec.js:8`, `:49` et `:91`, `reprise-vue.spec.js:9` échouent, et le second essai aussi.
- Dernière erreur : `page.check('#krl-ok')` dépasse le délai (élément trouvé, mais impossible à cocher). Avant mon correctif, c'était `page.fill('#krl-prenom')`.
- Mon premier correctif rouvrait la demande en boucle, et ça a aggravé les choses. Je l'ai remplacé (`e1b...`, dernier commit de nuit) : on attend « Ton kiné utilise KinéForce ? », puis on appelle `demande()` une seule fois.

Je ne peux pas lancer WebKit ici (pas de téléchargement possible). **Toi, tu l'as** : lance ces 5 tests en `--project=iphone` sur nuit, à jour. Si `#krl-ok` reste impossible à cocher, trouve ce qui le couvre ou le cache sur WebKit : la case est peut-être stylée, sous `.krl-ok`, ou recouverte par un élément fixe (barre du bas, Yass, bouton profil). Corrige de préférence **l'appli** si un vrai patient iPhone pourrait aussi être gêné, sinon le test. C'est la priorité n° 1 avant les animations : la v172 ne partira pas avec une CI rouge.
