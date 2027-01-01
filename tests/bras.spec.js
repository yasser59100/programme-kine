const { test, expect } = require("@playwright/test");
test("Bras : symétrie, poignets, prises et câbles", async ({ page }, info) => {
  test.skip(info.project.name !== "android", "mesure géométrique : un seul navigateur suffit");
  test.setTimeout(300000);
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.addInitScript(() => { try { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); } catch (e) {} });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  await page.evaluate(() => KineAvatar.snapshot("Squat bilatéral", 32));
  await page.waitForFunction(() => window.THREE, null, { timeout: 30000 });
const names=["Squat à la barre","Tirage vertical","Soulevé de terre roumain à la barre","Tirage horizontal à la poulie","Rotation externe à la poulie","Développé épaules aux haltères","Curl biceps","Écartement de serviette bras tendus","Curl biceps à l'élastique","Squat bilatéral","Squat élastique aux genoux","Serrage des omoplates","Squat sauté","Mini-squat sur une jambe, tenu","Marche du fermier lourde"];
  for (const name of names) {
    const rows = await page.evaluate(n => {
      const d = KineAvatar._def(n);
      return Object.keys(d.poses).flatMap(p => ["L","R"].flatMap(s =>
        [0, .25, .5, .75, 1].map(t => [p,s,t,KineAvatar._pose3d(n,p,s,null,0,t)])));
    }, name);
    for (const [pose, side, t, r] of rows) {
      const label = [name, pose, side, t].join(" ");
      for (const a of [r.LA,r.RA]) expect(a.angle, label).toBeLessThan(20);
      for (const gap of r.gap || []) expect(gap, label).toBeLessThan(.02);
      if (name.includes("poulie")) expect(r.cables.length,label).toBeGreaterThan(0);
      if (name.startsWith("Développé") && t === 1) for (const {el,hand} of [r.LA,r.RA]) {
        expect(Math.atan2(Math.hypot(hand[0]-el[0],hand[2]-el[2]),hand[1]-el[1])*180/Math.PI,label).toBeLessThan(20);
      }
      if (r.cables) expect(r.cables.some(x => x.crosses),label).toBe(false);
      if (name.startsWith("Rotation externe")) continue;
      if (name.startsWith("Marche")) { for (const [a, k] of [[r.LA, 1], [r.RA, -1]]) expect(k * (a.hand[0] - a.sh[0]), label + " bras le long du corps").toBeGreaterThan(0.05); continue; }   // en marchant, les épaules suivent le pas : pas de symétrie image par image
      for (const key of ["sh","el","hand"]) {
        const [x,y,z] = r.LA[key], [u,v,w] = r.RA[key];
        expect(Math.hypot(x+u-2*r.pelvis[0], y-v, z-w), label+" "+key).toBeLessThan(.005);
      }
    }
  }
});
