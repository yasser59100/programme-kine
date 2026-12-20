const { test, expect } = require("@playwright/test");
const path = require("path");

// Isoler le cache de chaque test et simuler l'absence du CDN.
test.use({ serviceWorkers: "block" });
test.beforeEach(async ({ page, baseURL }) => {
  await page.route("**/*", route =>
    new URL(route.request().url()).origin === new URL(baseURL).origin
      ? route.continue() : route.abort());
  await page.addInitScript(() => {
    for (const k of ["kf-install-never", "kf-onboarded", "kf-tour-v2"]) localStorage.setItem(k, "1");
    sessionStorage.setItem("kf-ressenti-later", "1");
    window.threeErrors = 0;
    window.addEventListener("error", e => {
      if (e.target?.src?.endsWith("/three.min.js")) window.threeErrors++;
    }, true);
  });
  await page.goto("index.html");
  await page.addScriptTag({ path: path.join(__dirname, "cabinet-mock.js") });
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
});

test("3D : limiter les échecs puis réessayer au retour du réseau", async ({ page }) => {
  await page.evaluate(() => {
    const stage = document.createElement("div");
    window.tryDemo = () => KineAvatar.show(stage, "Chaise contre le mur");
    tryDemo();
  });
  await expect.poll(() => page.evaluate(() => threeErrors)).toBeGreaterThan(0);
  const first = await page.evaluate(() => threeErrors);
  // Laisser chaque requête éventuelle se terminer avant le prochain appel.
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => tryDemo());
    await page.waitForTimeout(150);
  }
  expect(await page.evaluate(() => threeErrors)).toBe(first);
  await page.evaluate(() => {
    window.dispatchEvent(new Event("online"));
    tryDemo();
  });
  await expect.poll(() => page.evaluate(() => threeErrors)).toBe(first + 1);
  const attempts = await page.evaluate(() => {
    let calls = 0;
    window.THREE = { WebGLRenderer: function () {
      calls++;
      throw new Error("WebGL indisponible");
    }};
    for (let i = 0; i < 25; i++) tryDemo();
    return calls;
  });
  expect(attempts).toBe(1);
});

test("Aperçu sans 3D : clavier, fermeture et retour du focus", async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await page.evaluate(() => {
    window.kfDowMap = () => ({ [new Date().getDay()]: "day0" });
    KineLayout.render();
  });
  const opener = page.locator("#page-home .ka2-action").first();
  await opener.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Aperçu de séance" });
  const back = dialog.getByRole("button", { name: "Retour" });
  await expect(back).toBeFocused();
  await expect(dialog.getByText("Aperçu 3D indisponible")).toBeVisible();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.locator(".ka2-begin")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(back).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("Gestes de Yass : les cinq planches du cache se décodent", async ({ page }) => {
  const sw = require("fs").readFileSync(path.join(__dirname, "../sw.js"), "utf8");
  const files = sw.match(/APP_FILES\s*=\s*\[([\s\S]*?)\];/)[1];
  for (const name of ["salut", "joie", "biceps", "etire", "pouce"]) {
    const src = "assets/lumiere/yass-anim/" + name + ".webp";
    expect(files).toContain("'" + src + "'");
    const width = await page.evaluate(async url => {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img.naturalWidth;
    }, src);
    expect(width).toBeGreaterThan(0);
  }
});
