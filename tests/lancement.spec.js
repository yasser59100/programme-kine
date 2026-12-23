const { test, expect } = require("@playwright/test");
const pret = (page) => page.addInitScript(() => { for (const k of ["kf-masc-off", "kf-install-never", "kf-onboarded"]) localStorage.setItem(k, "1"); localStorage.setItem("kf-role", "patient"); });
test("lancement : Yass et le bloc partent ensemble, tout tient à l'écran, puis l'appli s'ouvre", async ({ page }) => {
  await pret(page);
  await page.route(/firebase|gstatic|googleapis|cdnjs/, r => r.abort());
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("index.html", { waitUntil: "commit" });
  const sp = page.locator("#kf-splash.go");
  await expect(sp).toHaveCount(1);
  const vu = await page.evaluate(async () => {
    const s = document.getElementById("kf-splash"); document.getAnimations().filter(a => s.contains(a.effect.target)).forEach(a => a.finish());
    const r = q => s.querySelector(q).getBoundingClientRect(), t = r(".sp-t"), y = r(".sp-y"), n = r(".sp-n span:last-child");
    return { image: document.getElementById("sp-img").naturalWidth, bloc: t.left >= 0 && t.right <= innerWidth, yass: y.top >= 0, nom: n.bottom < innerHeight && n.right <= innerWidth };
  });
  expect(vu).toEqual({ image: 560, bloc: true, yass: true, nom: true });
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  await expect(page.locator("meta[name=theme-color]")).toHaveAttribute("content", "#F6F8FB");
});
test("lancement : image de Yass introuvable ou animations réduites, l'appli s'ouvre quand même", async ({ page }) => {
  await pret(page);
  await page.route(/firebase|gstatic|googleapis|cdnjs/, r => r.abort());
  await page.route("**/kf-lancement.webp", r => r.abort());
  await page.goto("index.html", { waitUntil: "commit" });
  await expect(page.locator("#kf-splash.fixe")).toHaveCount(1);
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload({ waitUntil: "commit" });
  await expect(page.locator("#kf-splash.go")).toHaveCount(0);
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
});
