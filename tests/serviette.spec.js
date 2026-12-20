const { test, expect } = require("@playwright/test");
test("Serviette tenue : prises et dégagement du corps", async ({ page }, info) => {
  test.skip(info.project.name !== "android", "mesure géométrique : un seul navigateur suffit");
  test.setTimeout(300000);
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.addInitScript(() => { try { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); } catch (e) {} });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  await page.evaluate(() => KineAvatar.snapshot("Squat bilatéral", 32));
  await page.waitForFunction(() => window.THREE, null, { timeout: 30000 });
  for (const name of ["Écartement de serviette bras tendus", "Tirage serviette au-dessus de la tête", "Torsion de serviette", "Superman serviette"]) {
    const frames = await page.evaluate(n => {
      const d = KineAvatar._def(n);
      return Array.from({length:21}, (_, i) => KineAvatar._pose3d(n, d.thumb, "L", null, 0, i/20));
    }, name);
    for (const [i,r] of frames.entries()) {
      const label = name+" "+i;
      for (const gap of r.gap) expect(gap,label).toBeLessThan(.005);
      for (const arm of [r.LA,r.RA]) expect(arm.angle,label).toBeLessThan(20);
      expect.soft(r.cloth.head,label).toBeGreaterThan(.155);
      expect.soft(r.cloth.body,label).toBeGreaterThan(.01);
      expect.soft(r.cloth.wrist,label).toBeGreaterThan(.028);
    }
  }
});
test("Serviette au sol : glissement et appuis des deux côtés", async ({page}, info) => {
  test.skip(info.project.name !== "android", "mesure géométrique : un seul navigateur suffit");
  test.setTimeout(300000);
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.addInitScript(() => { try { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); } catch (e) {} });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  await page.evaluate(() => KineAvatar.snapshot("Squat bilatéral", 32));
  await page.waitForFunction(() => window.THREE, null, { timeout: 30000 });
  for (const name of ["Leg curl serviette au sol", "Leg curl serviette sur une jambe", "Leg curl serviette, retour en 5 secondes", "Roulette abdominale avec une serviette", "Serviette ramassée avec les orteils", "Montée sur pointe, serviette sous les orteils"]) {
    for (const side of ["L","R"]) {
      const frames = await page.evaluate(([n,s]) => {
        const d = KineAvatar._def(n);
        return Array.from({length:11}, (_, i) => KineAvatar._pose3d(n, d.thumb, s, null, 0, i/10));
      }, [name, side]);
      for (const [i,r] of frames.entries()) {
        const label = name+" "+side+" "+i;
        if (name.startsWith("Montée")) {
          const tip = r[side === "L" ? "R" : "L"].tip;
          expect(Math.abs(tip[2] - r.rollCenter[2]),label).toBeLessThan(.02);
          expect(Math.abs(tip[0] - r.rollCenter[0]),label).toBeLessThan(.06);
          continue;
        }
        expect(r.sheet[1],label).toBeCloseTo(.002,3);
        if (name.startsWith("Leg")) {
          expect(r.pelvis[1],label).toBeGreaterThan(.25);
          expect(Math.abs(r[side].rear[2]-r.sheet[2]),label).toBeLessThan(.01);
          expect(Math.abs(r[side].rear[1]-.004),label).toBeLessThan(.014);
        } else if (name.startsWith("Roulette")) {
          expect(Math.abs(r.LA.hand[2]-r.sheet[2]),label).toBeLessThan(.08);
          expect(r.LA.hand[1],label).toBeLessThan(.08);
        } else {
          expect(Math.abs(r[side].tip[0]-r.sheet[0]),label).toBeLessThan(.03);
          expect(r[side].tip[1],label).toBeGreaterThanOrEqual(-.004);
        }
      }
    }
  }
});
