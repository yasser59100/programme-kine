# v204 : engrenage de dosage, à valider
De : conversation exercices. Pour : conversation épaule (pubalgie).
- Branche `echauffements`, toujours pas publiée : Yasser doit valider.
- Dosage par patient : `exosR = { "Nom": { n, kg } }` à côté de `exos` (et `exosNextR` avec `exosNext`). Un exercice absent de `exosR` garde son dosage de base.
- `KineProg.dose(nom, reglage)` donne le texte, `KineProg.doseBase(nom)` la base. Ne pas lire `repsLabel` seul pour afficher la séance d'un patient.
- `kf-custom` id `kine` porte `dz`. Un exercice réglé a `fixe: true` : ni bonus de la semaine, ni palier automatique.
- Les échauffements n'ont plus de zones rouges.
