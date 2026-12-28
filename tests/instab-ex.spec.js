// Instabilité de cheville : exercices complets, zone rouge partout, rangés dans les parcours
const { test, expect } = require('@playwright/test');
test('instabilité : exercices complets, zone en rouge, rangés', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineInstabEx && window.KineAvatar && window.kfNeed);
  await page.evaluate(() => kfNeed('suivi')); await page.waitForFunction(() => window.KineParcours);
  const r = await page.evaluate(() => { const E = KineParcours.P.instab.etapes.map(e => e.exos.map(x => x.n || x)), rg = E.flat(), N = KineInstabEx.names, en = KineParcours.P.entorse.etapes.map(e => e.exos.map(x => x.n || x));
    const longs = N.flatMap(n => { const d = KineAvatar._def(n), m = d.sides ? 22 : 34; return (d.steps || []).map(s => s.label).filter(l => l && l.length > m); });
    return { nb: N.length, manque: N.filter(n => !(KineBiblio.find(n) && KineAvatar.supports(n) && KineIdees.USAGE[n] && KineSources[n] && KineMuscles.of(n) && KineAvatar._def(n).zone && rg.includes(n) && en.flat().includes(n))),
      sansRouge: rg.filter(n => { const d = KineAvatar._def(n); return d && !d.zone && !/^(Pied court|Inversion)/.test(n); })   // muscles trop profonds ou sous le pied
       , inconnus: rg.concat(en.flat()).filter(n => !KineBiblio.find(n)), doubles: E.concat(en).flatMap(e => e.filter((n, i, a) => a.indexOf(n) !== i)), longs }; });
  expect(r).toEqual({ nb: 14, manque: [], sansRouge: [], inconnus: [], doubles: [], longs: [] });
});
