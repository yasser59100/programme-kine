const {test,expect}=require("@playwright/test");
test("Navigation du lecteur",async({page})=>{
  await page.route("**/*",r=>r.request().url().startsWith("http://127.0.0.1:")?r.continue():r.abort());
  await page.addInitScript(()=>{
    for(const k of ["kf-masc-off","kf-install-never","kf-onboarded","kf-tour-v2"])localStorage.setItem(k,"1");
    sessionStorage.setItem("kf-ressenti-later","1");
  });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({timeout:12000});
  await page.evaluate(()=>{
    const host=document.createElement("div");
    document.body.appendChild(host);
    const noop=()=>{};
    window.reader=KineLecteur.mount(host,{pause:noop,resume:noop,stop:noop,pain:noop,review:noop,sound:noop});
  });
  const root=page.locator(".ka2-reader");
  await root.locator('[data-act=pain]').press("Tab");
  await expect(root.locator('[data-act=stop]')).toBeFocused({timeout:1200});
  await page.evaluate(()=>reader.update({pause:true}));
  await page.keyboard.press("Shift+Tab");
  await expect(root.locator('[data-act=review]')).toBeFocused();
  await page.evaluate(()=>reader.update({pause:false}));
  await expect(root.locator('[data-act=toggle]')).toBeFocused();
});
