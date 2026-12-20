const { test, expect } = require("@playwright/test");
test("Prise neutre : les pouces passent devant puis au-dessus des auriculaires", async ({ page }, info) => {
  test.skip(info.project.name !== "android", "mesure géométrique : un seul navigateur suffit");
  test.setTimeout(300000);
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.addInitScript(() => { try { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); } catch (e) {} });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  await page.evaluate(() => KineAvatar.snapshot("Squat bilatéral", 32));
  await page.waitForFunction(() => window.THREE, null, { timeout: 30000 });
  for (const [name, pose, t] of [
    ["Squat bilatéral", "down", 1],
    ["Élévation frontale avec bouteilles", "up", 1],
    ["Curl marteau tempo lent", "up", 0.65]
  ]) {
    const frames = await page.evaluate(([n,p,t]) =>
      [0,t].map(v => KineAvatar._pose3d(n,p,"L",null,0,v)), [name,pose,t]);
    for (const key of ["LA", "RA"]) {
      const start = frames[0][key], raised = frames[1][key];
      expect(start.thumbJoint[2], name+key).toBeGreaterThan(start.littleJoint[2]);
      expect(raised.thumbJoint[1], name+key).toBeGreaterThan(raised.littleJoint[1]);
      expect(raised.normal[0] * (key === "LA" ? -1 : 1), name+key).toBeGreaterThan(.9);
    }
  }
});
