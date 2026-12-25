// Les histoires de Yass : carrousel de l'accueil, lecteur, fiche, bulle du jour, repli sans vidéo
const { test, expect } = require("@playwright/test");
async function go(page) {
  await page.addInitScript(() => { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  await expect(page.locator("#khi-row")).toBeVisible({ timeout: 8000 });
}
test("carrousel : une vignette par histoire, thèmes, fichiers présents, pas de débordement", async ({ page, request }) => {
  await go(page);
  const list = await page.evaluate(() => KineHistoires.list.map(h => ({ id: h.id, tip: h.tip, hop: h.hop, ok: (h.tip == null || !!KineSavoir.tips[h.tip]) && (h.hop == null || !!KineHopital.tips[h.hop]) && KineHistoires.themes.some(t => t[0] === h.th) })));
  await expect(page.locator(".khi-c")).toHaveCount(list.length);
  // chaque fiche, au cabinet comme à l'hôpital, a sa vidéo, et une seule
  const N = await page.evaluate(() => [KineSavoir.tips.length, KineHopital.tips.length]);
  for (const [k, n] of [["tip", N[0]], ["hop", N[1]]]) expect(list.filter(h => h[k] != null).map(h => h[k]).sort((a, b) => a - b)).toEqual([...Array(n).keys()]);
  // un thème ne montre que ses histoires, « Toutes » les remontre
  const th = page.locator("#khi-row .khi-th"); expect(await th.count()).toBeGreaterThan(3);
  await th.nth(2).scrollIntoViewIfNeeded(); await th.nth(2).click(); await expect(th.nth(2)).toHaveAttribute("aria-pressed", "true");
  const vus = await page.locator("#khi-row .khi-track > div:visible").evaluateAll(e => e.map(x => x.dataset.th)); expect(new Set(vus).size).toBe(1); expect(vus.length).toBeLessThan(list.length);
  await page.screenshot({ path: "/tmp/acc-theme.png" });
  await th.first().scrollIntoViewIfNeeded(); await th.first().click(); await expect(page.locator("#khi-row .khi-track > div:visible")).toHaveCount(list.length);
  for (const h of list) {
    expect(h.ok).toBe(true);
    for (const x of ["mp4", "webp"]) expect((await request.head(`assets/histoires/${h.id}.${x}`)).status(), h.id + "." + x).toBe(200);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  const c = await page.locator(".khi-c").first().boundingBox(); expect(c.width).toBeGreaterThan(100);
});
test("lecteur : ouverture, fin, histoire suivante, fiche, fermeture qui rend le focus", async ({ page }) => {
  await go(page);
  // le navigateur de test ne lit pas toujours le H.264 : on neutralise l'erreur de décodage pour tester l'écran
  await page.evaluate(() => { document.addEventListener("error", e => { if (e.target.matches && e.target.matches(".khi-v")) e.stopImmediatePropagation(); }, true); });
  const c = page.locator(".khi-c[data-h=pas]"), k = page.locator("#khi");
  await c.scrollIntoViewIfNeeded(); await c.click(); await expect(k).toBeVisible();
  await expect(k.locator(".kst-x")).toBeFocused();
  await k.locator(".kst-snd").click(); await expect(k.locator(".kst-snd")).toHaveAttribute("aria-label", "Activer le son");
  await k.locator("video").dispatchEvent("ended");
  await expect(k.locator(".khi-end")).toBeVisible(); await expect(c).toHaveClass(/seen/);
  const id = await page.evaluate(() => KineHistoires._state().id);
  await k.locator(".khi-n").click(); expect(await page.evaluate(() => KineHistoires._state().id)).not.toBe(id);
  await page.keyboard.press("Escape"); await expect(k).toHaveCount(0); await expect(c).toBeFocused();
  await c.click(); await k.locator("video").dispatchEvent("ended"); await k.getByText("Lire la fiche").click();
  await expect(page.locator("#ks-sheet.open .khi-f")).toHaveCount(1);
});
test("bulle du jour : vidéo si la fiche en a une, version animée si la vidéo ne se charge pas", async ({ page }) => {
  await go(page);
  await page.route(/histoires\/.*\.mp4/, r => r.abort());
  await page.evaluate(() => { const t = KineHistoires.list.find(h => h.tip != null).tip; KineSavoir.today = () => t; });
  await page.locator(".kst-b[data-k=ks]").click();
  await expect(page.locator("#kst")).toBeVisible({ timeout: 8000 }); await expect(page.locator("#khi")).toHaveCount(0);
  await page.keyboard.press("Escape");
  // depuis le carrousel : message clair et bouton pour réessayer
  await page.locator(".khi-c").first().click(); await expect(page.locator("#khi .khi-msg")).toBeVisible({ timeout: 8000 });
});
test("son de l'appli coupé : la vidéo s'ouvre sans son", async ({ page }) => {
  await go(page);
  await page.evaluate(() => { document.addEventListener("error", e => { if (e.target.matches && e.target.matches(".khi-v")) e.stopImmediatePropagation(); }, true); document.getElementById("kf-snd").click(); });
  await page.locator(".khi-c").first().click();
  expect(await page.evaluate(() => document.querySelector(".khi-v").muted)).toBe(true);
  await expect(page.locator("#khi .kst-snd")).toHaveAttribute("aria-label", "Activer le son");
});
test("espace hôpital : la fiche ouvre sa vidéo, la fin ramène à la bonne fiche", async ({ page, request }) => {
  await go(page);
  await page.evaluate(() => window.kfNeed && kfNeed("suivi")); await page.waitForFunction(() => window.KineHopital && KineHopital.tips);
  await page.evaluate(() => { document.addEventListener("error", e => { if (e.target.matches && e.target.matches(".khi-v")) e.stopImmediatePropagation(); }, true); });
  const hop = await page.evaluate(() => KineHistoires.list.filter(h => h.hop != null).map(h => ({ id: h.id, tip: h.hop, ok: !!KineHopital.tips[h.hop] })));
  for (const h of hop) { expect(h.ok).toBe(true); for (const x of ["mp4", "webp"]) expect((await request.head(`assets/histoires/${h.id}.${x}`)).status()).toBe(200); }
  expect(hop.map(h => h.tip).sort()).toEqual(await page.evaluate(() => KineHopital.tips.map((t, i) => i)));   // toutes les fiches ont leur vidéo
  await page.evaluate(() => KineHopital.tipOpen(0)); await expect(page.locator("#kh-sheet .khi-f")).toHaveCount(1);
  const h = hop[hop.length - 1]; await page.evaluate(i => KineHopital.tipOpen(i), h.tip);
  await page.locator("#kh-sheet .khi-f").click(); expect(await page.evaluate(() => KineHistoires._state().id)).toBe(h.id);
  await page.locator("#khi video").dispatchEvent("ended"); await expect(page.locator("#khi .khi-src")).toBeVisible();
  await page.screenshot({ path: "/tmp/hop-fin.png" });
  await page.locator("#khi").getByText("Lire la fiche").click();
  await expect(page.locator("#khi")).toHaveCount(0); await expect(page.locator("#kh-sheet.open")).toContainText("Ce que montrent les études"); await expect(page.locator("#ks-sheet.open")).toHaveCount(0);
  await page.evaluate(i => KineHopital.tipOpen(i), h.tip); await page.locator("#kh-sheet .khi-f").click(); await page.keyboard.press("Escape");
  await expect(page.locator("#kh-sheet .khi-f")).toBeFocused();
  const [f, s] = await page.evaluate(() => [".khi-f", ".kh-sf"].map(q => document.querySelector("#kh-sheet " + q).getBoundingClientRect()).map(r => ({ t: r.top, b: r.bottom }))); expect(f.b).toBeLessThanOrEqual(s.t);
  await page.waitForTimeout(400); await page.screenshot({ path: "/tmp/hop-fiche.png" });
});
