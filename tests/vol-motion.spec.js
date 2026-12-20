const {test,expect}=require("@playwright/test");
test("Accueil animé : Yass, texte agrandi, fin de semaine et mouvement réduit",async({page},info)=>{
  await page.route("**/*",r=>r.request().url().startsWith("http://127.0.0.1:")?r.continue():r.abort());
  await page.addInitScript(()=>{
    for(const k of ["kf-install-never","kf-onboarded","kf-tour-v2"])localStorage.setItem(k,"1");
    sessionStorage.setItem("kf-ressenti-later","1");
  });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({timeout:12000});
  const home=page.locator("#page-home .ka2-home").first();
  const sprite=home.locator(".ka2-strip");
  await expect(sprite).toBeVisible();
  const anim=await sprite.evaluate(el=>getComputedStyle(el).animationName);
  expect(anim).toBe("ka2Frames");
  for(const t of [0,240,460]){
    await sprite.evaluate((el,t)=>{
      const a=el.getAnimations()[0]; a.pause();a.currentTime=t;
    },t);
    await home.locator(".ka2-hero").screenshot({path:info.outputPath("salut-"+t+".png")});
  }
  await page.setViewportSize({width:320,height:568});
  await page.evaluate(()=>{
    document.documentElement.classList.add("kf-big");
    const e=KineEtat.accueil();
    Object.assign(e,{fait:true,type:"repos",faites:3,prevues:3,prescritPar:"Nom de cabinet très long pour le test de lisibilité"});
    document.querySelector("#page-home .ka2-home").outerHTML=KineAccueil.render(e);
  });
  await expect(home.locator(".ka2-achieved")).toBeVisible();
  await expect(home.locator(".ka2-window")).toBeVisible();
  expect(await home.evaluate(el=>{
    const avatar=el.querySelector(".ka2-window").getBoundingClientRect();
    const box=el.getBoundingClientRect();
    // Contrôle géométrique en plus de la tolérance d’arrondi de WebKit sous zoom.
    return el.scrollWidth<=el.clientWidth+1 && Array.from(el.children).every(child=>{
      const r=child.getBoundingClientRect();
      return r.left>=box.left && r.right<=box.right;
    }) && Array.from(el.querySelectorAll(".ka2-hero p,.ka2-hero h2,.ka2-action")).every(n=>{
      const r=n.getBoundingClientRect();return r.right<=avatar.left+1 || r.top>=avatar.bottom;
    });
  })).toBe(true);
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(sprite).toBeHidden();
  await expect(home.locator(".ka2-gesture>img")).toBeVisible();
  expect(await home.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
});
