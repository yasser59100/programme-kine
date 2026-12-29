// Engrenage du kiné : le dosage de base reste, un réglage est suivi tel quel chez le patient
const { test, expect } = require('@playwright/test');
test('dosage changé par le kiné, suivi dans la séance du patient', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('kf-install-never', '1'); localStorage.setItem('kf-masc-off', '1'); localStorage.setItem('kf-onboarded', '1'); localStorage.setItem('kf-role', 'kine'); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto('/index.html'); await expect(page.locator('#kf-splash')).toBeHidden({ timeout: 12000 }); await page.evaluate(() => kfNeed('suivi'));
  await page.addScriptTag({ path: require('path').join(__dirname, 'cabinet-mock.js') });
  await page.addStyleTag({ content: '#kf-role,#kf-hub,.krl:not(#kcb-sheet){display:none!important}' });
  const L = ['Squat bilatéral', 'Pont de hanche', 'Plank — gainage avant-bras'];
  const id = await page.evaluate(async L => { window.fbUser = { uid: 'k1', isAdmin: true, name: 'Kiné' }; const i = await fbCab.create({ alias: 'Léa M.', parcours: 'gonarthrose', etape: 1 }); await fbCab.save(i, { exos: L }); KineCabinet.open(); return i; }, L);
  await page.waitForTimeout(400); await page.evaluate(i => KineCabinet.fiche(i), id); await page.waitForTimeout(400);
  await page.evaluate(() => { KineCabinet.maison(); KineCabinet.exEdit(1); });
  const S = page.locator('#kcb-sheet'), R = S.locator('.kcb-chx'), D = page.locator('#kdz'); await expect(R).toHaveCount(3);
  const num = i => R.nth(i).locator('em'), ouvre = async i => { await R.nth(i).locator('.kcb-dos').click(); await expect(D).toHaveClass(/open/); await page.waitForTimeout(1200); };
  const tourne = async (i, k, d) => { await D.locator('.kdz-w').nth(i).focus(); for (let j = 0; j < k; j++) await page.keyboard.press(d || 'ArrowDown'); await page.waitForTimeout(350); };
  const base = await num(0).textContent(), n = parseInt(base.match(/\d+/)[0], 10) + 2; await expect(num(0)).not.toContainText('×');
  // séries, répétitions, charge
  await ouvre(0); await expect(D.locator('.kdz-w')).toHaveCount(3); await expect(D.locator('.kdz-i.on').first()).toContainText('Auto');
  await tourne(0, 4); await tourne(1, 2); await tourne(2, 2); expect(await D.evaluate(e => { const c = e.querySelector('.kdz-c').getBoundingClientRect(); return c.top >= 0 && c.bottom <= innerHeight + 1 && c.width <= innerWidth; })).toBe(true);
  await D.locator('.kdz-ok').click(); await expect(num(0)).toContainText('4 × ' + n + ' répétitions'); await expect(num(0)).toContainText('1 kg');
  // retour au dosage de base
  await ouvre(1); await tourne(1, 1); await D.locator('.kdz-r').click(); await page.waitForTimeout(900); await D.locator('.kdz-ok').click(); await expect(R.nth(1).locator('.kcb-dos')).not.toHaveClass(/mod/);
  // exercice en durée
  await ouvre(2); await tourne(1, 1); await D.locator('.kdz-ok').click(); await expect(R.nth(2).locator('.kcb-dos')).toHaveClass(/mod/); const sec = parseInt(await num(2).textContent(), 10);
  expect(await S.evaluate(e => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
  await S.locator('button', { hasText: 'Envoyer au patient (3)' }).click(); await expect(S.locator('.kcb-sent')).toBeVisible();
  const dz = await page.evaluate(i => __db.patients[i].doc.exosR, id); expect(Object.keys(dz)).toEqual([L[0], L[2]]); expect(dz[L[0]]).toEqual({ s: 4, n, kg: 1 });
  // chez le patient : même dosage, sans le bonus de la semaine ni le palier automatique
  const vu = await page.evaluate(({ L, dz }) => {
    const d = new Date(); d.setDate(d.getDate() - 8); const p = x => String(x).padStart(2, '0'); localStorage.setItem('kf-start', d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()));
    localStorage.setItem('kf-custom', JSON.stringify([{ id: 'kine', name: 'La séance de mon kiné', ex: L, at: 1, kine: 1, lock: 0, ech: '', dz }])); KineCompose.start('kine');
    const w = SEQ_DAYS.perso.exercises.filter(e => e.phase === 'work'), g = w[2], t = KineProgress.repsLabel(g); return { a: KineProgress.repsLabel(w[0]), t, s: KineAvatar.info(g.name, t, 2).seconds, b: w[1].fixe, tours: w.map(e => e.tours || 0), max: seqToursMax(SEQ_DAYS.perso), auto: KineProgress.plan().series };
  }, { L, dz });
  expect(vu.a).toContain(n + ' répétitions'); expect(vu.a).toContain('1 kg'); expect(vu.s).toBe(sec); expect(vu.b).toBeFalsy(); expect(vu.tours).toEqual([4, 0, 0]); expect(vu.max).toBe(4);
  // l'enchaînement : les exercices en auto s'arrêtent à leur nombre de tours, l'exercice à 4 séries continue seul, puis les étirements
  const suite = await page.evaluate(() => {
    const o = [], day = SEQ_DAYS.perso; seqCurrentDay = 'perso'; seqTotalSeries = seqToursMax(day); seqExIdx = 1; seqSerieIdx = 0;
    const r0 = renderSeqExercise, s0 = speak; renderSeqExercise = () => {}; speak = () => {}; window.renderSeqExercise = renderSeqExercise;
    for (let i = 0; i < 20 && day.exercises[seqExIdx].phase === 'work'; i++) { o.push(seqExIdx + ':' + seqSerieIdx); seqCircuitNext(true); }
    renderSeqExercise = r0; speak = s0; return { o, fin: day.exercises[seqExIdx].phase };
  });
  const att = []; for (let t = 0; t < 4; t++) for (let e = 1; e <= 3; e++) if (e === 1 || t < vu.auto) att.push(e + ':' + t);
  expect(suite.o).toEqual(att); expect(suite.fin).toBe('cool');
});
test('garder une séance avec ses dosages, la reprendre, la supprimer', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('kf-install-never', '1'); localStorage.setItem('kf-masc-off', '1'); localStorage.setItem('kf-onboarded', '1'); localStorage.setItem('kf-role', 'kine'); });
  await page.route(/firebase|gstatic|googleapis/, r => r.abort());
  await page.goto('/index.html'); await expect(page.locator('#kf-splash')).toBeHidden({ timeout: 12000 }); await page.evaluate(() => kfNeed('suivi'));
  await page.addScriptTag({ path: require('path').join(__dirname, 'cabinet-mock.js') });
  await page.addStyleTag({ content: '#kf-role,#kf-hub,.krl:not(#kcb-sheet){display:none!important}' });
  const L = ['Squat bilatéral', 'Pont de hanche'], R = { 'Squat bilatéral': { s: 3, n: 15, kg: 5 } };
  const [a, b] = await page.evaluate(async ([L, R]) => { window.fbUser = { uid: 'k1', isAdmin: true, name: 'Kiné' }; const i = await fbCab.create({ alias: 'Léa M.', parcours: 'gonarthrose', etape: 1 }), j = await fbCab.create({ alias: 'Paul D.', parcours: 'gonarthrose', etape: 0 }); await fbCab.save(i, { exos: L, exosR: R }); KineCabinet.open(); return [i, j]; }, [L, R]);
  const va = async (id, k) => { await page.evaluate(i => KineCabinet.fiche(i), id); await page.waitForTimeout(500); await page.evaluate(k => { KineCabinet.maison(); if (k) KineCabinet.exEdit(1); }, k); };
  await page.waitForTimeout(400); await va(a, 1);
  const S = page.locator('#kcb-sheet'), K = page.locator('#kms');
  await S.locator('button.kms-p').click(); await expect(K).toHaveClass(/open/); await expect(K.locator('input')).toHaveValue(/étape 2$/);
  await expect.poll(() => K.locator('.kdz-c').evaluate(e => { const c = e.getBoundingClientRect(); return c.top >= 0 && c.bottom <= innerHeight + 1 && c.right <= innerWidth + 1; }), { timeout: 6000 }).toBe(true);   // le panneau a fini de monter, même sur un téléphone lent
  await K.locator('input').fill('Genou fort'); await K.locator('.kdz-ok').click();
  await expect(S.locator('.kms-p.ok')).toContainText('Genou fort'); await expect(K).not.toHaveClass(/open/);
  expect(await page.evaluate(() => Object.values(__db.modeles)[0].exosR)).toEqual(R);
  // un autre patient : la séance revient avec ses dosages
  await va(b, 0); await S.locator('.kms-c', { hasText: 'Genou fort' }).click(); await expect(S.locator('.kcb-chx')).toHaveCount(2); await expect(S.locator('.kcb-chx em').first()).toContainText('3 × 15 répétitions · 5 kg');
  await S.locator('.kms-b button', { hasText: 'Gérer' }).click(); const x = K.locator('.kms-r button'); await x.click(); await expect(x).toHaveText('Supprimer'); await page.waitForTimeout(400); await x.click();
  await expect(S.locator('.kms-c')).toHaveCount(0); expect(await page.evaluate(() => Object.keys(__db.modeles).length)).toBe(0);
});
