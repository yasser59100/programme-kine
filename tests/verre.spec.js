// Verre : la barre du bas flotte sans cacher la fin de page, et un petit téléphone passe au blanc sans flou
const { test, expect } = require('@playwright/test');
test('verre : fin de page dégagée, version sans flou', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('kf-install-never', '1'); localStorage.setItem('kf-masc-off', '1'); localStorage.setItem('kf-onboarded', '1'); localStorage.setItem('kf-role', 'patient'); localStorage.setItem('kf-tour-v2', '1'); sessionStorage.setItem('kf-ressenti-later', '1'); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto('/index.html'); await expect(page.locator('#kf-splash')).toBeHidden({ timeout: 12000 }); await page.waitForTimeout(800);
  const nav = page.locator('.bottom-nav');
  const m = await page.evaluate(() => { const n = document.querySelector('.bottom-nav').getBoundingClientRect(), p = document.querySelector('.page.active') || document.querySelector('#page-home'); return { bas: innerHeight - n.bottom, g: n.left, d: innerWidth - n.right, pad: parseFloat(getComputedStyle(p).paddingBottom), h: innerHeight - n.top }; });
  expect(m.bas).toBeGreaterThanOrEqual(8); expect(m.g).toBeGreaterThan(4); expect(m.d).toBeGreaterThan(4); expect(m.pad).toBeGreaterThan(m.h);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await page.evaluate(() => document.documentElement.classList.add('verre-mat'));
  await expect(nav).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  expect(await nav.evaluate(e => { const c = getComputedStyle(e); return c.backdropFilter || c.webkitBackdropFilter || 'none'; })).toBe('none');
});
