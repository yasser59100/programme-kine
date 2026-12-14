const { test, expect } = require('@playwright/test');
// Mode démonstration : patients fictifs, rien vers le serveur, et les vraies données du téléphone reviennent à la sortie
test("démo : les vraies données sont mises de côté puis remises, le bilan pour le service s'affiche", async ({ page }) => {
  const errs = []; page.on("pageerror", e => errs.push(String(e.message || e)));
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html");
  await page.evaluate(() => { localStorage.setItem("kf-role", "patient"); localStorage.setItem("kf-perso", "à garder"); localStorage.setItem("kf-sessions", JSON.stringify([{ id: 1, date: "2026-12-01", seance: "VRAIE" }])); });
  await page.goto("index.html?demo");
  await page.waitForFunction(() => window.KineDemo && localStorage.getItem("kf-demo-role") === "kine", null, { timeout: 20000 });
  await expect(page.locator("#kfd-tag")).toBeVisible({ timeout: 15000 });
  expect(await page.evaluate(() => [localStorage.getItem("kf-perso"), !!window.fbUser && fbUser.isAdmin])).toEqual([null, true]);
  // la liste des patients fictifs, avec le matin à l'hôpital
  await page.evaluate(() => { const h = document.getElementById("kfd-hub"); if (h) h.remove(); KineCabinet.open(); });
  await expect(page.locator("#kcb-sheet")).toContainText("Ce matin à l'hôpital", { timeout: 15000 });
  await expect(page.locator("#kcb-sheet")).toContainText("Julien M.");
  // bilan anonyme pour le service : aucun pseudonyme dedans
  await page.evaluate(() => KineCabinet.service());
  await expect(page.locator("#kcb-print")).toContainText("Activité physique en autonomie", { timeout: 15000 });
  const txt = await page.locator("#kcb-print").innerText();
  for (const n of ["Mehdi", "Sarah", "Kevin", "Nadia", "Thomas", "Inès"]) expect(txt).not.toContain(n);
  expect(txt).toMatch(/séances faites dans l'appli/);
  await page.evaluate(() => KineCabinet.crClose());
  // fiche d'un patient du cabinet : séances à la maison et séries faites à la caméra, avec leur note
  await page.evaluate(() => KineCabinet.fiche("demo-c1"));
  await expect(page.locator("#kcb-sheet")).toContainText("Julien M.", { timeout: 10000 });
  await page.evaluate(() => KineCabinet.maison());
  await expect(page.locator("#kcb-sheet .kcb-camc")).toContainText("À la caméra", { timeout: 10000 });
  await expect(page.locator("#kcb-sheet .kcb-camc .kcb-cam")).toHaveCount(2);
  // sortie : retour aux vraies données
  await page.evaluate(() => KineDemo.quit());
  await page.waitForURL(u => !/demo/.test(u.search), { timeout: 15000 });
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => [localStorage.getItem("kf-perso"), JSON.parse(localStorage.getItem("kf-sessions") || "[]")[0].seance, localStorage.getItem("kf-demo-on"), localStorage.getItem("kf-demo-backup")])).toEqual(["à garder", "VRAIE", null, null]);
  expect(errs).toEqual([]);
});
test("démo : vue patient de l'hôpital, avec son historique", async ({ page }) => {
  const errs = []; page.on("pageerror", e => errs.push(String(e.message || e)));
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html?demo");
  await page.waitForFunction(() => window.KineDemo && localStorage.getItem("kf-demo-role"), null, { timeout: 20000 });
  await page.evaluate(() => KineDemo.go("hop"));
  await page.waitForFunction(() => localStorage.getItem("kf-demo-role") === "hop" && window.KineDemo, null, { timeout: 20000 });
  await page.waitForTimeout(4000);
  const n = await page.evaluate(() => JSON.parse(localStorage.getItem("kf-sessions") || "[]").length);
  expect(n).toBeGreaterThan(10);
  expect(await page.evaluate(() => !!window.fbUser)).toBe(false);
  expect(errs).toEqual([]);
});
