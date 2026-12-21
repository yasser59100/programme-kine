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
  // la douleur du matin déjà dans le motif n'est pas répétée dans le suivi de la fiche
  expect(data.patients.find(p => p.name === "Alex M.").follow.map(f => f.title)).not.toContain("Douleur ce matin");
  expect(data.patients.map(p => p.reason).concat(data.tasks.map(t => t.reason)).join(" ")).not.toMatch(/aggrav|diagnostic/i);
  await page.screenshot({ path: "/tmp/kpro-aujourdhui.png" });
  // liste des patients triée par priorité
  await page.locator("#kpro-host button", { hasText: "Voir tous les patients" }).click();
  const size=page.viewportSize();
  for(const width of [320,390]){
    await page.setViewportSize({width,height:700});
    const root=page.locator("#kpro-host");
    expect(await root.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
    const add=await page.locator("#kpro-host + .kcb-fab").boundingBox();
    expect(add.y+add.height).toBeLessThanOrEqual((await root.locator(".ka2-card").first().boundingBox()).y);
  }
  await page.setViewportSize(size);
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
  // premier onglet renommé Accueil dans le nouvel espace, changement d'espace replié dans les réglages
  await expect(page.locator(".kcb-tabs button").first()).toContainText("Accueil");
  await page.locator("#kpro-host summary", { hasText: "Réglages du cabinet" }).click();
  await page.screenshot({ path: "/tmp/g/kpro-reglages.png" });
  await page.locator("button", { hasText: "Revenir à l'ancien espace" }).click();
  await expect(page.locator(".kcb-try")).toBeVisible();
  await expect(page.locator(".kcb-tabs button").first()).toContainText("Patients");
  expect(errs).toEqual([]);
});

async function openPro(page,tab,label){
  await boot(page);
  await page.evaluate(async()=>{
    localStorage.setItem("kf-pro-v2","1");
    document.getElementById("kf-role")?.remove();
    window.fbUser={uid:"k1",isAdmin:true};
    window.pid=await fbCab.create({alias:"Test",parcours:"lca_op",cote:"G",etape:0,opts:{},exos:["Squat bilatéral"],exosD:"2026-01-01"});
    KineCabinet.open();
  });
  const host=page.locator("#kpro-host");
  await host.getByText("Voir tous les patients",{exact:true}).click();
  await host.getByText("Ouvrir la fiche").click();
  await host.getByText(tab,{exact:true}).click();
  await host.getByText(label).click();
  return page.locator("#ka2-editor");
}
test("K3 : saisie à gauche, zéro, absence, conservation de l’étape",async({page})=>{
  const host=await openPro(page,"Bilans","Nouveau bilan");
  await host.getByText("0",{exact:true}).click();
  expect(await page.evaluate(()=>Object.keys(__db.patients[pid].bilans))).toEqual([]);
  for(let i=0;i<20 && await host.getByText("Suivant").count();i++)await host.getByText("Suivant").click();
  await host.getByText("Enregistrer le bilan").click();
  await expect.poll(()=>page.evaluate(()=>Object.values(__db.patients[pid].bilans).map(x=>x.m))).toEqual([{flex:{a:0}}]);
  expect(await page.evaluate(()=>__db.patients[pid].doc.etape)).toBe(0);
});

for (const later of [false,true]) test("K4 : envoi "+(later?"programmé":"immédiat"),async({page})=>{
  const host=await openPro(page,"Programme","Composer la séance");
  const search=host.getByPlaceholder("Rechercher un exercice");
  await search.fill("Squat bilatéral");
  await expect(host.getByText("Déjà ajouté · Squat bilatéral")).toBeDisabled();
  await search.fill("Pont");
  const add=host.getByText(/^Ajouter Pont/).first();
  const name=(await add.textContent()).slice(8);
  await add.click();
  await host.getByText("Monter").last().click();
  await host.getByText("Voir l’aperçu").click();
  await host.getByText("Vérifier l’envoi").click();
  await expect(host).toContainText("sera remplacée");
  if(later){
    await host.getByText("Programmer",{exact:true}).click();
    await expect(host.getByText("Programmer pour Test")).toBeDisabled();
    await expect(host.locator("#ka2-date-hint")).toHaveText("Choisis une date");
    await host.locator("input[type=date]").fill("2000-01-02");
    await expect(host.locator("#ka2-date-hint")).toContainText("après aujourd’hui");
    await expect(host.getByText("Programmer pour Test")).toBeDisabled();
    await host.locator("input[type=date]").fill("2099-01-02");
    await expect(host.locator("#ka2-date-hint")).toBeHidden();
  }
  await host.getByText(later?"Programmer pour Test":"Envoyer à Test").click();
  const doc=()=>page.evaluate(()=>__db.patients[pid].doc);
  await expect.poll(async()=>(await doc())[later?"exosNext":"exos"]).toEqual([name,"Squat bilatéral"]);
  if(later){
    expect((await doc()).exosFrom).toBe("2099-01-02");
    expect((await doc()).exos).toEqual(["Squat bilatéral"]);
  }
});

test("K3 : une modification du côté empêche la sauvegarde du bilan ouvert",async({page})=>{
  const host=await openPro(page,"Bilans","Nouveau bilan");
  await expect(host).toContainText("Côté suivi · Gauche");
  await host.getByText("1",{exact:true}).click();
  await host.getByText("2",{exact:true}).click();
  await host.getByText("Droite · —",{exact:true}).click();
  await host.getByText(",",{exact:true}).click();
  for(let i=0;i<20 && await host.getByText("Suivant").count();i++)await host.getByText("Suivant").click();
  await expect(host.locator(".ka2-card").first()).toContainText("Droite · Non mesuré");
  await page.evaluate(()=>fbCab.save(pid,{cote:"D"}));
  await host.getByText("Enregistrer le bilan").click();
  await expect(page.locator("#kpro-host")).toBeVisible();
  expect(await page.evaluate(()=>Object.keys(__db.patients[pid].bilans))).toEqual([]);
});

test("K3 : le côté de référence et une décimale sont conservés dans le brouillon",async({page})=>{
  const host=await openPro(page,"Bilans","Nouveau bilan");
  await host.getByText("Droite · —",{exact:true}).click();
  for(const key of [",","5"])await host.getByText(key,{exact:true}).click();
  await host.getByText("Quitter le brouillon").click();
  const list=page.locator("#kpro-host");
  for(const label of ["Voir tous les patients","Ouvrir la fiche","Bilans","Nouveau bilan"])
    await list.getByText(label,{exact:true}).click();
  await expect(host).toContainText("Droite · 0,5");
  for(let i=0;i<20 && await host.getByText("Suivant").count();i++)await host.getByText("Suivant").click();
  await host.getByText("Enregistrer le bilan").click();
  await expect.poll(()=>page.evaluate(()=>Object.values(__db.patients[pid].bilans).map(x=>x.m))).toEqual([{flex:{s:0.5}}]);
});

test("K2 : une réponse tardive ne referme pas la liste déjà ouverte",async({page})=>{
  const editor=await openPro(page,"Bilans","Nouveau bilan");
  await page.evaluate(()=>{
    const list=fbCab.list;
    fbCab.list=()=>new Promise(resolve=>{window.releaseList=()=>resolve(list());});
  });
  await editor.getByText("Quitter le brouillon").click();
  const host=page.locator("#kpro-host");
  await host.getByText("Voir tous les patients").click();
  const search=host.getByPlaceholder("Rechercher un patient");
  await search.fill("Tes");
  await page.evaluate(async()=>{
    const list=window.releaseList;
    await fbCab.create({alias:"Deuxième",parcours:"lca_op",cote:"G",etape:0,opts:{}});
    list();
  });
  await expect.poll(()=>page.evaluate(()=>KineCabinet._proData().patients.length)).toBe(2);
  await expect(search).toHaveValue("Tes");
  await host.getByText("Ouvrir la fiche").click();
  await expect(host.locator("h2")).toHaveText("Test");
});

test("K3 : conserver le focus et les valeurs en changeant de côté",async({page},info)=>{
  const host=await openPro(page,"Bilans","Nouveau bilan");
  const right=host.getByRole("button",{name:/^Droite ·/});
  const left=host.getByRole("button",{name:/^Gauche ·/});
  await host.getByText("0",{exact:true}).click();
  await right.press("Enter");
  await page.screenshot({path:info.outputPath("focus.png"),scale:"css"});
  await expect(right).toBeFocused({timeout:1500});
  await expect(right).toHaveAttribute("aria-pressed","true");
  await expect(host.getByRole("group",{name:/Droite/})).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(host.getByText("1",{exact:true})).toBeFocused();
  await page.keyboard.press("Enter");
  await left.press("Enter");
  await expect(left).toBeFocused();
  await expect(left).toContainText("Gauche · 0");
  await expect(right).toContainText("Droite · 1");
  await expect(right).toHaveAttribute("aria-pressed","false");
});
