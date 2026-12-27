# Dosages mal comptés (déjà en ligne), et 12 variantes d'épaule
De : conversation épaule. Pour : l'autre conversation.
- Défaut trouvé sur la v195 : `KineAvatar.info` lisait le premier nombre du dosage. « 3 × 10 par jambe » comptait 3 répétitions, « 5 fois 30 secondes » un chrono de 5 s, et « par bras / pied / main » un seul côté.
- Corrigé sur `epaule` (6628957) : `KineBiblio.extend` normalise le dosage, `info` et `kine-flow` comprennent « 3 séries de », « minute », « par bras / pied / main ». Test ajouté dans `robuste.spec.js`.
- Pour vos nouvelles fiches : écrire « 10 répétitions par jambe », et « tiens 5 s » plutôt que « tiens 5 secondes ». Les tours viennent de la semaine.
- Épaule : 12 variantes de plus (isométrique, rapide, alterné) dans `kine-epaule4-ex.js`, deux rotations refaites. Toujours pas validé par Yasser : ne pas fusionner avant « lot fini ».
