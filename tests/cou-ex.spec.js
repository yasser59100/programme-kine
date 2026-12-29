// Cou : exercices complets, muscles en rouge partout, rangés dans les parcours, élastiques jamais au premier stade
const { test, expect } = require('@playwright/test');
test('cou : exercices complets, zone en rouge, rangés', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineCouEx && window.KineAvatar && window.kfNeed);
  await page.evaluate(() => kfNeed('suivi')); await page.waitForFunction(() => window.KineParcours);
  const r = await page.evaluate(() => { const E = id => KineParcours.P[id].etapes.map(e => e.exos.map(x => x.n || x)), c = E('cervicalgie'), n = E('nevralgie_cb'), N = KineCouEx.names;
    const longs = N.flatMap(n => { const d = KineAvatar._def(n), m = d.sides ? 22 : 34; return (d.steps || []).map(s => s.label).filter(l => l && l.length > m); });
    return { nb: N.length, manque: N.filter(x => !(KineBiblio.find(x) && KineAvatar.supports(x) && KineIdees.USAGE[x] && KineSources[x] && KineMuscles.of(x) && KineAvatar._def(x).zone && c.flat().concat(n.flat()).includes(x))),
      cou: KineBiblio.all().filter(e => e.group === 'cou' && !(KineAvatar._def(e.name) || {}).zone).map(e => e.name),
      tropTot: c[0].concat(n[0]).filter(x => /^Élastique|Haussement d'(épaules, deux|une épaule)/.test(x)),
      etirementBras: n.flat().filter(x => /^Nez vers|^Oreille vers|serviette/.test(x)), doubles: c.concat(n).flatMap(e => e.filter((x, i, a) => a.indexOf(x) !== i)), longs }; });
  expect(r).toEqual({ nb: 15, manque: [], cou: [], tropTot: [], etirementBras: [], doubles: [], longs: [] });
});
test('serviette, élastique et main sur la tête : les fiches s’ouvrent sans erreur', async ({ page }) => {
  const err = []; page.on('pageerror', e => err.push(e.message));
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineCouEx && window.openDemoEx);
  for (const n of ['Tourner la tête avec une serviette', 'Élastique derrière la tête, recule', "Oreille vers l'épaule, main sur la tête", 'Contraction du cou contre la main']) { await page.evaluate(x => openDemoEx(KineBiblio.find(x)), n); await page.waitForTimeout(1500); }
  expect(err).toEqual([]);
});
// Gestes combinés : apprentissage étape par étape, et mode Muscles identique au rouge
test('serviette et nez vers l’aisselle : apprendre étape par étape', async ({ page }) => {
  const err = []; page.on('pageerror', e => err.push(e.message));
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineCouEx && window.KinePas);
  for (const n of ['Tourner la tête avec une serviette', "Nez vers l'aisselle, main sur la tête"]) {
    await page.evaluate(x => KinePas.open(x), n); await expect(page.locator('#kf-pas-n')).toHaveText('Étape 1 sur 3');
    for (const t of ['Étape 2 sur 3', 'Étape 3 sur 3', 'Mouvement complet']) { await page.waitForTimeout(400); await page.evaluate(() => KinePas.go(1)); await expect(page.locator('#kf-pas-n')).toHaveText(t); }
    await page.evaluate(() => KinePas.close());
  }
  expect(await page.evaluate(() => KineCouEx.names.filter(n => { const z = KineAvatar._def(n).zone, m = KineMuscles.of(n); return !m.includes('cou') || (z.ep || []).some(x => !m.includes(x)); }))).toEqual([]);
  expect(err).toEqual([]);
});
// La serviette ne traverse ni la tête, ni le cou, ni le buste, ni les bras : rayons le long du tissu contre les vrais maillages
test('serviette : le tissu ne traverse pas Yass', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineCouEx && window.KinePas && window.THREE);
  const r = await page.evaluate(async () => {
    const T = THREE, out = [], pause = (ms) => new Promise(f => setTimeout(f, ms)), h = document.createElement('div'); h.style.cssText = 'position:fixed;inset:0;z-index:99999'; document.body.appendChild(h);
    const nom = 'Tourner la tête avec une serviette';
    for (const [n, poses, cotes] of [[nom, ['face', 'tourne'], ['L', 'R']], ['__pas:' + nom + ':0', ['a', 'b'], ['L']], ['__pas:' + nom + ':1', ['a', 'b'], ['L']]]) {
      KineAvatar.show(h, n);
      for (const side of cotes) for (const pose of poses) {
        KineAvatar.step({ pose, dur: 0.3, side }); await pause(900);
        const R = KineAvatar._R(), g = R.sangle.geometry, P = g.attributes.position, N = g.userData.n, B = P.count / N, M = []; R.scene.updateMatrixWorld(true);
        R.scene.traverse(m => { let v = m.isMesh && m !== R.sangle && m.material.visible !== false, q = m, main = false; while (q) { if (!q.visible) v = false; if (q === R.arms.L.hand || q === R.arms.R.hand) main = true; q = q.parent; } if (!v || main) return; let t = m; while (t && t !== R.head && t !== R.neck && t !== R.trunk) t = t.parent; if (t || (m.isSkinnedMesh && m.geometry.attributes.position.count === 1885)) { if (m.isSkinnedMesh) { m.skeleton.update(); m.geometry.boundingSphere = new T.Sphere(new T.Vector3(), 99); m.geometry.boundingBox = null; } M.push(m); } });
        const a = new T.Vector3(), b = new T.Vector3(), H = ['L', 'R'].map(s => R.arms[s].hand.getWorldPosition(new T.Vector3())); let c = 0;
        for (let q = 0; q < B; q += 3) for (let k = 0; k < N - 1; k++) { a.fromBufferAttribute(P, k * B + q); b.fromBufferAttribute(P, (k + 1) * B + q); if (H[k < N / 2 ? 0 : 1].distanceTo(a) < 0.1) continue; const l = a.distanceTo(b); if (l > 1e-6 && new T.Raycaster(a.clone(), b.clone().sub(a).normalize(), 0, l).intersectObjects(M, false).length) c++; }
        if (c) out.push(n + ' ' + side + ' ' + pose + ' : ' + c);
      }
    }
    KineAvatar.hide(); h.remove(); return out;
  });
  expect(r).toEqual([]);
});
