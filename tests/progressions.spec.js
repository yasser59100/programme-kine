// Page Progressions : une pathologie, ses étapes, une séance conseillée, puis envoi à un patient ; et séances conseillées valides partout
const { test, expect } = require('@playwright/test');
test('progressions : séances conseillées valides, page kiné, sélection donnée au patient', async ({ page }) => {
  const errs = []; page.on('pageerror', e => errs.push(String(e.message || e)));
  await page.addInitScript(() => { localStorage.setItem('kf-install-never', '1'); localStorage.setItem('kf-masc-off', '1'); localStorage.setItem('kf-onboarded', '1'); localStorage.setItem('kf-role', 'kine'); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto('/index.html'); await expect(page.locator('#kf-splash')).toBeHidden({ timeout: 12000 }); await page.evaluate(() => kfNeed('suivi'));
  await page.addScriptTag({ path: require('path').join(__dirname, 'cabinet-mock.js') });
  const mauvais = await page.evaluate(() => { const m = [];
    KineParcours.ORDER.forEach(id => KineParcours.P[id].etapes.forEach((e, i) => { const S = KineProg.seances(id, i, {}), ex = KineParcours.exos(id, i, {});
      if (!S.length) m.push(id + i + ' vide'); S.forEach(s => { if (s.length > 6 || new Set(s).size !== s.length || s.some(n => !ex.includes(n))) m.push(id + i + ' ' + s); }); })); return m; });
  expect(mauvais).toEqual([]);
  const id = await page.evaluate(async () => { window.fbUser = { uid: 'k1', isAdmin: true, name: 'Kiné' }; await fbCab.create({ alias: 'Autre', parcours: 'coiffe', etape: 0 }); return await fbCab.create({ alias: 'Léa M.', parcours: 'dos', etape: 1, exos: ['Dead bug'], exosD: '2026-12-01' }); });
  await page.evaluate(() => { KineCabinet.open(); KineBiblio.open(); });
  await page.addStyleTag({ content: '#kf-role,#kf-hub,.krl:not(#kcb-sheet){display:none!important}' });
  await page.locator('#kb-sheet .kpg-aff button', { hasText: 'Dos et cou' }).click();
  await page.locator('#kpg-sheet .kpg-p', { hasText: 'Lombalgie commune' }).click();
  await page.locator('#kpg-sheet .kpg-e button').nth(1).click();
  await expect(page.locator('#kpg-sheet .kpg-e button').nth(1)).toHaveClass(/on/);
  expect(await page.evaluate(() => document.querySelector('#kpg-sheet .kpg-e button').getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  await page.locator('#kpg-sheet .kpg-vue button', { hasText: 'Une idée' }).click();
  await page.locator('#kpg-sheet button', { hasText: 'Prendre ces 6 exercices' }).click();
  await page.locator('#kpg-sheet button', { hasText: 'Donner à un patient (6)' }).click();
  await expect(page.locator('#kcb-qui .kcb-quil button').first()).toContainText('Léa M.');
  await page.locator('#kcb-qui .kcb-quil button').first().click();
  await expect(page.locator('#kcb-sheet .kcb-chx')).toHaveCount(6);
  expect(await page.evaluate(i => __db.patients[i].doc.exos, id)).toEqual(['Dead bug']);   // rien n'est envoyé avant la validation
  await page.locator('#kcb-sheet button', { hasText: 'Envoyer au patient (6)' }).click();
  await expect(page.locator('#kcb-sheet .kcb-sent')).toBeVisible();
  expect(await page.evaluate(i => __db.patients[i].doc.exos.length, id)).toBe(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  expect(errs.filter(e => !/firebase|gstatic|fetch|NetworkError|Load failed/i.test(e))).toEqual([]);
});
test('créer sa séance : filtrer, ranger, enregistrer, retrouver et donner', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('kf-install-never', '1'); localStorage.setItem('kf-masc-off', '1'); localStorage.setItem('kf-onboarded', '1'); localStorage.setItem('kf-role', 'kine'); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto('/index.html'); await expect(page.locator('#kf-splash')).toBeHidden({ timeout: 12000 }); await page.evaluate(() => kfNeed('suivi'));
  await page.addScriptTag({ path: require('path').join(__dirname, 'cabinet-mock.js') });
  await page.addStyleTag({ content: '#kf-role,#kf-hub,.krl:not(#kcb-sheet){display:none!important}' });
  await page.evaluate(async () => { window.fbUser = { uid: 'k1', isAdmin: true, name: 'Kiné' }; await fbCab.create({ alias: 'Léa M.', parcours: 'dos', etape: 1 }); KineCabinet.open(); KineProg.open(); });
  const S = page.locator('#kpg-sheet');
  await S.locator('.kpg-new').click();
  await S.locator('.kpg-pu button', { hasText: 'Mobilité' }).click(); await S.locator('.kpg-c .kcb-exck').nth(0).click(); await S.locator('.kpg-c .kcb-exck').nth(1).click();
  expect(await page.evaluate(() => [...document.querySelectorAll('#kpg-sheet .kpg-c b')].every(b => KineProg.type(b.textContent) === 'mobilite'))).toBe(true);
  await S.locator('.kpg-pu button', { hasText: 'Renforcement' }).click(); await S.locator('.kpg-c .kcb-exck').nth(0).click();
  await S.locator('button', { hasText: 'Voir ma séance (3)' }).click();
  await expect(S.locator('.kpg-bil')).toContainText('2 mobilité · 1 renforcement');
  const noms = () => page.evaluate(() => [...document.querySelectorAll('#kpg-sheet .kpg-o p b')].map(b => b.textContent)); const avant = await noms();
  await S.locator('.kpg-o button[aria-label^="Descendre"]').first().click(); expect(await noms()).toEqual([avant[1], avant[0], avant[2]]);
  await S.locator('.kcb-in').fill('Dos mixte'); await S.locator('button', { hasText: 'Enregistrer' }).click();
  await expect.poll(() => page.evaluate(() => Object.values(__db.modeles || {}).map(m => m.nom + m.exos.length))).toEqual(['Dos mixte3']); await expect(S.locator('button', { hasText: 'Supprimer cette séance' })).toBeVisible();
  await S.locator('.kf-back').click(); await S.locator('.kpg-p', { hasText: 'Dos mixte' }).click();
  await S.locator('button', { hasText: 'Donner' }).click(); await page.locator('#kcb-qui .kcb-quil button', { hasText: 'Léa M.' }).click();
  await expect(page.locator('#kcb-sheet .kcb-chx')).toHaveCount(3);
  // séance conseillée d'un seul type
  await page.evaluate(() => { KineCabinet.exCancel(); }); await page.evaluate(() => KineCabinet.preGenre('mobilite'));
  expect(await page.evaluate(() => { const b = [...document.querySelectorAll('#kcb-sheet .kcb-pre .kpg-b b')].map(x => x.textContent); return b.length > 2 && b.every(n => KineProg.type(n) === 'mobilite'); })).toBe(true);
});
