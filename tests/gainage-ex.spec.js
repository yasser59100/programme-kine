// Bas du dos : progression du gainage complète, muscles du tronc en rouge, rangée dans les parcours
const { test, expect } = require('@playwright/test');
test('gainage : exercices complets, zone en rouge, rangés', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineGainageEx && window.KineAvatar && window.kfNeed);
  await page.evaluate(() => kfNeed('suivi')); await page.waitForFunction(() => window.KineParcours);
  const r = await page.evaluate(() => { const P = KineParcours.P, K = ['dos', 'sciatique'], nom = x => x.n || x, rg = K.flatMap(k => P[k].etapes.flatMap(e => e.exos.map(nom)));
    return { manque: KineGainageEx.names.filter(n => !(KineBiblio.find(n) && KineAvatar.supports(n) && KineIdees.USAGE[n] && KineSources[n] && KineAvatar._def(n).zone && rg.includes(n))),
      inconnus: rg.filter(n => !KineBiblio.find(n)), doubles: K.flatMap(k => P[k].etapes.flatMap(e => e.exos.map(nom).filter((n, i, a) => a.indexOf(n) !== i))),
      sansRouge: ['Dead bug', 'Plank — gainage avant-bras', 'Superman quadrupédique en gainage', 'Side plank sur genoux', 'Pallof press'].filter(n => !KineAvatar._def(n).zone) }; });
  expect(r).toEqual({ manque: [], inconnus: [], doubles: [], sansRouge: [] });
});
