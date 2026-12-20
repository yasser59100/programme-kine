const { test, expect } = require("@playwright/test");
test("Tirages, jambe tendue et pistol : gestes et appuis", async ({ page }, info) => {
  test.skip(info.project.name !== "android", "mesure géométrique : un seul navigateur suffit");
  test.setTimeout(300000);
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.addInitScript(() => { try { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); } catch (e) {} });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  await page.evaluate(() => KineAvatar.snapshot("Squat bilatéral", 32));
  await page.waitForFunction(() => window.THREE, null, { timeout: 30000 });
  for (const name of ["Relevé de jambe tendue couché", "Tirage horizontal à l'élastique", "Face pull à l'élastique", "Face pull à la poulie", "Squat sur une jambe complet (pistol)"]) {
    for (const side of ["L", "R"]) {
      const {start, end, frames} = await page.evaluate(([n,s]) => {
        const d = KineAvatar._def(n), end = d.steps[0].pose;
        return {start:d.start, end, frames:Array.from({length:11}, (_,i) => KineAvatar._pose3d(n,end,s,null,0,i/10))};
      }, [name,side]);
      const a = frames[0], b = frames[10], other = side === "L" ? "R" : "L";
      if (name.startsWith("Relevé")) {
        expect(a[side].heel[1]).toBeLessThan(.06);
        expect(b[side].heel[1]).toBeGreaterThan(.5);
        for (const r of frames) {
          const {hip, ankle} = r[side];
          expect(Math.hypot(...hip.map((v,i) => v-ankle[i]))).toBeGreaterThan(.85);
          expect(Math.abs(r[other].heel[1])).toBeLessThan(.01);
        }
      } else if (name.includes("pistol")) {
        for (const r of frames) expect(Math.abs(r[side].heel[1])).toBeLessThan(.01);
        expect(b[other].heel[1]).toBeGreaterThan(.1);
        expect(b[other].heel[2]-b.pelvis[2]).toBeGreaterThan(.75);
        for (const arm of [b.LA,b.RA]) expect(arm.hand[2]-arm.sh[2]).toBeGreaterThan(.47);
      } else {
        expect([start,end]).toEqual(["out","in"]);
        for (const frame of frames) {
          expect(frame.gap).toHaveLength(2);
          for (const gap of frame.gap) expect(gap).toBeLessThan(.02);
        }
        for (const key of ["LA","RA"]) {
          expect(a[key].hand[2]-b[key].hand[2]).toBeGreaterThan(.25);
          if (name.startsWith("Face")) {
            // Angle initial du face pull : coudes hauts et légèrement en arrière.
            expect(b[key].el[1]-b[key].sh[1]).toBeCloseTo(.139, 2);
            expect(b[key].el[2]-b[key].sh[2]).toBeCloseTo(-.05, 2);
            expect(b[key].hand[1]).toBeGreaterThan(1.6);
          } else expect(b[key].el[2]).toBeLessThan(b[key].sh[2]);
        }
      }
    }
  }
});
