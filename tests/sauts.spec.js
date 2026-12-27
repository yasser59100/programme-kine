const { test, expect } = require("@playwright/test");
test("Sauts : décollage, réception et appui des pompes", async ({ page }, info) => {
  test.skip(info.project.name !== "android", "mesure géométrique : un seul navigateur suffit");
  test.setTimeout(180000);
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.addInitScript(() => { try { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); } catch (e) {} });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  await page.evaluate(() => KineAvatar.snapshot("Squat bilatéral", 32));
  await page.waitForFunction(() => window.THREE, null, { timeout: 30000 });
  const names=["Fentes sautées","Squat sauté","Le kangourou","Saut en contrebas puis rebond (drop jump)","Réception de saut stabilisée","Saut sur une jambe, réception tenue","Sauts avant-arrière par-dessus une ligne","Sauts latéraux par-dessus une ligne","Corde à sauter imaginaire","Corde à sauter sur une jambe","Pompes plyométriques"];
  for (const name of names) {
    const data = await page.evaluate(n => {
      const d = KineAvatar._def(n);
      return Object.keys(d.poses).map(p => [p, KineAvatar._pose3d(n, p, "L")]);
    }, name);
    const push = name === "Pompes plyométriques";
    expect(data.some(([p]) => p === "air"), name).toBeTruthy();
    for (const [pose, frame] of data) {
      const min = Math.min(...[frame.L, frame.R].flatMap(f => [f.heel[1], f.ball[1], f.tip[1]]));
      const label = name + " " + pose;
      if (push) {
        expect(Math.abs(min), label).toBeLessThan(0.01);
        if (pose === "air") expect(Math.min(frame.LA.hand[1], frame.RA.hand[1]), label).toBeGreaterThan(0.12);
      } else if (/^(air|jump|mid)/.test(pose)) {
        expect(min, label).toBeGreaterThan(name.startsWith("Corde") ? 0.06 : 0.09);
      } else {
        expect(Math.abs(min - (pose === "top" || (pose === "fin" && /marche|contrebas|stabilisée$/.test(name)) ? 0.18 : 0)), label).toBeLessThan(0.01);
      }
    }
  }
});
