// Genou, de la mobilité au retour au sport : exercices complets, muscles en rouge, et rangés dans leurs parcours
const { test, expect } = require('@playwright/test');
test('genou : exercices complets, zone en rouge, rangés', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineGenou2Ex && window.KineAvatar && window.kfNeed);
  await page.evaluate(() => kfNeed('suivi')); await page.waitForFunction(() => window.KineParcours);
  const r = await page.evaluate(() => { const P = KineParcours.P, K = ['lca_op', 'lca_cons', 'menisectomie', 'suture_men', 'sfp', 'tendino_rot', 'gonarthrose', 'ptg', 'genou'];
    const nom = x => x.n || x, rg = K.flatMap(k => P[k].etapes.flatMap(e => e.exos.map(nom)));
    return { manque: KineGenou2Ex.names.filter(n => !(KineBiblio.find(n) && KineAvatar.supports(n) && KineIdees.USAGE[n] && KineSources[n] && KineAvatar._def(n).zone && rg.includes(n))),
      inconnus: rg.filter(n => !KineBiblio.find(n)), doubles: K.flatMap(k => P[k].etapes.flatMap(e => e.exos.map(nom).filter((n, i, a) => a.indexOf(n) !== i))),
      dynamiques: ['Montée de marche, genou haut', 'Descente éclair et stop', 'Fente avant freinée', 'Saut avec un quart de tour'].filter(n => !KineAvatar._def(n).sampleJump) }; });
  expect(r).toEqual({ manque: [], inconnus: [], doubles: [], dynamiques: [] });
});
