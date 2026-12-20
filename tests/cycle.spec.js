const {test,expect}=require("@playwright/test");
test("Accueil sans historique, repos, séance faite et cycle terminé",async({page},info)=>{
  await page.route("**/*",r=>r.request().url().startsWith("http://127.0.0.1:")?r.continue():r.abort());
  await page.addInitScript(()=>{
    for(const k of ["kf-install-never","kf-onboarded","kf-tour-v2"])localStorage.setItem(k,"1");
    sessionStorage.setItem("kf-ressenti-later","1");
  });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({timeout:12000});
  const home=page.locator("#page-home .ka2-home").first();
 await page.setViewportSize({width:320,height:568});
 await page.evaluate(async()=>{await window.kfNeed("suivi");document.documentElement.classList.add("kf-big");});
 for(const state of ["new","rest","done","end"]){
   await page.evaluate(state=>{
     const date=n=>{const d=new Date();d.setDate(d.getDate()-n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
     sessions.length=0;
     window.kfDowMap=()=>state==="rest"?{}:{[new Date().getDay()]:"day0"};
     if(state==="done") sessions.push({date:date(0),seance:SEQ_DAYS.day0.label});
     if(state==="end"){localStorage.setItem("kf-start",date(30));sessions.push({date:date(1),seance:SEQ_DAYS.day0.label})}
     KineLayout.render();
   },state);
   await page.waitForTimeout(700);
   expect(await home.evaluate(el=>{
     // WebKit 2215 à zoom 1,12 peut arrondir 249,16 px à 250 et 249.
     const box=el.getBoundingClientRect();
     return el.scrollWidth<=el.clientWidth+1 && Array.from(el.children).every(child=>{
       const r=child.getBoundingClientRect();
       return r.left>=box.left && r.right<=box.right;
     });
   })).toBe(true);
   if(state==="rest")await expect(home).toContainText("Repos prévu");
   if(state==="done")await expect(home).toContainText("Bravo");
   if(state==="end")await expect.poll(()=>page.evaluate(()=>KineProgress.state().cycleDone)).toBe(true);
 }
 await expect(home.locator(".ka2-prevu")).toHaveCount(0);
 await expect(home.locator(".ka2-week p")).not.toContainText("prévue");
 expect(await home.locator(".ka2-action").evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector(".bottom-nav").getBoundingClientRect().top)).toBe(true);
 await page.screenshot({path:info.outputPath("cycle.png"),scale:"css"});
 await expect(home).toContainText("Cycle terminé");
 await home.getByRole("button",{name:/Voir mes progrès/}).click();
 await expect(page.locator("#page-suivi")).toBeVisible();
});
