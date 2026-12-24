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
    const r = q => s.querySelector(q).getBoundingClientRect(), t = r(".sp-t"), y = r(".sp-y"), n = r(".sp-n span");
    return { image: document.getElementById("sp-img").naturalWidth, bloc: t.left >= 0 && t.right <= innerWidth, yass: y.top >= 0, nom: n.bottom < innerHeight && n.right <= innerWidth };
  });
  expect(vu).toEqual({ image: 420, bloc: true, yass: true, nom: true });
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
test("lancement : son calé sur l'animation, muet si le patient a coupé le son", async ({ page }) => {
  await pret(page);
  await page.addInitScript(() => {
    window.__son = []; const P = (window.AudioBufferSourceNode || {}).prototype, st = P.start;
    P.start = function (w, o) { if (this.buffer && this.buffer.duration > 2) window.__son.push({ avance: Math.round((o || 0) * 1000), duree: this.buffer.duration }); return st.apply(this, arguments); };
  });
  await page.route(/firebase|gstatic|googleapis|cdnjs/, r => r.abort());
  await page.goto("index.html", { waitUntil: "commit" });
  await expect(page.locator("#kf-splash.go")).toHaveCount(1);
  await page.waitForFunction(() => window.KineSplash && KineSplash._son);
  await page.mouse.click(20, 20);   // certains téléphones attendent un toucher
  await expect.poll(() => page.evaluate(() => window.__son.length), { timeout: 2500 }).toBe(1);
  const v = await page.evaluate(() => window.__son[0]);
  expect(v.duree).toBeGreaterThan(2.6); expect(v.avance).toBeLessThan(2700);
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  await page.addInitScript(() => localStorage.setItem("kf-mute", "1"));   // avant le chargement : l'appli enregistre aussi ce réglage
  await page.reload({ waitUntil: "commit" });
  await expect(page.locator("#kf-splash.go")).toHaveCount(1);
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  expect(await page.evaluate(() => window.__son.length)).toBe(0);
});
test("son coupé avec le bouton du haut : le choix tient au lancement suivant, et le guidage peut le rallumer", async ({ page }) => {
  await pret(page);
  await page.route(/firebase|gstatic|googleapis|cdnjs/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  await page.evaluate(() => { document.getElementById("kf-snd").click(); });
  expect(await page.evaluate(() => [localStorage.getItem("kf-mute"), seqSoundOn])).toEqual(["1", false]);
  await page.reload(); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  expect(await page.evaluate(() => [localStorage.getItem("kf-mute"), seqSoundOn])).toEqual(["1", false]);
  await expect(page.locator("#kf-snd")).toHaveClass(/off/);
  await page.evaluate(() => { document.getElementById("kf-snd").click(); });
  await page.reload(); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 20000 });
  expect(await page.evaluate(() => [localStorage.getItem("kf-mute"), seqSoundOn])).toEqual(["0", true]);
});
