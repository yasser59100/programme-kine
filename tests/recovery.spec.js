const {test,expect}=require("@playwright/test");
test("Repos après un exercice et entre deux séries",async({page},info)=>{
  await page.route("**/*",r=>r.request().url().startsWith("http://127.0.0.1:")?r.continue():r.abort());
  await page.addInitScript(()=>{
    for(const k of ["kf-masc-off","kf-install-never","kf-onboarded","kf-tour-v2"])localStorage.setItem(k,"1");
    sessionStorage.setItem("kf-ressenti-later","1");
  });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({timeout:12000});
 await page.setViewportSize({width:320,height:568});
 await page.evaluate(()=>{window.speak=()=>{};launchSeq("day0");seqExIdx=3;seqSerieIdx=0;seqTotalSeries=2;SEQ_DAYS.day0.exercises[3].restAfter=30;_seqSeriesDoneStd()});
 const title=page.locator(".v2-rest-k");
 await expect(title).toBeVisible();
 await expect(title).not.toContainText("Exercice terminé");
 await page.screenshot({path:info.outputPath("series.png"),scale:"css",animations:"disabled"});
 await expect.soft(title).toContainText("Série 1 sur 2",{timeout:1000});
 await expect(page.locator(".ka2-cheer")).toHaveCount(0);
 await page.evaluate(()=>_seqSeriesDoneStd());
 await expect(title).toContainText("Exercice terminé");
 const img=page.locator(".ka2-cheer img");
 await expect(img).toBeVisible();
 await img.evaluate(el=>el.decode());
 await page.screenshot({path:info.outputPath("exercise.png"),scale:"css",animations:"disabled"});
 expect(await img.evaluate(el=>{const a=el.parentElement.getBoundingClientRect(),b=document.querySelector(".v2-ring").getBoundingClientRect();return a.left>=b.right && a.right<=innerWidth})).toBeTruthy();
 expect(await img.evaluate(el=>parseFloat(getComputedStyle(el).animationDuration))).toBeLessThanOrEqual(.6);
 await page.emulateMedia({reducedMotion:"reduce"});
 await expect(img).toHaveCSS("animation-name","none");
});
