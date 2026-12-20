const { test, expect } = require("@playwright/test");
test("Soulevé roumain : barre devant les jambes sur toute la descente", async ({ page }, info) => {
  test.skip(info.project.name !== "android", "mesure géométrique : un seul navigateur suffit");
  test.setTimeout(180000);
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.addInitScript(() => { try { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); } catch (e) {} });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  await page.evaluate(() => KineAvatar.snapshot("Squat bilatéral", 32));
  await page.waitForFunction(() => window.THREE, null, { timeout: 30000 });
  const frames = await page.evaluate(() => Array.from({length: 41}, (_, i) =>
    KineAvatar._pose3d("Soulevé de terre roumain à la barre", "down", "L", null, 0, i / 40)));
  const depths = frames.map(f => f.bar[2]);
  expect(Math.max(...depths) - Math.min(...depths)).toBeLessThan(0.05);
  expect(frames[40].bar[1]).toBeLessThan(frames[40].L.knee[1]);
  for (const f of frames) {
    expect(f.discs).toHaveLength(4);
    for (const side of ["L", "R"]) {
      const {hip, knee, ankle} = f[side];
      // Marge conservatrice autour de l’axe des segments, rayon de barre inclus.
      for (const [a, b] of [[hip, knee], [knee, ankle]]) {
        const dy = b[1] - a[1], dz = b[2] - a[2];
        const u = ((f.bar[1] - a[1]) * dy + (f.bar[2] - a[2]) * dz) / (dy*dy + dz*dz);
        const t = Math.max(0, Math.min(1, u));
        expect(f.bar[2] - (a[2] + t * dz)).toBeGreaterThan(0.11);
      }
      for (const disc of f.discs) {
        expect(Math.abs(disc[0]) - Math.max(Math.abs(hip[0]), Math.abs(knee[0]))).toBeGreaterThan(0.15);
      }
    }
    expect(Math.max(...f.gap)).toBeLessThan(0.02);
  }
});
