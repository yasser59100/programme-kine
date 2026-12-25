// Vrai ou faux : une partie de 5 questions, scène animée, réponse, score
const { test, expect } = require("@playwright/test");
async function go(page) {
  await page.addInitScript(() => { localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  await expect(page.locator(".kst-b[data-k=vf]")).toBeVisible({ timeout: 8000 });
}
const S = page => page.evaluate(() => KineVF._state());
test("vrai ou faux : partie complète, score, réponses gardées, histoire liée", async ({ page }) => {
  const errs = []; page.on("pageerror", e => errs.push(String(e.message || e)));
  await go(page); const k = page.locator("#kvf");
  await page.locator(".kst-b[data-k=vf]").click(); await expect(k).toBeVisible(); await expect(k.locator(".khi-bars span")).toHaveCount(5);
  const s0 = await S(page); expect(s0.q).toBe(await page.evaluate(() => KineIdees.vf[KineIdees.vfIdx()].q));   // la question du jour d'abord
  await page.waitForFunction(() => window.KineDessin); await page.waitForTimeout(300);
  expect(await page.evaluate(() => { const c = document.querySelector("#kvf canvas"), d = c.getContext("2d").getImageData(c.width / 2, c.height / 2, 1, 1).data; return c.width > 200 && d[3] === 255; })).toBe(true);   // la scène est dessinée
  const vues = new Set();
  for (let i = 0; i < 5; i++) {
    const s = await S(page); expect(s.i).toBe(i); vues.add(s.q);
    const juste = i !== 1; await k.locator((s.a === juste) ? ".kvf-r.vrai" : ".kvf-r.faux").click();   // une erreur, à la deuxième
    await expect(k.locator(".kvf-v")).toContainText(juste ? "Bien vu !" : "Pas tout à fait."); await expect(k.locator(".kvf-tampon")).toHaveText(s.a ? "Vrai" : "Faux");
    const b = await k.locator(".kvf-suite").boundingBox(); expect(b.y + b.height).toBeLessThanOrEqual(page.viewportSize().height);   // le bouton pour continuer est toujours visible
    if (i === 0) await page.screenshot({ path: "/tmp/vf-reponse.png" });
    await k.locator(".kvf-suite").click();
  }
  expect(vues.size).toBe(5); await expect(k.locator(".kvf-score")).toHaveText("4 sur 5");
  expect(await page.evaluate(() => KineIdees.answered().length)).toBe(5);
  await k.getByText("Encore 5 questions").click(); expect(vues.has((await S(page)).q)).toBe(false);   // de nouvelles questions
  // l'histoire en vidéo s'ouvre par-dessus, le jeu attend dessous
  await page.keyboard.press("Escape"); await expect(k).toHaveCount(0); await expect(page.locator(".kst-b[data-k=vf]")).toBeFocused();
  await page.evaluate(() => { const i = KineIdees.vf.findIndex(v => v.h); KineIdees.vfIdx = () => i; KineVF.open(null, { rep: true }); });
  await page.locator("#kvf .kvf-h").click(); await expect(page.locator("#khi")).toBeVisible(); await expect(page.locator("#khi .khi-lire")).toBeHidden();
  await page.locator("#khi .kst-x").click(); await expect(page.locator("#khi")).toHaveCount(0); await expect(k).toBeVisible(); expect(await page.evaluate(() => document.body.classList.contains("kf-lock"))).toBe(true);
  expect(errs).toEqual([]);
});
test("vrai ou faux : chaque question a une scène et une histoire qui existent, gestes et petit écran", async ({ page }) => {
  await go(page); await page.evaluate(() => window.kfNeed && kfNeed("suivi")); await page.waitForFunction(() => window.KineHopital && KineHopital.vfs);
  await page.addScriptTag({ url: "assets/js/kine-dessin.js" });
  const pb = await page.evaluate(() => {
    const out = [], ids = KineHistoires.list.map(h => h.id), c = document.createElement("canvas"); c.width = 200; c.height = 220;
    KineIdees.vf.concat(KineHopital.vfs).forEach(v => {
      const [n, o] = String(v.n).split(":"); if (!KineDessin.noms.includes(n)) return out.push("scène " + v.q); if (v.h && !ids.includes(v.h)) out.push("histoire " + v.q);
      for (const r of [-1, .3, 1, 4]) try { KineDessin.scene(c, n, 2 + r, r, o); } catch (e) { out.push(n + " " + e.message); }
    }); return out;
  });
  expect(pb).toEqual([]);
  await page.setViewportSize({ width: 320, height: 568 }); await page.locator(".kst-b[data-k=vf]").click();
  const G = async (dx, dy) => { const x = 160, y = 110; await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 6; i++) { await page.mouse.move(x + dx * i / 6, y + dy * i / 6); await page.waitForTimeout(15); } await page.mouse.up(); };
  const c = await page.locator(".kvf-choix").boundingBox(); expect(c.y + c.height).toBeLessThanOrEqual(568);
  await G(120, 4); expect((await S(page)).rep).toBe(true);   // glisser à droite : vrai
  const b = await page.locator(".kvf-suite").boundingBox(); expect(b.y + b.height).toBeLessThanOrEqual(568); await page.waitForTimeout(700); await page.screenshot({ path: "/tmp/vf-petit.png" });
  await page.mouse.click(160, 110); expect((await S(page)).i).toBe(1);   // toucher la scène : question suivante
  await G(-120, 4); expect((await S(page)).rep).toBe(false);
  await G(0, 230); await expect(page.locator("#kvf")).toHaveCount(0);   // glisser vers le bas : fermer
});
