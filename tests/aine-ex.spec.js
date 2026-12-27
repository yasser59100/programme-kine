// Douleur de l'aine (pubalgie) : exercices complets, muscles en rouge partout, et rangés dans le parcours
const { test, expect } = require('@playwright/test');
test('aine : exercices complets, zone en rouge, rangés', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineAineEx && window.KineAvatar && window.kfNeed);
  await page.evaluate(() => kfNeed('suivi')); await page.waitForFunction(() => window.KineParcours);
  const r = await page.evaluate(() => { const E = KineParcours.P.pubalgie.etapes.map(e => e.exos.map(x => x.n || x)), rg = E.flat();
    return { manque: KineAineEx.names.filter(n => !(KineBiblio.find(n) && KineAvatar.supports(n) && KineIdees.USAGE[n] && KineSources[n] && KineMuscles.of(n) && rg.includes(n))),
      sansRouge: rg.filter(n => { const d = KineAvatar._def(n); return d && !d.zone && n !== "Vélo d'appartement"; }), inconnus: rg.filter(n => !KineBiblio.find(n)), doubles: E.flatMap(e => e.filter((n, i, a) => a.indexOf(n) !== i)),
      etirementTropTot: E[0].filter(n => /papillon|grenouille|étirement/i.test(n)) }; });
  expect(r).toEqual({ manque: [], sansRouge: [], inconnus: [], doubles: [], etirementTropTot: [] });
});
