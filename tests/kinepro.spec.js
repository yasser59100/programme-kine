const { test, expect } = require('@playwright/test');
// Nouvel espace kiné (maquettes M5-M7) en version d'essai : statuts calculés avec les données déjà reçues
async function boot(page) {
  await page.addInitScript(() => { localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-masc-off", "1"); localStorage.setItem("kf-role", "kine"); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  await page.addScriptTag({ path: require("path").join(__dirname, "cabinet-mock.js") });
}
test("espace kiné v2 : tâches du jour et quatre états, sans diagnostic", async ({ page }) => {
  const errs = []; page.on("pageerror", e => errs.push(String(e.message || e)));
  await boot(page);
  await page.evaluate(() => {
    const D = window.__db, iso = d => d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
    const ym = iso(new Date()).slice(0, 7), today = iso(new Date());
    const mk = (k, alias, maison, journal) => { D.patients[k] = { doc: { alias, parcours: "genou", etape: 1, cote: "D", date0: "2026-09-20", uid: "u" + k }, bilans: {}, seances: {}, maison, notes: {}, journal: journal || {}, membres: 1 }; };
    mk("a", "Alex M.", { w1: { w: "w1", n: 2, dou: 3, der: ago(1) } }, { [ym]: { r: { [today]: { pain: 8 } } } });          // douleur 8 ce matin
    mk("b", "Sarah P.", { w1: { w: "w1", n: 0, dou: 2, der: ago(10) } }, { [ym]: { r: { [today]: { pain: 2 } } } });         // envoie encore, plus de séance
    mk("c", "Noé M.", {});                                                                                              // rien reçu
    mk("d", "Maya S.", { w1: { w: "w1", n: 3, dou: 1, der: ago(1) } });                                                    // suit son programme
    D.demandes.u9 = { prenom: "Lina", nom: "Roy", t: Date.now() };
    localStorage.setItem("kf-pro-v2", "1"); const r0 = document.getElementById("kf-role"); if (r0) r0.remove();
    window.fbUser = { uid: "k1", isAdmin: true }; KineCabinet.open();
  });
  await expect(page.locator("#kpro-host .ka2-pro")).toBeVisible({ timeout: 8000 });
  const data = await page.evaluate(() => KineCabinet._proData());
  const st = Object.fromEntries(data.patients.map(p => [p.name, p.status]));
  expect(st).toEqual({ "Alex M.": "À revoir", "Sarah P.": "Suivi à vérifier", "Noé M.": "Pas de nouvelles", "Maya S.": "Suit son programme" });
  expect(data.tasks.map(t => t.status)).toEqual(expect.arrayContaining(["Nouvelle demande", "À revoir"]));
  expect(data.patients.map(p => p.reason).concat(data.tasks.map(t => t.reason)).join(" ")).not.toMatch(/aggrav|diagnostic/i);
  await page.screenshot({ path: "/tmp/kpro-aujourdhui.png" });
  // liste des patients triée par priorité
  await page.locator("#kpro-host button", { hasText: "Voir tous les patients" }).click();
  const order = await page.locator("#kpro-host .ka2-card h3").allTextContents();
  expect(order).toEqual(["Alex M.", "Sarah P.", "Noé M.", "Maya S."]);
  await page.screenshot({ path: "/tmp/kpro-patients.png" });
  // fiche (M7) : prochaine action en tête, onglets Suivi / Programme / Bilans, chaque ligne ouvre la fiche complète
  await page.locator("#kpro-host .ka2-card", { hasText: "Alex M." }).getByRole("button", { name: "Ouvrir la fiche" }).click();
  await expect(page.locator("#kpro-host h2")).toHaveText("Alex M.");
  await expect(page.locator("#kpro-host")).toContainText("Douleur 8/10 ce matin");
  await expect(page.locator("#kpro-host")).toContainText("Séances à la maison");
  await page.screenshot({ path: "/tmp/kpro-fiche.png" });
  await page.locator("#kpro-host button", { hasText: /^Programme$/ }).click();
  await expect(page.locator("#kpro-host")).toContainText("Exercices à la maison");
  await page.locator("#kpro-host button", { hasText: "Étape 2 sur" }).click();
  await expect(page.locator("#kcb-sheet")).toContainText("Les étapes");
  await page.evaluate(() => KineCabinet.open());
  await expect(page.locator("#kpro-host .ka2-pro")).toBeVisible({ timeout: 8000 });
  // retour à l'ancien espace, toujours disponible
  await page.locator("button", { hasText: "Revenir à l'ancien espace" }).click();
  await expect(page.locator(".kcb-try")).toBeVisible();
  expect(errs).toEqual([]);
});
