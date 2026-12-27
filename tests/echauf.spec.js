// Échauffements : mouvements continus, durée raisonnable, Yass en grand quelle que soit la dernière vignette dessinée
const { test, expect } = require('@playwright/test');
test('échauffements : gestes continus, enchaînements courts, choix selon la zone', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForFunction(() => window.KineEchauf && window.KineRoutine);
  const r = await page.evaluate(() => { const E = KineEchauf.liste, m = [];
    Object.keys(E).forEach(n => { const d = KineEchauf.duree(n); if (d < 60 || d > 180 || E[n].length > 6) m.push(n + ' ' + d); if (KineRoutine.steps(n) !== E[n]) m.push(n + ' pas branché');
      E[n].forEach(s => { const x = KineRoutine.moves[s.move]; if (!x || !x.loop || !x.loop.every(p => x.poses[p.pose]) || !KineAvatar.supports('move:' + s.move)) m.push(n + ' ' + s.move); }); });
    // continuité : pas de saut d'une image à l'autre, y compris quand la boucle recommence
    ['march', 'highKnees', 'jacks', 'ankleSeated', 'legSwingFB', 'legSwingLat', 'abdWall', 'hipCircles', 'trunkRot', 'shoulderCircles', 'scapula', 'pendulum', 'miniSquat', 'crossKnee', 'boxe', 'bigBreaths'].forEach(k => {
      const d = KineAvatar._def('move:' + k), T = d.steps.reduce((a, s) => a + s.dur, 0); if (!d.sampleJump) { m.push(k + ' pas continu'); return; }
      for (let t = 0; t <= T; t += 1 / 60) { const a = d.sampleJump(t).pelvis.p, b = d.sampleJump(t + 1 / 60 > T ? 0 : t + 1 / 60).pelvis.p; if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.03) { m.push(k + ' saute à ' + t.toFixed(2)); break; } } });
    return { m, pour: [KineEchauf.pour('coiffe', 1), KineEchauf.pour('dos', 1), KineEchauf.pour('sfp', 1), KineEchauf.pour('lca_op', 0)] }; });
  expect(r).toEqual({ m: [], pour: ["Échauffement de l'épaule", 'Échauffement du dos', 'Échauffement des jambes', 'Échauffement en douceur'] });
});
test('lecteur : Yass remplit la scène', async ({ page }) => {
  if (process.env.THREE_LOCAL) await page.route('**/three.min.js', r => r.fulfill({ path: process.env.THREE_LOCAL, contentType: 'application/javascript' }));
  await page.addInitScript(() => { localStorage.setItem('kf-install-never', '1'); localStorage.setItem('kf-masc-off', '1'); localStorage.setItem('kf-onboarded', '1'); });
  await page.goto('/index.html'); await expect(page.locator('#kf-splash')).toBeHidden({ timeout: 12000 });
  await page.evaluate(() => KineAvatar.snapshot('Dead bug', 40)); await page.waitForFunction(() => window.THREE, null, { timeout: 15000 });
  await page.evaluate(() => { KineAvatar.snapshot('Mini-squat', 40); KineRoutine.open({ name: 'Échauffement global progressif', phase: 'warm' }, null); });
  const l = () => page.evaluate(() => { const c = document.querySelector('#kr-stage canvas'), s = document.querySelector('#kr-stage'); return c ? c.clientWidth / s.clientWidth : 0; });
  await expect.poll(l).toBeGreaterThan(0.95);
  await expect(page.locator('#kr-segs i')).toHaveCount(6); await expect(page.locator('#kr-next')).toContainText('Grands cercles de bras');
  await page.evaluate(() => KineRoutine.close(false));
});
