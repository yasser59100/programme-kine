// Douleur à l'avant du genou : chaque nouvel exercice a sa fiche, son animation, son usage et sa source, et il est rangé dans le parcours
const { test, expect } = require('@playwright/test');
test('avant du genou : exercices complets et rangés', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineRotuleEx && window.KineAvatar && window.kfNeed);
  await page.evaluate(() => kfNeed('suivi')); await page.waitForFunction(() => window.KineParcours);
  const r = await page.evaluate(() => { const tous = KineParcours.P.sfp.etapes.flatMap(e => e.exos);
    return { manque: KineRotuleEx.names.filter(n => !(KineBiblio.find(n) && KineAvatar.supports(n) && KineIdees.USAGE[n] && KineSources[n] && tous.includes(n))),
      inconnus: tous.filter(n => !KineBiblio.find(n)), doubles: KineParcours.P.sfp.etapes.flatMap(e => e.exos.filter((n, i) => e.exos.indexOf(n) !== i)) }; });
  expect(r).toEqual({ manque: [], inconnus: [], doubles: [] });
});
