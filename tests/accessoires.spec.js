const { test, expect } = require("@playwright/test");
test("Accessoires : prise fermée à moins de 2 cm", async ({ page }, info) => {
  test.skip(info.project.name !== "android", "mesure géométrique : un seul navigateur suffit");
  test.setTimeout(180000);
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.addInitScript(() => { try { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); } catch (e) {} });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  await page.evaluate(() => KineAvatar.snapshot("Squat bilatéral", 32));
  await page.waitForFunction(() => window.THREE, null, { timeout: 30000 });
  for (const name of ["Élévation du bâton bras tendus", "Rotation du buste bâton sur les épaules",
    "Good morning au bâton", "Rotation externe au bâton, coude au corps", "Développé landmine à un bras",
    "Tirage horizontal à la poulie", "Triceps à la poulie haute", "Rotation externe à la poulie",
    "Rotation interne à la poulie", "Face pull à la poulie", "Pallof press à la poulie"]) {
    const results = await page.evaluate(n => {
      const d = KineAvatar._def(n);
      return Object.keys(d.poses).flatMap(p => ["L", "R"].map(s =>
        [p, s, KineAvatar._pose3d(n, p, s).gap]));
    }, name);
    for (const [pose, side, gaps] of results) {
      const label = [name, pose, side].join(" ");
      expect(gaps.length, label).toBeGreaterThan(0);
      for (const gap of gaps) expect(gap, label).toBeLessThan(0.02);
    }
  }
});
