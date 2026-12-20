const {test,expect}=require("@playwright/test");
test("Bilan de séance à 320 px",async({page},info)=>{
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
  await page.locator("#cele-go").click({timeout:6000});
  const sheet=page.locator("#seq-bilan");
  await expect(sheet).toBeVisible();

  await sheet.locator("#kf-chips").evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
  await page.evaluate(()=>Promise.allSettled(document.querySelector("#seq-bilan").getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations===1).map(a=>a.finished)));
  await page.screenshot({path:info.outputPath("bilan.png"),scale:"css"});
  const tooSmall=await sheet.locator("button:visible").evaluateAll(list=>list.filter(b=>b.offsetWidth<44||b.offsetHeight<44).map(b=>b.textContent));
  expect(tooSmall).toEqual([]);
  expect(await sheet.locator(".kf-sheet-body").evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  for(const key of ["borg","pain","chip"]){
    const opts=sheet.locator("[data-"+key+"]");
    await expect(opts.first()).toHaveAttribute("aria-pressed","false");
    await opts.first().click();
    await expect(opts.first()).toHaveAttribute("aria-pressed","true");
    await opts.last().click();
    await expect(opts.first()).toHaveAttribute("aria-pressed",String(key==="chip"));
    await expect(opts.last()).toHaveAttribute("aria-pressed","true");
  }
  const selected=sheet.locator("[data-chip]").last();
  await page.screenshot({path:info.outputPath("selected.png"),scale:"css",animations:"disabled"});
  await page.emulateMedia({reducedMotion:"reduce"});
  await selected.click();
  await expect(selected).toHaveAttribute("aria-pressed","false");
  await selected.click();
  await expect(selected).not.toHaveCSS("animation-name",/kfBilanChoice/);
});
