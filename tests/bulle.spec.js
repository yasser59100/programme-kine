// Barre du bas : la bulle suit le doigt, l'écran change au lâcher, et lâcher au-dessus de la barre annule
const { test, expect } = require('@playwright/test');
test('glisser le doigt sur la barre change d\'onglet', async ({ page }) => {
  const errs = []; page.on('pageerror', e => errs.push(String(e.message || e)));
  await page.addInitScript(() => { localStorage.setItem('kf-install-never', '1'); localStorage.setItem('kf-masc-off', '1'); localStorage.setItem('kf-onboarded', '1'); localStorage.setItem('kf-role', 'patient'); localStorage.setItem('kf-tour-v2', '1'); sessionStorage.setItem('kf-ressenti-later', '1'); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto('/index.html'); await expect(page.locator('#kf-splash')).toBeHidden({ timeout: 12000 }); await page.waitForTimeout(1800);
  const c = async id => { const b = await page.locator(id).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const bulle = async () => { const b = await page.locator('.bottom-nav .kbl').boundingBox(); return b.x + b.width / 2; };
  const [hx, y] = await c('#bn-home'), [gx] = await c('#bn-guide'), [sx] = await c('#bn-suivi');
  expect(Math.abs(await bulle() - hx)).toBeLessThan(4);
  await page.mouse.move(hx, y); await page.mouse.down(); await page.mouse.move(hx + 30, y, { steps: 3 }); await page.mouse.move(sx, y, { steps: 12 }); await page.waitForTimeout(600);
  await expect(page.locator('#page-home')).toHaveClass(/active/);                       // rien ne change tant que le doigt est posé
  expect(Math.abs(await bulle() - sx)).toBeLessThan(6); await expect(page.locator('#bn-suivi')).toHaveClass(/kbl-s/);
  await page.mouse.up(); await expect(page.locator('#page-suivi')).toHaveClass(/active/); await page.waitForTimeout(1700); expect(Math.abs(await bulle() - sx)).toBeLessThan(4);
  // lâcher au-dessus : on reste où on est
  await page.mouse.move(sx, y); await page.mouse.down(); await page.mouse.move(gx, y, { steps: 8 }); await page.mouse.move(gx, y - 220, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(900);
  await expect(page.locator('#page-suivi')).toHaveClass(/active/); expect(Math.abs(await bulle() - sx)).toBeLessThan(4);
  // un simple toucher marche toujours
  await page.locator('#bn-guide').click(); await expect(page.locator('#page-guide')).toHaveClass(/active/); await page.waitForTimeout(1200); expect(Math.abs(await bulle() - gx)).toBeLessThan(4);
  expect(errs.filter(e => !/firebase|gstatic|fetch|NetworkError|Load failed/i.test(e))).toEqual([]);
});
test('espace kiné : glisser sur la barre ouvre l\'onglet sans fermer la fenêtre', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('kf-install-never', '1'); localStorage.setItem('kf-masc-off', '1'); localStorage.setItem('kf-onboarded', '1'); localStorage.setItem('kf-role', 'kine'); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto('/index.html'); await expect(page.locator('#kf-splash')).toBeHidden({ timeout: 12000 }); await page.evaluate(() => kfNeed('suivi'));
  await page.addScriptTag({ path: require('path').join(__dirname, 'cabinet-mock.js') });
  await page.addStyleTag({ content: '#kf-role,#kf-hub,.krl:not(#kcb-sheet){display:none!important}' });
  await page.evaluate(() => { window.fbUser = { uid: 'k1', isAdmin: true, name: 'Kiné' }; KineCabinet.open(); }); await page.waitForTimeout(900);
  const B = page.locator('#kcb-sheet .kcb-tabs button'), a = await B.nth(0).boundingBox(), z = await B.nth(4).boundingBox(), y = a.y + a.height / 2;
  await page.mouse.move(a.x + a.width / 2, y); await page.mouse.down(); await page.mouse.move(z.x + z.width / 2, y, { steps: 14 }); await page.waitForTimeout(300); await page.mouse.up();
  await expect(B.nth(4)).toHaveClass(/on/); await expect(page.locator('#kcb-sheet')).toHaveClass(/open/); await page.waitForTimeout(1200);
  const b = await page.locator('#kcb-sheet .kbl').boundingBox(); expect(Math.abs(b.x + b.width / 2 - z.x - z.width / 2)).toBeLessThan(5);
});
