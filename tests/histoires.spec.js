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
// le navigateur de test ne lit pas toujours le H.264 : on remplace le décodage par une horloge simple
const sansDecodage = page => page.evaluate(() => {
  document.addEventListener("error", e => { if (e.target.matches && e.target.matches(".khi-v")) e.stopImmediatePropagation(); }, true);
  const P = HTMLMediaElement.prototype, def = (k, d) => Object.defineProperty(P, k, { configurable: true, ...d });
  def("currentTime", { get() { return this._t || 0; }, set(t) { this._t = t; } }); def("readyState", { get() { return 4; } }); def("paused", { get() { return this._p !== false; } }); def("duration", { get() { return NaN; } });
  def("src", { get() { return this.getAttribute("src"); }, set(u) { this._t = 0; this.setAttribute("src", u); } });
  P.play = function () { this._p = false; this.dispatchEvent(new Event("play")); this.dispatchEvent(new Event("playing")); return Promise.resolve(); };
  P.pause = function () { this._p = true; this.dispatchEvent(new Event("pause")); };
});
test("lecteur : séquences au toucher, histoire suivante, fiche, fermeture qui rend le focus", async ({ page }) => {
  await go(page); await sansDecodage(page);
  const c = page.locator(".khi-c[data-h=pas]"), k = page.locator("#khi"), S = () => page.evaluate(() => KineHistoires._state());
  await c.scrollIntoViewIfNeeded(); await c.click(); await expect(k).toBeVisible();
  await expect(k.locator(".kst-x")).toBeFocused();
  const n = (await S()).n; expect(n).toBeGreaterThan(3); await expect(k.locator(".khi-bars span")).toHaveCount(n);
  await k.locator(".kst-snd").click(); await expect(k.locator(".kst-snd")).toHaveAttribute("aria-label", "Activer le son");
  await k.locator(".khi-next").click(); expect((await S()).seq).toBe(1);
  await page.keyboard.press("ArrowRight"); expect((await S()).seq).toBe(2);
  await k.locator(".khi-prev").click(); expect((await S()).seq).toBe(1);
  await page.screenshot({ path: "/tmp/story.png" });
  for (let i = 1; i < n; i++) await k.locator(".khi-next").click();
  const s2 = await S(); expect(s2.id).not.toBe("pas"); expect(s2.seq).toBe(0); await expect(c).toHaveClass(/seen/);   // après la dernière séquence, l'histoire suivante
  await k.locator("video").dispatchEvent("ended"); const s3 = await S(); expect(s3.id).not.toBe(s2.id);               // et elles s'enchaînent toutes seules
  await page.keyboard.press("Escape"); await expect(k).toHaveCount(0); await expect(page.locator(`#khi-row .khi-c[data-h=${s3.id}]`)).toBeFocused();
  await c.scrollIntoViewIfNeeded(); await c.click(); await k.getByText("Lire la fiche").click();
  await expect(page.locator("#ks-sheet.open .khi-f")).toHaveCount(1);
});
test("stories : glisser vers le bas ferme, un petit geste revient, doigt posé met en pause", async ({ page }) => {
  await go(page); await sansDecodage(page);
  const k = page.locator("#khi"), w = page.viewportSize().width, S = () => page.evaluate(() => KineHistoires._state());
  const glisse = async (dx, dy, ms) => { const x = w * .5, y = 300; await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(x + dx * i / 8, y + dy * i / 8); await page.waitForTimeout(ms / 8); } await page.mouse.up(); };
  await page.locator(".khi-c[data-h=pas]").click(); await expect(k).toBeVisible();
  await glisse(0, 45, 400); await page.waitForTimeout(350); await expect(k).toHaveCount(1); expect((await S()).seq).toBe(0);   // trop court : ni fermé, ni avancé
  await page.mouse.move(w * .6, 300); await page.mouse.down(); await page.waitForTimeout(400); await expect(k).toHaveClass(/paused/); await page.mouse.up(); await page.waitForTimeout(80); expect((await S()).seq).toBe(0);
  await glisse(-120, 5, 160); expect((await S()).id).not.toBe("pas");   // de côté : histoire suivante
  await glisse(0, 260, 250); await expect(k).toHaveCount(0);
  // la story animée du jour se ferme pareil
  await page.evaluate(() => { KineHistoires.daily = false; KineStories.open("ks"); }); await expect(page.locator("#kst")).toBeVisible(); await glisse(0, 260, 250); await expect(page.locator("#kst")).toHaveCount(0);
  // pas de zoom au double toucher
  expect(await page.evaluate(() => [document.documentElement, document.body, document.querySelector("#page-home h2"), document.querySelector(".bnav-btn")].map(e => getComputedStyle(e).touchAction))).toEqual(["manipulation", "manipulation", "manipulation", "none"]);   // la barre du bas gère elle-même le doigt (kine-bulle.js)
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
  await expect(page.locator("#khi .khi-lire")).toBeHidden();
  await page.locator("#khi video").dispatchEvent("ended"); await expect(page.locator("#khi")).toHaveCount(0); await expect(page.locator("#kh-sheet.open")).toHaveCount(1);   // ouverte depuis la fiche : on y revient
  await page.evaluate(() => KineHopital.tipClose()); await page.evaluate(id => KineHistoires.open(id), h.id);
  await page.locator("#khi").getByText("Lire la fiche").click();
  await expect(page.locator("#khi")).toHaveCount(0); await expect(page.locator("#kh-sheet.open")).toContainText("Ce que montrent les études"); await expect(page.locator("#ks-sheet.open")).toHaveCount(0);
  // la fiche aussi avance au toucher et se ferme en glissant vers le bas
  const w = page.viewportSize().width; await page.mouse.click(w * .8, 60); await expect(page.locator("#kh-sheet")).toContainText("Pour toi"); await page.mouse.click(w * .1, 60); await expect(page.locator("#kh-sheet")).toContainText("Ce que montrent");
  await page.mouse.move(w * .5, 80); await page.mouse.down(); await page.mouse.move(w * .5, 180); await page.mouse.move(w * .5, 330); await page.mouse.up(); await expect(page.locator("#kh-sheet.open")).toHaveCount(0);
  await page.evaluate(i => KineHopital.tipOpen(i), h.tip); await page.locator("#kh-sheet .khi-f").click(); await page.keyboard.press("Escape");
  await expect(page.locator("#kh-sheet .khi-f")).toBeFocused();
  const [f, s] = await page.evaluate(() => [".khi-f", ".kh-sf"].map(q => document.querySelector("#kh-sheet " + q).getBoundingClientRect()).map(r => ({ t: r.top, b: r.bottom }))); expect(f.b).toBeLessThanOrEqual(s.t);
  await page.waitForTimeout(400); await page.screenshot({ path: "/tmp/hop-fiche.png" });
});
