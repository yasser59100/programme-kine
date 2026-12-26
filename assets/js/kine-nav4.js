/* KinéForce · navigation patient à 4 onglets (maquette M4 validée par Yasser le 19/12) :
   Aujourd'hui, Mes exercices, Progrès, Mon kiné. Le bouton central « Ma séance » disparaît :
   composer sa séance se fait depuis Mes exercices (onglet Ma séance). Le patient de l'hôpital garde sa barre. */
(function () {
  function $(id) { return document.getElementById(id); }
  function label(b, t) { var s = b && b.querySelectorAll("span"); if (s && s.length) s[s.length - 1].textContent = t; }
  function apply() {
    if (document.body.classList.contains("kf-hosp") || document.body.classList.contains("kf-kine")) return;
    var g = $("bn-guide"), m = $("bn-mes");
    if (!g || !m) return;
    var t = g.textContent.trim();
    if (t !== "Exercices" && t !== "Mes exercices") return;   // barre du patient relié au cabinet : réglée ailleurs
    label(g, "Mes exercices");
    m.style.display = "none";
    if (typeof pageMap !== "undefined") pageMap.mes = "bn-guide";   // en composant, on reste dans Mes exercices
  }
  function boot() { apply(); setTimeout(apply, 1500); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.addEventListener("load", boot);
  window.KineNav4 = { apply: apply };
})();

/* Aperçu de séance (maquette M2 validée) : remplace la feuille d'aperçu. Yass montre la séance en boucle,
   durée par bloc, dosage en mots simples ; « Commencer » ou « Reprendre » si la séance a été interrompue. */
(function () {
  var host = null, cur = null;
  function close() { if (cur) { try { cur.destroy && cur.destroy(); } catch (e) {} cur = null; } if (host) { host.remove(); host = null; } document.body.style.overflow = ""; }
  function open(id) {
    if (!window.KineApercu || typeof SEQ_DAYS === "undefined" || !SEQ_DAYS[id]) return false;
    close();
    var data; try { data = KineApercu.day(id); } catch (e) { return false; }
    var p = window.KineEtat && KineEtat.pending(); if (p && p.d === id) data.resume = p.ex + 1;
    host = document.createElement("div"); host.id = "ka2-apercu-host"; host.setAttribute("role", "dialog"); host.setAttribute("aria-modal", "true");
    if (window.KineDecor) KineDecor.poser(host, SEQ_DAYS[id].label);
    document.body.appendChild(host); document.body.style.overflow = "hidden";
    var opener = document.activeElement;
    function back() {
      close();
      if (opener && opener.isConnected) opener.focus({preventScroll:true});
    }
    host.setAttribute("aria-label","Aperçu de séance");
    cur = KineApercu.mount(host, data, {
      start: function () { var r = data.resume && window.KineEtat; close(); if (r) KineEtat.reprendre(); else launchSeq(id); },
      back: back,
      detail: function (item) { close(); if (window.openExplain) openExplain(id, item && item.index); }
    });
    var first = host.querySelector(".ka2-back"), last = host.querySelector(".ka2-begin");
    host.addEventListener("keydown",function(e) {
      if (e.key==="Escape") { e.preventDefault(); e.stopPropagation(); back(); return; }
      if (e.key!=="Tab") return;
      if (e.shiftKey && e.target===first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && e.target===last) { e.preventDefault(); first.focus(); }
    });
    first.focus({preventScroll:true});
    return true;
  }
  function install() {
    var base = window.openPreview;
    if (!base || base.__m2) return;
    window.openPreview = function (id) { if (!open(id)) return base.apply(this, arguments); };
    window.openPreview.__m2 = true;
  }
  window.addEventListener("load", function () { install(); setTimeout(install, 1000); });
  window.KineApercuPont = { open: open, close: close };
})();
