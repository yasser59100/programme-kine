// Propositions de luminosité relative pour les groupes déjà sélectionnés.
// Aucun calcul de force ni de recrutement musculaire. Fonction pure, sans minuterie.
// Appeler avec le nom EX, sa définition et l'étape courante (kind, pose).
function kineLumierePhase(nom, def, etape, mouvementReduit) {
  if (mouvementReduit || !def || !nom) return 1;
  const kind = etape && etape.kind;
  const pose = etape && etape.pose;
  if (kind === 'rest' || kind === 'pause' || pose === 'rest') return .24;
  if (!etape) return 1; // aperçu initial, hors lecture
  if (/^move:|étirement|respiration|pendulaire|mobilisation|relâchement/i.test(nom)) return .65;
  if (pose === 'land') return kind === 'hold' ? .83 : 1;
  if (pose === 'air') return .55;
  if (/réacti|sur signal/i.test(nom)) return pose === 'mid' ? .46 : .92;
  if (/excentrique|nordic|descente (en|de marche)/i.test(nom)) {
    if (kind === 'down') return 1;
    if (kind === 'up') return .66;
    if (kind === 'hold') return .82;
  }
  if (!def.steps || !def.steps.length) return .95;
  if (/marche|course|montées de genoux|pas chassés|vélo|ciseaux|skater/i.test(nom) &&
      !/montée de marche|sur (la |une )?marche/i.test(nom)) return kind === 'hold' ? .72 : .88;
  if (kind === 'hold') return /planche|gainage|pont|équilibre/i.test(nom) ? .92 : .78;
  if (kind === 'down') return /squat|fente|pompe|soulevé|copenhague/i.test(nom) ? .86 : .76;
  return kind === 'up' ? 1 : .8;
}
