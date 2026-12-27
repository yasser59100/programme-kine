// Variantes lestées ou sur une marche : complètes, muscles en rouge, même geste que l'exercice de base
const { test, expect } = require('@playwright/test');
test('variantes : fiche, animation, usage, source, muscles, zone en rouge, parcours', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineVariantesEx && window.KineAvatar && window.kfNeed);
  await page.evaluate(() => kfNeed('suivi')); await page.waitForFunction(() => window.KineParcours);
  const r = await page.evaluate(() => { const V = KineVariantesEx, rg = Object.values(KineParcours.P).flatMap(p => p.etapes.flatMap(e => e.exos.map(x => x.n || x)));
    return { nb: V.names.length, base: V.names.filter(n => !KineBiblio.find(V.base[n])),
      manque: V.names.filter(n => { const f = KineBiblio.find(n), s = KineSources[n], m = KineMuscles.of(n); return !(f && f.desc && f.stop && KineAvatar.supports(n) && KineAvatar._def(n).zone && KineIdees.USAGE[n] && s && s.u && m && m.length && (rg.includes(n) || !rg.includes(V.base[n]))); }),
      longs: V.names.flatMap(n => { return KineAvatar.plan(n, 1, {}, 1).steps.filter(s => s.label && s.label.length > (KineAvatar._def(n).sideWord && !KineAvatar._def(n).inset ? 22 : 34)).map(s => n + ' : ' + s.label); }) }; });
  expect(r).toEqual({ nb: 25, base: [], manque: [], longs: [] });
});
test('brique sous le genou et prise à deux mains', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineVariantesEx);
  const r = await page.evaluate(() => { const d = n => KineAvatar._def(n), t = d('Balancer une kettlebell à deux mains');
    return [d('Adduction couchée, cheville lestée').props, d('Adduction couché sur le côté, jambe du dessous').props, ['Le squat du cosaque avec une kettlebell', 'Goblet squat'].every(n => Object.values(d(n).poses).every(p => p.RA.hold)), !!t]; });
  expect(r).toEqual([['brique'], ['brique'], true, true]);
});
