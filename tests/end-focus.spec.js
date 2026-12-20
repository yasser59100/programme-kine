const {test,expect}=require("@playwright/test");
test("Clavier de la célébration au bilan",async({page},info)=>{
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
    seqCurrentDay=Object.keys(SEQ_DAYS)[0];
    seqStartTime=Date.now();
    renderSeqBilan(22);
  });
  await page.keyboard.press("Tab");
  const go=page.locator("#cele-go");
  await page.screenshot({path:info.outputPath("tab.png"),scale:"css",animations:"disabled"});
  await expect(go).toBeFocused({timeout:1500});
  await page.keyboard.press("Enter");
  const sheet=page.locator("#seq-bilan");
  await expect(sheet.locator(".kf-h1")).toBeFocused();
  await page.keyboard.press("Tab");
  const first=sheet.locator("[data-borg]").first();
  await expect(first).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(sheet.locator("#kf-bilan-foot button").last()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(first).toBeFocused();
});
