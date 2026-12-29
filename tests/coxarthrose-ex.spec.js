// Arthrose de la hanche : exercices complets, zone rouge partout, rangés dans le parcours, variantes en chaîne
const { test, expect } = require('@playwright/test');
test('arthrose de la hanche : exercices complets, zone en rouge, rangés', async ({ page }) => {
  const err = []; page.on('pageerror', e => err.push(e.message));
  if (process.env.THREE_LOCAL) await page.route('**/cdnjs.cloudflare.com/ajax/libs/three.js/**', r => r.fulfill({ path: process.env.THREE_LOCAL, contentType: 'application/javascript' }));
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineCoxarthroseEx && window.KineAvatar && window.kfNeed && window.openDemoEx);
  await page.evaluate(() => kfNeed('suivi')); await page.waitForFunction(() => window.KineParcours);
  const r = await page.evaluate(() => { const E = KineParcours.P.coxarthrose.etapes.map(e => e.exos.map(x => x.n || x)), rg = E.flat(), N = KineCoxarthroseEx.names;
    const longs = N.flatMap(n => { const d = KineAvatar._def(n), m = d.sides ? 22 : 34; return (d.steps || []).map(s => s.label).filter(l => l && l.length > m); });
    const avant = (a, b) => { const c = KineVariantes.chains.filter(c => c.includes(a) && c.includes(b)); return c.length === 1 && c[0].indexOf(a) < c[0].indexOf(b); };
    return { nb: N.length, manque: N.filter(n => { const f = KineBiblio.find(n); return !(f && f.desc && f.cue && f.err && f.tip && f.stop && KineAvatar.supports(n) && KineIdees.USAGE[n] && KineSources[n] && /^https:/.test(KineSources[n].u) && KineMuscles.of(n) && KineAvatar._def(n).zone && rg.includes(n)); }),
      inconnus: rg.filter(n => !KineBiblio.find(n)), doubles: E.flatMap(e => e.filter((n, i, a) => a.indexOf(n) !== i)), longs,
      sources: KineParcours.P.coxarthrose.src.filter(k => !KineParcours.SRC[k]),
      chaines: [['Jambe suspendue au bord de la marche', 'Jambe suspendue, cheville lestée'], ['Assis-debout, mains en appui sur les cuisses', 'Assis-debout avec une kettlebell'], ["Jambe en arrière, mains sur un dossier", "Jambe en arrière contre l'élastique"], ['Enjamber un obstacle, une main au mur', 'Enjamber un obstacle, cheville lestée'], ['Pied sur la marche, puis loin derrière', 'Marche puis loin derrière, deux haltères']].filter(c => !avant(c[0], c[1])),
      enDouble: KineVariantes.chains.flat().filter((n, i, a) => N.includes(n) && a.indexOf(n) !== i),
      saccades: ['Jambe suspendue au bord de la marche', 'Enjamber un obstacle, une main au mur', 'Pied sur la marche, puis loin derrière'].filter(n => !KineAvatar._def(n).sampleJump) }; });
  expect(r).toEqual({ nb: 14, manque: [], inconnus: [], doubles: [], longs: [], sources: [], chaines: [], enDouble: [], saccades: [] });
  for (const n of ['Enjamber un obstacle, cheville lestée', 'Assis-debout avec une kettlebell', 'Cuisse dans le vide, au bord du lit']) { await page.evaluate(x => openDemoEx(KineBiblio.find(x)), n); await page.waitForTimeout(1200); }
  expect(err).toEqual([]);
});
// Les pieds ne traversent ni la marche ni l'obstacle
test('arthrose de la hanche : rien ne se traverse', async ({ page }) => {
  if (process.env.THREE_LOCAL) await page.route('**/cdnjs.cloudflare.com/ajax/libs/three.js/**', r => r.fulfill({ path: process.env.THREE_LOCAL, contentType: 'application/javascript' }));
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineCoxarthroseEx && window.openDemoEx);
  await page.evaluate(() => KineAvatar.snapshot('Squat bilatéral')); await page.waitForFunction(() => window.THREE, null, { timeout: 30000 });
  // Genou tenu : une main de chaque côté, jamais croisées à travers la jambe
  const mains = await page.evaluate(() => ['haut', 'bas'].flatMap(q => ['L', 'R'].map(c => { const f = KineAvatar._pose3d('Cuisse dans le vide, au bord du lit', q, c), g = f[c === 'L' ? 'R' : 'L'].knee[0]; return f.LA.hand[0] - g > 0.05 && g - f.RA.hand[0] > 0.05; })));
  expect(mains).toEqual([true, true, true, true]);
  const r = await page.evaluate(() => {
    const boites = { 'Jambe suspendue au bord de la marche': ['L', [-0.42, -0.08], 0.18, [-0.3, 0.4]], 'Enjamber un obstacle, une main au mur': ['L', [-0.05, 0.29], 0.17, [0.372, 0.428]], 'Pied sur la marche, puis loin derrière': ['R', [-0.35, 0.35], 0.18, [0.39, 0.73]] }, out = [];
    for (const n in boites) { const [s, X, h, Zb] = boites[n], d = KineAvatar._def(n), T = Math.max(...Object.values(d.poses).map(p => p.jumpAt || 0));
      for (let i = 0; i <= 60; i++) { d.poses.__t = d.sampleJump(T * i / 60); const f = KineAvatar._pose3d(n, '__t', 'L')[s];
        for (let k = 0; k <= 6; k++) { const p = f.heel.map((v, q) => v + (f.tip[q] - v) * k / 6); if (p[0] > X[0] && p[0] < X[1] && p[2] > Zb[0] && p[2] < Zb[1] && p[1] < h - 0.006) out.push(n + ' ' + i + ' ' + p.map(v => v.toFixed(2))); }
        for (const q of ['L', 'R']) { const g = KineAvatar._pose3d(n, '__t', 'L')[q]; if (g.heel[1] < -0.01 || g.ball[1] < -0.01) out.push('sous le sol ' + n + ' ' + i); } }
      delete d.poses.__t; }
    return out; });
  expect(r).toEqual([]);
});
