const { test, expect } = require("@playwright/test");
test("Comparaison des extensions", async ({ page }, info) => {
  test.skip(info.project.name !== "android", "mesure géométrique : un seul navigateur suffit");
  test.setTimeout(300000);
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.addInitScript(() => { try { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); } catch (e) {} });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  await page.evaluate(() => KineAvatar.snapshot("Squat bilatéral", 32));
  await page.waitForFunction(() => window.THREE, null, { timeout: 30000 });
  for (const name of ["Extension lombaire couché sur le ventre","Extension lombaire lestée au sol","Extension en appui sur les mains"]) {
    const frames = await page.evaluate(n => Array.from({length:11}, (_,i) =>
      KineAvatar._pose3d(n,"up","L",null,0,i/10)), name);
    const a = frames[0], b = frames[10], support = name.includes("appui");
    expect(b.LA.sh[1] - a.LA.sh[1],name).toBeGreaterThan(support ? .29 : .18);
    for (const [i,r] of frames.entries()) {
      const label = name+" "+i;
      expect(r.pelvis,label).toEqual(a.pelvis);
      expect(r.head[1],label).toBeGreaterThan(.09);
      if (i) expect(r.LA.sh[1],label).toBeGreaterThanOrEqual(frames[i-1].LA.sh[1]);
      for (const {sh, hand} of [r.LA,r.RA]) {
        if (support) {
          expect(Math.abs(hand[1]-.048),label).toBeLessThan(.012);
          expect(Math.abs(hand[2]-.735),label).toBeLessThan(.012);
          if (i===10) expect(Math.hypot(...hand.map((v,j)=>v-sh[j])),label).toBeGreaterThan(.52);
        }
        if (name.includes("lestée")) {
          expect(Math.abs(hand[2]),label).toBeLessThan(.07);
          expect(hand[1],label).toBeGreaterThan(.095);
        }
      }
    }
  }
});
