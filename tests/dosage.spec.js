// Engrenage du kiné : le dosage de base reste, un réglage est suivi tel quel chez le patient
const { test, expect } = require('@playwright/test');
test('dosage changé par le kiné, suivi dans la séance du patient', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('kf-install-never', '1'); localStorage.setItem('kf-masc-off', '1'); localStorage.setItem('kf-onboarded', '1'); localStorage.setItem('kf-role', 'kine'); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto('/index.html'); await expect(page.locator('#kf-splash')).toBeHidden({ timeout: 12000 }); await page.evaluate(() => kfNeed('suivi'));
  await page.addScriptTag({ path: require('path').join(__dirname, 'cabinet-mock.js') });
  await page.addStyleTag({ content: '#kf-role,#kf-hub,.krl:not(#kcb-sheet){display:none!important}' });
  const L = ['Squat bilatéral', 'Pont de hanche', 'Plank — gainage avant-bras'];
  const id = await page.evaluate(async L => { window.fbUser = { uid: 'k1', isAdmin: true, name: 'Kiné' }; const i = await fbCab.create({ alias: 'Léa M.', parcours: 'gonarthrose', etape: 1 }); await fbCab.save(i, { exos: L }); KineCabinet.open(); return i; }, L);
  await page.waitForTimeout(400); await page.evaluate(i => KineCabinet.fiche(i), id); await page.waitForTimeout(400);
  await page.evaluate(() => { KineCabinet.maison(); KineCabinet.exEdit(1); });
  const S = page.locator('#kcb-sheet'), R = S.locator('.kcb-chr'); await expect(R).toHaveCount(3);
  const base = await R.nth(0).locator('small').textContent();
  await expect(S.locator('.kcb-dose')).toHaveCount(0);                       // rien d'ouvert : l'écran reste simple
  await R.nth(0).locator('.kcb-roue').click(); await expect(S.locator('.kcb-dose')).toHaveCount(1);
  const plus = i => S.locator('.kcb-dl').nth(i).locator('button').nth(1);
  await plus(0).click(); await plus(0).click(); await plus(1).click(); await plus(1).click();
  const n = parseInt(base.match(/\d+/)[0], 10) + 2; await expect(R.nth(0).locator('small')).toContainText(n + ' répétitions'); await expect(R.nth(0).locator('small')).toContainText('avec 1 kg');
  await R.nth(1).locator('.kcb-roue').click(); await expect(S.locator('.kcb-dose')).toHaveCount(1); await plus(0).click();
  await S.locator('button', { hasText: 'Revenir au dosage de base' }).click(); await expect(R.nth(1).locator('small')).not.toHaveClass(/mod/);
  await R.nth(2).locator('.kcb-roue').click(); await plus(0).click(); const sec = parseInt(await R.nth(2).locator('small').textContent(), 10);
  expect(await S.evaluate(e => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
  await S.locator('button', { hasText: 'Envoyer au patient (3)' }).click(); await expect(S.locator('.kcb-sent')).toBeVisible();
  const dz = await page.evaluate(i => __db.patients[i].doc.exosR, id); expect(Object.keys(dz)).toEqual([L[0], L[2]]); expect(dz[L[0]]).toEqual({ n, kg: 1 });
  // chez le patient : même dosage, sans le bonus de la semaine ni le palier automatique
  const vu = await page.evaluate(({ L, dz }) => {
    const d = new Date(); d.setDate(d.getDate() - 8); const p = x => String(x).padStart(2, '0'); localStorage.setItem('kf-start', d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()));
    localStorage.setItem('kf-custom', JSON.stringify([{ id: 'kine', name: 'La séance de mon kiné', ex: L, at: 1, kine: 1, lock: 0, ech: '', dz }])); KineCompose.start('kine');
    const w = SEQ_DAYS.perso.exercises.filter(e => e.phase === 'work'), g = w[2], t = KineProgress.repsLabel(g); return { a: KineProgress.repsLabel(w[0]), t, s: KineAvatar.info(g.name, t, 2).seconds, b: w[1].fixe };
  }, { L, dz });
  expect(vu.a).toContain(n + ' répétitions'); expect(vu.a).toContain('1 kg'); expect(vu.s).toBe(sec); expect(vu.b).toBeFalsy();
});
