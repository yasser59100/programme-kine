// Appuis et transitions de Yass (mesures de GPT, reprises dans le moteur) : aucun saut en début ou fin de transition,
// et aucun pied enfoncé de plus de 1 cm dans le sol, hors exceptions connues listées ci-dessous.
const { test, expect } = require("@playwright/test");
const CONNUS = [];   // exceptions connues (aucune pour l'instant)
test("appuis : transitions sans saut et pieds au-dessus du sol", async ({ page }, info) => {
  test.skip(info.project.name !== "android", "mesure géométrique : un seul navigateur suffit");
  test.setTimeout(180000);
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.addInitScript(() => { try { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); } catch (e) {} });
  await page.goto("index.html");
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  await page.evaluate(() => KineAvatar.snapshot("Squat bilatéral", 32));
  await page.waitForFunction(() => window.THREE, null, { timeout: 30000 });
  const r = await page.evaluate(() => { try { return KineAvatar._appuis(); } catch (e) { return { erreur: String(e && e.stack || e) }; } });
  expect(r && r.erreur, "le contrôle doit tourner").toBeFalsy();
  expect(r.ruptures, "sauts en début ou fin de transition (mm)").toEqual([]);
  expect(r.piedsSousLeSol.filter((x) => CONNUS.indexOf(x[0]) < 0), "pieds à plus de 1 cm sous le sol (mm)").toEqual([]);
});
