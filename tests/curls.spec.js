const { test, expect } = require("@playwright/test");
test("Curls : orientation de la paume et stabilité des coudes", async ({ page }, info) => {
  test.skip(info.project.name !== "android", "mesure géométrique : un seul navigateur suffit");
  test.setTimeout(300000);
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.addInitScript(() => { try { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); } catch (e) {} });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  await page.evaluate(() => KineAvatar.snapshot("Squat bilatéral", 32));
  await page.waitForFunction(() => window.THREE, null, { timeout: 30000 });
  for (const name of ["Curl biceps", "Curl biceps à l'élastique", "Curl marteau tempo lent"]) {
    const frames = await page.evaluate(n => Array.from({length: 21}, (_, i) =>
      KineAvatar._pose3d(n, "up", "L", null, 0, i/20)), name);
    for (const key of ["LA", "RA"]) {
      const start = frames[0][key], end = frames[20][key];
      const inward = a => a.normal[0] * (key === "LA" ? -1 : 1);
      expect(inward(start), name).toBeGreaterThan(.95);
      for (const [i,r] of frames.entries()) {
        const a = r[key], label = name+" "+key+" "+i;
        expect(Math.hypot(...a.el.map((v,j) => v-start.el[j])),label).toBeLessThan(.01);
        expect(a.angle,label).toBeLessThan(5);
        if (name.includes("marteau")) expect(inward(a),label).toBeGreaterThan(.95);
        else if (i) expect(inward(a),label).toBeLessThan(inward(frames[i-1][key])+.005);
      }
      if (!name.includes("marteau")) {
        expect(inward(frames[10][key]),name).toBeCloseTo(.71,0);
        expect(end.normal[2],name).toBeLessThan(-.55);
        expect(end.normal[1],name).toBeGreaterThan(.45);
      }
    }
  }
});
