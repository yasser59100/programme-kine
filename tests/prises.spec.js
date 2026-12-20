// Appuis et transitions de Yass (mesures de GPT, reprises dans le moteur) : aucun saut en début ou fin de transition,
// et aucun pied enfoncé de plus de 1 cm dans le sol, hors exceptions connues listées ci-dessous.
const { test, expect } = require("@playwright/test");
const CONNUS = [];   // exceptions connues (aucune pour l'instant)
test("Barres : prise fermée à moins de 2 cm", async ({ page }, info) => {
  test.skip(info.project.name !== "android", "mesure géométrique : un seul navigateur suffit");
  test.setTimeout(180000);
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.addInitScript(() => { try { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); } catch (e) {} });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  await page.evaluate(() => KineAvatar.snapshot("Squat bilatéral", 32));
  await page.waitForFunction(() => window.THREE, null, { timeout: 30000 });
  for (const name of ["Squat à la barre", "Hip thrust à la barre", "Tirage vertical",
    "Soulevé de terre roumain à la barre", "Tirage bras tendus à la poulie"]) {
    for (const pose of ["up", name.includes("bras tendus") ? "dn" : "down"]) {
      const gaps = await page.evaluate(([n, p]) => KineAvatar._pose3d(n, p, "L").gap, [name, pose]);
      expect(gaps, name).toHaveLength(2);
      for (const gap of gaps) expect(gap, name + " " + pose).toBeLessThan(0.02);
    }
  }
});
