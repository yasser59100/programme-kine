const {test,expect}=require("@playwright/test");
test("Libellés et stabilité du lecteur",async({page},info)=>{
  await page.route("**/*",r=>r.request().url().startsWith("http://127.0.0.1:")?r.continue():r.abort());
  await page.addInitScript(()=>{
    for(const k of ["kf-masc-off","kf-install-never","kf-onboarded","kf-tour-v2"])localStorage.setItem(k,"1");
    sessionStorage.setItem("kf-ressenti-later","1");
  });
  await page.goto("index.html");
  await page.addScriptTag({path:require("path").join(__dirname,"cabinet-mock.js")});
  await expect(page.locator("#kf-splash")).toBeHidden({timeout:12000});
 const result=await page.evaluate(()=>{
   const host=document.createElement("div");
   document.body.appendChild(host);
   const noop=()=>{};
   const ui=KineLecteur.mount(host,{pause:noop,resume:noop,stop:noop,pain:noop,review:noop,sound:noop});
   const values={position:"2 / 6",progression:0.25,son:true};
   ui.update(values);
   const observer=new MutationObserver(noop);
   observer.observe(host,{subtree:true,attributes:true,childList:true});
   ui.update(values);
   const records=observer.takeRecords().length;
   const bar=host.querySelector("progress"),btn=host.querySelector("[data-act=sound]");
   const label=bar.getAttribute("aria-valuetext");
   ui.update({position:"",son:false,pause:true});
   const res=[records,label,bar.hasAttribute("aria-valuetext"),btn.getAttribute("aria-pressed"),btn.getAttribute("aria-label"),host.querySelector("[data-act=review]").hidden];
   observer.disconnect();ui.destroy();host.remove();
   return res;
 });
 // « Exercice 2 sur 6 » en haut, « 3 / 8 » dans l'anneau : deux compteurs qui ne se confondent plus
 const lus=await page.evaluate(()=>{
   const host=document.createElement("div"),noop=()=>{};
   document.body.appendChild(host);
   const ui=KineLecteur.mount(host,{pause:noop,resume:noop,stop:noop,pain:noop,review:noop,sound:noop});
   const t=k=>host.querySelector("[data-val="+k+"]").textContent;
   ui.update({position:"2 / 6",unite:"Répétition",nombre:"3 / 8",phase:"On monte",temps:"1 s",genre:"up",anneau:.5});
   const actif=[t("position"),t("nombre"),t("phase"),host.firstChild.dataset.genre];
   ui.update({pause:true});
   const pause=[t("phase"),t("temps"),t("statut")];
   ui.destroy();host.remove();
   return {actif,pause};
 });
 expect(lus).toEqual({actif:["Exercice 2 sur 6","3 / 8","On monte","up"],pause:["","","En pause"]});
 expect(result).toEqual([0,"Exercice 2 sur 6",false,"false","Son de la séance",false]);
});
