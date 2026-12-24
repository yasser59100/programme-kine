const { test } = require("@playwright/test");
const pret = (page) => page.addInitScript(() => { for (const k of ["kf-masc-off", "kf-install-never", "kf-onboarded"]) localStorage.setItem(k, "1"); localStorage.setItem("kf-role", "patient"); });
const espion = () => {
  window.__son = []; window.__log = []; const L = (m) => window.__log.push(Math.round(performance.now()) + " " + m);
  L("init mute=" + localStorage.getItem("kf-mute") + " nav=" + (performance.getEntriesByType("navigation")[0] || {}).type);
  const P = AudioBufferSourceNode.prototype, st = P.start;
  P.start = function (w, o) { L("start d=" + (this.buffer && this.buffer.duration) + " mute=" + localStorage.getItem("kf-mute") + " " + String(new Error().stack).replace(/\n/g, " < ").slice(0, 500)); if (this.buffer && this.buffer.duration > 2) window.__son.push(1); return st.apply(this, arguments); };
  const S = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === "kf-mute") L("set mute " + v + " " + String(new Error().stack).replace(/\n/g, " < ").slice(0, 300)); return S.apply(this, arguments); };
};
for (const mode of ["reload", "neuf"]) test("diag " + mode, async ({ page }) => {
  await pret(page); await page.addInitScript(espion);
  await page.route(/firebase|gstatic|googleapis|cdnjs/, r => r.abort());
  if (mode === "reload") {
    await page.goto("index.html", { waitUntil: "commit" });
    await page.waitForFunction(() => window.KineSplash && KineSplash._son); await page.mouse.click(20, 20);
    await page.waitForTimeout(6000); console.log("AVANT", JSON.stringify(await page.evaluate(() => window.__log), null, 1));
  }
  await page.addInitScript(() => localStorage.setItem("kf-mute", "1"));
  if (mode === "reload") await page.reload({ waitUntil: "commit" }); else await page.goto("index.html", { waitUntil: "commit" });
  await page.waitForTimeout(8000);
  console.log(mode, JSON.stringify(await page.evaluate(() => ({ log: window.__log, mute: localStorage.getItem("kf-mute"), son: !!KineSplash._son })), null, 1));
});
