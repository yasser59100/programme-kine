const { test, expect } = require("@playwright/test");
test("Appuis des mains sur le mur, la table et le traîneau", async ({ page }, info) => {
  test.skip(info.project.name !== "android", "mesure géométrique : un seul navigateur suffit");
  test.setTimeout(180000);
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.addInitScript(() => { try { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); } catch (e) {} });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  await page.evaluate(() => KineAvatar.snapshot("Squat bilatéral", 32));
  await page.waitForFunction(() => window.THREE, null, { timeout: 30000 });
  for (const name of ["Élévation des talons", "Élévation des talons genoux fléchis",
    "Élévation des talons unipodale", "Tirage inversé sous une table", "Poussée de traîneau"]) {
    const data = await page.evaluate(n => Object.keys(KineAvatar._def(n).poses).map(p =>
      [p, KineAvatar._pose3d(n, p, "L").gap]), name);
    for (const [pose, gaps] of data) {
      expect(gaps).toHaveLength(2);
      for (const gap of gaps) expect(gap, name + " " + pose).toBeLessThan(0.02);
    }
  }
});
