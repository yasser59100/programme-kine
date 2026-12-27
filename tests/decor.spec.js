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
test("cabinet : bulles, histoires, parcours et espace kiné mis en scène", async ({ page }) => {
  const errs = []; page.on("pageerror", e => errs.push(String(e.message || e)));
  await page.addInitScript(() => { localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-masc-off", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  await page.addScriptTag({ path: require("path").join(__dirname, "cabinet-mock.js") });
  await page.evaluate(() => KineRole.pick("patient")); await expect(page.getByText("Ton kiné utilise KinéForce ?")).toBeVisible({ timeout: 15000 }); await page.evaluate(() => KineRole.demande());
  await page.fill("#krl-prenom", "Léa"); await page.fill("#krl-nom", "Martin"); await page.locator("#krl-ok").evaluate(el => { el.checked = true; }); await page.evaluate(() => KineRole.send());
  await page.evaluate(() => { window.fbUser = { uid: "k1", isAdmin: true }; KineCabinet.open(); });
  await page.evaluate(() => KineCabinet.demandes()); await page.locator("#kcb-sheet .kcb-hopq").dispatchEvent("click"); await expect(page.locator("#kcb-sheet .kcb-slab")).toBeVisible({ timeout: 8000 });
  // espace kiné : guide en couleurs, fiche avec le chemin des étapes
  await page.evaluate(() => { const k = Object.keys(window.__db.patients)[0], d = window.__db.patients[k].doc; d.parcours = "genou"; d.etape = 1; d.cote = "D"; d.date0 = "2026-09-20"; KineCabinet.guide(null); });
  await expect(page.locator("#kcb-sheet .kgq-tile").nth(3)).toHaveAttribute("data-sc", "fessiers");
  const large = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  // côté patient
  await page.evaluate(() => { KineCabinet.close(true); localStorage.setItem("kf-role", "patient"); document.body.classList.remove("kf-kine"); window.fbUser = null; return KineMonSuivi.refresh(true); });
  await page.waitForTimeout(1200); await page.evaluate(() => { try { KineMonSuivi.consent(0); } catch (e) {} showPage("home"); });
  await expect(page.locator("#page-cab-today #kst-row .kst-b")).toHaveCount(2);
  await expect(page.locator("#page-cab-today #khi-row .khi-c")).toHaveCount(36);
  // avant même que la marge soit mesurée, la carte d'accueil ne dépasse pas de l'écran
  expect(await page.evaluate(() => { const p = document.querySelector("#page-cab-today .ka2-home").parentElement, v = p.style.getPropertyValue("--kd-bord"); p.style.removeProperty("--kd-bord"); const l = document.documentElement.scrollWidth - innerWidth; if (v) p.style.setProperty("--kd-bord", v); return l; })).toBeLessThanOrEqual(1);
  for (const height of [664, 844]) {   // la marge de page change avec la hauteur : la rangée reste bord à bord
    await page.setViewportSize({ width: 390, height }); await page.waitForTimeout(700);
    if (await large() > 1) throw new Error("déborde de " + await large() + " px à " + height + " : " + await page.evaluate(() => { const o = []; document.querySelectorAll("body *").forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > innerWidth + 0.6 && r.right < innerWidth + 40) { let p = e.parentElement; while (p && p !== document.body) { if (getComputedStyle(p).overflowX !== "visible") return; p = p.parentElement; } o.push(e.tagName + "#" + e.id + "." + String(e.className.baseVal || e.className).slice(0, 40) + " " + r.left.toFixed(1) + "→" + r.right.toFixed(1)); } }); const h = document.querySelector("#page-cab-today .ka2-home"); return o.slice(0, 10).join(" | ") + " ; marge " + (h && getComputedStyle(h).getPropertyValue("--kd-bord")); }));
    expect(await page.evaluate(() => { const t = document.querySelector("#page-cab-today .khi-track").getBoundingClientRect(); return [Math.round(t.left), Math.round(t.right - innerWidth)]; })).toEqual([0, 0]);
  }
  await page.evaluate(() => document.querySelector("#page-cab-today .kst-b[data-k=ks]").click()); await expect(page.locator("#kst, #khi")).toHaveCount(1); await page.keyboard.press("Escape");
  await page.evaluate(() => showPage("cab-learn")); await expect(page.locator("#page-cab-learn .khi-c")).toHaveCount(36);
  await page.waitForTimeout(600); expect(await large()).toBeLessThanOrEqual(1);
  await page.evaluate(() => showPage("monkine")); await expect(page.locator("#monkine-body .kd-parcours .kd-chemin")).toHaveCount(1); await expect(page.locator("#monkine-body h1:visible")).toHaveCount(1);
  await page.waitForTimeout(600); expect(await large()).toBeLessThanOrEqual(1);
  expect(errs.filter(e => !/firebase|gstatic|fetch|NetworkError|Load failed|play\(\)|NotAllowed|Abort/i.test(e))).toEqual([]);
});
test("bibliothèque : une affiche par zone, puis la zone seule, sans débordement", async ({ page }) => {
  await page.addInitScript(() => { for (const k of ["kf-masc-off", "kf-install-never", "kf-onboarded", "kf-tour-v2"]) localStorage.setItem(k, "1"); sessionStorage.setItem("kf-ressenti-later", "1"); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.evaluate(() => KineBiblio.open(""));
  const S = page.locator("#kb-sheet");
  expect(await S.locator(".kb-aff button").count()).toBeGreaterThan(14);
  expect(await S.evaluate(e => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
  await S.locator(".kb-aff button", { hasText: "Hanche et fessiers" }).click();
  await expect(S.locator(".kb-tete .kf-h1")).toHaveText("Hanche et fessiers");
  await expect(S.locator(".kb-aff")).toHaveCount(0); 
  const n = await page.evaluate(() => KineBiblio.all().filter(e => e.group === "hanche").length);
  await expect(S.locator(".kb-ex")).toHaveCount(n);
  // les deux entraînements à part ne s'affichent que sur l'accueil de la bibliothèque
  await expect(S.locator(".kb-duo")).toHaveCount(0);
  // chercher : sans accent, par mot courant, avec un niveau et un matériel ; Retour ramène à l'accueil puis ferme
  await S.locator(".kf-back").click(); await expect(S.locator(".kb-duo button")).toHaveCount(2);
  await S.locator("input").fill("equilibre fesses"); await expect(S.locator(".kf-none")).toBeVisible();
  const trouves = await page.evaluate(() => KineBiblio.all().filter(e => KineBiblio.matches(e, "fesses", "")).length); expect(trouves).toBeGreaterThanOrEqual(n);
  await S.locator("input").fill("fesses"); await expect(S.locator(".kb-nb b")).toHaveText(trouves + " exercices trouvés"); await expect(S.locator(".kb-ex")).toHaveCount(30);
  await S.locator(".kb-plus").click(); await expect(S.locator(".kb-ex")).toHaveCount(trouves);
  await S.locator(".kf-fchips button", { hasText: "Élastique" }).click();
  for (const t of await S.locator(".kb-ex").allTextContents()) expect(t).toMatch(/élastique/i);
  expect(await S.evaluate(e => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
  await S.locator(".kb-nb button").click(); await expect(S.locator(".kb-aff")).toBeVisible();
  await S.locator(".kf-back").click(); await expect(S).not.toHaveClass(/open/);
});
test("grandes cases en couleur franche, petites en pastel ; message de reprise lisible", async ({ page }) => {
  await page.addInitScript(() => { for (const k of ["kf-masc-off", "kf-install-never", "kf-onboarded", "kf-tour-v2", "kf-mes-guide"]) localStorage.setItem(k, "1"); sessionStorage.setItem("kf-ressenti-later", "1");
    const s = new Date(); s.setDate(s.getDate() - 9); localStorage.setItem("kf-start", s.toLocaleDateString("sv")); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  const clair = sel => page.evaluate(q => { const m = getComputedStyle(document.querySelector(q)).color.match(/[\d.]+/g).map(Number); return (m[0] + m[1] + m[2]) / 3 > 140; }, sel);
  await expect(page.locator("#today-card .lx-rule")).toContainText("Plus d'une semaine sans séance"); expect(await clair("#today-card .lx-rule")).toBe(false);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector("#today-card .lx-rule")).backgroundColor)).toMatch(/255, 255, 255/);
  await page.evaluate(() => { showPage("mes"); KineCompose.tab(); KineCompose.open(); });
  expect(await clair(".ky-th button.on b")).toBe(true); expect(await clair(".ky-th button:not(.on) b")).toBe(false);   // choisi : blanc sur couleur ; à choisir : foncé sur pastel
  expect(await clair("#mes-root .lu-aussi b")).toBe(false); expect(await clair(".ky-hero h2")).toBe(true);
});
