const {test,expect}=require("@playwright/test");
test("Yass sans 3D en fin de séance",async({page},info)=>{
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
    window.KineAvatar=null;
    seqCurrentDay=Object.keys(SEQ_DAYS)[0];
    seqStartTime=Date.now();
    renderSeqBilan(22);
  });
  const stage=page.locator("#cele-stage"), go=page.locator("#cele-go");
  await expect(go).toBeVisible();
  await page.emulateMedia({reducedMotion:"no-preference"});
  const pose=stage.locator(".cele-pose");
  await expect(pose).toBeVisible({timeout:2500});
  const img=pose.locator("img");
  await expect(img).toHaveCSS("animation-name","celeJoy");
  for(const time of [0,340]){
    await img.evaluate((el,t)=>{
      const anim=el.getAnimations()[0];
      anim.pause();
      anim.currentTime=t;
    },time);
    await page.screenshot({path:info.outputPath("frame"+time+".png"),scale:"css"});
  }
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(img).toHaveCSS("animation-name","none");
  await page.screenshot({path:info.outputPath("pose.png"),scale:"css",animations:"disabled"});
  for(const [width,height] of [[320,568],[667,375],[390,844]]){
    await page.setViewportSize({width,height});
    const a=await pose.boundingBox(), b=await go.boundingBox();
    expect(a.y+a.height<=b.y || a.x+a.width<=b.x).toBeTruthy();
  }
  await go.tap();
  await expect(page.locator("#seq-bilan")).toBeVisible();
  await page.route("**/joie.webp",r=>r.abort());
  await page.reload();
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({timeout:12000});
  const failed=page.waitForEvent("requestfailed",r=>r.url().endsWith("/joie.webp"));
  await page.evaluate(()=>{seqCurrentDay=Object.keys(SEQ_DAYS)[0];renderSeqBilan(22);});
  await failed;
  await expect(stage.locator("svg")).toBeVisible();
  await go.tap();
  await expect(page.locator("#seq-bilan")).toBeVisible();
});
