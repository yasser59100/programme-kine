// Entorse et arthrose du genou : exercices complets, muscles en rouge, et rangés dans leur parcours
const { test, expect } = require('@playwright/test');
test('cheville et arthrose : exercices complets, zone en rouge, rangés', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineAppuisEx && window.KineAvatar && window.kfNeed);
  await page.evaluate(() => kfNeed('suivi')); await page.waitForFunction(() => window.KineParcours);
  const r = await page.evaluate(() => { const P = KineParcours.P, tous = k => P[k].etapes.flatMap(e => e.exos), rg = tous('entorse').concat(tous('gonarthrose'));
    return { manque: KineAppuisEx.names.filter(n => !(KineBiblio.find(n) && KineAvatar.supports(n) && KineIdees.USAGE[n] && KineSources[n] && KineAvatar._def(n).zone && rg.includes(n))),
      inconnus: rg.filter(n => !KineBiblio.find(n)), src: P.gonarthrose.src.filter(s => !KineParcours.SRC[s]),
      doubles: ['entorse', 'gonarthrose'].flatMap(k => P[k].etapes.flatMap(e => e.exos.filter((n, i) => e.exos.indexOf(n) !== i))) }; });
  expect(r).toEqual({ manque: [], inconnus: [], src: [], doubles: [] });
});
