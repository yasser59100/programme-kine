// Marche arrière, genou ballant, cosaque et chaise lestée : le mouvement est continu et rien ne traverse Yass
const { test, expect } = require('@playwright/test');
test.beforeEach(async ({ page }) => { await page.goto('/index.html'); await page.waitForFunction(() => window.KineAvatar && KineAvatar._def('Traîneau tiré en marche arrière') && KineAvatar._def('Le squat du cosaque avec une kettlebell')); });
test('marche arrière : le pied posé avance comme le sol, sans à-coup', async ({ page }) => {
  const m = await page.evaluate(() => { const out = [];
    for (const n of ['Marche arrière', 'Traîneau tiré en marche arrière']) {
      const d = KineAvatar._def(n), f = d.sampleJump, T = d.steps.reduce((a, s) => a + s.dur, 0), v = f(T).defile / T, h = 1 / 60; let z = 0;
      const q = f(T).defile / d.couloir.pas; if (Math.abs(q - Math.round(q)) > 1e-6) out.push(n + ' : le couloir ne boucle pas');
      for (let t = 0; t < T - h; t += h) for (const s of ['L', 'R']) {
        const a = f(t)[s].foot, b = f(t + h)[s].foot; if (a.at[1] < 1e-6 && b.at[1] < 1e-6) { z++; if (Math.abs((b.at[2] - a.at[2]) / h - v) > 0.01) out.push(n + ' glisse à ' + t.toFixed(2)); }
        if (Math.hypot(b.at[1] - a.at[1], b.at[2] - a.at[2]) > 0.06) out.push(n + ' saute à ' + t.toFixed(2));
      }
      if (z < 60) out.push(n + ' : pas assez d\'appui'); const A = f(0), B = f(T); if (Math.abs(A.L.foot.at[2] - B.L.foot.at[2]) > 1e-6) out.push(n + ' ne boucle pas');
    } return out; });
  expect(m).toEqual([]);
});
test('marche arrière : le sol occupe toute la largeur du cadre, puis la taille normale revient', async ({ page }) => {
  await page.waitForFunction(() => window.THREE);   // la 3D se charge après la page
  const r = await page.evaluate(() => { const h = document.createElement('div'); h.style.width = '360px'; document.body.appendChild(h); const c = KineAvatar.show(h, 'Marche arrière') && KineAvatar._R().canvas, a = c.clientWidth; KineAvatar.show(h, 'Mini-squat'); const b = c.clientWidth === c.clientHeight; KineAvatar.hide(); h.remove(); return [a, b]; });
  expect(r).toEqual([360, true]);
});
test('genou ballant : seule la jambe bouge ; cosaque : talons fixes ; chaise lestée : bras le long du corps', async ({ page }) => {
  const r = await page.evaluate(() => { const d = KineAvatar._def('Genou qui se balance, assis sur une table'), K = [], C = [], B = []; for (let t = 0; t < 6.2; t += 0.05) { const p = d.sampleJump(t); K.push(p.L.ang[3]); C.push(p.L.ang[0]); B.push(p.pelvis.p[1]); }
    const am = a => Math.max(...a) - Math.min(...a), c = KineAvatar._def('Le squat du cosaque'), H = []; for (let t = 0; t <= 8; t += 0.1) { const f = c.sampleJump(t).L.foot, l = f.lift * Math.PI / 180, w = f.yaw * Math.PI / 180; H.push(f.at[2] - 0.207 * Math.cos(l) * Math.cos(w)); }
    const w = KineAvatar._def('Chaise contre le mur lestée').poses; return { genou: am(K) > 45, cuisse: am(C), bassin: am(B), bas: c.poses.l.pelvis.p[1] < 0.4, talon: am(H) < 0.002, texte: c.steps.some(s => /assoi|assied/i.test(s.label)), bras: !!(w.hold.LA.ang && w.up.RA.ang) }; });
  expect(r).toEqual({ genou: true, cuisse: 0, bassin: 0, bas: true, talon: true, texte: false, bras: true });
});
test('toutes les marches : elles avancent vraiment, bouclent sans saut et le livre reste posé sur la tête', async ({ page }) => {
  await page.waitForFunction(() => window.KineMarches && window.THREE);
  const r = await page.evaluate(() => { const out = [], h = 1 / 60, N = KineMarches.names, d2r = Math.PI / 180;
    N.forEach(n => { const d = KineAvatar._def(n), f = d.sampleJump, T = d.steps.reduce((a, s) => a + s.dur, 0), x = d.couloir.axe === 'x' ? 0 : 2; let appui = 0;
      const A = f(0), B = f(T), tour = Math.abs(B.defile - A.defile); if (d.steps.some(s => !d.poses[s.pose])) out.push(n + ' : pose absente');
      if (Math.abs(tour - (d.couloir.tour || 0)) > 1e-6) out.push(n + ' : le sol saute à la reprise');
      for (const s of ['L', 'R']) for (const k of [0, 1, 2]) if (Math.abs(A[s].foot.at[k] - B[s].foot.at[k]) > 1e-6) out.push(n + ' : pied ' + s + ' ne boucle pas');
      for (let t = 0; t < T - h; t += h) { const p = f(t), q = f(t + h);
        for (const s of ['L', 'R']) { const a = p[s].foot, b = q[s].foot; if (Math.hypot(b.at[0] - a.at[0], b.at[1] - a.at[1], b.at[2] - a.at[2]) > 0.07) out.push(n + ' saute à ' + t.toFixed(2));
          const sol = (u) => u.lift < 0 ? 0.207 * Math.cos(u.lift * d2r) * Math.cos(u.yaw * d2r) : 0, bas = (u) => u.at[1] - (u.lift < 0 ? 0.207 * Math.sin(-u.lift * d2r) : 0);
          if (Math.abs(bas(a)) < 1e-6 && Math.abs(bas(b)) < 1e-6 && a.lift < 0 === b.lift < 0) { appui++; const v = (b.at[x] - (x ? sol(b) : 0) - a.at[x] + (x ? sol(a) : 0)) - (q.defile - p.defile); if (Math.abs(v) > 0.0015) out.push(n + ' glisse à ' + t.toFixed(2) + ' ' + v.toFixed(4)); } } }
      if (appui < T / h * 0.8) out.push(n + ' : pas assez d\'appui ' + appui); });
    const el = document.createElement('div'); el.style.cssText = 'width:200px;height:200px'; document.body.appendChild(el); KineAvatar.show(el, 'Marche talon-pointe livre sur la tête'); const R = KineAvatar._R(); R.scene.updateMatrixWorld(true);
    const y = R.tools.book.getWorldPosition(new THREE.Vector3()).y - R.head.getWorldPosition(new THREE.Vector3()).y; KineAvatar.hide(); el.remove();
    if (y > 0.19 || y < 0.15) out.push('livre à ' + y.toFixed(3)); return [N.length, out.slice(0, 12)]; });
  expect(r).toEqual([17, []]);
});
