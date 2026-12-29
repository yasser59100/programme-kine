const { test, expect } = require("@playwright/test");
/* Parcours complétés avec des exercices déjà dans l'appli : rien d'inconnu, pas de doublon, précautions respectées, muscles en rouge */
test("les parcours complétés sont cohérents", async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.setItem("kf-onboarded", "1"); } catch (e) {} });
  await page.goto("/index.html"); await page.waitForFunction(() => window.KineBiblio && window.KineRouge && window.kfNeed);
  await page.evaluate(() => kfNeed("suivi")); await page.waitForFunction(() => window.KineParcours);
  const r = await page.evaluate(() => {
    const KP = KineParcours, P = KP.P, faux = [], maigres = [];
    KP.ORDER.forEach((id) => {
      if (P[id].zone === "hopital") return;
      const tout = new Set();
      P[id].etapes.forEach((e, i) => { const l = KP.exos(id, i, {}); l.forEach((n) => { tout.add(n); if (!KineBiblio.find(n)) faux.push("inconnu : " + n); }); if (new Set(l).size !== l.length) faux.push("doublon : " + id + " " + i); });
      if (tout.size < 45 && !["aponev", "canal_carpien", "de_quervain"].includes(id))   // talon : complété dans son propre lot
        maigres.push(id + " " + tout.size);
    });
    const a = (id, i) => KP.exos(id, i, {}), z = (n) => (KineAvatar._def(n) || {}).zone;
    KineRouge.appliquer();
    return { faux, maigres,
      precautions: {
        achille: a("rupt_achille", 0).concat(a("rupt_achille", 1)).filter((n) => /étirement du (mollet|soléaire)|genou devant les orteils|sur une marche|excentrique/i.test(n)),
        coiffe: a("coiffe_op", 0).filter((n) => /élastique|haltère|pousser|lever le bras seul/i.test(n)),
        pte: a("pte", 1).filter((n) => /4 secondes|lestés|dans le dos/i.test(n)),
        pth: a("pth", 0).concat(a("pth", 1)).filter((n) => /vers l'intérieur|genoux vers la poitrine|4 secondes/i.test(n)),
        fessiers: [0, 1, 2].reduce((l, i) => l.concat(a("tendino_fess", i)), []).filter((n) => /couché sur le côté|étirement|adduction/i.test(n)),
        lcm: a("lcm", 0).filter((n) => /ballon entre|copenhague|adduction/i.test(n)) },
      rouge: { bulgare: z("Squat bulgare"), squat: z("Squat bilatéral"), descente: z("Descente de marche") } };
  });
  expect(r.faux).toEqual([]); expect(r.maigres).toEqual([]);
  Object.keys(r.precautions).forEach((k) => expect(r.precautions[k], k).toEqual([]));
  expect(r.rouge.bulgare.leg).toBe("other"); expect(r.rouge.descente.leg).toBe("other"); expect(r.rouge.squat.m).toContain("quadriceps");
});
