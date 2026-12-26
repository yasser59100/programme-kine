// Score Ankle-GO : barème aux bornes, puis calcul depuis un vrai bilan d'entorse de cheville
const { test, expect } = require("@playwright/test");
const SHOTS = process.env.SHOTS || "captures";
test("Ankle-GO : barème, calculateur et case du bilan", async ({ page }, info) => {
  const errs = []; page.on("pageerror", e => errs.push(String(e.message || e)));
  await page.addInitScript(() => { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  const r = await page.evaluate(() => { const T = v => { KineAnkleGo._set(v); const x = KineAnkleGo.total(); return [x.t, x.miss]; }; return {
    max: T({ err: 0, pSls: 1, L: 90, ant: 70, pm: 95, pl: 95, pSebt: 1, sht: 9.9, pSht: 1, f8: 12.9, pF8: 1, avq: 96, spo: 96, rsi: 77 }),
    min: T({ err: 2, L: 90, ant: 40, pm: 50, pl: 50, sht: 13.1, f8: 18.1, avq: 89, spo: 79, rsi: 54 }),
    bornes: T({ err: 1, L: 100, ant: 62, pm: 101, pl: 112, sht: 10, f8: 13, avq: 95, spo: 80, rsi: 63 }),
    nom: KineEntorseEx.names.filter(n => !(KineBiblio.find(n) && KineAvatar.supports(n) && KineIdees.USAGE[n] && KineSources[n])) }; });
  expect(r).toEqual({ max: [25, 0], min: [0, 0], bornes: [11, 0], nom: [] });
  await page.addScriptTag({ path: require("path").join(__dirname, "cabinet-mock.js") });
  await page.evaluate(() => { window.fbUser = { uid: "k1", isAdmin: true, name: "Kiné" }; KineCabinet.open(); });
  await expect(page.locator("#kcb-sheet .kcb-fab")).toBeVisible();
  await page.evaluate(() => { KineCabinet.setKine(); KineCabinet.nouveau(); });
  await page.fill("#kcb-alias", "E.C.");
  await page.evaluate(() => { KineCabinet.set("parcours", "entorse"); KineCabinet.set("date0", "2026-10-10", 1); KineCabinet.saveForm(null); });
  await expect(page.locator("#kcb-sheet .kcb-code")).toBeVisible();
  const pid = await page.evaluate(() => Object.keys(window.__db.patients)[0]);
  await page.evaluate(p => KineCabinet.fiche(p), pid); await expect(page.locator("#kcb-sheet .kcb-slab")).toBeVisible();
  await page.evaluate(() => KineCabinet.bilan()); await page.locator('.kcb-fam [data-k=tout]').click();
  await page.fill("input[data-m=hopside][data-s=a][data-i='0']", "9,5");
  await page.evaluate(() => KineCabinet.calcul("anklego"));
  const o = page.locator("#kag-ov.open"); await expect(o).toBeVisible();
  await expect(o.locator("[data-k=sht]")).toHaveValue("9,5"); await expect(o.locator("#kag-ok")).toBeDisabled();
  await page.waitForTimeout(400); await page.screenshot({ path: `${SHOTS}/${info.project.name}-anklego-1.png` });
  await o.getByRole("button", { name: "Aucune erreur" }).click();
  for (const [k, v] of [["L", "90"], ["ant", "62"], ["pm", "88"], ["pl", "85"], ["f8", "14"], ["avq", "96"], ["spo", "85"], ["rsi", "70"]]) await o.locator(`[data-k=${k}]`).fill(v);
  await expect(o.locator("#kag-tot")).toContainText("14"); await expect(o.locator("#kag-ok")).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await o.locator("#kag-ok").scrollIntoViewIfNeeded(); await page.waitForTimeout(300); await page.screenshot({ path: `${SHOTS}/${info.project.name}-anklego-2.png` });
  await o.locator("#kag-ok").click(); await expect(o).toHaveCount(0);
  await expect(page.locator("input[data-m=anklego]")).toHaveValue("14");
  await page.locator("input[data-m=anklego]").scrollIntoViewIfNeeded(); await page.waitForTimeout(300); await page.screenshot({ path: `${SHOTS}/${info.project.name}-anklego-3.png` });
  expect(errs.filter(e => !/firebase|gstatic|Failed to fetch|NetworkError|Load failed/i.test(e))).toEqual([]);
});
