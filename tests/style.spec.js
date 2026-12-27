// Style commun : les questions passent par le panneau de l'appli, le parcours se choisit en images, la dose du cabinet aux molettes
const { test, expect } = require('@playwright/test');
test('panneau de confirmation, choix du parcours en images, dose de la séance au cabinet', async ({ page }) => {
  const errs = []; page.on('pageerror', e => errs.push(String(e.message || e)));
  let natif = 0; page.on('dialog', d => { natif++; d.dismiss(); });
  await page.addInitScript(() => { localStorage.setItem('kf-install-never', '1'); localStorage.setItem('kf-masc-off', '1'); localStorage.setItem('kf-onboarded', '1'); localStorage.setItem('kf-role', 'kine'); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto('/index.html'); await expect(page.locator('#kf-splash')).toBeHidden({ timeout: 12000 }); await page.evaluate(() => kfNeed('suivi'));
  await page.addScriptTag({ path: require('path').join(__dirname, 'cabinet-mock.js') });
  await page.addStyleTag({ content: '#kf-role,#kf-hub,.krl:not(#kcb-sheet){display:none!important}' });
  await page.evaluate(() => { window.fbUser = { uid: 'k1', isAdmin: true, name: 'Kiné' }; KineCabinet.open(); }); await page.waitForTimeout(600); await page.evaluate(() => KineCabinet.nouveau());
  const S = page.locator('#kcb-sheet'), P = page.locator('#kpn'), D = page.locator('#kdz');
  // parcours : par zone, par recherche, puis « Changer »
  await S.locator('.kst-z button', { hasText: 'Dos et cou' }).click(); await expect(S.locator('.kst-pl .kpg-p:visible', { hasText: 'Lombalgie commune' })).toHaveCount(1);
  await S.locator('.kcb-psearch').fill('epaule'); expect(await S.locator('.kst-pl .kpg-p:visible').count()).toBeGreaterThan(2);
  await S.locator('.kcb-psearch').fill('zzz'); await expect(S.locator('.kst-0')).toBeVisible();
  await S.locator('.kcb-psearch').fill('lombalgie'); await S.locator('.kst-pl .kpg-p:visible').first().click();
  await expect(S.locator('.kst-pc')).toContainText('Lombalgie'); await S.locator('.kst-pc button').click(); await expect(S.locator('.kst-z')).toBeVisible();
  await S.locator('.kst-pl .kpg-p:visible', { hasText: 'Lombalgie commune' }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  // séance au cabinet aux molettes
  const id = await page.evaluate(async () => fbCab.create({ alias: 'Léa M.', parcours: 'dos', etape: 1 }));
  await page.evaluate(i => KineCabinet.fiche(i), id); await page.waitForTimeout(500); await page.evaluate(() => { KineCabinet.seance(); KineCabinet.sadd('Squat bilatéral'); });
  await S.locator('.kst-d').click(); await expect(D).toHaveClass(/open/); await page.waitForTimeout(1200);
  await D.locator('.kdz-w').nth(2).focus(); for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowDown'); await page.waitForTimeout(400); await D.locator('.kdz-ok').click();
  await expect(S.locator('.kst-d b').nth(2)).toHaveText('2,5'); await expect(S.locator('.kst-d b').nth(0)).toHaveText('3');
  // confirmation : annuler ne fait rien, confirmer supprime
  await page.evaluate(i => KineCabinet.remove(i), id); await expect(P).toHaveClass(/open/); await P.locator('button', { hasText: 'Annuler' }).click(); await expect(P).not.toHaveClass(/open/);
  expect(await page.evaluate(i => !!__db.patients[i], id)).toBe(true);
  await page.evaluate(i => KineCabinet.remove(i), id); await page.waitForTimeout(500); await P.locator('button', { hasText: 'Supprimer' }).click(); await expect.poll(() => page.evaluate(i => !!__db.patients[i], id)).toBe(false);
  expect(natif).toBe(0); expect(errs.filter(e => !/firebase|gstatic|fetch|NetworkError|Load failed/i.test(e))).toEqual([]);
});
