// Pendant la course, la question « Arrêter la séance ? » passe devant l'écran de course et son bouton répond
const { test, expect } = require('@playwright/test');
test('course : la question pour arrêter est visible et répond', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('kf-install-never', '1'); localStorage.setItem('kf-masc-off', '1'); localStorage.setItem('kf-onboarded', '1'); localStorage.setItem('kf-role', 'patient'); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto('/index.html'); await expect(page.locator('#kf-splash')).toBeHidden({ timeout: 12000 }); await page.evaluate(() => kfNeed('suivi'));
  // écran de course, question par-dessus : ce que le doigt touche doit être le bouton de la question
  await page.evaluate(() => { const r = document.createElement('div'); r.id = 'krp-run'; r.style.cssText = 'display:flex;background:#3341E0'; document.body.appendChild(r); window.__rep = null; KinePanneau.demander({ t: 'Arrêter la séance ?', oui: 'Arrêter', non: 'Continuer' }).then(v => { window.__rep = v; }); });
  await page.waitForTimeout(900);
  expect(await page.evaluate(() => { const b = document.querySelector('#kpn .kdz-ok').getBoundingClientRect(); return !!document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2).closest('#kpn'); })).toBe(true);
  await page.locator('#kpn .kdz-ok').click(); await expect.poll(() => page.evaluate(() => window.__rep)).toBe(true);
});
