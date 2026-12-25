const {test,expect}=require("@playwright/test");
test("Fin de répétition et de série",async({page},info)=>{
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
  const root=page.locator(".ka2-reader");
  await expect(root).toBeVisible();
  await page.emulateMedia({reducedMotion:"no-preference"});
  expect(await page.evaluate(()=>{
    rgState.currentRep=9;
    rgState.totalReps=10;
    KineLecteurPont.sync();
    rgState.currentRep=10;
    KineLecteurPont.sync();
    return document.querySelector(".ka2-reader [data-val=nombre]").getAnimations().some(a=>a.effect.getTiming().duration===220);
  })).toBe(true);
  await expect(root.locator('[data-val=nombre]')).toHaveText("10 / 10");
  // l'écran « ✓ » se referme tout seul après 1,2 s : tout est lu d'un coup dans la page, dès qu'il apparaît
  const fin=await page.evaluate(()=>new Promise((ok,ko)=>{
    const $=id=>document.getElementById(id), t0=performance.now();
    const lire=()=>{
      const g=$("rep-guide");
      if(g.dataset.state==="done" && g.getClientRects().length && $("rg-rep-num").textContent.trim()==="✓")
        return ok({total:$("rg-rep-total").getClientRects().length===0 || getComputedStyle($("rg-rep-total")).visibility==="hidden", largeur:$("rg-image-container").clientWidth});
      if(performance.now()-t0>8000) return ko(new Error("écran de fin de série jamais affiché"));
      requestAnimationFrame(lire);
    };
    doNextRep(rgState.runId);
    KineLecteurPont.sync();
    lire();
  }));
  expect(fin.total).toBe(true);
  expect(fin.largeur).toBeGreaterThan(100);
  await page.screenshot({path:info.outputPath("done.png"),scale:"css",animations:"disabled"});
});
