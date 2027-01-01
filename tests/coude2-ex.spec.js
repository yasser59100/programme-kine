// Tennis elbow, deuxième lot : exercices complets, zone rouge partout, rangés dans le parcours
const { test, expect } = require('@playwright/test');
test('tennis elbow : exercices complets, zone en rouge, rangés', async ({ page }) => {
  const err = []; page.on('pageerror', e => err.push(e.message));
  if (process.env.THREE_LOCAL) await page.route('**/cdnjs.cloudflare.com/ajax/libs/three.js/**', r => r.fulfill({ path: process.env.THREE_LOCAL, contentType: 'application/javascript' }));
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineCoude2Ex && window.KineAvatar && window.kfNeed && window.openDemoEx);
  await page.evaluate(() => kfNeed('suivi')); await page.waitForFunction(() => window.KineParcours);
  const r = await page.evaluate(() => { const E = KineParcours.P.tennis_elbow.etapes.map(e => e.exos.map(x => x.n || x)), rg = E.flat(), N = KineCoude2Ex.names;
    const longs = N.flatMap(n => { const d = KineAvatar._def(n), m = d.sides ? 22 : 34; return (d.steps || []).map(s => s.label).filter(l => l && l.length > m); });
    return { nb: N.length, manque: N.filter(n => !(KineBiblio.find(n) && KineAvatar.supports(n) && KineIdees.USAGE[n] && KineSources[n] && KineMuscles.of(n) && KineAvatar._def(n).zone && rg.includes(n))),
      inconnus: rg.filter(n => !KineBiblio.find(n)), doubles: E.flatMap(e => e.filter((n, i, a) => a.indexOf(n) !== i)), longs }; });
  expect(r).toEqual({ nb: 10, manque: [], inconnus: [], doubles: [], longs: [] });
  for (const n of ["Kettlebell à l'envers, en équilibre", 'Lâcher et rattraper la balle, paume vers le sol', 'Lever la tête du marteau, bras le long du corps']) { await page.evaluate(x => openDemoEx(KineBiblio.find(x)), n); await page.waitForTimeout(1500); }
  expect(err).toEqual([]);
});
test('la balle lâchée tombe vraiment et revient dans la main', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineCoude2Ex);
  const r = await page.evaluate(() => { const d = KineAvatar._def('Lâcher et rattraper la balle, paume vers le sol'), f = d.sampleJump, T = d.steps.reduce((a, s) => a + s.dur, 0), Y = t => { const p = f(t); return p.LA.hand.at[1] - p.chute; }; let saut = 0, libre = 0;
    for (let t = 0; t < T; t += 1 / 60) { saut = Math.max(saut, Math.abs(Y(t + 1 / 60) - Y(t))); libre = Math.max(libre, f(t).chute); }
    return { boucle: Math.abs(Y(0) - Y(T)) < 1e-6, saut: saut < 0.06, libre: libre > 0.02, chute: Math.abs((Y(0.55) - Y(0.75)) - 9.81 * 0.04 / 2) < 1e-3 }; });
  expect(r).toEqual({ boucle: true, saut: true, libre: true, chute: true });
});
