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
test("décor : programme, progrès, mon kiné et bilan mis en scène sans débordement", async ({ page }) => {
  const errs = []; page.on("pageerror", e => errs.push(String(e.message || e)));
  await page.addInitScript(() => {
    for (const k of ["kf-masc-off", "kf-install-never", "kf-onboarded", "kf-tour-v2"]) localStorage.setItem(k, "1"); sessionStorage.setItem("kf-ressenti-later", "1");
    const S = [], f = d => d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    for (let i = 9; i >= 1; i -= 2) { const d = new Date(); d.setDate(d.getDate() - i); S.push({ date: f(d), seance: "J1 — Membres inférieurs", duree: 30 }); }
    localStorage.setItem("kf-sessions", JSON.stringify(S)); const s = new Date(); s.setDate(s.getDate() - 9); localStorage.setItem("kf-start", f(s));
  });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  const large = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await page.evaluate(() => showPage("guide"));
  await expect(page.locator("#prog-v2 .kd-chemin")).toHaveCount(1);
  await expect(page.locator("#prog-v2 .lu-ses").nth(3)).toHaveAttribute("data-sc", "fessiers");
  await page.waitForTimeout(700); expect(await large()).toBeLessThanOrEqual(1);
  await page.evaluate(() => showPage("suivi"));
  await expect(page.locator("#suivi-v2 .kd-tete .kd-gros")).toHaveText("5 séances");
  await expect(page.locator("#suivi-v2 h1:visible")).toHaveCount(1);
  await page.waitForTimeout(700); expect(await large()).toBeLessThanOrEqual(1);
  await page.evaluate(() => showPage("monkine"));
  await expect(page.locator("#monkine-body .kd-tete")).toHaveCount(1);
  await expect(page.locator("#monkine-body h1:visible")).toHaveCount(1);
  await page.waitForTimeout(700); expect(await large()).toBeLessThanOrEqual(1);
  await page.evaluate(() => { seqCurrentDay = "day3"; seqStartTime = Date.now(); renderSeqBilan(20); document.getElementById("cele-go").click(); });
  await expect(page.locator("#seq-bilan")).toHaveAttribute("data-sc", "fessiers");
  expect(errs.filter(e => !/firebase|gstatic|fetch|NetworkError|Load failed|play\(\)|NotAllowed|Abort/i.test(e))).toEqual([]);
});
