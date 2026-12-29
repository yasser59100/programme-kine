// Canal carpien et tendinite du pouce : exercices complets, zone rouge partout, rangés dans le parcours
const { test, expect } = require('@playwright/test');
test('canal carpien et tendinite du pouce : exercices complets, zone en rouge, rangés', async ({ page }) => {
  const err = []; page.on('pageerror', e => err.push(e.message));
  if (process.env.THREE_LOCAL) await page.route('**/cdnjs.cloudflare.com/ajax/libs/three.js/**', r => r.fulfill({ path: process.env.THREE_LOCAL, contentType: 'application/javascript' }));
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineMainEx && window.KineAvatar && window.kfNeed && window.openDemoEx);
  await page.evaluate(() => kfNeed('suivi')); await page.waitForFunction(() => window.KineParcours);
  const r = await page.evaluate(() => { const E = KineParcours.P.canal_carpien.etapes.concat(KineParcours.P.de_quervain.etapes).map(e => e.exos.map(x => x.n || x)), rg = E.flat(), N = KineMainEx.names;
    const longs = N.flatMap(n => { const d = KineAvatar._def(n), m = d.sides ? 22 : 34; return (d.steps || []).map(s => s.label).filter(l => l && l.length > m); });
    return { nb: N.length, manque: N.filter(n => !(KineBiblio.find(n) && KineAvatar.supports(n) && KineIdees.USAGE[n] && KineSources[n] && KineMuscles.of(n) && (KineAvatar._def(n).zone || KineAvatar._def(n).nerfMain) && rg.includes(n))),
      inconnus: rg.filter(n => !KineBiblio.find(n)), doubles: E.flatMap(e => e.filter((n, i, a) => a.indexOf(n) !== i)), longs }; });
  expect(r).toEqual({ nb: 7, manque: [], inconnus: [], doubles: [], longs: [] });
  for (const n of ['Glissement du nerf médian à la main', 'Écarter le pouce, main à plat', 'Pousser le pouce contre l\'autre main', 'Écarter le pouce contre l\'élastique', 'Descendre le marteau, pouce vers le haut']) { await page.evaluate(x => openDemoEx(KineBiblio.find(x)), n); await page.waitForTimeout(1500); }
  expect(err).toEqual([]);
});
