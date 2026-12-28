// Le kiné voit ce qu'il ajoute : menu en images sur toute la bibliothèque, et bibliothèque par pathologie (étape, difficulté, filtres)
const { test, expect } = require('@playwright/test');
test('ajouter un exercice hors pathologie, puis consulter une pathologie', async ({ page }) => {
  const errs = []; page.on('pageerror', e => errs.push(String(e.message || e)));
  await page.addInitScript(() => { localStorage.setItem('kf-install-never', '1'); localStorage.setItem('kf-masc-off', '1'); localStorage.setItem('kf-onboarded', '1'); localStorage.setItem('kf-role', 'kine'); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto('/index.html'); await expect(page.locator('#kf-splash')).toBeHidden({ timeout: 12000 }); await page.evaluate(() => kfNeed('suivi'));
  await page.addScriptTag({ path: require('path').join(__dirname, 'cabinet-mock.js') });
  const id = await page.evaluate(async () => { window.fbUser = { uid: 'k1', isAdmin: true, name: 'Kiné' }; return await fbCab.create({ alias: 'Karim B.', parcours: 'pubalgie', etape: 0 }); });
  await page.addStyleTag({ content: '#kf-role,#kf-hub,.krl:not(#kcb-sheet){display:none!important}' });
  await page.evaluate(i => KineCabinet.fiche(i), id); await expect(page.locator('#kcb-sheet')).toContainText('Karim B.'); await page.evaluate(() => KineCabinet.maison());
  await page.locator('#kcb-sheet .kcb-autre').click(); const M = page.locator('#kpg-menu');
  await M.locator('.kpg-aff button', { hasText: 'Épaule et bras' }).click();
  const nom = await M.locator('.kpg-c .kcb-exck b').first().textContent(); await M.locator('.kpg-c .kcb-exck').first().click();
  await M.locator('input').fill('kettlebell'); await expect(M.locator('.kpg-c').first()).toBeVisible();
  expect(await M.locator('.kpg-c .kpg-v').count()).toBe(await M.locator('.kpg-c').count());
  await M.locator('input').fill('zzzz'); await expect(M).toContainText('Aucun exercice trouvé');
  await M.locator('button', { hasText: 'Terminé (1 sur 10)' }).click(); await expect(M).toBeHidden();
  await expect(page.locator('#kcb-sheet .kcb-choix')).toContainText(nom);
  expect(await page.locator('#kcb-sheet [list]').count()).toBe(0);
  // consulter : toutes les étapes par difficulté, puis un filtre
  await page.evaluate(() => { KineCabinet.close(); return KineProg.open('cheville', 'instab'); }); const S = page.locator('#kpg-sheet');
  await S.locator('.kpg-vue button', { hasText: 'Par difficulté' }).click(); const tous = await S.locator('.kpg-c').count();
  expect(tous).toBe(await page.evaluate(() => new Set(KineParcours.P.instab.etapes.flatMap((e, i) => KineParcours.exos('instab', i, {}))).size));
  await S.locator('.kpg-fil button', { hasText: 'Élastique' }).click(); const f = await S.locator('.kpg-c').count(); expect(f).toBeGreaterThan(0); expect(f).toBeLessThan(tous);
  expect(errs).toEqual([]);
});
