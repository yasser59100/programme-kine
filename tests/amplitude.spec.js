const { test, expect } = require("@playwright/test");
test("Chaise, squat, ponts et crunch : amplitude et appuis", async ({ page }, info) => {
  test.skip(info.project.name !== "android", "mesure géométrique : un seul navigateur suffit");
  test.setTimeout(300000);
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.addInitScript(() => { try { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); } catch (e) {} });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  await page.evaluate(() => KineAvatar.snapshot("Squat bilatéral", 32));
  await page.waitForFunction(() => window.THREE, null, { timeout: 30000 });
  const cases = [
    ["Squat bilatéral", "up", "down"],
    ["Assis-debout de chaise", "sit", "lean"],
    ["Pont fessier unilatéral", "down", "up"],
    ["Pont des ischios, talons loin", "down", "up"],
    ["Crunch abdominal contrôlé", "down", "up"]
  ];
  for (const [name, start, end] of cases) {
    for (const side of ["L", "R"]) {
      const [a, b] = await page.evaluate(([n, s, p, q]) =>
        [p, q].map(k => KineAvatar._pose3d(n, k, s)), [name, side, start, end]);
      const label = name + " " + side;
      if (end !== "up") {
        for (const {sh, hand} of [b.LA, b.RA]) {
          expect(hand[2] - sh[2], label).toBeGreaterThan(.48);
          expect(Math.abs(hand[1] - sh[1]), label).toBeLessThan(.08);
        }
      } else if (name.startsWith("Pont")) {
        expect(b.head[1], label).toBeGreaterThan(.095);
        expect(b.pelvis[1] - a.pelvis[1], label).toBeGreaterThan(.15);
        if (name.includes("unilatéral")) {
          for (const r of [a, b]) expect(r[side].heel[1], label).toBeGreaterThan(.2);
        }
      } else {
        expect(b.LA.sh[1] - a.LA.sh[1], label).toBeGreaterThan(.12);
        expect(b.head[1] - a.head[1], label).toBeGreaterThan(.15);
      }
    }
  }
});
