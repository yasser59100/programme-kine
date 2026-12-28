// Tendon d'Achille : exercices complets, mollet en rouge partout, rangés, et rien qui comprime le tendon quand la douleur est à l'insertion
const { test, expect } = require('@playwright/test');
test('achille : exercices complets, zone en rouge, rangés', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineAchilleEx && window.KineAvatar && window.kfNeed);
  await page.evaluate(() => kfNeed('suivi')); await page.waitForFunction(() => window.KineParcours);
  const r = await page.evaluate(() => { const E = KineParcours.P.achille.etapes.map(e => e.exos.map(x => x.n || x)), rg = E.flat(), N = KineAchilleEx.names;
    const ins = KineParcours.P.achille.etapes.flatMap(e => e.exos).filter(x => !(x.sauf && x.sauf.loc === 'insertion')).map(x => x.n || x);
    const longs = N.flatMap(n => { const d = KineAvatar._def(n), m = d.sides ? 22 : 34; return (d.steps || []).map(s => s.label).filter(l => l && l.length > m); });
    return { nb: N.length, manque: N.filter(n => !(KineBiblio.find(n) && KineAvatar.supports(n) && KineIdees.USAGE[n] && KineSources[n] && KineMuscles.of(n) && KineAvatar._def(n).zone && rg.includes(n))),
      sansRouge: rg.filter(n => { const d = KineAvatar._def(n); return d && !d.zone && n !== "Vélo d'appartement" && !/^Inversion/.test(n); }), inconnus: rg.filter(n => !KineBiblio.find(n)), doubles: E.flatMap(e => e.filter((n, i, a) => a.indexOf(n) !== i)), longs,
      marcheInsertion: ins.filter(n => /(talons sur une marche|mollet sur marche|cheville au mur)/i.test(n)) }; });
  const croise = await page.evaluate(() => { const f = k => KineParcours.P[k].etapes.flatMap(e => e.exos.map(x => x.n || x)), a = f('achille'), e = f('entorse');
    return { inconnus: e.filter(n => !KineBiblio.find(n)), doubles: KineParcours.P.entorse.etapes.flatMap(x => { const l = x.exos.map(y => y.n || y); return l.filter((n, i) => l.indexOf(n) !== i); }), ok: e.includes('Montée de marche, finis sur la pointe') && a.includes('Équilibre unipodal'),
      sansRouge: e.filter(n => { const d = KineAvatar._def(n); return d && !d.zone && !/^(Inversion|Vélo)/.test(n); }) }; });
  expect(croise).toEqual({ inconnus: [], doubles: [], ok: true, sansRouge: [] });
  expect(r).toEqual({ nb: 15, manque: [], sansRouge: [], inconnus: [], doubles: [], longs: [], marcheInsertion: [] });
});
// Les consignes parlées (« Ferme les yeux » à 20 s) ne sont pas des flèches : la fiche s'ouvrait sur une erreur
test('fiche avec consigne à un moment donné : Yass bouge sans erreur', async ({ page }) => {
  const err = []; page.on('pageerror', e => err.push(e.message));
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineBiblio && window.KineAvatar && window.openDemoEx);
  await page.evaluate(() => openDemoEx(KineBiblio.find('Équilibre unipodal'))); await page.waitForTimeout(2500);
  expect(err).toEqual([]);
});
