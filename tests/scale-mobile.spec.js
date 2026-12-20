const {test,expect}=require("@playwright/test");
test("Cibles de douleur à 320 px",async({page},info)=>{
  await page.route("**/*",r=>r.request().url().startsWith("http://127.0.0.1:")?r.continue():r.abort());
  await page.addInitScript(()=>{
    for(const k of ["kf-masc-off","kf-install-never","kf-onboarded","kf-tour-v2"])localStorage.setItem(k,"1");
    sessionStorage.setItem("kf-ressenti-later","1");
  });
  await page.setViewportSize({width:320,height:568});
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({timeout:12000});
  await page.evaluate(()=>{
    launchRepGuide("Squat bilatéral","10 reps",1,3,()=>{});
    repGuideStart();
  });
  const root=page.locator(".ka2-reader"), pain=root.locator("[data-act=pain]");
  await expect(pain).toBeVisible();
  await pain.press("Enter");
  const box=page.locator("#rg-pain.open");
  await expect(box).toBeVisible();
  const card=box.locator(".rg-pain-card");
  async function check(name,buttons){
    await page.screenshot({path:info.outputPath(name+".png"),scale:"css",animations:"disabled"});
    const sizes=await buttons.evaluateAll(items=>items.map(b=>[b.offsetWidth,b.offsetHeight]));
    expect.soft(sizes.filter(([w,h])=>w<44||h<44)).toEqual([]);
    expect.soft(await card.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  }
  const zones=box.locator(".rg-chip"), levels=box.locator(".rg-scale button");
  await check("zone",zones);
  await zones.first().tap();
  await expect(levels).toHaveCount(10);
  await check("level",levels);
  await page.evaluate(()=>document.documentElement.style.setProperty("font-size","125%","important"));
  await check("large",levels);
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(levels.first()).toHaveCSS("transition-duration","0s");
  await levels.last().tap();
  await expect(box).toHaveAttribute("data-step","done");
});
