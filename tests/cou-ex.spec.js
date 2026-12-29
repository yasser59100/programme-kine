// Cou : exercices complets, muscles en rouge partout, rangés dans les parcours, élastiques jamais au premier stade
const { test, expect } = require('@playwright/test');
test('cou : exercices complets, zone en rouge, rangés', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineCouEx && window.KineAvatar && window.kfNeed);
  await page.evaluate(() => kfNeed('suivi')); await page.waitForFunction(() => window.KineParcours);
  const r = await page.evaluate(() => { const E = id => KineParcours.P[id].etapes.map(e => e.exos.map(x => x.n || x)), c = E('cervicalgie'), n = E('nevralgie_cb'), N = KineCouEx.names;
    const longs = N.flatMap(n => { const d = KineAvatar._def(n), m = d.sides ? 22 : 34; return (d.steps || []).map(s => s.label).filter(l => l && l.length > m); });
    return { nb: N.length, manque: N.filter(x => !(KineBiblio.find(x) && KineAvatar.supports(x) && KineIdees.USAGE[x] && KineSources[x] && KineMuscles.of(x) && KineAvatar._def(x).zone && c.flat().concat(n.flat()).includes(x))),
      cou: KineBiblio.all().filter(e => e.group === 'cou' && !(KineAvatar._def(e.name) || {}).zone).map(e => e.name),
      tropTot: c[0].concat(n[0]).filter(x => /^Élastique|Haussement d'(épaules, deux|une épaule)/.test(x)),
      etirementBras: n.flat().filter(x => /^Nez vers|^Oreille vers|serviette/.test(x)), doubles: c.concat(n).flatMap(e => e.filter((x, i, a) => a.indexOf(x) !== i)), longs }; });
  expect(r).toEqual({ nb: 15, manque: [], cou: [], tropTot: [], etirementBras: [], doubles: [], longs: [] });
});
test('serviette, élastique et main sur la tête : les fiches s’ouvrent sans erreur', async ({ page }) => {
  const err = []; page.on('pageerror', e => err.push(e.message));
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineCouEx && window.openDemoEx);
  for (const n of ['Tourner la tête avec une serviette', 'Élastique derrière la tête, recule', "Oreille vers l'épaule, main sur la tête", 'Contraction du cou contre la main']) { await page.evaluate(x => openDemoEx(KineBiblio.find(x)), n); await page.waitForTimeout(1500); }
  expect(err).toEqual([]);
});
// Gestes combinés : apprentissage étape par étape, et mode Muscles identique au rouge
test('serviette et nez vers l’aisselle : apprendre étape par étape', async ({ page }) => {
  const err = []; page.on('pageerror', e => err.push(e.message));
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineCouEx && window.KinePas);
  for (const n of ['Tourner la tête avec une serviette', "Nez vers l'aisselle, main sur la tête"]) {
    await page.evaluate(x => KinePas.open(x), n); await expect(page.locator('#kf-pas-n')).toHaveText('Étape 1 sur 3');
    for (const t of ['Étape 2 sur 3', 'Étape 3 sur 3', 'Mouvement complet']) { await page.waitForTimeout(400); await page.evaluate(() => KinePas.go(1)); await expect(page.locator('#kf-pas-n')).toHaveText(t); }
    await page.evaluate(() => KinePas.close());
  }
  expect(await page.evaluate(() => KineCouEx.names.filter(n => { const z = KineAvatar._def(n).zone, m = KineMuscles.of(n); return !m.includes('cou') || (z.ep || []).some(x => !m.includes(x)); }))).toEqual([]);
  expect(err).toEqual([]);
});
