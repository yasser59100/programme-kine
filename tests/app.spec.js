// Parcours de tous les écrans : aucune erreur, barre du bas en bas, éléments principaux présents
const { test, expect } = require("@playwright/test");
const fs = require("fs");
const SHOTS = process.env.SHOTS || "captures";
fs.mkdirSync(SHOTS, { recursive: true });

function setup(page, errs) {
  page.on("pageerror", e => errs.push(String(e.message || e)));
  return page.addInitScript(() => {
    localStorage.setItem("kf-onboarded", "1"); localStorage.setItem("kf-install-never", "1");
    localStorage.setItem("kf-tour-v2", "1"); sessionStorage.setItem("kf-ressenti-later", "1");
  });
}
const IGNORE = /firebase|gstatic|Failed to fetch|NetworkError|Load failed|play\(\)|NotAllowedError|AbortError/i;
async function shot(page, info, name) { await page.screenshot({ path: `${SHOTS}/${info.project.name}-${name}.png` }); }
async function navOk(page) {
  const nav = page.locator(".bottom-nav"); await expect(nav).toBeVisible();
  const b = await nav.boundingBox(), vh = page.viewportSize().height;
  const ecart = vh - b.y - b.height; expect(ecart).toBeGreaterThanOrEqual(0); expect(ecart).toBeLessThan(24);   // barre flottante : posée juste au-dessus du bas de l'écran, jamais coupée
}
async function clean(errs) { const real = errs.filter(e => !IGNORE.test(e)); expect(real, real.join("\n")).toEqual([]); }

test("accueil et ouverture", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.goto("index.html");
  await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  await expect(page.locator(".lu-slab, .lu-hello").first()).toBeVisible();
  await navOk(page); await page.waitForTimeout(1200); await shot(page, info, "1-accueil");
  await page.evaluate(() => window.scrollBy(0, 1400)); await page.waitForTimeout(900); await shot(page, info, "2-accueil-bas");
  await clean(errs);
});

test("onglets", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  // barre patient à 4 onglets (maquette M4) : le bouton « Ma séance » est caché, composer passe par Mes exercices
  const tabs = await page.locator(".bottom-nav button:visible, .bottom-nav a:visible").all();
  expect(tabs.length).toBe(4);
  for (let i = 0; i < tabs.length; i++) {
    await tabs[i].click(); await page.waitForTimeout(1300);
    await page.evaluate(() => { const m = document.getElementById("kf-masc"); if (m && m.classList.contains("open") && window.KineMascotte && KineMascotte.hide) KineMascotte.hide(); });
    await navOk(page); await shot(page, info, "3-onglet-" + i);
  }
  await clean(errs);
});

test("exercices : recherche et bibliothèque", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  await page.evaluate(() => { showPage("guide"); });
  await page.locator("#page-guide .lu-aussi button", { hasText: "Tous les exercices" }).click();
  const q = page.locator("#kb-sheet .kf-search input"); await expect(q).toBeVisible();
  await q.fill("squat");
  await expect(page.locator("#kb-sheet .kb-ex:visible").nth(2)).toBeVisible();
  await q.blur(); await page.waitForTimeout(400); await navOk(page);
  await shot(page, info, "4-biblio-recherche");
  await page.evaluate(() => KineCompose.open());
  await page.locator("#kc-sheet .ky-lien", { hasText: "choisir moi-même" }).click();
  await page.locator("#kc-sheet .kf-search input").fill("épaule");
  await expect(page.locator("#kc-sheet .ky-c").nth(1)).toBeVisible();
  await shot(page, info, "5-creer-seance");
  await clean(errs);
});

test("accueil : stories du savais-tu et du vrai ou faux (bulles, lecteur automatique, pause, réponse)", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  await page.evaluate(() => { if (window.KineHistoires) KineHistoires.daily = false; });   // version animée, quel que soit le jour (la vidéo a ses propres tests)
  const row = page.locator("#kst-row");
  await expect(row).toBeVisible({ timeout: 8000 });
  await expect(row.locator(".kst-b")).toHaveCount(2);
  await expect(row.locator(".kst-b.seen")).toHaveCount(0);                      // anneau coloré : rien vu aujourd'hui
  await expect(page.locator("#ks-card")).toBeHidden(); await expect(page.locator("#ki-vf")).toBeHidden();   // pas de doublon
  await page.screenshot({ path: "/tmp/g/kst-row.png" });
  // Le savais-tu : déroulement automatique, pause, précédent/suivant, fermeture qui rend le focus
  await row.locator(".kst-b[data-k=ks]").click();
  const st = page.locator("#kst");
  await expect(st).toBeVisible();
  await expect(st.locator(".kst-cap")).not.toBeEmpty();
  await page.waitForTimeout(600); await page.screenshot({ path: "/tmp/g/kst-ks.png" });
  await expect.poll(() => page.evaluate(() => KineStories._state().n), { timeout: 12000 }).toBeGreaterThan(0);
  await st.locator(".kst-pp").click();
  const n = await page.evaluate(() => KineStories._state().n);
  await page.waitForTimeout(4000);
  expect(await page.evaluate(() => KineStories._state().n)).toBe(n);                    // en pause, ça n'avance pas
  await page.keyboard.press("ArrowRight");
  expect(await page.evaluate(() => KineStories._state().n)).toBe(n + 1);
  await page.keyboard.press("Escape");
  await expect(st).toHaveCount(0);
  await expect(row.locator(".kst-b[data-k=ks]")).toBeFocused();
  await expect(row.locator(".kst-b[data-k=ks].seen")).toHaveCount(1);
  // Vrai ou faux : la bulle ouvre le jeu (testé en détail dans vf.spec.js)
  await row.locator(".kst-b[data-k=vf]").click(); await expect(page.locator("#kvf .kvf-r")).toHaveCount(2);
  await page.keyboard.press("Escape"); await expect(page.locator("#kvf")).toHaveCount(0); await expect(row.locator(".kst-b[data-k=vf].seen")).toBeFocused();
  // Voix : une phrase enregistrée pour la story est jouée, et la story attend la fin de la phrase
  await page.evaluate(() => { const S = KineSavoir, t = S.tips[S.today()], e = Object.values(KFV.map)[0]; KFV.map[kfNorm(t.title)] = e; window.__clip = e.f; });
  await row.locator(".kst-b[data-k=ks]").click();
  await expect.poll(() => page.evaluate(() => !!KFV.cur), { timeout: 6000 }).toBe(true);
  await expect(st.locator(".kst-snd")).toHaveAttribute("aria-label", "Couper la voix");
  await st.locator(".kst-snd").click();
  expect(await page.evaluate(() => !!KFV.cur)).toBe(false);
  expect(await page.evaluate(() => localStorage.getItem("kf-st-mute"))).toBe("true");
  await page.keyboard.press("Escape");
  await clean(errs);
});

test("Mes exercices : onglets visibles même si un script se charge lentement", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.route("**/kine-installer.js", async r => { await new Promise(f => setTimeout(f, 1200)); await r.fallback(); });
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 15000 });
  await page.locator("#bn-guide").click();
  await expect(page.locator("#lu-exh")).toBeVisible({ timeout: 6000 });
  await expect(page.locator("#prog-more #lu-exh")).toHaveCount(0);
  await clean(errs);
});

test("Récupération : étirements rangés par zone repliable, vignettes chargées à l'ouverture", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  await page.locator("#bn-guide").click();
  await expect(page.locator("#lu-exh .lu-tabs button")).toHaveText(["Mon programme", "Ma séance"]);
  // depuis Ma séance, Récupérer s'ouvre et Retour y ramène
  await page.locator("#lu-exh [data-t=comp]").click(); await expect(page.locator("#mes-root .lu-tabs .on")).toHaveText("Ma séance");
  await page.locator("#mes-root .lu-aussi button", { hasText: "Récupérer" }).click(); await expect(page.locator("#lu-rec")).toBeVisible();
  await page.locator("#lu-exh .kf-back").click(); await expect(page.locator("#page-mes")).toHaveClass(/active/);
  await page.locator("#mes-root [data-t=prog]").click(); await expect(page.locator("#prog-v2")).toBeVisible();
  await page.locator("#page-guide .lu-aussi button", { hasText: "Récupérer" }).click(); await expect(page.locator("#prog-v2")).toBeHidden();
  const zones = page.locator("#lu-rec .rc-zone");
  await expect(zones).toHaveCount(4);
  await expect(zones.locator(".lu-card:visible")).toHaveCount(0);       // tout replié au départ
  const legs = zones.filter({ hasText: "Jambes" });
  await legs.locator("summary").click();
  await expect(legs.locator(".lu-card").first()).toBeVisible();
  await legs.scrollIntoViewIfNeeded();
  await expect.poll(() => legs.locator(".lu-card img").evaluateAll(l => l.filter(i => i.complete && i.naturalWidth > 0).length), { timeout: 15000 }).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.screenshot({ path: "/tmp/g/recup-zones.png" });
  await clean(errs);
});

test("réactifs : réglage sur un écran, plan et anneau pendant la série, progression proposée puis acceptée", async ({ page }, info) => {
  test.setTimeout(150000);
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  if (process.env.THREE_LOCAL) await page.route("**/cdnjs.cloudflare.com/ajax/libs/three.js/**", (r) => r.fulfill({ path: process.env.THREE_LOCAL, contentType: "application/javascript" }));
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  await page.evaluate(() => { localStorage.setItem("kf-reactif-set", JSON.stringify({ exo: "fentes", count: 10, rythme: "soutenu", cols: ["rouge", "turquoise", "jaune"] })); KineReactif.open("fentes"); });
  const sheet = page.locator("#kr-sheet");
  await expect(sheet.locator("h2")).toHaveText("Fentes réactives");
  await expect(sheet.locator(".kr-exo").first()).toBeHidden();                       // la liste des exercices reste repliée
  await sheet.locator("details[data-k=regl] summary").click();
  await sheet.locator("details[data-k=regl]").getByRole("button", { name: "20", exact: true }).click();
  await expect(sheet.locator("details[data-k=regl]")).toHaveAttribute("open", "");  // un réglage ne referme pas le volet
  await expect(sheet.locator("details[data-k=regl] summary em")).toHaveText("20 couleurs");
  await page.evaluate(() => { KineReactif._set("count", 10); KineReactif.start(); });
  const run = page.locator("#kr-run");
  await expect(run.locator(".krx-map .hot")).toHaveCount(1, { timeout: 12000 });     // le plot demandé est mis en avant
  await expect(run.locator(".krx-ring .v")).toHaveCount(1);
  expect(await run.evaluate(e => e.scrollWidth <= e.clientWidth && [...e.querySelectorAll(".kr-btns button")].every(b => b.getBoundingClientRect().bottom <= innerHeight))).toBe(true);
  await run.getByRole("button", { name: "Pause" }).click();
  await expect(run).toHaveClass(/paused/);
  await run.getByRole("button", { name: "Reprendre" }).click();
  await expect(run.locator(".krx-feel button")).toHaveCount(4, { timeout: 45000 });
  const rythme = () => page.evaluate(() => JSON.parse(localStorage.getItem("kf-reactif-set")).rythme);
  await run.getByRole("button", { name: "Facile" }).click();
  await expect(run.locator(".krx-tip")).toContainText("rapide");
  expect(await rythme()).toBe("soutenu");                                            // rien ne change sans accord
  await run.getByRole("button", { name: "J'ai eu mal" }).click();
  await expect(run.locator(".krx-tip")).toContainText("parles-en à ton kiné");
  await run.locator(".krx-tip button").click();
  expect(await rythme()).toBe("calme");                                              // la douleur fait ralentir, jamais accélérer
  expect(await run.evaluate(e => [...e.querySelectorAll(".kr-btns button")].every(b => b.getBoundingClientRect().bottom <= innerHeight))).toBe(true);
  // en séance, la douleur fait passer l'exercice au lieu de relancer la série suivante
  const vu = await page.evaluate(async () => {
    KineReactif.stop(); let skip = 0, suite = 0; const base = window.seqSkipExercise; window.seqSkipExercise = () => skip++;
    KineReactif.open("fleches", { serie: 1, onDone: () => suite++ }); KineReactif._set("rythme", "rapide"); KineReactif.start();
    while (!document.querySelector("#kr-run .krx-feel")) await new Promise(r => setTimeout(r, 200));
    KineReactif._feel("mal"); const t = document.querySelector("#kr-run .kr-btns .main").textContent;
    document.querySelector("#kr-run .kr-btns .main").click(); window.seqSkipExercise = base; return [t, skip, suite];
  });
  expect(vu).toEqual(["Passer à l'exercice suivant", 1, 0]);
  await clean(errs);
});

test("réactifs : rappel de la dernière fois et mode mémoire", async ({ page }) => {
  test.setTimeout(150000);
  const errs = []; await setup(page, errs);
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  const ouvre = (h, set) => page.evaluate(([h, set]) => { localStorage.setItem("kf-reactif-hist", JSON.stringify(h)); localStorage.setItem("kf-reactif-set", JSON.stringify(Object.assign({ exo: "pas", count: 10, rythme: "rapide", cols: ["rouge", "jaune", "vert"] }, set))); KineReactif.open("pas"); }, [h, set]);
  const sheet = page.locator("#kr-sheet"), run = page.locator("#kr-run");
  await ouvre([], {}); await expect(sheet.locator(".krx-last")).toHaveCount(0);
  await ouvre([{ exo: "pas", n: 10, r: "calme", f: "facile", d: "20/12" }], {});
  await expect(sheet.locator(".krx-last")).toHaveText("La dernière fois : 10 couleurs, rythme calme, facile");
  await ouvre([{ exo: "pas", n: 10, r: "calme", f: "mal", d: "21/12" }], {});
  await expect(sheet.locator(".krx-last.mal")).toContainText("Parles-en à ton kiné");
  await sheet.locator("details[data-k=regl] summary").click();
  await sheet.getByRole("button", { name: "2", exact: true }).click();
  // jusqu'à 7 couleurs : on part deux crans plus bas et on monte d'une couleur à la fois
  expect(await page.evaluate(() => [2, 3, 5, 7].map(n => KineReactif._plan(10, n)))).toEqual([[2, 2, 2, 2, 2], [2, 3, 3, 3], [3, 4, 5], [5, 6, 7]]);
  await expect(sheet.locator(".krx-memo")).toContainText("retiens 2 couleurs");
  await expect(sheet.locator(".krx-brief")).toContainText("Fais un pas");   // le mouvement reste expliqué
  // on note les couleurs montrées puis on vérifie que la réponse les reprend dans le même ordre
  const vus = await page.evaluate(async () => {
    KineReactif.start(); const big = () => { const b = document.querySelector("#kr-run .kr-big"); return b ? b.textContent : ""; }, vues = [];
    while (!document.querySelector("#kr-run .krx-seq")) { const t = big(); if (/^(Rouge|Jaune|Vert)$/.test(t) && vues[vues.length - 1] !== t) vues.push(t); await new Promise(r => setTimeout(r, 60)); }
    return { vues, rep: [...document.querySelectorAll("#kr-run .krx-seq i")].map(i => i.textContent) };
  });
  expect(vus.vues.length).toBe(2); expect(vus.rep).toEqual(vus.vues);
  await expect(run.locator(".krx-feel button")).toHaveCount(4, { timeout: 60000 });
  await expect(run.locator(".kr-small2")).toContainText("10 couleurs, 2 à retenir");
  await run.getByRole("button", { name: "Facile" }).click();
  await expect(run.locator(".krx-tip")).toContainText("retenir 3 couleurs");
  // téléphone couché : le ressenti et les boutons ne se chevauchent pas
  const vp = page.viewportSize(); await page.setViewportSize({ width: 740, height: 360 });
  await page.screenshot({ path: "captures/reactifs-fin-couche.png" });
  expect(await run.evaluate(e => { const a = e.querySelector(".kr-small2").getBoundingClientRect(), b = e.querySelector(".kr-btns").getBoundingClientRect(), t = e.querySelector(".kr-bar").getBoundingClientRect(); return a.top >= t.bottom && a.bottom <= b.top && b.bottom <= innerHeight; })).toBe(true);
  await page.setViewportSize(vp);
  await run.locator(".krx-tip button").click();
  expect(await page.evaluate(() => [JSON.parse(localStorage.getItem("kf-reactif-set")).memo, JSON.parse(localStorage.getItem("kf-reactif-hist"))[0].m])).toEqual([3, 2]);
  await clean(errs);
});

test("vrai ou faux", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  // l'accueil peut se redessiner juste après l'ouverture : on réessaie si le bloc a été remplacé
  // une carte « apprendre » par jour : on force le jour du vrai ou faux
  const vfDay = () => page.evaluate(() => { if (window.KineStories) KineStories.off = true; const p = document.getElementById("page-home"); if (p) { p.classList.remove("ka2-edu-ks", "kst-on"); p.classList.add("ka2-edu-vf"); } });
  for (let i = 0; i < 4; i++) { try { await vfDay(); await page.locator("#ki-vf").scrollIntoViewIfNeeded({ timeout: 3000 }); break; } catch (e) { await page.waitForTimeout(500); } }
  await page.waitForTimeout(2500);
  const card = page.locator("#ki-vf"), b = await card.boundingBox(), vw = page.viewportSize().width;
  expect(b.x + b.width).toBeLessThanOrEqual(vw + 2);   // la carte reste dans l'écran
  await card.locator(".ki-vf-b button").first().click(); await expect(page.locator("#kvf.rep .kvf-v")).toBeVisible();   // répondre depuis la carte ouvre le jeu sur la réponse
  await shot(page, info, "6-vrai-faux");
  await clean(errs);
});

test("caméra, bilan et réglages", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  await page.evaluate(() => KineCamera.open()); await page.waitForTimeout(1500); await shot(page, info, "7-camera");
  await page.evaluate(() => KineCamera.bilan()); await page.waitForTimeout(800); await shot(page, info, "8-bilan");
  await page.evaluate(() => KineCamera.close());
  await page.evaluate(() => KineLumiere.settings()); await page.waitForTimeout(700); await shot(page, info, "9-reglages");
  await page.evaluate(() => KineFiable.open()); await page.waitForTimeout(500); await shot(page, info, "10-signaler");
  await clean(errs);
});

test("programmes ciblés et journal de course", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  // sans Firebase : le programme réellement publié par le kiné ne doit pas fausser le test
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  // masqués par défaut : un patient ne voit aucun programme ciblé
  expect(await page.evaluate(() => KineTheme.available())).toEqual([]);
  // le kiné en rend un visible (programme publié), le patient le choisit
  await page.evaluate(() => { localStorage.setItem("kf-mode-seen", JSON.stringify({ coureur: 1, cheville: 1 })); KineOfficiel.apply({ v: 1, ex: {}, days: {}, themes: { coureur: true } }); KineTheme.choose("coureur", true); });
  expect(await page.evaluate(() => Object.keys(SEQ_DAYS))).toEqual(["c0", "c1"]);
  expect(await page.evaluate(() => SEQ_DAYS.c1.exercises.map(e => e.name))).toContain("Petits sauts sur place");
  await page.evaluate(() => showPage("guide")); await page.waitForTimeout(900);
  await expect(page.locator("#prog-v2 .th-pill.on")).toContainText("Coureur"); await expect(page.locator("#today-card .th-pill.on")).toContainText("Coureur"); await shot(page, info, "7-programme-coureur");
  await page.evaluate(() => { KineCourse.open(); KineCourse.add(); });
  await page.locator("#kco-km").fill("6,5"); await page.locator("#kco-sheet .seq-btn-main").click();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("kf-runs"))[0].km)).toBe(6.5);
  await shot(page, info, "8-journal-course");
  // le kiné le masque : retour automatique au programme général
  await page.evaluate(() => { KineCourse.close(); KineOfficiel.apply({ v: 2, ex: {}, days: {}, themes: {} }); });
  expect(await page.evaluate(() => [KineTheme.active(), Object.keys(SEQ_DAYS).length])).toEqual([null, 5]);
  await page.evaluate(() => { KineOfficiel.apply({ v: 3, ex: {}, days: {}, themes: { cheville: true } }); KineTheme.choose("cheville"); launchSeq("e0"); });
  await clean(errs);
});

test("mode salle de sport : charge, séries et progression", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  const r = await page.evaluate(() => {
    KineOfficiel.themes = () => ({ salle: 1, sgenou: 1, sepaule: 1, sdos: 1 });
    const miss = [];
    ["salle", "sgenou", "sepaule", "sdos"].forEach(id => { const T = KineTheme.THEMES[id]; T.sessions.forEach(s => s.ex.concat([[s.warm], [s.cool]]).forEach(x => { if (!KineOfficiel.asExercise(x[0])) miss.push(x[0]); })); });
    KineSalleEx.list.forEach(n => { if (!KineAvatar.supports(n) || !KineBiblio.find(n)) miss.push(n); });
    KineTheme.choose("salle", true);
    return { miss, keys: Object.keys(SEQ_DAYS).join(",") };
  });
  expect(r.miss).toEqual([]);
  expect(r.keys).toBe("s0,s1,s2");
  await page.evaluate(() => { window.speak = () => {}; _launchSeq("s2"); seqSkipExercise(); });
  await expect(page.locator("#ks-load")).toBeVisible();
  await page.evaluate(() => KineSalle._start("Squat à la barre"));
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => document.querySelector("#seq-actions button").click());
    await expect(page.locator("#ks-set")).toBeVisible();
    if (i === 0) await shot(page, info, "10-salle-serie");
    await page.evaluate(() => seqSkipRest());
  }
  const plan = await page.evaluate(() => { seqFinish(); return KineSalle.plans()["Squat à la barre"]; });
  expect(plan.kg).toBe(22.5);
  expect(plan.d).toBe(1);
  await page.evaluate(() => { document.querySelectorAll("#kf-cele").forEach(e => e.remove()); closeSeq(); KineSalle.open("Squat à la barre"); });
  await expect(page.locator("#ks-sheet .ks-hist")).toBeVisible();
  expect(await page.evaluate(() => KineModeFx.STORIES.salle)).toBe("gym");
  // journal de séance, sans lancer Yass
  await page.evaluate(() => { KineSalle.close(); KineSalle.log("s1"); KineSalle._jv(0, 0, "kg", "30"); KineSalle._jdone(0, 0); });
  await expect(page.locator("#ks-log .ks-srow.done")).toHaveCount(1);
  await expect(page.locator("#ks-rest")).toBeVisible();
  const saved = await page.evaluate(() => { KineSalle._rest(0); KineSalle._jend(); KineSalle._jsave(); return sessions[0].seance; });
  expect(saved).toBe("S2 — Pull (tirer)");
  await page.evaluate(() => { KineSalle._jclose(); KineTheme.gymPicker(); });
  await expect(page.locator(".th-gopt")).toHaveCount(4);
  await clean(errs);
});

test("suivi au cabinet : parcours, bilan, objectifs et patient relié", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  // contenu : chaque exercice proposé existe dans la bibliothèque, chaque mesure et source existe
  const miss = await page.evaluate(() => {
    const m = [];
    KineParcours.ORDER.forEach(id => { const P = KineParcours.P[id];
      if (!KineBiblio.find(P.ref)) m.push(id + " ref");
      P.mes.forEach(x => { if (!KineParcours.M[x]) m.push(id + " " + x); }); P.src.forEach(x => { if (!KineParcours.SRC[x]) m.push(id + " src " + x); });
      P.etapes.forEach((e, i) => KineParcours.exos(id, i, {}).forEach(n => { if (!KineBiblio.find(n)) m.push(id + " " + n); })); });
    return m;
  });
  expect(miss).toEqual([]);
  await page.addScriptTag({ path: require("path").join(__dirname, "cabinet-mock.js") });
  await page.evaluate(() => { window.fbUser = { uid: "k1", isAdmin: true, name: "Kiné" }; KineCabinet.open(); });
  await expect(page.locator("#kcb-sheet .kcb-fab")).toBeVisible();
  await page.evaluate(() => KineCabinet.setKine());
  expect(await page.evaluate(() => localStorage.getItem("kf-role"))).toBe("kine");
  await expect(page.locator("#kcb-sheet .kcb-setk")).toHaveCount(0);
  await page.evaluate(() => KineCabinet.nouveau());
  await page.fill("#kcb-alias", "S.B.");
  await page.evaluate(() => { KineCabinet.set("parcours", "lca_op"); KineCabinet.set("date0", "2026-01-10", 1); KineCabinet.saveForm(null); });
  await expect(page.locator("#kcb-sheet .kcb-code")).toBeVisible();
  const pid = await page.evaluate(() => Object.keys(window.__db.patients)[0]);
  await page.evaluate((pid) => KineCabinet.fiche(pid), pid);
  await expect(page.locator("#kcb-sheet .kcb-slab")).toBeVisible();
  await page.evaluate(() => KineCabinet.bilan());
  await page.fill("input[data-m=flex][data-s=a][data-i='0']", "115");
  await page.fill("input[data-m=ext][data-s=a][data-i='0']", "-2");
  await page.fill("input[data-m=ext][data-s=s][data-i='0']", "0");
  await page.evaluate(() => KineCabinet.bCheck());
  await expect(page.locator("#kcb-bsum.open .kcb-sumr")).toHaveCount(2);
  await expect(page.locator("#kcb-bsum.open .kcb-ok")).toContainText("Objectif");
  await page.locator("#kcb-bsum .seq-btn-main").click();
  await expect(page.locator("#kcb-sheet .kcb-brow")).toHaveCount(1);
  await page.evaluate(() => KineCabinet.etapes());
  await expect(page.locator("#kcb-sheet .kcb-et.now .kcb-obj.done")).toHaveCount(2);
  await expect(page.locator("#kcb-sheet .kcb-et.now .kcb-why").first()).toContainText("côté sain");
  await shot(page, info, "20-cabinet-fiche");
  // guide, vue complète (le mode rapide a son propre test)
  await page.evaluate(() => localStorage.setItem("kf-guide-mode", "complet"));
  await page.evaluate(() => KineCabinet.gMode("complet"));
  // guide : description d'un test (appui long)
  await page.evaluate(() => { KineCabinet.guide(null); KineCabinet.testInfo("lachman"); });
  await expect(page.locator("#kcb-tinfo .kgd-ib.pos")).toBeVisible();
  expect(await page.evaluate(() => Object.keys(KineParcours.TESTS).every(k => Object.keys(KineParcours.GUIDES).some(z => KineParcours.GUIDES[z].g.q.filter(x => x.id === "tests")[0].ch.some(c => c[0] === k))))).toBe(true);
  // guide de la cheville
  await page.evaluate(() => { document.getElementById("kcb-tinfo").classList.remove("open"); KineCabinet.gZ("cheville"); KineCabinet.gQ("trauma", "inversion", 0); KineCabinet.gQ("zone", "ext", 0); KineCabinet.gQ("tests", "tiroir", 1); });
  await expect(page.locator("#kcb-sheet .kcb-h1").first()).toHaveText("Cheville et pied sans diagnostic");
  await expect(page.locator("#kcb-sheet .kgd-p.first b").first()).toHaveText("Entorse du ligament latéral externe");
  await shot(page, info, "22-guide-cheville");
  await page.evaluate(() => { KineCabinet.gZ("epaule"); KineCabinet.gQ("trauma", "progressif", 0); KineCabinet.gQ("zone", "antlat", 0); KineCabinet.gQ("age", "50", 0); });
  await expect(page.locator("#kcb-sheet .kgd-sug .kgd-st")).toHaveCount(3);
  await page.evaluate(() => { const el = document.querySelector("#kcb-sheet .kgd-sug"); el.scrollIntoView(); });
  await shot(page, info, "25-guide-epaule");
  await page.evaluate(() => { KineCabinet.gZ("rachis"); KineCabinet.gQ("zone", "lombjambe", 0); KineCabinet.gQ("signes", "jambe", 1); });
  await expect(page.locator("#kcb-sheet .kgd-p.first b").first()).toHaveText("Sciatique (radiculalgie lombaire)");
  await shot(page, info, "26-guide-rachis");
  await page.evaluate(() => { KineCabinet.gZ("epaule"); KineCabinet.gQ("trauma", "progressif", 0); KineCabinet.gQ("zone", "antlat", 0); });
  await page.evaluate(() => KineCabinet.gN("hawkins"));
  await expect(page.locator("#kcb-sheet .kgd-chips button.neg")).toHaveCount(1);
  await page.evaluate(() => { KineCabinet.gZ("genou"); KineCabinet.testInfo("thompson"); });
  await expect(page.locator("#kcb-tinfo .kgd-in")).toHaveText("Test de Thompson");
  await page.evaluate((pid) => { document.getElementById("kcb-tinfo").classList.remove("open"); KineCabinet.fiche(pid); }, pid);
  await expect(page.locator("#kcb-sheet .kcb-slab")).toBeVisible();
  await page.evaluate(() => { KineCabinet.pick("Pont de hanche"); KineCabinet.pick("Équilibre unipodal"); KineCabinet.sendExos(); });
  await page.waitForTimeout(300);
  // côté patient
  await page.evaluate(() => { KineCabinet.close(true); localStorage.setItem("kf-role", "patient"); document.body.classList.remove("kf-kine"); window.fbUser = null; showPage("suivi"); KineMonSuivi.join(); });
  await page.fill("#kms-code", "K7M2QX");
  await page.evaluate(() => KineMonSuivi.doJoin());
  await expect(page.locator("#kms-sheet .seq-btn-main")).toHaveText("Oui, sauvegarder");
  await page.evaluate(() => KineMonSuivi.consent(0));
  await expect(page.locator("#kms-sheet .kms-et.now")).toBeVisible();
  await shot(page, info, "21-cabinet-patient");
  const custom = await page.evaluate(() => JSON.parse(localStorage.getItem("kf-custom") || "[]").filter(x => x.id === "kine").map(x => x.ex.length)[0]);
  expect(custom).toBe(2);
  // l'accueil propose la séance du kiné, le programme général reste accessible
  await page.evaluate(() => { KineMonSuivi.close(); showPage("home"); });
  await expect(page.locator("#page-cab-today .ka2-hero")).toContainText("La séance de ton kiné");
  await expect(page.locator("#page-cab-today .ka2-hero")).toContainText("2 exercices");
  await page.locator("#page-cab-today .ka2-action").click();
  await expect(page.locator("#seq-overlay.open, #kf-preview.open, .kf-sheet.open, #ka2-apercu-host").first()).toBeVisible();
  await clean(errs);
});

test("questionnaires : envoi depuis le bilan, réponse du patient, retour dans la fiche", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  await page.addScriptTag({ path: require("path").join(__dirname, "cabinet-mock.js") });
  await page.evaluate(() => { window.fbUser = { uid: "k1", isAdmin: true, name: "Kiné" }; KineCabinet.open(); });
  await expect(page.locator("#kcb-sheet .kcb-fab")).toBeVisible();
  await page.evaluate(() => KineCabinet.nouveau());
  await page.fill("#kcb-alias", "M.D.");
  await page.evaluate(() => { KineCabinet.set("parcours", "coiffe"); KineCabinet.saveForm(null); });
  await expect(page.locator("#kcb-sheet .kcb-code")).toBeVisible();
  const pid = await page.evaluate(() => Object.keys(window.__db.patients)[0]);
  // le bilan propose les questionnaires, les conseillés en premier
  await page.evaluate((pid) => KineCabinet.fiche(pid), pid);
  await expect(page.locator("#kcb-sheet .kcb-tiles")).toBeVisible();
  await page.evaluate(() => KineCabinet.questView());
  await expect(page.locator("#kcb-sheet .kq-card")).toBeVisible();
  await page.evaluate(() => KineCabinet.bilan());
  await expect(page.locator("#kcb-sheet .kcb-qline")).toBeVisible();
  await expect(page.locator("#kcb-sheet .kcb-tag").first()).toBeVisible();
  await page.evaluate(() => KineCabinet.qOv());
  await expect(page.locator("#kcb-qov .kq-item.sug").first()).toBeVisible();
  await shot(page, info, "23-bilan-questionnaires");
  await page.evaluate(() => KineCabinet.qSend("sane"));
  await expect(page.locator("#kcb-qov .kq-item.pend")).toHaveCount(1);
  await page.evaluate(() => document.getElementById("kcb-qov").classList.remove("open"));
  // le patient se relie, voit la carte, répond
  await page.evaluate(() => { KineCabinet.close(true); localStorage.setItem("kf-role", "patient"); document.body.classList.remove("kf-kine"); window.fbUser = null; showPage("suivi"); KineMonSuivi.join(); });
  await page.fill("#kms-code", "K7M2QX");
  await page.evaluate(() => KineMonSuivi.doJoin());
  await expect(page.locator("#kms-sheet .seq-btn-main")).toHaveText("Oui, sauvegarder");
  await page.evaluate(() => KineMonSuivi.consent(0));
  await expect(page.locator("#kms-sheet .kq-pcard")).toBeVisible();
  // l'onglet Mon kiné montre le même suivi, et le téléphone a envoyé son accusé de réception
  await page.evaluate(() => { KineMonSuivi.close(); showPage("monkine"); });
  await expect(page.locator("#monkine-body .kq-pcard")).toBeVisible();
  await expect(page.locator("#monkine-body .kd-parcours .kd-chemin")).toBeVisible();   // l'étape en cours, sur le chemin illustré
  // le kiné a été prévenu de l'envoi : un signal attend l'envoi automatique de la notification
  expect(await page.evaluate(() => Object.values(window.__db.patients)[0].doc.ping.k)).toBe("quest");
  expect(await page.evaluate(() => Object.values(window.__db.patients)[0].vu > 0)).toBe(true);
  await page.waitForTimeout(900);
  await shot(page, info, "53-mon-kine-relie");
  await page.locator("#monkine-body .kq-pcard").click();
  await expect(page.locator("#kq-sheet.open .kq-intro")).toBeVisible();
  await page.locator("#kq-sheet .seq-btn-main").click();
  await expect(page.locator("#kq-sheet .kq-q")).toContainText("ton épaule");
  await page.evaluate(() => KineQuest.set("n", 70));
  await shot(page, info, "24-questionnaire-patient");
  await page.locator("#kq-next").click();
  await expect(page.locator("#kq-sheet .kq-end")).toBeVisible();
  await expect(page.locator("#kq-sheet .kq-sum b")).toHaveText("70/100");
  await page.locator("#kq-sheet .seq-btn-main").click();
  // retour automatique dans la fiche du kiné et dans le bilan suivant
  await page.evaluate((pid) => { KineMonSuivi.close(); window.fbUser = { uid: "k1", isAdmin: true, name: "Kiné" }; KineCabinet.fiche(pid); }, pid);
  await expect(page.locator("#kcb-sheet .kcb-tiles")).toBeVisible();
  // dans la liste des patients : la réponse est signalée tant que le kiné n'a pas rouvert la fiche
  await page.evaluate(() => { localStorage.removeItem("kf-seen"); KineCabinet.open(); });
  await expect(page.locator("#kcb-sheet .kcb-news")).toContainText("Note globale : 70/100");
  await shot(page, info, "95-nouvelles-reponses");
  await page.locator("#kcb-sheet .kcb-news button").first().click();
  await expect(page.locator("#kcb-sheet .kq-card")).toContainText("Note globale : 70/100");
  await page.evaluate(() => KineCabinet.open());
  await expect(page.locator("#kcb-sheet .kcb-fab")).toBeVisible();
  await expect(page.locator("#kcb-sheet .kcb-news")).toHaveCount(0);
  await page.evaluate((pid) => KineCabinet.fiche(pid), pid);
  await expect(page.locator("#kcb-sheet .kcb-tiles")).toBeVisible();
  await page.evaluate(() => KineCabinet.bilan());
  await expect(page.locator("#kcb-sheet input[data-m=sane][data-s=a][data-i='0']")).toHaveValue("70");
  await expect(page.locator("#kcb-sheet .kcb-tagq")).toHaveCount(1);
  await clean(errs);
});

test("kiné ou patient : premier lancement, demande d'accès et acceptation", async ({ page }, info) => {
  const errs = []; page.on("pageerror", e => errs.push(String(e.message || e)));
  await page.addInitScript(() => { localStorage.setItem("kf-install-never", "1"); localStorage.setItem("kf-masc-off", "1"); sessionStorage.setItem("kf-ressenti-later", "1"); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  // nouveau téléphone : l'écran de choix s'ouvre
  await expect(page.locator("#kf-role.open .krl-card")).toHaveCount(2, { timeout: 8000 });
  await shot(page, info, "22-role-choix");
  await page.addScriptTag({ path: require("path").join(__dirname, "cabinet-mock.js") });
  await page.evaluate(() => KineRole.pick("patient"));
  await expect(page.locator("#kf-role .krl-row")).toHaveCount(3);
  await page.evaluate(() => KineRole.demande());
  await page.fill("#krl-prenom", "Samir"); await page.fill("#krl-nom", "Benali"); await page.locator("#krl-ok").evaluate(el => { el.checked = true; });   // sur l'iPhone de test, le bouton d'envoi fixé en bas recouvre la case une fois défilée
  await page.evaluate(() => KineRole.send());
  await expect(page.locator("#kms-slot .kms-wait")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("kf-role"))).toBe("patient");
  // le kiné accepte
  await page.evaluate(() => { window.fbUser = { uid: "k1", isAdmin: true }; KineCabinet.open(); });
  await expect(page.locator("#kcb-sheet .kcb-dem")).toBeVisible();
  await expect(page.locator("#kcb-sheet .kcb-tabs button")).toHaveCount(5);
  await page.evaluate(() => KineCabinet.demandes());
  await expect(page.locator("#kcb-sheet .kcb-pat")).toHaveCount(1);
  await page.evaluate(() => { KineCabinet.accept("anonP"); KineCabinet.set("parcours", "sfp"); KineCabinet.saveForm(null); });
  await expect(page.locator("#kcb-sheet .kcb-slab")).toBeVisible();
  expect(await page.evaluate(() => Object.keys(window.__db.demandes).length)).toBe(0);
  // le téléphone du patient se relie tout seul
  await page.evaluate(() => { KineCabinet.close(true); localStorage.setItem("kf-role", "patient"); document.body.classList.remove("kf-kine"); window.fbUser = null; return KineMonSuivi.refresh(true); });
  expect(await page.evaluate(() => !!JSON.parse(localStorage.getItem("kf-cab") || "{}").pid)).toBe(true);
  // sauvegarde avec Google, puis on le retrouve après avoir « supprimé » l'appli
  const pid = await page.evaluate(() => JSON.parse(localStorage.getItem("kf-cab")).pid);
  await page.evaluate(() => { KineRole.hub(); KineRole.saveGoogle(); });
  await expect(page.locator("#kf-hub .kcb-ok")).toContainText("samir@gmail.com");
  await page.evaluate(() => { KineRole.hubClose(); localStorage.removeItem("kf-cab"); KineRole.hub(); KineRole.restoreGoogle(); });
  await expect.poll(() => page.evaluate(() => (JSON.parse(localStorage.getItem("kf-cab") || "{}")).pid)).toBe(pid);
  await clean(errs);
});

test("mon espace : bouton toujours visible, code du kiné dans Mon kiné (plus de doublon dans Progrès)", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  await expect(page.locator("#kf-me")).toBeVisible();
  await page.evaluate(() => showPage("suivi"));
  await expect(page.locator("#page-suivi #kms-join-row")).toHaveCount(0);
  await page.locator("#kf-me").click();
  await expect(page.locator("#kf-hub.open")).toContainText("J'ai un code de mon kiné");
  await expect(page.locator("#kf-hub.open .khb-seg")).toHaveCount(0);
  await expect(page.locator("#kf-hub.open .khb-out")).toContainText("Changer de profil");
  await shot(page, info, "23-mon-espace");
  await clean(errs);
});

test("sauvegarde : identifiant, journal des séances à la maison et récupération", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  await page.addScriptTag({ path: require("path").join(__dirname, "cabinet-mock.js") });
  // le kiné crée la fiche et le code, le patient se relie et accepte la sauvegarde des séances
  await page.evaluate(async () => { window.fbUser = { uid: "k1", isAdmin: true }; const id = await fbCab.create({ alias: "S.B.", parcours: "genou", etape: 0, cote: "D", date0: "2026-10-01" }); await fbCab.code(id); window.fbUser = null; KineMonSuivi.join(); });
  await page.fill("#kms-code", "K7M2QX");
  await page.evaluate(() => KineMonSuivi.doJoin());
  await expect(page.locator("#kms-sheet .seq-btn-main")).toHaveText("Oui, sauvegarder");
  await page.evaluate(() => { localStorage.setItem("kf-sessions", JSON.stringify([{ id: 11, ts: 11, date: "2026-10-27", seance: "J1 — Membres inférieurs", borg: 3, douleur: 2, duree: 30 }])); sessions = JSON.parse(localStorage.getItem("kf-sessions"));
    // réglages faits à la maison et sorties du journal de course
    const d0 = new Date(), iso = (n) => { const z = new Date(d0); z.setDate(z.getDate() - n); return z.toISOString().slice(0, 10); };
    localStorage.setItem("kf-variant", JSON.stringify({ "Chaise contre le mur": "Position du skieur" }));
    localStorage.setItem("kf-variant-log", JSON.stringify([{ t: "Chaise contre le mur → Position du skieur", d: "30/10" }, { t: "Chaise contre le mur : 60 s", d: "29/10" }]));
    localStorage.setItem("kf-runs", JSON.stringify([{ id: "a", d: iso(0), min: 40, pain: 1, next: 0 }, { id: "b", d: iso(8), min: 30, pain: 0, next: 0 }, { id: "c", d: iso(15), min: 30, pain: 2, next: 1 }]));
    localStorage.setItem("kf-reactif-hist", JSON.stringify([{ exo: "fentes", n: 10, r: "soutenu", f: "mal", d: "23/12" }, { exo: "fentes", n: 10, r: "calme", f: "bien", d: "20/12" }, { exo: "pas", n: 12, r: "calme", m: 2, f: "facile", d: "22/12" }]));
    KineMonSuivi.consent(1); });
  await expect.poll(() => page.evaluate(() => { const p = Object.values(window.__db.patients)[0]; return p.journal && p.journal["2026-10"] && p.journal["2026-10"].s.length; })).toBe(1);
  // identifiant et mot de passe
  await page.evaluate(() => { KineMonSuivi.close(); KineRole.loginForm("create"); });
  await page.fill("#kl-id", "samir.b"); await page.fill("#kl-pw", "secret12");
  await page.evaluate(() => KineRole.loginGo("create"));
  await expect(page.locator("#kf-hub .kcb-ok")).toContainText("samir.b");
  // le kiné voit le détail
  await page.evaluate(() => { KineRole.hubClose(); window.fbUser = { uid: "k1", isAdmin: true }; KineCabinet.fiche(Object.keys(window.__db.patients)[0]); });
  await expect(page.locator("#kcb-sheet .kcb-tiles")).toBeVisible();
  await page.evaluate(() => KineCabinet.maison());
  await expect(page.locator("#kcb-sheet .kcb-jh").first()).toBeVisible();
  await expect(page.locator("#kcb-sheet .kcb-niv .kcb-nv")).toContainText("Position du skieur");
  // ressenti des exercices réactifs : une ligne par exercice, la plus récente, douleur mise en avant
  await expect(page.locator("#kcb-sheet .kcb-re")).toHaveText(["Fentes réactives, le 23/12 : j'ai eu mal (10 couleurs, rythme soutenu)", "Pas réactifs, le 22/12 : facile (12 couleurs, rythme calme, mémoire 2)"]);
  await expect(page.locator("#kcb-sheet .kcb-re.mal")).toHaveCount(1);
  await expect(page.locator("#kcb-sheet .kcb-run")).toContainText("3 sorties");
  await expect(page.locator("#kcb-sheet .kcb-runmsg")).toContainText("40 min cette semaine");
  await page.waitForTimeout(600); await page.evaluate(() => { const e = document.querySelector("#kcb-sheet .kcb-niv"); if (e) e.scrollIntoView({ block: "center" }); }); await page.waitForTimeout(300);
  await shot(page, info, "101-reglages-maison-kine");
  // le kiné reprend la variante dans sa séance en un geste
  await page.evaluate(async () => { const id = Object.keys(window.__db.patients)[0]; await fbCab.save(id, { exos: ["Chaise contre le mur", "Pont de hanche"] }); KineCabinet.fiche(id); });
  await expect(page.locator("#kcb-sheet .kcb-tiles")).toBeVisible();
  await page.evaluate(() => KineCabinet.maison());
  await page.evaluate(() => KineCabinet.varTake());
  await expect(page.locator("#kcb-sheet .seq-btn-main", { hasText: "Envoyer au patient (2)" })).toBeVisible();
  await expect(page.locator("#kcb-sheet")).toContainText("Position du skieur");
  expect(await page.evaluate(() => [...document.querySelectorAll("#kcb-sheet .kcb-exck.on")].some(b => /Chaise contre le mur/.test(b.textContent)))).toBe(false);
  // nouveau téléphone : tout est effacé, puis retrouvé avec l'identifiant
  await page.evaluate(() => { KineCabinet.close(true); localStorage.setItem("kf-role", "patient"); document.body.classList.remove("kf-kine"); window.fbUser = null; ["kf-cab", "kf-sessions", "kf-cab-jh"].forEach(k => localStorage.removeItem(k)); sessions = []; KineRole.loginForm("restore"); });
  await page.fill("#kl-id", "samir.b"); await page.fill("#kl-pw", "mauvais1");
  await page.evaluate(() => KineRole.loginGo("restore"));
  await expect(page.locator("#kf-hub .kcb-alert")).toContainText("incorrect");
  await page.fill("#kl-pw", "secret12");
  await page.evaluate(() => KineRole.loginGo("restore"));
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("kf-sessions") || "[]").length)).toBe(1);
  expect(await page.evaluate(() => !!JSON.parse(localStorage.getItem("kf-cab") || "{}").pid)).toBe(true);
  await clean(errs);
});

test("nouveaux exercices et schémas animés", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  const ok = await page.evaluate(() => ["Rentrer le menton", "Pendulaire de Codman", "Spanish squat à l'élastique", "Pied court", "Planche Copenhague", "Copenhague dynamique genou", "Extension en appui sur les mains", "Reverse Nordic", "Coquillage à l'élastique", "Torsion de serviette", "Se relever du sol", "Regard fixe en tournant la tête"]
    .every(n => KineBiblio.find(n) && KineAvatar.supports(n)));
  expect(ok).toBe(true);
  // Exercices du genou : animation, fiche, usage, et chaque exercice des parcours genou existe
  const g = await page.evaluate(() => {
    const miss = KineGenouEx.names.filter(n => !(KineBiblio.find(n) && KineAvatar.supports(n) && KineIdees.USAGE[n]));
    KineParcours.list().forEach(({ id: pid }) => (KineParcours.get(pid).etapes || []).forEach((e, i) => KineParcours.exos(pid, i, {}).forEach(n => { if (!KineBiblio.find(n)) miss.push(pid + ":" + n); })));
    return { miss, nb: KineGenouEx.names.length };
  });
  expect(g.miss).toEqual([]); expect(g.nb).toBe(26);
  // Cheville et pied : exercices animés, parcours, guide d'orientation et t-shirt de Yass
  const c = await page.evaluate(() => {
    const miss = KineChevilleEx.names.filter(n => !(KineBiblio.find(n) && KineAvatar.supports(n) && KineIdees.USAGE[n]));
    const zones = KineParcours.ZONES.map(z => KineParcours.ORDER.filter(id => KineParcours.P[id].zone === z[0]).length);
    const piste = KineParcours.guide({ trauma: "inversion", zone: "ext", tests: ["tiroir"] }, "cheville").pistes[0];
    const rupt = KineParcours.guide({ trauma: "impulsion", tests: ["thompson"] }, "cheville").pistes[0];
    KineAvatar.setShirt(["Yasser", "Ladraa"]); const t1 = KineAvatar.shirt(); KineAvatar.setShirt(null);
    return { miss, nb: KineChevilleEx.names.length, zones, piste: piste && piste.parcours, rupt: rupt && rupt.parcours, t1, t2: KineAvatar.shirt(), al: KineParcours.alertes("entorse")[0].slice(0, 20) };
  });
  expect(c.miss).toEqual([]); expect(c.nb).toBe(23); expect(c.zones).toEqual([10, 8, 8, 1, 1, 7, 4, 1]);
  expect(c.piste).toBe("entorse"); expect(c.rupt).toBe("rupt_achille");
  expect(c.t1).toEqual(["Yasser", "Ladraa"]); expect(c.t2).toBe(null); expect(c.al).toBe("Impossible de faire ");
  // Épaule : exercices animés, 8 parcours, guide avec tests conseillés
  const e = await page.evaluate(() => {
    const miss = KineEpauleEx.names.filter(n => !(KineBiblio.find(n) && KineAvatar.supports(n) && KineIdees.USAGE[n]));
    const g = KineParcours.guide({ trauma: "progressif", zone: "antlat" }, "epaule");
    const g2 = KineParcours.guide({ trauma: "progressif", zone: "antlat", neg: ["hawkins"] }, "epaule");
    return { miss, nb: KineEpauleEx.names.length, n: KineParcours.ORDER.filter(id => KineParcours.P[id].zone === "epaule").length, p: g.pistes[0].parcours, sug: g.suggest.map(x => x.t), s1: g.pistes[0].score, s2: g2.pistes[0] ? g2.pistes[0].score : 0, sug2: g2.suggest.map(x => x.t) };
  });
  expect(e.miss).toEqual([]); expect(e.nb).toBe(15); expect(e.n).toBe(8); expect(e.p).toBe("coiffe");
  expect(e.sug).toContain("hawkins"); expect(e.s2).toBeLessThan(e.s1); expect(e.sug2).not.toContain("hawkins");
  // Hanche et rachis : exercices animés, guides
  const h = await page.evaluate(() => {
    const miss = KineHancheDosEx.names.filter(n => !(KineBiblio.find(n) && KineAvatar.supports(n) && KineIdees.USAGE[n]));
    return { miss, nb: KineHancheDosEx.names.length,
      fess: KineParcours.guide({ zone: "lat", tests: ["sls30"] }, "hanche").pistes[0].parcours,
      cox: KineParcours.guide({ age: "50", zone: "aine", tests: ["rilim"] }, "hanche").pistes[0].parcours,
      sci: KineParcours.guide({ zone: "lombjambe", signes: ["jambe"] }, "rachis").pistes[0].parcours,
      ncb: KineParcours.guide({ zone: "coubras", tests: ["spurling", "distraction"] }, "rachis").pistes[0].parcours };
  });
  expect(h.miss).toEqual([]); expect(h.nb).toBe(22);
  expect([h.fess, h.cox, h.sci, h.ncb]).toEqual(["tendino_fess", "coxarthrose", "sciatique", "nevralgie_cb"]);
  // Renforcement exigeant : 53 exercices animés, présents à la fin des parcours, sans pliométrie pour les parcours arthrose
  const rf = await page.evaluate(() => ({ nb: KineRenfoEx.names.length, all: KineRenfoEx.all.length,
    miss: KineRenfoEx.names.filter(n => !(KineBiblio.find(n) && KineIdees.USAGE[n])),
    lca: KineParcours.exos("lca_op", 5, {}).indexOf("Saut en contrebas puis rebond (drop jump)") >= 0,
    ptg: KineParcours.exos("ptg", 2, {}).filter(n => /Saut|pistol|Nordic/.test(n)).length }));
  // familles d'exercices (plus facile / plus difficile) : tous les noms existent, aucun en double
  const ch = await page.evaluate(() => { const f = KineVariantes.chains.flat(); return { miss: f.filter(n => !KineBiblio.find(n)), dup: f.filter((n, i) => f.indexOf(n) !== i) }; });
  expect(ch).toEqual({ miss: [], dup: [] });
  expect(rf.nb).toBe(53); expect(rf.all).toBe(53); expect(rf.miss).toEqual([]); expect(rf.lca).toBe(true); expect(rf.ptg).toBe(0);
  await page.evaluate(() => KineBiblio.open("cou")); await page.waitForTimeout(800);
  await expect(page.locator(".kf-sheet.open").getByText("Rentrer le menton").first()).toBeVisible();
  await page.evaluate(() => { document.querySelectorAll(".kf-sheet.open").forEach(e => e.classList.remove("open")); KineBiblio.demo("Rentrer le menton"); });
  await page.waitForTimeout(3000);
  if (await page.evaluate(() => !!window.THREE)) await expect(page.locator(".kf-aid[data-aid='chin']")).toBeVisible();
  await shot(page, info, "9-nouvel-exercice");
  await clean(errs);
});

test("test de saut au téléphone et réception sur signal", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => window.kfNeed && kfNeed("suivi"));
  await page.addScriptTag({ path: require("path").join(__dirname, "cabinet-mock.js") });
  await page.addScriptTag({ path: require("path").join(__dirname, "saut-sim.js") });
  await page.evaluate(() => { window.fbUser = { uid: "k1", isAdmin: true, name: "Kiné" }; KineCabinet.open(); });
  await expect(page.locator("#kcb-sheet .kcb-fab")).toBeVisible();
  await page.evaluate(() => { KineCabinet.setKine(); KineCabinet.nouveau(); });
  await page.fill("#kcb-alias", "J.S.");
  // opéré : la date de l'opération restée à aujourd'hui est signalée une fois, puis la fiche se crée
  await page.evaluate(() => { KineCabinet.set("parcours", "lca_op"); KineCabinet.saveForm(null); });
  await expect(page.locator("#kcb-d0f.kcb-check")).toBeVisible();
  await page.evaluate(() => KineCabinet.saveForm(null));
  await expect(page.locator("#kcb-sheet .kcb-code")).toBeVisible();
  const pid = await page.evaluate(() => Object.keys(window.__db.patients)[0]);
  await page.evaluate((pid) => KineCabinet.fiche(pid), pid);
  await expect(page.locator("#kcb-sheet .kcb-slab")).toBeVisible();
  await page.evaluate(() => KineCabinet.bilan());
  await expect(page.locator("input[data-m=hopv][data-s=a][data-i='0']")).toHaveCount(1);
  // saut vertical sur une jambe : 3 essais détectés, hauteur calculée à partir du temps de vol
  await page.evaluate(() => { KineCabinet.saut("hopv", "a"); KineSaut.begin(); });
  await expect(page.locator("#ks-test .kcb-ang")).toHaveText("Prêt");
  for (const tf of [0.36, 0.4, 0.38]) {
    await page.evaluate((tf) => { KineSaut._feed(sautSim([{ tf }])); }, tf);
    await expect(page.locator("#ks-test .kcb-ang.big")).toContainText("cm");
    if (tf !== 0.38) await page.evaluate(() => KineSaut.begin());
  }
  await shot(page, info, "40-test-saut");
  await page.evaluate(() => KineSaut.use());
  const v = await page.evaluate(() => [0, 1, 2].map(i => +document.querySelector("input[data-m=hopv][data-s=a][data-i='" + i + "']").value.replace(",", ".")));
  expect(v[1]).toBeGreaterThan(19); expect(v[1]).toBeLessThan(21.5); expect(v[0]).toBeLessThan(v[1]);
  // sauts répétés : RSI et temps de contact
  await page.evaluate(() => { KineCabinet.saut("rsi", "a"); KineSaut.begin(); });
  await expect(page.locator("#ks-test .kcb-ang")).toHaveText("Prêt");
  await page.evaluate(() => {
    const js = []; for (let i = 0; i < 10; i++) js.push({ tf: 0.42, tc: 0.21, rebound: true });
    KineSaut._feed(sautSim(js)); });
  await expect(page.locator("#ks-test .ks-c")).toContainText("RSI");
  await page.evaluate(() => KineSaut.use());
  const r = await page.evaluate(() => ({ rsi: +document.querySelector("input[data-m=rsi][data-s=a][data-i='0']").value.replace(",", "."), tc: +document.querySelector("input[data-m=tcs][data-s=a][data-i='0']").value }));
  expect(r.rsi).toBeGreaterThan(0.9); expect(r.rsi).toBeLessThan(1.25); expect(r.tc).toBeGreaterThan(180); expect(r.tc).toBeLessThan(250);
  // réception sur signal : réglages, puis la jambe s'affiche pendant le saut
  const lib = await page.evaluate(() => ({ e: !!(KineBiblio.find("Réception sur signal") || {}).reactif, lca: KineParcours.exos("lca_op", KineParcours.P.lca_op.etapes.length - 1, {}).indexOf("Réception sur signal") >= 0 }));
  expect(lib).toEqual({ e: true, lca: true });
  await page.evaluate(() => { document.querySelectorAll(".kf-sheet.open").forEach(e => e.classList.remove("open")); KineReactif.open("signal"); });
  await page.locator("#kr-sheet details[data-k=place] summary").click();
  await expect(page.locator("#kr-sheet .kr-svg")).toBeVisible();
  await page.waitForTimeout(1500);
  await shot(page, info, "41-reception-signal");
  await page.evaluate(() => { KineReactif._set("sig", "tot"); KineReactif.start(); });
  await expect(page.locator("#kr-run .kr-sig")).toBeVisible({ timeout: 9000 });
  await shot(page, info, "42-signal-en-cours");
  await page.evaluate(() => KineReactif.stop());
  // pas réactifs aux flèches, sans matériel
  await page.evaluate(() => { KineReactif.open("fleches"); KineReactif._set("diag", true); KineReactif._set("rythme", "rapide"); });
  await expect(page.locator("#kr-sheet .kr-svg text")).toHaveCount(12);
  await page.evaluate(() => KineReactif.start());
  await expect(page.locator("#kr-run .kr-arr")).toBeVisible({ timeout: 9000 });
  await shot(page, info, "97-fleches");
  await page.evaluate(() => KineReactif.stop());
  // le kiné envoie le test de saut ; le patient le fait chez lui ; les hauteurs reviennent dans le bilan avec la symétrie
  await page.evaluate((pid) => { KineReactif.close(); KineCabinet.fiche(pid); }, pid);
  await expect(page.locator("#kcb-sheet .kcb-slab")).toBeVisible();
  await page.evaluate(() => KineCabinet.bilan());
  await expect(page.locator("#kcb-sheet #kcb-bd")).toHaveCount(1);
  await page.evaluate(() => KineCabinet.qOv());
  await page.evaluate(() => KineCabinet.qSend("saut"));
  await expect(page.locator("#kcb-qov .kq-item.pend")).toHaveCount(1);
  await expect(page.locator(".ko-toast")).toContainText("Envoyé");
  await page.evaluate(() => { KineCabinet.close(true); localStorage.setItem("kf-role", "patient"); document.body.classList.remove("kf-kine"); window.fbUser = null; showPage("suivi"); KineMonSuivi.join(); });
  await page.fill("#kms-code", "K7M2QX");
  await page.evaluate(() => KineMonSuivi.doJoin());
  await page.evaluate(() => KineMonSuivi.consent(0));
  await expect(page.locator("#kms-sheet .kq-pcard")).toContainText("test de saut");
  await page.locator("#kms-sheet .kq-pcard").click();
  await expect(page.locator("#kq-sheet.open .kq-intro")).toBeVisible();
  await shot(page, info, "43-saut-patient-intro");
  await page.locator("#kq-sheet .seq-btn-main").click();
  for (const tf of [[0.4, 0.42], [0.36, 0.38]]) {   // jambe droite (atteinte) puis gauche
    await expect(page.locator("#kq-sheet .kq-q")).toContainText("Saut vertical");
    await page.locator("#kq-next").click();
    for (const t of tf) { await page.evaluate(() => KineSaut.begin()); await expect(page.locator("#ks-test .kcb-ang")).toHaveText("Prêt"); await page.evaluate((t) => { KineSaut._feed(sautSim([{ tf: t }])); }, t); await expect(page.locator("#ks-test .kcb-ang.big")).toContainText("cm"); }
    await page.evaluate(() => KineSaut.use());
    await expect(page.locator("#kq-sheet .kq-sum b")).toContainText("cm");
    if (tf[0] === 0.4) await shot(page, info, "44-saut-patient-mesure");
    await page.locator("#kq-next").click();
  }
  await page.locator("#kq-sheet .kq-skip").click();
  await page.locator("#kq-sheet .kq-skip").click();
  await expect(page.locator("#kq-sheet .kq-end")).toBeVisible();
  await expect(page.locator("#kq-sheet .kq-sum b")).toContainText("Symétrie");
  await page.locator("#kq-sheet .seq-btn-main").click();
  await page.evaluate((pid) => { KineMonSuivi.close(); window.fbUser = { uid: "k1", isAdmin: true, name: "Kiné" }; KineCabinet.fiche(pid); }, pid);
  await expect(page.locator("#kcb-sheet .kcb-tiles")).toBeVisible();
  await page.evaluate(() => KineCabinet.questView());
  await expect(page.locator("#kcb-sheet .kq-card")).toContainText("Test de saut : Symétrie");
  await page.evaluate(() => KineCabinet.bilan());
  const hv = await page.evaluate(() => ["a", "s"].map(sd => +document.querySelector("#kcb-sheet input[data-m=hopv][data-s=" + sd + "][data-i='0']").value.replace(",", ".")));
  expect(hv[0]).toBeGreaterThan(hv[1]);
  await clean(errs);
});

test("portail : invité sans espace kiné, onglet Mon kiné, mode kiné permanent", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  await page.waitForTimeout(1500);
  // patient sans kiné : l'espace kiné et le suivi ne sont pas chargés
  expect(await page.evaluate(() => [!!window.KineCabinet, !!window.KineParcours])).toEqual([false, false]);
  await expect(page.locator("#bn-community")).toHaveCount(0);
  await page.locator("#bn-monkine").click();
  await expect(page.locator("#monkine-body .kmk-join")).toBeVisible();
  await page.waitForTimeout(900);
  await shot(page, info, "50-mon-kine-invite");
  // le kiné : l'espace kiné reste ouvert, la fermeture ramène à la liste
  await page.evaluate(() => kfNeed("suivi"));
  await page.addScriptTag({ path: require("path").join(__dirname, "cabinet-mock.js") });
  await page.evaluate(() => { localStorage.setItem("kf-role", "kine"); window.fbUser = { uid: "k1", isAdmin: true, name: "Kiné" }; document.body.classList.add("kf-kine"); KineCabinet.open(); });
  await expect(page.locator("#kcb-sheet .kcb-fab")).toBeVisible();
  await page.evaluate(() => KineCabinet.close());
  await expect(page.locator("#kcb-sheet.open")).toHaveCount(1);
  await expect(page.locator(".bottom-nav")).toBeHidden();
  // l'appli patient n'est jamais dessinée sous l'espace kiné
  await page.evaluate(() => { KineRole.hubClose(); KineRole.kine(); });
  expect(await page.evaluate(() => document.documentElement.classList.contains("kf-kmode"))).toBe(true);
  await page.evaluate(() => document.getElementById("kcb-sheet").classList.remove("open"));
  await expect(page.locator("#page-home")).toBeHidden();
  await expect(page.locator(".topbar")).toBeHidden();
  await page.evaluate(() => KineCabinet.open());
  await page.evaluate(() => KineRole.hub());
  await expect(page.locator("#kf-hub .khb-out")).toContainText("Se déconnecter");
  await expect(page.locator("#kf-hub .khb-seg")).toHaveCount(0);
  await page.waitForTimeout(900);
  await shot(page, info, "51-reglages-kine");
  // séance envoyée : la liste se referme, accusé de réception
  await page.evaluate(() => { KineRole.hubClose(); KineCabinet.nouveau(); });
  await page.fill("#kcb-alias", "A.B.");
  await page.evaluate(() => { KineCabinet.set("parcours", "entorse"); KineCabinet.saveForm(null); });
  await expect(page.locator("#kcb-sheet .kcb-code")).toBeVisible();
  const pid = await page.evaluate(() => Object.keys(window.__db.patients)[0]);
  await page.evaluate((pid) => KineCabinet.fiche(pid), pid);
  await expect(page.locator("#kcb-sheet .kcb-slab")).toBeVisible();
  await page.evaluate(() => KineCabinet.maison());
  await page.locator("#kcb-sheet .kcb-exck").nth(0).click();
  await page.locator("#kcb-sheet .kcb-exck").nth(1).click();
  await page.evaluate(() => KineCabinet.sendExos());
  await expect(page.locator("#kcb-sheet .kcb-sent")).toBeVisible();
  await expect(page.locator("#kcb-sheet .kcb-exck")).toHaveCount(0);
  await page.evaluate(() => document.querySelector("#kcb-sheet .kcb-sent").scrollIntoView());
  await page.waitForTimeout(900);
  await shot(page, info, "52-seance-envoyee");
  await page.evaluate(() => KineCabinet.exEdit(0));
  await expect(page.locator("#kcb-sheet .kcb-exck.on")).toHaveCount(0);
  await clean(errs);
});

test("fiche : raccourcis, étapes expliquées, bilan par familles et photos gardées", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => kfNeed("suivi"));
  await page.addScriptTag({ path: require("path").join(__dirname, "cabinet-mock.js") });
  await page.evaluate(() => { window.fbUser = { uid: "k1", isAdmin: true, name: "Kiné" }; KineCabinet.open(); });
  await expect(page.locator("#kcb-sheet .kcb-fab")).toBeVisible();
  await page.evaluate(() => KineCabinet.nouveau());
  await page.fill("#kcb-alias", "L.M.");
  await page.evaluate(() => { KineCabinet.set("parcours", "lca_op"); KineCabinet.set("date0", "2026-09-01", 1); KineCabinet.saveForm(null); });
  await expect(page.locator("#kcb-sheet .kcb-code")).toBeVisible();
  const pid = await page.evaluate(() => Object.keys(window.__db.patients)[0]);
  await page.evaluate((pid) => KineCabinet.fiche(pid), pid);
  await expect(page.locator("#kcb-sheet .kcb-tile")).toHaveCount(5);
  await page.waitForTimeout(600);
  await shot(page, info, "60-fiche-raccourcis");
  await page.evaluate(() => KineCabinet.etapes());
  await expect(page.locator("#kcb-sheet .kcb-et")).toHaveCount(6);
  await page.waitForTimeout(400);
  await shot(page, info, "61-etapes-expliquees");
  // bilan : raccourcis par famille, recherche
  await page.evaluate(() => KineCabinet.bilan());
  const vis = () => page.evaluate(() => [...document.querySelectorAll("#kcb-sheet .kcb-mw")].filter(e => e.style.display !== "none").length);
  const nNeed = await vis();
  expect(nNeed).toBeGreaterThan(1); expect(nNeed).toBeLessThan(8);
  await page.locator("#kcb-sheet .kcb-fam button[data-k='Force']").click();
  expect(await page.evaluate(() => [...document.querySelectorAll("#kcb-sheet .kcb-mw")].filter(e => e.style.display !== "none").every(e => e.getAttribute("data-f") === "Force"))).toBe(true);
  await page.fill("#kcb-ms", "lachman");
  expect(await vis()).toBe(0);
  await page.fill("#kcb-ms", "perimetre");
  expect(await vis()).toBeGreaterThan(0);
  await page.fill("#kcb-ms", "");
  await page.locator("#kcb-sheet .kcb-fam button[data-k='need']").click();
  await page.waitForTimeout(500);
  await shot(page, info, "62-bilan-familles");
  // angle sur photo : la photo annotée est gardée avec le bilan
  const png = "data:image/png;base64," + require("fs").readFileSync(require("path").join(__dirname, "..", "assets", "lumiere", "yass-salut.webp")).toString("base64");
  await page.evaluate((src) => KineCabinet._photoTest(src.replace("image/png", "image/webp"), "flex", "a"), png);
  await expect(page.locator("#kcb-photo .kph-val b")).toBeVisible();
  await page.evaluate(() => KineCabinet.photoUse());
  await expect(page.locator("#kcb-php figure")).toHaveCount(1);
  await page.fill("input[data-m=ext][data-s=a][data-i='0']", "-3");
  await page.evaluate(() => KineCabinet.bCheck());
  await expect(page.locator("#kcb-bsum.open")).toContainText("1 photo");
  await page.locator("#kcb-bsum .seq-btn-main").click();
  await expect(page.locator("#kcb-sheet #kcb-phg figure")).toHaveCount(1, { timeout: 20000 });
  await page.waitForTimeout(500);
  await shot(page, info, "63-bilans-photos");
  // compte rendu pour le médecin
  await page.evaluate(() => KineCabinet.cr());
  await page.fill("#kcr-dest", "Dr Martin");
  await page.fill("#kcr-concl", "Évolution favorable. Poursuite de la rééducation, réévaluation dans 4 semaines.");
  await page.fill("#kcr-sn", "Yasser Ladraa");
  await page.locator("#kcb-cr .seq-btn-main").click();
  await expect(page.locator("#kcb-print .kcr table tbody tr")).toHaveCount(2);
  await expect(page.locator("#kcb-print .kcr")).toContainText("Dr Martin");
  await page.waitForTimeout(300);
  await shot(page, info, "64-compte-rendu");
  await page.emulateMedia({ media: "print" });
  expect(await page.evaluate(() => getComputedStyle(document.querySelector(".bottom-nav")).display)).toBe("none");
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => KineCabinet.crClose());
  expect(await page.evaluate((pid) => Object.keys(window.__db.patients[pid].photos || {}).length, pid)).toBe(1);
  // plus de 5 patients : recherche dans la liste
  await page.evaluate(async () => { for (const a of ["A.A.", "B.B.", "C.C.", "D.D.", "E.E."]) await fbCab.create({ alias: a, parcours: "dos", etape: 0, cote: "D", date0: "2026-10-01" }); KineCabinet.open(); });
  await expect(page.locator("#kcb-ps")).toBeVisible();
  await page.fill("#kcb-ps", "lm");
  await page.evaluate(() => KineCabinet.psearch("l.m"));
  expect(await page.evaluate(() => [...document.querySelectorAll("#kcb-sheet .kcb-pat")].filter(b => b.style.display !== "none").length)).toBe(1);
  await clean(errs);
});

test("guide rapide : une question par écran, test suivant proposé, pistes", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => kfNeed("suivi"));
  await page.addScriptTag({ path: require("path").join(__dirname, "cabinet-mock.js") });
  await page.evaluate(() => { window.fbUser = { uid: "k1", isAdmin: true, name: "Kiné" }; KineCabinet.guide(null); });
  await expect(page.locator("#kcb-sheet .kgq-q")).toHaveText("Où est le problème ?");
  await page.locator("#kcb-sheet .kgq-tile", { hasText: "Genou" }).click();
  await expect(page.locator("#kcb-sheet .kgq-q")).toHaveText("Un de ces signes ?");
  await page.locator("#kcb-sheet .kf-sheet-foot .seq-btn-main").click();
  // interrogatoire : un choix passe tout seul à la question suivante, « Passer » partout
  const q1 = await page.locator("#kcb-sheet .kgq-q").textContent();
  await page.locator("#kcb-sheet .kgq-tile").first().click();
  await expect(page.locator("#kcb-sheet .kgq-q")).not.toHaveText(q1);
  await page.waitForTimeout(500);
  await shot(page, info, "70-guide-rapide-question");
  for (let i = 0; i < 8; i++) { if (await page.locator("#kcb-sheet .kgq-pn").count()) break; const sk = page.locator("#kcb-sheet .kgq-skip").first(); if (await sk.count()) await sk.click(); else await page.locator("#kcb-sheet .kf-sheet-foot .seq-btn-main").click(); }
  await expect(page.locator("#kcb-sheet .kgq-pn")).toBeVisible();
  await page.waitForTimeout(400);
  await shot(page, info, "71-guide-rapide-test");
  await page.locator("#kcb-sheet .kgq-pn .pos").click();
  await page.locator("#kcb-sheet .kgq-live").click();
  await expect(page.locator("#kcb-sheet .kgd-p.first")).toBeVisible();
  await page.waitForTimeout(400);
  await shot(page, info, "72-guide-rapide-pistes");
  await clean(errs);
});

test("séance au cabinet : plusieurs exercices, notés un par un, progression proposée", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => kfNeed("suivi"));
  await page.addScriptTag({ path: require("path").join(__dirname, "cabinet-mock.js") });
  await page.evaluate(() => { window.fbUser = { uid: "k1", isAdmin: true, name: "Kiné" }; KineCabinet.open(); });
  await expect(page.locator("#kcb-sheet .kcb-fab")).toBeVisible();
  await page.evaluate(() => KineCabinet.nouveau());
  await page.fill("#kcb-alias", "R.K.");
  await page.evaluate(() => { KineCabinet.set("parcours", "lca_op"); KineCabinet.saveForm(null); KineCabinet.saveForm(null); });
  await expect(page.locator("#kcb-sheet .kcb-code")).toBeVisible();
  const pid = await page.evaluate(() => Object.keys(window.__db.patients)[0]);
  await page.evaluate((pid) => KineCabinet.fiche(pid), pid);
  await expect(page.locator("#kcb-sheet .kcb-tiles")).toBeVisible();
  await page.evaluate(() => KineCabinet.seance());
  await expect(page.locator("#kcb-sheet .kss-rc").first()).toBeVisible();
  await page.locator("#kcb-sheet .kss-add").nth(0).click();
  await page.locator("#kcb-sheet .kss-add").nth(0).click();
  await page.locator("#kcb-sheet .kss-add").nth(0).click();
  await expect(page.locator("#kcb-sheet .kss-ex")).toHaveCount(3);
  // modèle de séance : enregistré puis réutilisé
  await page.evaluate(() => KineCabinet.modSave("cab"));
  await page.locator("#kms input").fill("LCA semaine 6"); await page.locator("#kms .kdz-ok").click();
  await expect(page.locator("#kcb-sheet .kms-c", { hasText: "LCA semaine 6" })).toBeVisible();
  expect(await page.evaluate(() => Object.values(window.__db.modeles)[0].exos.length)).toBe(3);
  await page.evaluate(() => { KineCabinet.sl(0, "kg", 1); KineCabinet.sl(0, "kg", 1); KineCabinet.sr(0, "facile"); KineCabinet.sr(1, "ok"); KineCabinet.sr(2, "dou"); KineCabinet.sd("dou", 2); KineCabinet.sd("rpe", 6); KineCabinet.shome(true); });
  await page.waitForTimeout(600);
  await shot(page, info, "80-seance-cabinet");
  await page.locator("#kcb-sheet .kf-sheet-foot .seq-btn-main").click();
  await expect(page.locator("#kcb-sheet .kcb-tiles")).toBeVisible();
  const d = await page.evaluate((pid) => { const p = window.__db.patients[pid]; const x = Object.values(p.seances)[0]; return { n: x.list.length, dou: x.dou, rpe: x.rpe, exos: (p.doc.exos || []).length }; }, pid);
  expect(d).toEqual({ n: 3, dou: 2, rpe: 6, exos: 3 });
  // séance suivante : reprise de la précédente, charge augmentée sur l'exercice trop facile
  await page.evaluate(() => KineCabinet.seance());
  await expect(page.locator("#kcb-sheet .kss-ex")).toHaveCount(3);
  await expect(page.locator("#kcb-sheet .kss-ex").nth(0).locator("em")).toContainText("trop facile");
  await expect(page.locator("#kcb-sheet .kss-ex").nth(2).locator("em")).toContainText("Douloureux");
  // une variante d'une même famille est proposée quand l'exercice était trop facile
  await page.evaluate(() => { KineCabinet.sadd("Squat bilatéral"); });
  await page.evaluate(() => { KineCabinet.sr(3, "facile"); KineCabinet.sd("dou", 1); KineCabinet.saveSeance(); });
  await expect(page.locator("#kcb-sheet .kcb-tiles")).toBeVisible();
  await page.evaluate(() => KineCabinet.seance());
  await expect(page.locator("#kcb-sheet .kss-alt")).toContainText("Plus dur : Goblet squat");
  await page.locator("#kcb-sheet .kss-alt").click();
  await expect(page.locator("#kcb-sheet .kss-ex").nth(3)).toContainText("Goblet squat");
  await clean(errs);
});

test("envoi programmé : séance et questionnaire reçus à la date choisie", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => kfNeed("suivi"));
  await page.addScriptTag({ path: require("path").join(__dirname, "cabinet-mock.js") });
  await page.evaluate(() => { window.fbUser = { uid: "k1", isAdmin: true, name: "Kiné" }; KineCabinet.open(); });
  await expect(page.locator("#kcb-sheet .kcb-fab")).toBeVisible();
  await page.evaluate(() => KineCabinet.nouveau());
  await page.fill("#kcb-alias", "P.G.");
  await page.evaluate(() => { KineCabinet.set("parcours", "entorse"); KineCabinet.saveForm(null); });
  await expect(page.locator("#kcb-sheet .kcb-code")).toBeVisible();
  const pid = await page.evaluate(() => Object.keys(window.__db.patients)[0]);
  await page.evaluate((pid) => KineCabinet.fiche(pid), pid);
  await expect(page.locator("#kcb-sheet .kcb-tiles")).toBeVisible();
  // séance de base envoyée aujourd'hui, puis une séance programmée dans une semaine
  await page.evaluate(() => KineCabinet.maison());
  await page.locator("#kcb-sheet .kcb-exck").nth(0).click();
  await page.evaluate(() => KineCabinet.sendExos());
  await expect(page.locator("#kcb-sheet .kcb-sent")).toBeVisible();
  await page.evaluate(() => KineCabinet.exEdit(0));
  await page.locator("#kcb-sheet .kcb-exck").nth(1).click();
  await page.locator("#kcb-sheet .kcb-exck").nth(2).click();
  await page.locator("#kcb-sheet .kcb-when button", { hasText: "Dans 1 semaine" }).click();
  await expect(page.locator("#kcb-sheet .kf-sheet-foot .seq-btn-main")).toContainText("Programmer pour le");
  await page.locator("#kcb-sheet .kf-sheet-foot .seq-btn-main").click();
  await expect(page.locator("#kcb-sheet .kcb-plan")).toBeVisible();
  // fiche papier de la séance envoyée
  await page.evaluate(() => KineCabinet.papier());
  await expect(page.locator("#kcb-print .kpa-ex")).toHaveCount(1, { timeout: 15000 });
  await page.waitForTimeout(300);
  await shot(page, info, "96-fiche-papier");
  await page.evaluate(() => KineCabinet.crClose());
  await page.waitForTimeout(600);
  await shot(page, info, "90-seance-programmee");
  // questionnaire programmé
  await page.evaluate(() => KineCabinet.questView());
  await page.locator("#kcb-sheet .kcb-when button", { hasText: "Dans 2 semaines" }).click();
  await page.evaluate(() => KineCabinet.qSend("sane"));
  await expect(page.locator("#kcb-sheet .kq-item.pend")).toContainText("programmé");
  // côté patient : ni la séance programmée, ni le questionnaire pour l'instant
  await page.evaluate(() => { KineCabinet.close(true); localStorage.setItem("kf-role", "patient"); document.body.classList.remove("kf-kine"); window.fbUser = null; showPage("suivi"); KineMonSuivi.join(); });
  await page.fill("#kms-code", "K7M2QX");
  await page.evaluate(() => KineMonSuivi.doJoin());
  await page.evaluate(() => KineMonSuivi.consent(0));
  await expect(page.locator("#kms-sheet .kms-et.now")).toBeVisible();
  await expect(page.locator("#kms-sheet .kq-pcard")).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("kf-custom") || "[]").filter(x => x.id === "kine")[0].ex.length)).toBe(1);
  // une semaine plus tard : la nouvelle séance arrive
  await page.evaluate(() => { const D = window.__db.patients[Object.keys(window.__db.patients)[0]].doc; D.exosFrom = "2000-01-01"; });
  await page.evaluate(() => KineMonSuivi.open());
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("kf-custom") || "[]").filter(x => x.id === "kine")[0].ex.length), { timeout: 20000 }).toBe(2); // synchro asynchrone : attente large pour le moteur lent de GitHub
  await clean(errs);
});

test("fiches : une fiche par parcours, conseils du kiné, visibles dans Mon kiné", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => kfNeed("suivi"));
  expect(await page.evaluate(() => KineParcours.ORDER.filter(id => !KineFiches.get(id)))).toEqual([]);
  await page.addScriptTag({ path: require("path").join(__dirname, "cabinet-mock.js") });
  await page.evaluate(() => { window.fbUser = { uid: "k1", isAdmin: true, name: "Kiné" }; KineCabinet.open(); });
  await expect(page.locator("#kcb-sheet .kcb-fab")).toBeVisible();
  await page.evaluate(() => KineCabinet.nouveau());
  await page.fill("#kcb-alias", "F.T.");
  await page.evaluate(() => { KineCabinet.set("parcours", "lca_op"); KineCabinet.saveForm(null); KineCabinet.saveForm(null); });
  await expect(page.locator("#kcb-sheet .kcb-code")).toBeVisible();
  const pid = await page.evaluate(() => Object.keys(window.__db.patients)[0]);
  await page.evaluate((pid) => KineCabinet.fiche(pid), pid);
  await page.fill("#kcb-conseil", "Glace 15 minutes après chaque séance. Pas de course avant le prochain bilan.");
  await page.evaluate(() => KineCabinet.saveMsg());
  await expect.poll(() => page.evaluate((pid) => window.__db.patients[pid].doc.conseil || "", pid)).toContain("Glace");
  // deux photos de flexion prises au cabinet : le patient les verra avant / après
  await page.evaluate(async (pid) => { function im(c, a) { const cv = document.createElement("canvas"); cv.width = 300; cv.height = 400; const g = cv.getContext("2d"); g.fillStyle = c; g.fillRect(0, 0, 300, 400); g.strokeStyle = "#fff"; g.lineWidth = 18; g.beginPath(); g.moveTo(60, 120); g.lineTo(150, 230); g.lineTo(150 + 120 * Math.cos(a), 230 + 120 * Math.sin(a)); g.stroke(); return cv.toDataURL("image/jpeg", .7); }
    await fbCab.photo(pid, { b: "b1", d: "2026-09-10", m: "flex", sd: "a", v: 85, img: im("#3B4252", 1.2) });
    await fbCab.photo(pid, { b: "b2", d: "2026-10-28", m: "flex", sd: "a", v: 125, img: im("#2E5E4E", 2.1) }); }, pid);
  await page.evaluate(() => { KineCabinet.close(true); localStorage.setItem("kf-role", "patient"); document.body.classList.remove("kf-kine"); window.fbUser = null; showPage("suivi"); KineMonSuivi.join(); });
  await page.fill("#kms-code", "K7M2QX");
  await page.evaluate(() => KineMonSuivi.doJoin());
  await page.evaluate(() => KineMonSuivi.consent(0));
  await expect(page.locator("#kms-sheet .kmk-fiche")).toContainText("conseils de ton kiné");
  await page.evaluate(() => { KineMonSuivi.close(); showPage("monkine"); });
  await expect(page.locator("#monkine-body .kmk-fiche")).toContainText("conseils de ton kiné");
  await expect(page.locator("#monkine-body .kmk-ph-pair figure")).toHaveCount(2);
  await expect(page.locator("#monkine-body .kmk-ph-t em")).toHaveText("+40°");
  const photos = page.locator("#monkine-body .kmk-ph");
  // La synchronisation peut remplacer la carte pendant le défilement.
  await expect(async () => {
    await photos.scrollIntoViewIfNeeded({timeout:1500});
    await expect(photos).toBeInViewport({timeout:1000});
  }).toPass({timeout:6000});
  await shot(page, info, "98-photos-patient");
  await page.locator("#monkine-body .kmk-ph-pair figure").last().click();
  await expect(page.locator("#kmk-phz img")).toBeVisible();
  await page.locator("#kmk-phz").click();
  await expect(page.locator("#kmk-phz")).toBeHidden();
  await page.waitForTimeout(800);
  await page.evaluate(() => KineMonSuivi.fiche());
  await expect(page.locator("#kms-sheet .kfi-perso")).toContainText("Glace");
  await expect(page.locator("#kms-sheet .kfi-sec.al li").first()).toBeVisible();
  await page.waitForTimeout(500);
  await shot(page, info, "91-fiche-patient");
  await clean(errs);
});

test("reprise de course : réglée par le kiné, séance avec Yass, palier suivant selon la douleur", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 }); await page.evaluate(() => kfNeed("suivi"));
  // la règle de progression
  const r = await page.evaluate(() => { const c = { id: "x", d: 1, max: 3, f: 3 };
    return [KineReprise.etat(c, []).palier, KineReprise.etat(c, [{ cid: "x", rp: 1, d: "2026-10-01", pain: 2, next: 2 }]).palier,
      KineReprise.etat(c, [{ cid: "x", rp: 1, d: "2026-10-01", pain: 2, next: 2 }, { cid: "x", rp: 2, d: "2026-10-03", pain: 2, next: 5 }]).palier,
      KineReprise.etat(c, [{ cid: "x", rp: 1, d: "2026-10-01", pain: 2, next: 3 }, { cid: "x", rp: 2, d: "2026-10-03", pain: 4, next: 2 }]).palier]; });
  expect(r).toEqual([1, 2, 1, 1]);
  await page.addScriptTag({ path: require("path").join(__dirname, "cabinet-mock.js") });
  await page.evaluate(() => { window.fbUser = { uid: "k1", isAdmin: true, name: "Kiné" }; KineCabinet.open(); });
  await expect(page.locator("#kcb-sheet .kcb-fab")).toBeVisible();
  await page.evaluate(() => KineCabinet.nouveau());
  await page.fill("#kcb-alias", "C.R.");
  await page.evaluate(() => { KineCabinet.set("parcours", "achille"); KineCabinet.saveForm(null); });
  await expect(page.locator("#kcb-sheet .kcb-code")).toBeVisible();
  const pid = await page.evaluate(() => Object.keys(window.__db.patients)[0]);
  await page.evaluate((pid) => KineCabinet.fiche(pid), pid);
  await expect(page.locator("#kcb-sheet .kcb-tiles")).toBeVisible();
  await page.evaluate(() => { KineCabinet.maison(); KineReprise.edit(); });
  await page.locator("#krp-ed .krp-mods button", { hasText: "Tendinopathie" }).click();
  await expect(page.locator("#krp-ed .kf-chips").nth(2).locator("button.sel")).toHaveText("3");
  await expect(page.locator("#krp-ed .krp-adv")).toContainText("palier 3");
  await page.locator("#krp-ed .kf-chips button", { hasText: "3 fois par semaine" }).click();
  await page.locator("#krp-ed .kf-chips button", { hasText: "10 km/h" }).click();
  await expect(page.locator("#krp-ed .krp-adv p")).toContainText("8,5 km/h");
  await page.locator("#krp-ed .krp-adv").scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
  await page.screenshot({ path: "/tmp/ra-kine.png" });
  await page.locator("#krp-ed button", { hasText: "Fixer l'allure" }).click();
  await page.locator("#krp-ed .krp-st button", { hasText: "+" }).first().click();
  await expect(page.locator("#krp-ed .krp-st b").first()).toHaveText("9,5 km/h");
  await page.waitForTimeout(400);
  await shot(page, info, "92-reprise-kine");
  await page.locator("#krp-ed .seq-btn-main").click();
  await expect(page.locator("#kcb-sheet .krp-k .krp-pals")).toBeVisible();
  // côté patient
  await page.evaluate(() => { KineCabinet.close(true); localStorage.setItem("kf-role", "patient"); document.body.classList.remove("kf-kine"); window.fbUser = null; showPage("suivi"); KineMonSuivi.join(); });
  await page.fill("#kms-code", "K7M2QX");
  await page.evaluate(() => KineMonSuivi.doJoin());
  await page.evaluate(() => KineMonSuivi.consent(0));
  await expect(page.locator("#kms-sheet .krp-p")).toContainText("Palier 3 sur 10");
  await expect(page.locator("#kms-sheet .krp-p")).toContainText("9,5 km/h");
  await page.waitForTimeout(400);
  await shot(page, info, "93-reprise-patient");
  await page.evaluate(() => { KineMonSuivi.close(); KineReprise.go(); });
  await page.locator("#krp-start").click();
  await expect(page.locator("#krp-run.open .krp-big b")).toHaveText("Marche vite");
  await page.evaluate(() => KineReprise._skip());
  await expect(page.locator("#krp-run .krp-big b")).toHaveText("Marche");
  await page.evaluate(() => KineReprise._skip());
  await expect(page.locator("#krp-run .krp-big b")).toHaveText("Cours");
  await page.waitForTimeout(300);
  await shot(page, info, "94-reprise-seance");
  for (let i = 0; i < 12; i++) { if (await page.locator("#krp-run .krp-end").count()) break; await page.evaluate(() => KineReprise._skip()); }
  await page.locator("#krp-run .krp-scale button", { hasText: "2" }).first().click();
  // le lendemain : douleur au réveil, puis palier 4
  await page.evaluate(() => { const a = JSON.parse(localStorage.getItem("kf-runs")); a.forEach(x => { x.d = "2026-01-01"; }); localStorage.setItem("kf-runs", JSON.stringify(a)); showPage("monkine"); KineMonSuivi.page(); });
  await expect(page.locator("#monkine-body .krp-p")).toContainText("Ta douleur ce matin");
  await page.locator("#monkine-body .krp-scale button", { hasText: "1" }).first().click();
  await expect(page.locator("#monkine-body .krp-p")).toContainText("Palier 4 sur 10");
  // reliée au journal de course : la reprise en tête, ses séances dans la liste
  await page.locator("#monkine-body .krp-jr").click();
  await expect(page.locator("#kco-sheet .kco-rp")).toContainText("Palier 4 sur 10");
  // et rappelée sur l'accueil
  await page.evaluate(() => { KineCourse.close(); showPage("home"); KineLayout.render(); });
  await expect(page.locator("#page-cab-today .lu-rp")).toContainText("palier 4 sur 10");
  await page.locator("#page-cab-today .lu-rp").scrollIntoViewIfNeeded(); await page.waitForTimeout(300); await shot(page, info, "102-accueil-reprise");
  await page.evaluate(() => KineCourse.open());
  await expect(page.locator("#kco-sheet .kco-row").first()).toContainText("Reprise, palier 3");
  await page.waitForTimeout(400);
  await shot(page, info, "99-reprise-journal");
  await page.locator("#kco-sheet .kco-rp .seq-btn-main").click();
  await expect(page.locator("#krp-run.open")).toBeVisible();
  await page.evaluate(() => KineReprise.close());
  await clean(errs);
});

test("niveau : + ajoute du temps jusqu'à 60 s, puis montre la variante avant de la prendre", async ({ page }, info) => {
  const errs = []; await setup(page, errs);
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto("index.html"); await expect(page.locator("#kf-splash")).toBeHidden({ timeout: 12000 });
  // familles : un même geste d'un bout à l'autre
  expect(await page.evaluate(() => KineVariantes.chains.some(c => c.includes("Gainage frontal sur genoux") && c.includes("Side plank sur genoux")))).toBe(false);
  await page.evaluate(() => { window.speak = () => {}; launchSeq("day0"); });
  for (let i = 0; i < 6 && await page.evaluate(() => seqExIdx) < 3; i++) { await page.evaluate(() => seqSkipExercise()); await page.waitForTimeout(500); }
  expect(await page.evaluate(() => SEQ_DAYS.day0.exercises[seqExIdx].name)).toBe("Chaise contre le mur");
  await page.locator("#kf-tuto-go").click();
  const plus=page.locator("#kv-level .kv-btn.up");
  await plus.focus();
  // Laisser passer le décompte de 3 s pour vérifier le réglage sans départ forcé.
  await page.waitForTimeout(3300);
  await expect(plus).toBeVisible();
  await expect(page.locator("#kv-hint")).toContainText("jusqu'à 60 s");
  for (const s of ["40 s", "50 s", "60 s"]) { await page.locator("#kv-level .kv-btn.up").click(); await expect(page.locator("#kv-hint")).toContainText(s); }
  // au seuil : la variante est montrée, l'exercice ne change pas encore
  await page.locator("#kv-level .kv-btn.up").click();
  await expect(page.locator(".kv-prev")).toContainText("Position du skieur");
  expect(await page.evaluate(() => SEQ_DAYS.day0.exercises[seqExIdx].name)).toBe("Chaise contre le mur");
  await page.locator(".kv-prev").scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
  await shot(page, info, "100-variante-apercu");
  await page.locator(".kv-no").click();
  await expect(page.locator(".kv-prev")).toHaveCount(0);
  await page.locator("#kv-level .kv-btn.up").click();
  await page.locator(".kv-yes").click();
  await expect.poll(() => page.evaluate(() => SEQ_DAYS.day0.exercises[seqExIdx].name)).toBe("Position du skieur");
  await clean(errs);
});

test("M1 : profil unique et accueil sans débordement",async({page})=>{
  await setup(page,[]);
  await page.goto("index.html");
  await expect(page.locator("#kf-splash")).toBeHidden({timeout:12000});
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator(".ka2-brand")).toHaveText("KinéForce");
  await expect(page.locator("#kf-me")).toBeVisible();
  await expect(page.locator(".kf-snd:visible")).toHaveCount(0);
  for(const width of [320,390]){
    await page.setViewportSize({width,height:720});
    expect(await page.locator(".ka2-welcome").evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
  }
});
