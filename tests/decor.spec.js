// Décor : une couleur par séance, et Yass qui ne disparaît plus entre deux phases d'un exercice
const { test, expect } = require("@playwright/test");
test("décor : couleur de la séance, scène d'accueil bord à bord, fin de séance", async ({ page }, info) => {
  const errs = []; page.on("pageerror", e => errs.push(String(e.message || e)));
  await page.addInitScript(() => { for (const k of ["kf-masc-off", "kf-install-never", "kf-onboarded", "kf-tour-v2"]) localStorage.setItem(k, "1"); sessionStorage.setItem("kf-ressenti-later", "1"); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  await expect(page.locator("#page-home .ka2-hero")).toBeVisible();
  expect(await page.evaluate(() => ["J1 — Membres inférieurs", "J2 — Membres supérieurs", "J3 — Gainage rachidien", "J4 — Fessiers et bassin", "J5 — Global fonctionnel", "La séance de ton kiné"].map(KineDecor.cle)))
    .toEqual(["jambes", "haut", "dos", "fessiers", "global", ""]);
  // bord à bord, sans défilement horizontal
  await expect.poll(() => page.evaluate(() => { const r = document.querySelector("#page-home .ka2-card"); let g = 0; for (let e = r; e; e = e.offsetParent) g += e.offsetLeft; return innerWidth < 760 ? Math.abs(g) : 0; })).toBeLessThan(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await page.evaluate(() => openPreview("day3"));
  await expect(page.locator("#ka2-apercu-host")).toHaveAttribute("data-sc", "fessiers");
  await page.locator(".ka2-back").click();
  // lecteur : quand le moteur redessine Yass dans son ancien cadre, il arrive directement dans le lecteur
  await page.evaluate(() => { window.speak = () => {}; launchSeq("day0"); });
  await expect(page.locator("#seq-overlay")).toHaveAttribute("data-sc", "jambes");
  await page.evaluate(() => { window.__vu = []; const s = KineAvatar.show; KineAvatar.show = function (c, n) { __vu.push(c && (c.id || c.className)); return s.apply(this, arguments); }; launchRepGuide("Squat bilatéral", "10 reps", 1, 3, () => {}); repGuideStart(); });
  await expect(page.locator("#ka2-reader-host")).toHaveAttribute("data-sc", "jambes");
  await page.evaluate(() => { __vu = []; KineAvatar.show(document.getElementById("rg-image-container"), "Squat bilatéral"); });
  expect(await page.evaluate(() => __vu.some(x => String(x).indexOf("ka2-model") >= 0))).toBe(true);
  await page.evaluate(() => { closeRepGuide(); seqStartTime = Date.now(); renderSeqBilan(20); });
  await expect(page.locator(".cele-panel #cele-go")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".cele-pluie i").first()).toHaveCSS("opacity", "0");
  expect(errs.filter(e => !/firebase|gstatic|fetch|NetworkError|Load failed|play\(\)|NotAllowed|Abort/i.test(e))).toEqual([]);
});
