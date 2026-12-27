/* ═══════════ KinéForce — mouvements dynamiques en une seule trajectoire continue ═══════════
   Avant, Yass s'arrêtait à chaque position clé, même en plein vol. Ici, tout le cycle est une courbe lisse :
   élan, poussée jusqu'à la pointe, vol en cloche calculé avec la pesanteur, contact sur l'avant du pied, amorti. */
(function () {
  "use strict";
  if (!window.KineAvatar || !KineAvatar.lib) return;
  var lib = KineAvatar.lib, merge = lib.merge, G = 9;   // un peu moins que 9,81 : le saut reste lisible à l'écran
  function copy(o) { return JSON.parse(JSON.stringify(o)); }

  /* ── Courbe continue passant par les poses clés ──
     Clé : { p: pose, d: durée depuis la clé précédente, vol: hauteur (arrivée par un saut), tuck: pieds ramenés en vol,
             n / l / s / k : nom, consigne, voix, sens de l'étape, air: { n, l, s } au sommet du saut, brut: départ ou arrivée franche } */
  function feuilles(o, base, out) { for (var k in o) { var v = o[k], c = base.concat(k); if (typeof v === "number") out.push(c); else if (v && typeof v === "object") feuilles(v, c, out); } return out; }
  function lire(o, c) { for (var i = 0; i < c.length; i++) { if (o == null) return null; o = o[c[i]]; } return typeof o === "number" ? o : null; }
  function courbe(K) {
    var N = K.length, i, j, t = 0, V = [];
    K.push({ p: K[0].p, d: K[0].d, n: K[0].fin || "fin", l: K[0].l, s: K[0].s, k: K[0].k });   // la boucle revient à la première pose
    var hy = function (q) { return q.p.pelvis.p[1]; };
    for (i = 1; i <= N; i++) if (K[i].vol) {   // durées de vol, de poussée et d'amorti déduites de la hauteur
      var y0 = hy(K[i - 1]), y1 = hy(K[i]), v = Math.sqrt(2 * G * K[i].vol), w = Math.sqrt(2 * G * Math.max(0.005, K[i].vol + y0 - y1));
      K[i].d = (v + w) / G; V[i] = { v: v, w: w };
      if (i > 1 && K[i - 1].d == null) K[i - 1].d = Math.max(0.12, 2 * (y0 - hy(K[i - 2])) / v);
      if (i < N && K[i + 1].d == null) K[i + 1].d = Math.max(0.12, 2.2 * (y1 - hy(K[i + 1])) / w);
    }
    var T = [0]; for (i = 1; i <= N; i++) T[i] = T[i - 1] + (K[i].d == null ? 0.3 : K[i].d);
    var C = feuilles(K[0].p, [], []).map(function (c) {
      var name = c.join("."), y = [], s = [], mi = [], mo = [], foot = /^[LR]\.foot\.at\./.test(name), pel = /^pelvis\.p\./.test(name), axe = c[c.length - 1];
      for (i = 0; i <= N; i++) { var q = lire(K[i].p, c); y[i] = q == null ? y[i - 1] : q; }
      for (i = 0; i < N; i++) s[i] = (y[i + 1] - y[i]) / (T[i + 1] - T[i]);
      for (i = 0; i <= N; i++) {
        var a = s[i ? i - 1 : N - 1], b = s[i < N ? i : 0], ha = i ? T[i] - T[i - 1] : T[N] - T[N - 1], hb = i < N ? T[i + 1] - T[i] : T[1];
        mi[i] = mo[i] = a * b <= 0 ? 0 : 3 * (ha + hb) / ((2 * hb + ha) / a + (hb + 2 * ha) / b);   // pas d'arrêt au passage, pas de dépassement
        if (K[i].brut) { if (!a && b) mo[i] = 2 * b; if (a && !b) mi[i] = 2 * a; }
        if (name === "vol") { mi[i] = a; mo[i] = b; }   // ballon : vitesse constante jusqu'au mur
      }
      for (i = 1; i <= N; i++) if (V[i]) {
        var D = T[i] - T[i - 1];
        if (pel && +axe === 1) { mo[i - 1] = V[i].v; mi[i] = -V[i].w; if (i > 1) mi[i - 1] = V[i].v; mo[i] = -V[i].w; }
        else if (pel) mi[i - 1] = mo[i - 1] = mi[i] = mo[i] = s[i - 1];
        else if (foot && +axe === 1) {   // les pieds quittent le sol avec le bassin
          var e = (y[i] - y[i - 1] - (K[i].p.pelvis.p[1] - K[i - 1].p.pelvis.p[1])) / D;
          if (sol(K[i - 1], c[0])) { mi[i - 1] = 0; mo[i - 1] = V[i].v + e; }
          if (sol(K[i], c[0])) { mi[i] = -V[i].w + e; mo[i] = 0; }
        }
      }
      return { c: c, y: y, mi: mi, mo: mo, tuck: foot && +axe === 1 ? c[0] : null };
    });
    function sol(q, s) { var f = q.p[s] && q.p[s].foot; return f && (f.sol != null ? f.sol : f.at[1] < 0.01 || Math.abs(f.at[1] - 0.18) < 0.001); }
    function at(t) {
      t = Math.max(0, Math.min(T[N], t)); for (i = 0; i < N - 1 && t > T[i + 1]; i++);
      var h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u, p = copy(K[i].p), k = K[i + 1];
      C.forEach(function (f) {
        var v = (2 * u3 - 3 * u2 + 1) * f.y[i] + (u3 - 2 * u2 + u) * h * f.mo[i] + (3 * u2 - 2 * u3) * f.y[i + 1] + (u3 - u2) * h * f.mi[i + 1];
        if (f.tuck && k.vol && k.tuck) v += k.tuck * 16 * u2 * (1 - u) * (1 - u);
        if (k.vol && k.elan && /^[LR]A$/.test(f.c[0]) && f.c[2] === "0") v += k.elan * 16 * u2 * (1 - u) * (1 - u);
        var o = p; for (j = 0; j < f.c.length - 1; j++) { if (o[f.c[j]] == null) o[f.c[j]] = isNaN(f.c[j + 1]) ? {} : []; o = o[f.c[j]]; } o[f.c[j]] = v;
      });
      p.jumpAt = t; p.glide = true; return p;
    }
    return { at: at, T: T, N: N };
  }
  // Remplace les poses et les étapes d'un exercice par la courbe ; tout le reste de sa définition est gardé
  function flux(name, K, extra) {
    var d = KineAvatar._def(name); if (!d) return;
    var F = courbe(K), marks = [{ n: K[0].n, t: 0 }], i;
    for (i = 1; i <= F.N; i++) {
      if (K[i].vol && K[i].air) marks.push({ n: K[i].air.n || "air", t: (F.T[i - 1] + F.T[i]) / 2, l: K[i].air.l, s: K[i].air.s, k: "up" });
      if (K[i].l) marks.push({ n: K[i].n, t: F.T[i], l: K[i].l, s: K[i].s, k: K[i].k || "down" });
    }
    var poses = {}, steps = [], last = 0;
    marks.forEach(function (m, x) { poses[m.n] = F.at(m.t); if (x) { steps.push(lib.step(m.n, m.t - last, m.l, m.s || null, m.k)); last = m.t; } });
    d.poses = poses; d.steps = steps; d.start = K[0].n; d.sampleJump = F.at; d.noIso = true; delete d.stepsS4; delete d.easyUntil; if (!poses[d.thumb]) d.thumb = K[0].n;
    for (i in extra || {}) d[i] = extra[i];
  }
  KineAvatar.flux = flux;
  function cadre(name, c) { var d = KineAvatar._def(name); if (d) { d.camera = merge(d.camera || {}, c); delete d.cadre; } }

  /* ── Poses ── */
  function bras(a, b, el, ab) { return { LA: { ang: [a, ab || 14, 0, el == null ? 60 : el] }, RA: { ang: [b == null ? a : b, ab || 14, 0, el == null ? 60 : el] } }; }
  function pied(x, y, z, lift, yaw) { return { foot: { at: [x, y, z], yaw: yaw || 0, lift: lift || 0 } }; }
  function corps(x, y, z, lean, sp, head) { return { pelvis: { p: [x, y, z], r: [lean || 0, 0, 0] }, spine: [sp == null ? (lean || 0) * 0.6 : sp, 0, 0], head: head == null ? -(lean || 0) * 0.6 : head }; }
  // deux pieds : x, z = milieu des avant-pieds ; b = bras
  function deux(x, z, y, lift, lean, dz, b, w, yw, fy) { return merge(corps(x, y, z - 0.12 + (dz || 0), lean), { L: pied(x + w, fy || 0, z, lift, yw), R: pied(x - w, fy || 0, z, lift, -yw) }, b); }
  function un(s, x, z, y, lift, lean, dz, libre, b) { var o = merge(corps(x - s * 0.075, y, z - 0.12 + (dz || 0), lean), b); o[s > 0 ? "L" : "R"] = pied(x, 0, z, lift); o[s > 0 ? "R" : "L"] = libre; return o; }

  /* ── Rebonds sur place et par-dessus une ligne ── */
  function serie(name, pts, mk, o) {   // pts : appuis successifs [x, z] ; mk(pt, phase, direction) : pose
    var K = [], n = pts.length;
    pts.forEach(function (p, i) {
      var q = pts[(i + 1) % n], v = [q[0] - p[0], q[1] - p[1]], u = pts[(i + n - 1) % n], w = [p[0] - u[0], p[1] - u[1]];
      if (i) { K.push({ p: mk(p, "contact", w, i), vol: o.h, tuck: o.tuck, air: o.air(i - 1) }); K.push(merge({ p: mk(p, "bas", v, i) }, o.bas(i))); }
      else K.push(merge({ p: mk(p, "bas", v, 0) }, o.bas(0)));
      if (o.pause) K.push({ p: mk(p, "bas", v, i), d: o.pause });
      K.push({ p: mk(p, "pointe", v, i) });
    });
    K.push({ p: mk(pts[0], "contact", [pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]], n), vol: o.h, tuck: o.tuck, air: o.air(n - 1) });
    flux(name, K, o.extra);
  }
  var LAB = function (a, b, na, nb) { return { air: function (i) { return { n: na ? na(i) : "air", l: typeof a === "function" ? a(i) : a }; }, bas: function (i) { return { n: nb ? nb(i) : "ground", l: typeof b === "function" ? b(i) : b, k: "down", fin: "fin" }; } }; };
  var PH = { bas: 0, pointe: 1, contact: 2 };
  function reb(hb, ht, hc, lb, lt, lc) { return { y: [hb, ht, hc], l: [lb, lt, lc] }; }

  var P1 = reb(0.875, 0.965, 0.95, 6, 44, 26);
  serie("Petits sauts sur place", [[0, 0.12]], function (p, f) { var i = PH[f]; return deux(p[0], p[1], P1.y[i], P1.l[i], [8, 1, 3][i], [-0.02, 0, 0][i], bras([2, 26, 16][i], null, [72, 62, 66][i]), 0.1, 0); },
    merge({ h: 0.075, tuck: 0.03 }, LAB("Petit saut", "Petit saut")));

  var LIB = function (s, i) { return { ang: [[24, 46, 34][i], 3, 0, [80, 92, 86][i], 0] }; };
  function hopR(y, l, h, tuck, pause, a, b, sa) { return [function (p, f) { var i = PH[f]; return un(-1, p[0], p[1], y[i], l[i], [12, 3, 6][i], [-0.03, 0.01, 0][i], LIB(1, i), merge(bras([26, -12, 4][i], [-14, 24, 8][i], 78, 12))); },
    merge({ h: h, tuck: tuck, pause: pause }, LAB(a, b))]; }
  var S1 = hopR([0.835, 0.965, 0.95], [2, 46, 24], 0.1, 0.03, 0.16, "Saut", "Réception douce"); serie("Sauts sur une jambe", [[-0.1, 0.12]], S1[0], S1[1]);
  var S2 = hopR([0.89, 0.97, 0.96], [12, 44, 30], 0.09, 0.035, 0, "Petits rebonds, cheville raide", "Contact bref"); serie("Sauts répétés sur une jambe (pogo)", [[-0.1, 0.12]], S2[0], S2[1]);
  KineAvatar._def("Sauts répétés sur une jambe (pogo)").steps[0].say = "Rebonds rapides, la cheville comme un ressort";

  function ligne(p, f, v) { var i = PH[f], a = [0.02, 0.18, -0.16][i]; return merge(deux(p[0], p[1], [0.865, 0.955, 0.945][i], [4, 46, 24][i], [9, 4, 6][i], [-0.02, 0, 0][i] + v[1] * a, bras([8, 40, 26][i], null, [74, 60, 66][i]), 0.08, 0), { pelvis: { p: [p[0] + v[0] * a, [0.865, 0.955, 0.945][i], p[1] - 0.12 + [-0.02, 0, 0][i] + v[1] * a], r: [[9, 4, 6][i], 0, 0] } }); }
  serie("Sauts avant-arrière par-dessus une ligne", [[0, 0.02], [0, 0.32]], ligne, merge({ h: 0.1, tuck: 0.05 }, LAB(function (i) { return i ? "Saut en arrière" : "Saut par-dessus la ligne"; }, "Réception sur l'avant des pieds", function (i) { return i ? "air2" : "air"; }, function (i) { return i ? "f" : "b"; })));
  serie("Sauts latéraux par-dessus une ligne", [[0.16, 0.12], [-0.16, 0.12]], ligne, merge({ h: 0.1, tuck: 0.05 }, LAB("Saut par-dessus la ligne", "Réception douce", function (i) { return i ? "air2" : "air"; }, function (i) { return i ? "gR" : "gL"; })));
  var CR = ["Saut sur le côté", "Saut en arrière", "Saut sur le côté", "Saut en avant"];
  serie("Sauts en croix sur une jambe", [[0.18, 0.3], [-0.08, 0.3], [-0.08, 0.02], [0.18, 0.02]], function (p, f, v) {
    var i = PH[f], a = [0.02, 0.2, -0.18][i], o = un(1, p[0], p[1], [0.845, 0.95, 0.94][i], [3, 46, 24][i], [13, 6, 8][i], 0, LIB(-1, i), bras([6, 30, 20][i], null, 70, [22, 32, 28][i]));
    o.pelvis.p[0] += v[0] * a; o.pelvis.p[2] += v[1] * a - 0.02; return o;
  }, merge({ h: 0.1, tuck: 0.045 }, LAB(function (i) { return CR[i]; }, "Case suivante", function (i) { return ["a12", "a23", "a34", "a41"][i]; }, function (i) { return "q" + (i + 1); })));

  var RY = [0.915, 0.975, 0.965], RL = [20, 44, 32], CORDE = "Petits sauts, les poignets tournent";
  serie("Corde à sauter imaginaire", [[0, 0.12]], function (p, f) { var i = PH[f]; return deux(0, p[1], RY[i], RL[i], [4, 1, 2][i], 0, bras([18, 34, 28][i], null, [56, 46, 50][i], 28), 0.08, 0); }, merge({ h: 0.072, tuck: 0.04 }, LAB(CORDE, CORDE, null, function () { return "g"; })));
  serie("Corde à sauter sur une jambe", [[0.08, 0.12]], function (p, f) { var i = PH[f]; return un(1, p[0], p[1], RY[i] - (i ? 0 : 0.01), RL[i], [5, 2, 3][i], 0, { ang: [[20, 32, 26][i], 3, 0, [76, 86, 80][i], 0] }, bras([18, 34, 28][i], null, [56, 46, 50][i], 28)); }, merge({ h: 0.072, tuck: 0.04 }, LAB(CORDE, CORDE, null, function () { return "g"; })));

  /* ── Bonds ── */
  // Deux pas en arrière pour revenir au départ : un pied, puis l'autre
  function recule(z1, z0, w, yw, lab, y) {
    var m = (z1 + z0) / 2, B = bras(6, null, 22, 11);
    var q = function (pz, zl, yl, zr, yr, x) { return merge(corps(x, y || 0.925, pz - 0.12, 3), { L: pied(w, yl, zl, yl ? 18 : 0, yw), R: pied(-w, yr, zr, yr ? 18 : 0, -yw) }, B); };
    return [{ p: q(z1, z1, 0, z1, 0, 0), d: 0.6 }, { p: q(z1 - 0.03, z1, 0, m, 0.07, 0.05), d: 0.3 }, { p: q(m, z1, 0, z0, 0, 0), d: 0.3 }, { p: q(m - 0.08, m, 0.07, z0, 0, -0.05), d: 0.3 }, { p: q(z0, z0, 0, z0, 0, 0), d: 0.35, n: "debout", l: lab, k: "up" }];
  }
  var KZ = 0.13;
  flux("Le kangourou", [
    { p: deux(0, 0.12, 0.72, 0, 26, -0.1, bras(-32, null, 18, 10), KZ, 8), n: "ground", d: 0.5, l: "On reprend son élan", k: "down", fin: "fin" },
    { p: deux(0, 0.12, 0.95, 48, 12, 0.13, bras(56, null, 30, 14), KZ, 8) },
    { p: deux(0, 0.54, 0.93, 14, 10, -0.11, bras(62, null, 24, 14), KZ, 8), vol: 0.16, tuck: 0.09, elan: 26, air: { l: "Hop ! Bond en avant, pieds joints", s: "Hop" } },
    { p: deux(0, 0.54, 0.7, 0, 24, -0.09, bras(24, null, 40, 12), KZ, 8), n: "land", l: "Réception amortie", k: "down", d: 0.3 },
    { p: deux(0, 0.54, 0.735, 0, 20, -0.08, bras(18, null, 44, 12), KZ, 8), n: "tenu", l: "On se stabilise", k: "hold", d: 0.9 }
  ].concat(recule(0.54, 0.12, KZ, 8, "On se replace")));

  var sq = KineAvatar._def("Squat sauté"), SW = 0.155, SY = 12;
  if (sq) flux("Squat sauté", [
    { p: deux(0, 0.117, 0.935, 0, 0, 0, bras(4, null, 10, 11), SW, SY), n: "up", d: 0.7, l: "On se redresse", k: "up", fin: "fin" },
    { p: merge(deux(0, 0.117, 0.68, 0, 30, -0.17, bras(-34, null, 14, 12), SW, SY), { spine: [8, 0, 0], head: -20 }), n: "down", d: 0.95, l: "On descend", s: "On descend", k: "down" },
    { p: deux(0, 0.117, 0.975, 48, 1, 0.01, bras(76, null, 28, 14), SW, SY), d: 0.3 },
    { p: deux(0, 0.117, 0.955, 24, 4, 0, bras(72, null, 28, 14), SW, SY), vol: 0.17, tuck: 0.02, elan: 46, air: { l: "On saute le plus haut possible", s: "On saute" } },
    { p: merge(deux(0, 0.117, 0.72, 0, 26, -0.13, bras(28, null, 34, 12), SW, SY), { spine: [8, 0, 0], head: -18 }), n: "land", l: "Réception souple", k: "down", d: 0.3 },
    { p: merge(deux(0, 0.117, 0.735, 0, 25, -0.125, bras(24, null, 34, 12), SW, SY), { spine: [8, 0, 0], head: -17 }), d: 0.2 }
  ]);

  // Une jambe devant, une derrière ; les pieds se croisent pendant le vol
  function fente(f, y, a, l, lean) { return merge(corps(0, y, 0.04, lean || 4, 2, 0), { L: pied(0.1, 0, f > 0 ? 0.48 : -0.4, f > 0 ? l[0] : l[1]), R: pied(-0.1, 0, f > 0 ? -0.4 : 0.48, f > 0 ? l[1] : l[0]) }, bras(f > 0 ? -a : a, f > 0 ? a : -a, 78, 11)); }
  function fk(f) { return [{ p: fente(f, 0.61, 30, [0, 48], 7) }, { p: fente(f, 0.63, 30, [0, 48], 7), d: 0.18 }, { p: fente(f, 0.85, 12, [40, 62]), d: 0.24 }]; }
  var ft = "On saute et on change de jambe", fr = "Réception en fente", a1 = fk(1), a2 = fk(-1);
  a1[0] = merge(a1[0], { n: "lL", l: fr, k: "down", d: 0.28, fin: "fin" }); a2[0] = merge(a2[0], { n: "lR", l: fr, k: "down", d: 0.28 });
  flux("Fentes sautées", a1.concat([{ p: fente(-1, 0.84, -6, [14, 58]), vol: 0.17, tuck: 0.06, air: { l: ft } }], a2, [{ p: fente(1, 0.84, -6, [14, 58]), vol: 0.17, tuck: 0.06, air: { n: "air2", l: ft } }]));

  // Patineur : le bassin traverse pendant la poussée, la jambe libre passe derrière
  function pat(s, ph) {
    var o = [{ x: 0.36, y: 0.76, r: 24, sp: 16, l: 0, lx: 0.2, ly: 0.07, lz: -0.3, ll: 44 }, { x: 0.13, y: 0.9, r: 12, sp: 8, l: 40, lx: -0.2, ly: 0.12, lz: 0.02, ll: 20 }, { x: 0.15, y: 0.89, r: 14, sp: 10, l: 14, lx: -0.16, ly: 0.15, lz: -0.1, ll: 30 }][ph], q = {};
    q = merge(corps(s * o.x, o.y, ph ? -0.03 : -0.09, o.r, o.sp, -o.r * 0.5), { L: null, R: null });
    q.spine[2] = -s * [6, 0, 3][ph]; q.pelvis.r[2] = 0;
    var A = pied(s * 0.42, 0, 0.1, o.l, s * 6), B = pied(s * o.lx, o.ly, o.lz, o.ll, -s * 10); B.foot.sol = false;
    q[s > 0 ? "L" : "R"] = A; q[s > 0 ? "R" : "L"] = B; var c = { ang: [[-20, 20, 8][ph], [34, 26, 28][ph], 0, 38] }, e = { ang: [[72, 24, 44][ph], 12, 0, 42] };
    q[s > 0 ? "LA" : "RA"] = c; q[s > 0 ? "RA" : "LA"] = e; return q;
  }
  var pb = "Bond sur le côté", pr = "Réception sur une jambe";
  flux("Bonds du patineur", [
    { p: pat(1, 0), n: "l", l: pr, k: "down", d: 0.34, fin: "fin" }, { p: pat(1, 0), d: 0.12 }, { p: pat(1, 1), d: 0.34 }, { p: pat(-1, 2), vol: 0.09, tuck: 0.02, air: { n: "mid", l: pb } },
    { p: pat(-1, 0), n: "r", l: pr, k: "down", d: 0.34 }, { p: pat(-1, 0), d: 0.12 }, { p: pat(-1, 1), d: 0.34 }, { p: pat(1, 2), vol: 0.09, tuck: 0.02, air: { n: "mid2", l: pb } }
  ]);

  /* ── Un pied : saut en avant, on tient, on revient en reculant ── */
  function seul(z, y, l, lean, dz, rx, ry, rz, rl, b) { return merge(corps(0.01, y, z - 0.12 + dz, lean), { L: pied(0.08, 0, z, l), R: { foot: { at: [rx, ry, rz], yaw: 0, lift: rl, sol: ry < 0.01 } } }, b); }
  function avant(z1, touche) {
    var z0 = 0.12, O = bras(24, null, 42, 28), K = [
      { p: seul(z0, 0.8, 0, 17, -0.05, -0.1, 0.26, -0.3, 40, bras(-22, null, 34, 16)), n: touche ? "debut" : "start", fin: "fin", d: 0.35, l: "On revient", k: "up" },
      { p: seul(z0, 0.945, 48, 9, 0.1, -0.1, 0.3, 0.1, 24, bras(48, null, 40, 18)) },
      { p: seul(z1, 0.935, 16, 8, -0.1, -0.1, 0.24, z1 - 0.42, 34, bras(40, null, 36, 26)), vol: 0.1, tuck: 0.05, air: { l: touche ? "Saute vers l'avant" : "On saute vers l'avant", s: touche ? null : "On saute" } },
      { p: seul(z1, 0.79, 0, 18, -0.06, -0.1, 0.26, z1 - 0.44, 40, O), n: touche ? "pose" : "land", d: 0.28, l: touche ? "Réception sur le même pied" : "Réception sur la même jambe", k: "down" },
      { p: seul(z1, 0.82, 0, 15, -0.05, -0.1, 0.27, z1 - 0.4, 38, O), d: 0.45 },
      { p: seul(z1, 0.825, 0, 15, -0.05, -0.1, 0.27, z1 - 0.4, 38, O), n: touche ? "stable" : "tenu", d: 1.55, l: touche ? "Stabilise" : "On tient 2 secondes", s: touche ? null : "On tient, genou dans l'axe", k: "hold" }];
    if (touche) K.push({ p: seul(z1, 0.8, 0, 14, -0.03, -0.09, 0.12, z1 + 0.1, 14, O), d: 0.5 }, { p: seul(z1, 0.755, 0, 13, -0.06, -0.04, 0, z1 + 0.42, 0, O), n: "touche", d: 0.6, l: "L'autre pied touche devant", k: "down" },
      { p: seul(z1, 0.755, 0, 13, -0.06, -0.04, 0, z1 + 0.42, 0, O), d: 0.2 }, { p: seul(z1, 0.8, 0, 14, -0.03, -0.09, 0.12, z1 + 0.1, 14, O), d: 0.5 }, { p: seul(z1, 0.825, 0, 12, -0.05, -0.1, 0.16, z1 - 0.25, 26, O), n: "milieu", d: 0.45, l: "Reviens au milieu", k: "up" });
    var zr = z0 - 0.02;
    K.push({ p: merge(seul(z1, 0.9, 4, 6, -0.12, -0.1, 0, zr, 0, bras(10, null, 34, 16))), d: 0.5 }, { p: merge(seul(z1, 0.92, 24, 4, zr - z1 + 0.06, -0.1, 0, zr, 0, bras(6, null, 30, 14))), d: 0.35 });
    var m = seul((z0 + z1) / 2, 0.92, 14, 4, zr - (z0 + z1) / 2 + 0.02, -0.1, 0, zr, 0, bras(4, null, 30, 14)); m.L.foot.at[1] = 0.07; K.push({ p: m, d: 0.25 });
    K.push({ p: seul(z0, 0.925, 0, 4, 0, -0.1, 0, zr, 0, bras(2, null, 30, 14)), d: 0.25 }, { p: seul(z0, 0.9, 0, 8, 0, -0.1, 0.1, -0.06, 24, bras(-6, null, 32, 14)), d: 0.3 });
    return K;
  }
  flux("Saut sur une jambe, réception tenue", avant(0.6));
  flux("Saut sur un pied, stabilise puis touche devant", avant(0.5, true));

  /* ── Depuis la marche ── */
  // Remonter sur la marche derrière soi : un pied, la poussée, puis l'autre
  function remonte(z1, zh, lab) {
    var B = bras(10, null, 26, 13), H = 0.18, q = function (x, y, z, lean, l, r) { return merge(corps(x, y, z, lean), { L: pied(0.11, l[0], l[1], l[2] || 0, 6), R: pied(-0.11, r[0], r[1], r[2] || 0, -6) }, B); }, m = 0.12;
    return [{ p: q(0, 0.925, z1 - 0.12, 3, [0, z1], [0, z1]), d: 0.55 }, { p: q(0.05, 0.92, z1 - 0.17, 4, [0, z1], [0.07, (z1 + m) / 2, 16]), d: 0.25 }, { p: q(0, 0.92, (z1 + m) / 2 - 0.12, 4, [0, z1, 6], [0, m]), d: 0.25 },
      { p: q(-0.05, 0.92, m - 0.12, 4, [0.07, (z1 + m) / 2, 16], [0, m]), d: 0.25 }, { p: q(0.02, 0.925, m - 0.12, 5, [0, m], [0, m]), d: 0.25 }, { p: q(0.06, 0.92, m - 0.12, 8, [0, m], [0.26, 0.05, 10]), d: 0.3 },
      { p: q(0.04, 0.925, m - 0.17, 14, [0, m], [H, zh]), d: 0.3 }, { p: q(-0.05, 1.06, zh - 0.06, 14, [0.09, m, 34], [H, zh]), d: 0.4 }, { p: q(-0.04, 1.1, zh - 0.1, 5, [0.27, 0.0, 14], [H, zh]), d: 0.28 }];
  }
  function marche(name, o) {
    var zh = -0.15, z1 = 0.5, H = 0.18, K = [
      { p: merge(deux(0, zh, 0.935 + H, 0, 0, 0, bras(4, null, 10, 11), 0.11, 6, H)), n: "top", fin: "fin", d: 0.4, l: "On remonte sur la marche", k: "up" },
      { p: merge(deux(0, zh, 0.84 + H, 0, 16, -0.03, bras(-26, null, 16, 12), 0.11, 6, H)), d: 0.45 },
      { p: merge(deux(0, zh, 0.945 + H, 40, 8, 0.12, bras(44, null, 26, 13), 0.11, 6, H)) }], land;
    if (o.un) {
      land = function (y, l, lean, dz, b) { return merge(corps(0.035, y, z1 - 0.12 + dz, lean), { L: pied(0.1, 0, z1, l, 4), R: { foot: { at: [-0.12, 0.2, z1 - 0.38], yaw: -5, lift: 34, sol: false } } }, b); };
      K.push({ p: land(0.93, 18, 8, -0.07, bras(46, null, 26, 22)), vol: 0.05, tuck: 0.05, air: { l: "On saute de la marche", s: "On saute" } }, { p: land(0.77, 0, 20, -0.05, bras(46, null, 24, 28)), n: "land", d: 0.28, l: "Réception sur une jambe", s: "Réception sur une jambe, genou souple", k: "down" },
        { p: land(0.81, 0, 16, -0.05, bras(38, null, 26, 28)), d: 0.5 }, { p: land(0.812, 0, 16, -0.05, bras(38, null, 26, 28)), n: "tenu", d: 2.5, l: "On tient 3 secondes", s: "On tient, sans bouger", k: "hold" });
    } else {
      land = function (y, l, lean, dz, b) { return deux(0, z1, y, l, lean, dz, b, 0.12, 7); };
      K.push({ p: land(0.935, 20, 8, -0.06, bras(50, null, 24, 14)), vol: 0.05, tuck: 0.05, air: { l: o.rebond ? "On se laisse tomber de la marche" : "On saute de la marche", s: o.rebond ? null : "On saute" } });
      if (o.rebond) K.push({ p: land(0.79, 4, 16, -0.05, bras(26, null, 34, 12)), n: "contact", d: 0.2, l: "Contact bref au sol", s: "Contact bref", k: "down" }, { p: land(0.97, 48, 1, 0.01, bras(88, null, 28, 13)), d: 0.22 }, { p: land(0.95, 22, 4, -0.02, bras(84, null, 22, 14)), vol: 0.19, tuck: 0.02, elan: 42, air: { n: "jump", l: "Et on rebondit le plus haut possible", s: "Hop, on rebondit" } });
      K.push({ p: land(0.71, 0, 25, -0.12, bras(46, null, 24, 12)), n: "land", d: 0.3, l: o.rebond ? "Réception souple" : "Réception, genoux souples", s: o.rebond ? null : "Réception, genoux dans l'axe", k: "down" }, { p: land(0.75, 0, 21, -0.1, bras(40, null, 26, 12)), d: 0.45 },
        { p: land(0.752, 0, 21, -0.1, bras(40, null, 26, 12)), n: "tenu", d: o.rebond ? 0.9 : 1.55, l: o.rebond ? "Réception tenue" : "On tient 2 secondes", s: o.rebond ? null : "On tient, sans bruit", k: "hold" });
    }
    flux(name, K.concat(remonte(z1, zh)));
  }
  marche("Réception de saut stabilisée", {}); marche("Réception sur une jambe depuis la marche", { un: 1 }); marche("Saut en contrebas puis rebond (drop jump)", { rebond: 1 });

  cadre("Réception de saut stabilisée", { dist: 5.3, ty: 0.95, tz: 0.12 }); cadre("Réception sur une jambe depuis la marche", { dist: 5.3, ty: 0.95, tz: 0.12 }); cadre("Fentes sautées", { dist: 4.9, ty: 0.85 });

  /* ── Exercices déjà bien dessinés : mêmes poses, sans arrêt aux positions de passage ── */
  function fluide(name, chg) {
    var d = KineAvatar._def(name); if (!d) return; var S = d.steps, seen = {}, K = [{ p: copy(d.poses[d.start]), n: d.start, fin: "fin" }];
    S.forEach(function (s, i) { var q = { p: copy(d.poses[s.pose]), d: s.dur, l: s.label, s: s.say, k: s.kind, n: s.pose }; if (seen[q.n] || q.n === d.start) q.n += i; seen[q.n] = 1; if (i === S.length - 1) { K[0].d = q.d; K[0].l = q.l; K[0].s = q.s; K[0].k = q.k; } else K.push(q); });
    flux(name, chg ? chg(K) : K);
  }
  fluide("Le cow-boy au lasso");
  fluide("Ballon contre le mur, sur un pied", function (K) { K[1].d = 0.34; K[2].d = 0.3; K[3].d = 0.3; K[1].brut = 0; return K; });
  fluide("Petits pas de boxeur", function (K) {   // le pied qui avance se lève, le bassin ne s'arrête jamais
    var o = []; K.forEach(function (k, i) {
      if (i) { o.push(entre(K[i - 1], k)); } o.push(i ? merge(k, { d: 0.14 }) : k);
    }); o.push(entre(K[K.length - 1], K[0])); o[0].d = 0.14; return o;
    function entre(a, b) { var m = copy(a.p); ["pelvis"].forEach(function () { m.pelvis.p = a.p.pelvis.p.map(function (v, j) { return (v + b.p.pelvis.p[j]) / 2 + (j === 1 ? 0.018 : 0); }); });
      ["LA", "RA"].forEach(function (s) { m[s].hand.at = a.p[s].hand.at.map(function (v, j) { return (v + b.p[s].hand.at[j]) / 2 + (j === 1 ? 0.01 : 0); }); });
      ["L", "R"].forEach(function (s) { var A = a.p[s].foot, B = b.p[s].foot; if (Math.abs(A.at[2] - B.at[2]) > 0.01) { m[s].foot.at = [A.at[0], 0.045, (A.at[2] + B.at[2]) / 2]; m[s].foot.lift = A.lift + 6; } }); return { p: m, d: 0.14 }; }
  });
  fluide("Pompes plyométriques", function (K) {
    var up = K[0], down = K[1], air = K[2], bas = K[3], T = { p: copy(up.p), d: 0.24, brut: 1 };
    T.p.pelvis = { p: [0, 0.425, 0.97], r: [70.8, 0, 0] }; air.d = 0.16; bas.d = 0.3;
    return [up, down, T, air, { p: copy(T.p), d: 0.16, brut: 1 }, bas];
  });
})();
