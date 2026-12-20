const { test, expect } = require("@playwright/test");
test("Mollets à la presse : genoux stables et déplacement du plateau", async ({ page }, info) => {
  test.skip(info.project.name !== "android", "mesure géométrique : un seul navigateur suffit");
  test.setTimeout(180000);
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.addInitScript(() => { try { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); } catch (e) {} });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  await page.evaluate(() => KineAvatar.snapshot("Squat bilatéral", 32));
  await page.waitForFunction(() => window.THREE, null, { timeout: 30000 });
  const [low, high] = await page.evaluate(() => ["dn", "up"].map(p =>
    KineAvatar._pose3d("Mollets à la presse", p, "L")));
  const dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
  for (const side of ["L", "R"]) {
    const a = low[side], b = high[side];
    expect(dist(a.knee, b.knee)).toBeLessThan(0.005);
    expect(dist(a.ankle, b.ankle)).toBeLessThan(0.005);
    expect(dist(a.hip, a.ankle)).toBeGreaterThan(0.85);
    expect(dist(a.heel, b.heel)).toBeGreaterThan(0.035);
    for (const pose of [low, high]) {
      const { ball, tip, heel } = pose[side];
      const along = point => point.reduce((sum, x, i) =>
        sum + (pose.plate[i] - x) * (tip[i] - ball[i]), 0) / dist(tip, ball);
      expect(along(ball)).toBeGreaterThan(0.105);
      expect(along(ball)).toBeLessThan(0.21);
      expect(along(heel)).toBeGreaterThan(0.21);
    }
  }
  expect(dist(low.plate, high.plate)).toBeGreaterThan(0.03);
  expect(dist(low.plate, high.plate)).toBeLessThan(0.08);
});
