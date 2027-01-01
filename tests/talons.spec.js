const { test, expect } = require("@playwright/test");
test("Élévations : talon à 5–7 cm et avant-pied au sol", async ({ page }, info) => {
  test.skip(info.project.name !== "android", "mesure géométrique : un seul navigateur suffit");
  test.setTimeout(180000);
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.addInitScript(() => { try { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); } catch (e) {} });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  await page.evaluate(() => KineAvatar.snapshot("Squat bilatéral", 32));
  await page.waitForFunction(() => window.THREE, null, { timeout: 30000 });
  for (const suffix of ["", " genoux fléchis", " unipodale", " bras au plafond"]) {
    const name = "Élévation des talons" + suffix;
    const [low, high] = await page.evaluate(n =>
      ["down", "up"].map(p => KineAvatar._pose3d(n, p, "L")), name);
    for (const side of (suffix === " unipodale" ? ["R"] : ["L", "R"])) {
      const a = low[side], b = high[side], label = name + " " + side;
      expect(b.heel[1] - a.heel[1], label).toBeGreaterThanOrEqual(0.05);
      expect(b.heel[1] - a.heel[1], label).toBeLessThanOrEqual(0.07);
      expect(b.ankle[1] - a.ankle[1], label).toBeGreaterThan(0.03);
      for (const point of ["ball", "tip"]) {
        expect(Math.abs(b[point][1]), label).toBeLessThan(0.004);
        expect(Math.abs(b[point][2] - a[point][2]), label).toBeLessThan(0.006);
      }
    }
  }
  const variants = [
    "Talons levés assis", "Mollet assis avec charge", "Mollet assis lourd, descente en 3 secondes",
    "Élévation du talon sur une jambe, genou plié", "Pointes de pieds tenues",
    "Élévation des talons sur une marche", "Élévation du talon lestée sur une marche",
    "Montée sur pointe, serviette sous les orteils", "Excentrique mollet sur marche",
    "Marche sur la pointe des pieds", "Marche sur la pointe des pieds lestée"
  ];
  for (const name of variants) {
    const poses = await page.evaluate(n => {
      const d = KineAvatar._def(n);
      return Object.keys(d.poses).flatMap(p => ["L", "R"].map(s =>
        [p, s, KineAvatar._pose3d(n, p, s)]));
    }, name);
    for (const [pose, side, body] of poses) {
      const step = name.includes("marche") || name.includes("serviette");
      const level = step ? 0.18 : 0;
      const leg = pose === "c" ? "L" : "R";
      const foot = name.startsWith("Marche") ? (body.L.ball[1] < body.R.ball[1] ? body.L : body.R) : body[side === "L" ? leg : leg === "L" ? "R" : "L"];   // en marchant : le pied posé
      const label = [name, pose, side].join(" ");
      expect(Math.abs(foot.ball[1] - level), label).toBeLessThan(0.005);
      if (name.includes("serviette")) expect(foot.tip[1], label).toBeGreaterThan(0.22);
      else expect(Math.abs(foot.tip[1] - level), label).toBeLessThan(0.005);
      const height = foot.heel[1] - level;
      if (pose === "low") expect(height, label).toBeLessThan(-0.03);
      else if (pose === "down") expect(Math.abs(height), label).toBeLessThan(0.005);
      else {
        expect(height, label).toBeGreaterThanOrEqual(0.05);
        expect(height, label).toBeLessThanOrEqual(0.07);
      }
    }
  }
});
