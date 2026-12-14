const { test, expect } = require('@playwright/test');
// Un kiné qui se déconnecte pendant que la liste se met à jour, puis choisit « Je m'entraîne seul » :
// la liste des patients ne doit jamais revenir par-dessus l'appli patient.
test("déconnexion du kiné pendant le chargement : la liste des patients ne réapparaît pas", async ({ page }) => {
  const errs = []; page.on("pageerror", e => errs.push(String(e.message || e)));
  await page.addInitScript(() => { localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-masc-off", "1"); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  await page.addScriptTag({ path: require("path").join(__dirname, "cabinet-mock.js") });
  await page.evaluate(() => {
    window.fbUser = { uid: "k1", isAdmin: true, name: "Kiné" }; localStorage.setItem("kf-role", "kine");
    return fbCab.create({ alias: "Patient Test", parcours: "genou", cote: "D", etape: 0, done: {} });
  });
  await page.evaluate(() => KineCabinet.open());
  await expect(page.locator("#kcb-sheet")).toContainText("Patient Test", { timeout: 10000 });
  // deuxième ouverture : la liste en mémoire s'affiche tout de suite, la mise à jour (lente) est en cours
  await page.evaluate(() => { const L0 = fbCab.list; fbCab.list = () => new Promise(r => setTimeout(() => r(L0()), 1500)); KineCabinet.close(true); KineCabinet.open(); });
  // déconnexion (comme « Me déconnecter »), puis choix « Je m'entraîne seul »
  await page.evaluate(() => { KineCabinet.close(true); window.fbUser = null; localStorage.setItem("kf-role", "patient"); window.dispatchEvent(new Event("kf-auth")); });
  await page.waitForTimeout(2500);
  expect(await page.evaluate(() => document.getElementById("kcb-sheet").classList.contains("open"))).toBe(false);
  await expect(page.locator("#kcb-sheet")).not.toBeVisible();
  expect(errs).toEqual([]);
});
