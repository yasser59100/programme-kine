const { test, expect } = require("@playwright/test");
async function boot(page) {
  await page.addInitScript(() => { for (const k of ["kf-masc-off", "kf-install-never", "kf-onboarded", "kf-tour-v2", "kf-mes-guide"]) localStorage.setItem(k, "1"); sessionStorage.setItem("kf-ressenti-later", "1"); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
}
test("créer sa séance : des images à toucher, une séance proposée, puis enregistrée", async ({ page }) => {
  const errs = []; page.on("pageerror", e => errs.push(String(e.message || e)));
  await boot(page); await page.setViewportSize({ width: 320, height: 640 });
  await page.evaluate(() => { showPage("mes"); KineCompose.tab(); });
  await expect(page.locator("#mes-root [onclick='KineCompose.open()']")).toHaveCount(1);   // une seule façon de créer
  await page.locator(".ky-hero button").click();
  const K = page.locator("#kc-sheet"), large = () => K.evaluate(e => e.scrollWidth - e.clientWidth);
  await K.locator(".ky-th button", { hasText: "Jambes" }).click(); await K.locator(".ky-th button", { hasText: "Dos et ventre" }).click();
  await expect(K.locator(".ky-th button.on")).toHaveCount(2); await expect(K.locator(".ky-tout")).toHaveAttribute("aria-pressed", "false");
  await K.locator(".ky-seg button", { hasText: "Courte" }).click(); expect(await large()).toBeLessThanOrEqual(1);
  await K.locator(".seq-btn-main").click(); await expect(K.locator(".ky-l li")).toHaveCount(5); expect(await large()).toBeLessThanOrEqual(1);
  // changer un exercice : un autre du même groupe, sans doublon
  const noms = () => page.evaluate(() => [...document.querySelectorAll("#kc-sheet .ky-t>b")].map(b => b.textContent.replace(/^\d+\. /, "")));
  const avant = await noms(); await K.locator(".ky-l li").first().getByRole("button", { name: "Changer" }).click(); const apres = await noms();
  expect(new Set(apres).size).toBe(5); expect(apres).not.toContain(avant[0]);
  expect(await page.evaluate(([a, b]) => KineBiblio.find(a).group === KineBiblio.find(b).group, [avant[0], apres.find(n => !avant.includes(n))])).toBe(true);
  // retirer : il en manque un, on ne peut pas commencer ; l'ajouter à la main, en images
  await K.locator(".ky-l li").first().getByRole("button", { name: "Retirer" }).click();
  await expect(K.locator(".seq-btn-main")).toBeDisabled(); await expect(K.locator(".kf-sub").first()).toContainText("Encore 1 exercice");
  await K.locator(".ky-plus").click(); await K.locator(".kb-aff button", { hasText: "Épaules" }).click(); await K.locator(".ky-c:not(.non) .ky-choisir").first().click();
  await expect(K.locator(".ky-c.on")).toHaveCount(1); await expect(K.locator("#ky-panier")).toContainText("5 exercices, c'est bon"); expect(await large()).toBeLessThanOrEqual(1);
  await K.locator("#ky-panier button").click(); await K.locator(".ky-lien", { hasText: "Garder pour plus tard" }).click();
  await expect(page.locator("#mes-root .ky-s")).toHaveCount(1); await expect(page.locator("#mes-root [onclick='KineCompose.open()']")).toHaveCount(1); await expect(page.locator(".ky-hero")).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("kf-custom"))[0].ex.length)).toBe(5);
  expect(errs.filter(e => !/firebase|gstatic|fetch|NetworkError|Load failed|play\(\)|NotAllowed|Abort/i.test(e))).toEqual([]);
});
test("séances proposées : exercices connus, bon niveau, règles et zones du kiné respectées", async ({ page }) => {
  await boot(page);
  const pb = await page.evaluate(() => {
    const T = KineCompose.themes, R = KineCompose.rules, B = KineBiblio, bad = [];
    T.forEach(t => { (t.v || []).forEach(n => { if (!B.find(n) || B.color(n) !== 1) bad.push("vert " + n); }); (t.o || []).forEach(n => { if (!B.find(n) || B.color(n) !== 2) bad.push("orange " + n); }); });
    for (const z of [{}, { genou: "off", dos: "off" }]) { localStorage.setItem("kf-zones", JSON.stringify(z));
      for (const t of T) for (const niv of [1, 2]) for (const n of [5, 6, 8]) {
        const L = KineCompose._proposer({ th: [t.id], niv, n }), g = {}; L.forEach(x => { const e = B.find(x).group; g[e] = (g[e] || 0) + 1; });
        const k = [t.id, niv, n, JSON.stringify(z)].join(" ");
        if (L.length < R.MIN || L.length > n || new Set(L).size !== L.length) bad.push(k + " nombre " + L.length);
        if (Object.values(g).some(x => x > R.MAX_GROUP)) bad.push(k + " groupe"); if (L.some(x => B.color(x) > niv)) bad.push(k + " niveau"); if (Object.keys(g).some(x => z[x] === "off")) bad.push(k + " zone");
      } }
    return bad;
  });
  expect(pb).toEqual([]);
});
