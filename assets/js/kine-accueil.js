/* Accueil patient. Insérer le HTML de KineAccueil.render(KineEtat.accueil()). */
(function () {
  "use strict";
  if (window.KineAccueil) return;
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return {"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[c];
    });
  }
  function valid(v) { return Number.isInteger(v) && v >= 0 && v <= 10; }
  function setDouleur(v) {
    if (!valid(v)) return false;
    try {
      var d = new Date(), key = [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
      var map = JSON.parse(localStorage.getItem("kf-checkin") || "{}");
      if (!map || typeof map !== "object" || Array.isArray(map)) return false;
      var entry = map[key] || {};
      if (typeof entry !== "object" || Array.isArray(entry)) return false;
      entry.pain = v;
      if (!v) entry.zones = [];
      entry.at = d.getTime();
      map[key] = entry;
      localStorage.setItem("kf-checkin", JSON.stringify(map));
      return true;
    } catch (e) { return false; }
  }
  function week(e) {
    var labels = {fait:"Séance faite", prevu:"Séance prévue", passe:"Jour passé", repos:"Repos", auj:"Aujourd’hui"};
    var days = (e.semaine || []).map(function (d) {
      var s = Object.prototype.hasOwnProperty.call(labels,d.statut) ? d.statut : "passe";
      var today = d.auj || s === "auj";
      if(e.type==="cycle" && s!=="fait") s=today?"auj":"neutre";
      return '<li class="ka2-'+s+'"'+(today?' aria-current="date"':'')+'>'+esc(d.j)+
        '<span class="ka2-day">'+esc(d.date)+'</span><span class="'+(s==="repos"?"ka2-rest":"ka2-sr")+'">'+(labels[s] || "")+'</span></li>';
    }).join("");
    var n = e.faites || 0, total = e.type==="cycle" ? 0 : (e.prevues || 0);
    return '<div class="ka2-week"><strong>Cette semaine</strong>'+
      (total>0 && n>=total?'<span class="ka2-achieved">Objectif atteint</span>':'')+'<p>'+esc(n)+' séance'+(n>1?'s':'')+
      (total?' sur '+esc(total)+' prévue'+(total>1?'s':''):' réalisée'+(n>1?'s':''))+'</p><ol>'+days+'</ol></div>';
  }
  function play(el) {
    if(!el.isConnected || !el.naturalWidth || matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    var splash=document.getElementById("kf-splash");
    if(splash && splash.offsetHeight && !splash.classList.contains("out")){
      setTimeout(function(){play(el);},160);return;
    }
    el.closest(".ka2-gesture").classList.add("ka2-playing");
  }
  document.addEventListener("load",function(event){
    if(event.target.matches && event.target.matches("img.ka2-strip"))play(event.target);
  },true);
  function gesture(e,image) {
    var hour=new Date().getHours();
    var g=e.fait?"joie":image==="bravo"?"pouce":
      e.type==="repos"?"etire":hour<12?"salut":hour<18?"biceps":"pouce";
    var frames={salut:[12,239],joie:[13,244],etire:[12,244],pouce:[10,247],biceps:[10,245]}[g];
    return '<span class="ka2-gesture" aria-hidden="true" style="--frames:'+frames[0]+';--frame-width:'+frames[1]+'">'+
      '<img alt="" src="assets/lumiere/yass-'+image+'.webp">'+
      '<span class="ka2-window"><img class="ka2-strip" alt="" src="assets/lumiere/yass-anim/'+g+'.webp"></span></span>';
  }
  function render(e) {
    var r = e.reprise || {}, next = e.prochaine, title = e.titre, text, tag, action, kind=e.type;
    var image="salut", note=e.prescritPar ? "Séance prescrite par "+e.prescritPar : "";
    switch (kind) {
      case "reprendre":
        tag="En pause"; action="Reprendre"; note="Tu reprends au dernier exercice en cours.";
        text=["Exercice "+r.ex+" sur "+(r.total || e.nbEx),r.nom,r.cote,r.reste]; break;
      case "bilan":
        tag="Après la séance"; title=title || "Mon bilan"; action="Compléter mon bilan"; image="bravo";
        text=["Comment ça s’est passé ?","Note ton effort et ta douleur."]; note=""; break;
      case "cycle":
        tag="4 semaines"; title="Cycle terminé"; image="bravo";
        action="Voir mes progrès"; note="";
        text=[e.fait?"Ta séance du jour est faite.":"", "Vois la suite avec ton kiné."]; break;
      case "repos":
        tag=e.fait?"Séance terminée":"Repos prévu"; title=e.fait?"Bravo !":"Récupération";
        if (e.fait) image="bravo";
        action="Voir le programme"; note=e.fait?"":"Le repos fait partie du programme";
        text=[e.fait?"Ta séance du jour est faite.":"Pas de séance aujourd’hui.",next && (next.dans===1?"Demain":"Dans "+next.dans+" jours")+" · "+next.titre]; break;
      default:
        kind="seance"; tag="Séance du jour"; action="Voir ma séance";
        text=[[e.duree,e.nbEx && e.nbEx+" exercice"+(e.nbEx>1?"s":"")].filter(Boolean).join(" · "),
          Array.isArray(e.materiel)?e.materiel.join(", "):e.materiel];
    }
    var pain=valid(e.douleur)?e.douleur:null, value=pain===null?"Pas encore notée":pain+" / 10";
    return '<div class="ka2-home" data-kind="'+kind+'" data-jour="'+esc(e.jour)+'">'+
      '<div class="ka2-card"><div class="ka2-hero"><span>'+tag+'</span><h2>'+esc(title || "Ma séance")+'</h2><p>'+
      text.filter(Boolean).map(esc).join("<br>")+'</p>'+gesture(e,image)+'</div>'+
      '<div class="ka2-body"><label class="ka2-pain"><span>Douleur ce matin <b>'+value+'</b></span>'+
      '<input type="range" min="0" max="10" step="1" aria-label="Douleur ce matin" aria-valuetext="'+value+
      '" data-empty="'+(pain===null)+'" value="'+(pain || 0)+'" style="--ka2-v:'+((pain || 0)*10)+'%">'+
      '<span aria-hidden="true">Aucune <span>Maximale</span></span></label>'+
      '<button class="ka2-action" type="button">'+action+'<span aria-hidden="true"> →</span></button>'+
      (note?'<small>'+esc(note)+'</small>':'')+'<div role="status"></div></div></div>'+week(e)+'</div>';
  }
  function update(input,save) {
    var root=input.closest(".ka2-home"), v=Number(input.value), value=v+" / 10";
    input.dataset.empty="false";
    input.setAttribute("aria-valuetext",value);
    input.style.setProperty("--ka2-v",v*10+"%");
    root.querySelector(".ka2-pain b").textContent=value;
    // patient relié au cabinet : on passe par l'enregistrement existant, qui envoie aussi la douleur au kiné et affiche le conseil
    if (save && window.KineCabPatient && KineCabPatient.isCab && KineCabPatient.isCab()) { KineCabPatient.pain(v); return; }
    if (save) root.querySelector('[role="status"]').textContent=setDouleur(v)?"":"Douleur non enregistrée. Réessaie.";
  }
  document.addEventListener("input",function(e){ if(e.target.matches(".ka2-pain input")) update(e.target,false); });
  document.addEventListener("change",function(e){ if(e.target.matches(".ka2-pain input")) update(e.target,true); });
  document.addEventListener("click",function(e){
    if (e.target.matches('.ka2-pain input[data-empty="true"]')) return update(e.target,true);
    var btn=e.target.closest(".ka2-action");
    if (!btn) return;
    var root=btn.closest(".ka2-home"), kind=root.dataset.kind;
    if (kind==="seance" && root.dataset.jour==="kine" && window.KineCompose) return KineCompose.start("kine");   // séance envoyée par le kiné
    if (kind==="seance" && window.openPreview) return window.openPreview(root.dataset.jour);
    if (kind==="reprendre" && window.KineEtat && KineEtat.reprendre && KineEtat.reprendre() !== false) return;
    if (kind==="cycle" && window.showPage) return window.showPage("suivi");
    if (kind==="repos" && window.showPage) return window.showPage("guide");
    if (kind==="bilan" && !root.dispatchEvent(new CustomEvent("ka2-bilan",{bubbles:true,cancelable:true}))) return;
    root.querySelector('[role="status"]').textContent="Cette action n’est pas encore disponible.";
  });
  document.addEventListener("keydown",function(e){
    if(e.key==="Home" && e.target.matches('.ka2-pain input[data-empty="true"]')) {
      e.target.value=0; update(e.target,true);
    }
  });
  window.KineAccueil={render:render,setDouleur:setDouleur};
})();
