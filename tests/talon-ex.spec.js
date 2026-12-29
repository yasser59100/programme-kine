// Douleur sous le talon : exercices complets, zone rouge partout, rangés dans le parcours
const { test, expect } = require('@playwright/test');
test('talon : exercices complets, zone en rouge, rangés', async ({ page }) => {
  const err = []; page.on('pageerror', e => err.push(e.message));
  if (process.env.THREE_LOCAL) await page.route('**/cdnjs.cloudflare.com/ajax/libs/three.js/**', r => r.fulfill({ path: process.env.THREE_LOCAL, contentType: 'application/javascript' }));
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineTalonEx && window.KineAvatar && window.kfNeed && window.openDemoEx);
  await page.evaluate(() => kfNeed('suivi')); await page.waitForFunction(() => window.KineParcours);
  const r = await page.evaluate(() => { const E = KineParcours.P.aponev.etapes.map(e => e.exos.map(x => x.n || x)), rg = E.flat(), N = KineTalonEx.names;
    const longs = N.flatMap(n => { const d = KineAvatar._def(n), m = d.sides ? 22 : 34; return (d.steps || []).map(s => s.label).filter(l => l && l.length > m); });
    return { nb: N.length, manque: N.filter(n => !(KineBiblio.find(n) && KineAvatar.supports(n) && KineIdees.USAGE[n] && KineSources[n] && KineMuscles.of(n) && KineAvatar._def(n).zone && rg.includes(n))),
      inconnus: rg.filter(n => !KineBiblio.find(n)), doubles: E.flatMap(e => e.filter((n, i, a) => a.indexOf(n) !== i)), longs, pied: KineAvatar._def('Pied court').zone.m }; });
  expect(r).toEqual({ nb: 12, manque: [], inconnus: [], doubles: [], longs: [], pied: ['pied'] });
  for (const n of ['Orteils contre le mur, le genou avance', "Appuyer les orteils contre l'élastique", 'Squat bilatéral']) { await page.evaluate(x => openDemoEx(KineBiblio.find(x)), n); await page.waitForTimeout(1500); }
  await page.waitForFunction(() => KineAvatar._R(), null, { timeout: 20000 }); await page.waitForTimeout(500);
  // La semelle rouge disparaît sur l'exercice suivant
  expect(await page.evaluate(() => KineAvatar._R().legs.L.basket.k || 0)).toBe(0);
  expect(err).toEqual([]);
});
