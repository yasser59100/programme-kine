const { test, expect } = require('@playwright/test');
test("bibliothèque : chaque exercice a sa consigne, son erreur à éviter et son « à quoi ça sert »", async ({ page }) => {
  const errs = []; page.on("pageerror", e => errs.push(String(e.message || e)));
  await page.addInitScript(() => { localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-masc-off", "1"); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  await page.waitForTimeout(2000);
  const manque = await page.evaluate(() => {
    const U = (window.KineIdees && KineIdees.USAGE) || {}, out = [], emo = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
    KineBiblio.all().forEach(e => {
      ["desc", "cue", "err", "tip", "stop", "repsLabel"].forEach(k => { if (!e[k]) out.push(e.name + " : " + k); else if (emo.test(e[k]) || /Léo/.test(e[k])) out.push(e.name + " : texte interdit " + k); });
      if (!U[e.name]) out.push(e.name + " : à quoi ça sert");
    });
    return out;
  });
  expect(manque).toEqual([]);
  expect(errs).toEqual([]);
});
