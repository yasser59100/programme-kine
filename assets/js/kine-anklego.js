/* ═══════════ KinéForce — score Ankle-GO (Picot et coll.), rempli par le kiné pendant le bilan ═══════════
   Barème sur 25 points publié en accès libre : tableau 1 de PMC12360251. Les questionnaires (FAAM, ALR-RSI) ne sont pas
   reproduits ici : on reporte seulement leur résultat en pourcentage. */
window.KineAnkleGo = (function () {
  "use strict";
  var V = {}, use = null, focus = null;
  function n(k) { var x = V[k]; return x == null || x === "" || !isFinite(x) ? null : +x; }
  function pal(x, a, b) { return x < a ? 0 : x <= b ? 1 : 2; }
  // Portées du test en étoile, en % de la longueur de jambe
  function sebt() {
    var L = n("L"), a = n("ant"), m = n("pm"), l = n("pl"); if (!L || a == null || m == null || l == null) return null;
    var A = a / L * 100, M = m / L * 100, P = l / L * 100; return { c: (A + M + P) / 3, a: A, m: M };
  }
  function parts() {
    var s = sebt(), f = function (k) { return V[k] ? 1 : 0; }, sh = n("sht"), f8 = n("f8"), av = n("avq"), sp = n("spo"), rs = n("rsi");
    return [
      { k: "sls", l: "Équilibre sur un pied", max: 3, p: V.err == null ? null : 2 - V.err + f("pSls") },
      { k: "sebt", l: "Test en étoile", max: 7, p: s ? pal(s.c, 90, 95) * 2 + (s.a > 60 ? 1 : 0) + (s.m > 90 ? 1 : 0) + f("pSebt") : null },
      { k: "sht", l: "Side hop", max: 5, p: sh == null ? null : (sh > 13 ? 0 : sh >= 10 ? 2 : 4) + f("pSht") },
      { k: "f8", l: "Saut en huit", max: 3, p: f8 == null ? null : (f8 > 18 ? 0 : f8 >= 13 ? 1 : 2) + f("pF8") },
      { k: "avq", l: "FAAM, vie quotidienne", max: 2, p: av == null ? null : pal(av, 90, 95) },
      { k: "spo", l: "FAAM, sport", max: 2, p: sp == null ? null : pal(sp, 80, 95) },
      { k: "rsi", l: "ALR-RSI", max: 3, p: rs == null ? null : rs < 55 ? 0 : rs <= 63 ? 1 : rs <= 76 ? 2 : 3 }
    ];
  }
  function total() { var P = parts(), t = 0, miss = 0; P.forEach(function (x) { if (x.p == null) miss++; else t += x.p; }); return { t: t, miss: miss, P: P }; }
  function avis(t) {
    if (t >= 12) return "Au-dessus de 11 : le repère repris par la HAS (2025) pour la reprise du sport est atteint. À croiser avec l'absence de douleur à la marche et à l'effort, et l'envie de reprendre.";
    if (t < 8) return "En dessous de 8 : à deux mois d'une entorse, ce résultat était associé à plus de récidives dans les deux ans (Picot 2024, 54 patients).";
    return "Entre 8 et 11 : le repère de reprise du sport n'est pas encore atteint. Regarde quels tests font perdre des points.";
  }
  function num(k, l, u) { return "<label class='kag-f'><span>" + l + "</span><i><input class='kcb-num' inputmode='decimal' data-k='" + k + "' value='" + (V[k] == null ? "" : String(V[k]).replace(".", ",")) + "' oninput='KineAnkleGo.num(this)' aria-label='" + l.replace(/'/g, "&#39;") + "'><b>" + u + "</b></i></label>"; }
  function peur(k) { return "<div class='kf-chips kag-p'><button type='button' class='" + (V[k] ? "sel" : "") + "' aria-pressed='" + !!V[k] + "' onclick='KineAnkleGo.peur(this,\"" + k + "\")'>Sans appréhension ni sensation d'instabilité</button></div>"; }
  function bloc(k, t, how, body) { return "<section class='kag-b'><div class='kcb-mh'><span>" + t + "</span><em id='kag-" + k + "'></em></div><p>" + how + "</p>" + body + "</section>"; }
  function live() {
    var r = total(), box = document.getElementById("kag-tot"), ok = document.getElementById("kag-ok"); if (!box) return;
    r.P.forEach(function (x) { var e = document.getElementById("kag-" + x.k); if (e) e.textContent = (x.p == null ? "–" : x.p) + " / " + x.max; });
    box.innerHTML = "<b>" + r.t + "<small> / 25</small></b><span>" + (r.miss ? "Il manque " + r.miss + (r.miss > 1 ? " résultats" : " résultat") + " pour avoir le score." : avis(r.t)) + "</span>";
    ok.disabled = !!r.miss;
  }
  function open(o) {
    V = {}; use = o.use; for (var k in o.pre || {}) if (o.pre[k] != null) V[k] = o.pre[k];
    var el = document.getElementById("kag-ov"); if (!el) { el = document.createElement("div"); el.id = "kag-ov"; el.className = "kcb-incl-ov"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Score Ankle-GO"); document.body.appendChild(el); }
    focus = document.activeElement; el.onclick = function (e) { if (e.target === el) close(); }; el.onkeydown = function (e) { if (e.key === "Escape") close(); };
    el.innerHTML = "<div class='kcb-incl-card kcb-qcard'><div class='kcb-mh'><span>Score Ankle-GO</span><button class='kf-back' onclick='KineAnkleGo.close()' aria-label='Fermer'>×</button></div>" +
      "<p class='kf-sub'>Côté atteint, pieds nus. Quatre tests et trois résultats de questionnaires, pour décider de la reprise du sport chez l'adulte.</p>" +
      bloc("sls", "Équilibre sur un pied", "20 secondes yeux fermés, mains sur les hanches, sol dur. Compte les erreurs : main qui quitte la hanche, œil ouvert, pied qui se décolle, cuisse qui s'écarte de plus de 30°, position perdue plus de 5 secondes.",
        "<div class='kf-chips kag-e'>" + ["Aucune erreur", "1 à 3 erreurs", "Plus de 3"].map(function (t, i) { return "<button type='button' class='" + (V.err === i ? "sel" : "") + "' onclick='KineAnkleGo.err(this," + i + ")'>" + t + "</button>"; }).join("") + "</div>" + peur("pSls")) +
      bloc("sebt", "Test en étoile modifié", "Moyenne de 3 essais dans chaque direction, après 4 essais d'apprentissage. Longueur de jambe : de l'épine iliaque antéro-supérieure à la malléole interne.",
        "<div class='kag-g'>" + num("L", "Longueur de jambe", "cm") + num("ant", "Vers l'avant", "cm") + num("pm", "Arrière, côté interne", "cm") + num("pl", "Arrière, côté externe", "cm") + "</div>" + peur("pSebt")) +
      bloc("sht", "Side hop", "Sauts latéraux sur un pied par-dessus deux lignes écartées de 30 cm, le plus vite possible, comme dans le bilan.", "<div class='kag-g'>" + num("sht", "Temps", "s") + "</div>" + peur("pSht")) +
      bloc("f8", "Saut en huit", "À cloche-pied autour de deux plots écartés de 5 mètres, deux tours à la suite, le plus vite possible.", "<div class='kag-g'>" + num("f8", "Temps", "s") + "</div>" + peur("pF8")) +
      "<section class='kag-b'><div class='kcb-mh'><span>Questionnaires</span></div><p>Reporte les résultats en pourcentage.</p><div class='kag-g'>" + num("avq", "FAAM, vie quotidienne", "%") + num("spo", "FAAM, sport", "%") + num("rsi", "ALR-RSI", "%") + "</div></section>" +
      "<div class='kag-t' id='kag-tot' aria-live='polite'></div><button class='seq-btn-main' id='kag-ok' onclick='KineAnkleGo.use()'>Mettre dans le bilan</button>" +
      "<p class='kf-sub'>Barème : Picot et coll. Recommandé par la HAS en 2025 pour la reprise du sport chez l'adulte (grade B).</p></div>";
    el.classList.add("open"); live(); var b = el.querySelector(".kf-back"); if (b) b.focus();
  }
  function close() { var el = document.getElementById("kag-ov"); if (el) el.classList.remove("open"); if (focus && focus.focus) focus.focus(); }
  return {
    open: open, close: close, total: total, avis: avis, _set: function (v) { V = v; },
    num: function (e) { var v = e.value.trim().replace(",", "."); V[e.getAttribute("data-k")] = v === "" || !isFinite(+v) ? null : +v; live(); },
    err: function (b, i) { V.err = i; [].forEach.call(b.parentNode.children, function (x) { x.classList.toggle("sel", x === b); }); live(); },
    peur: function (b, k) { V[k] = !V[k]; b.classList.toggle("sel", V[k]); b.setAttribute("aria-pressed", V[k]); live(); },
    use: function () { var r = total(); if (r.miss) return; if (use) use(r.t); close(); }
  };
})();
