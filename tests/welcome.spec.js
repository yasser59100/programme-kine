const {test,expect}=require("@playwright/test");
test("Accueil et transitions entre onglets",async({page},info)=>{
  await page.route("**/*",r=>r.request().url().startsWith("http://127.0.0.1:")?r.continue():r.abort());
  await page.addInitScript(()=>{
    for(const k of ["kf-masc-off","kf-install-never","kf-onboarded","kf-tour-v2"])localStorage.setItem(k,"1");
    sessionStorage.setItem("kf-ressenti-later","1");
  });
  await page.setViewportSize({width:320,height:568});
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({timeout:12000});
  const home=page.locator("#page-home"), hero=home.locator(".ka2-hero");
  await expect(hero).toBeVisible();
  await page.screenshot({path:info.outputPath("home.png"),scale:"css",animations:"disabled"});
  for(const width of [320,390]){
    await page.setViewportSize({width,height:720});
    expect(await page.evaluate(()=>{showPage("mes");return getComputedStyle(document.getElementById("page-mes")).animationName})).toBe("kfInR");
    await expect(page.locator("#page-mes")).toBeVisible();
    const names=await page.evaluate(()=>{
      showPage("home");
      const root=document.querySelector("#page-home");
      return [getComputedStyle(root).animationName,getComputedStyle(root.querySelector(".ka2-home")).animationName];
    });
    expect.soft(names).toEqual(["kfInL","none"]);
    await expect(hero).toBeVisible();
    expect(await hero.evaluate(e=>e.querySelector("h2").getBoundingClientRect().right<=e.querySelector(".ka2-gesture").getBoundingClientRect().left)).toBeTruthy();
  }
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.evaluate(()=>{showPage("mes");showPage("home")});
  await expect(home).toHaveCSS("animation-name","none");
  await expect(hero.locator(".ka2-strip")).toHaveCSS("animation-name","none");
});
