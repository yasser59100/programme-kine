(function(){
  "use strict";
  var tabs = [
    ["home","Aujourd’hui","M3 10L12 3 21 10V21H15V14H9V21H3Z"],
    ["guide","Mes exercices","M12 6Q6 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q18 3 12 6V20"],
    ["suivi","Progrès","M4 20V13M11 20V4M18 20V9"],
    ["monkine","Mon kiné","M4 21Q4 14 12 14T20 21M12 11a4 4 0 1 0 0-8 4 4 0 1 0 0 8"]
  ];
  function mount(host,active,onSelect,sub) {
    var nav=document.createElement("nav"), controls=[];
    nav.className=sub?"ka2-tabs":"ka2-nav";
    nav.setAttribute("aria-label",sub?"Mes exercices":"Navigation patient");
    function select(id) {
      if (!sub && id==="mes") id="guide";
      controls.forEach(function (b){
        if (b.dataset.page===id) b.setAttribute("aria-current",sub?"true":"page");
        else b.removeAttribute("aria-current");
      });
    }
    (sub || tabs).forEach(function(tab){
      var b=document.createElement("button");
      b.type="button"; b.dataset.page=tab[0];
      if (!sub) b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+tab[2]+'"/></svg>';
      b.appendChild(document.createTextNode(tab[1]));
      b.addEventListener("click",function(){if (onSelect(tab[0])!==false) select(tab[0]);});
      controls.push(b);nav.appendChild(b);
    });
    select(active);host.appendChild(nav);
    return {select:select,destroy:function(){nav.remove();}};
  }
  function exercises(host,active,onSelect) {
    return mount(host,active,onSelect,[["programme","Programme"],["bibliotheque","Bibliothèque"],["composer","Composer"]]);
  }
  // Une position par jour. Une mesure absente interrompt la ligne.
  function pain(host,days) {
    var root=document.createElement("figure"), caption=document.createElement("figcaption");
    var ns="http://www.w3.org/2000/svg", svg=document.createElementNS(ns,"svg");
    root.className="ka2-painplot";caption.textContent="Douleur du matin";
    svg.setAttribute("viewBox","0 0 320 132");svg.setAttribute("aria-hidden","true");
    function shape(tag,attrs,label) {
      var el=document.createElementNS(ns,tag);
      Object.keys(attrs).forEach(function(k){el.setAttribute(k,attrs[k]);});
      if (label!=null) el.textContent=label;
      svg.appendChild(el);
    }
    [0,5,10].forEach(function(n){
      var y=108-n*9.5;
      shape("line",{x1:25,x2:310,y1:y,y2:y,stroke:"#dae1f0"});
      shape("text",{x:1,y:y+4},n);
    });
    var prev=null,missing=[],entries=[];
    var daily=days.length===7;
    if(daily) svg.setAttribute("viewBox","0 0 320 165");
    days.forEach(function(d,i){
      var x=32+268*i/Math.max(1,days.length-1);
      if (i%Math.max(1,Math.ceil(days.length/7))===0) shape("text",{x:x,y:127,"text-anchor":"middle"},d.j);
      var ok=Number.isFinite(d.pain)&&d.pain>=0&&d.pain<=10;
      entries.push([d.date,ok?d.pain+" sur 10":"Non renseignée"]);
      if(daily) shape("text",{x:x,y:155,"text-anchor":"middle",class:ok?"ka2-score":"ka2-gap"},ok?d.pain:"—");
      if (!ok) {missing.push(d.date);prev=null;return;}
      var y=108-9.5*d.pain;
      if (prev) shape("line",{x1:prev.x,y1:prev.y,x2:x,y2:y,stroke:"#3948c9","stroke-width":3});
      shape("circle",{cx:x,cy:y,r:4,fill:"#3948c9"});prev={x:x,y:y};
    });
    root.append(caption,svg);
    var info=document.createElement("p");
    info.textContent=!days.length?"Aucune mesure":missing.length?"Non renseignée · "+missing.join(", "):"Toutes les mesures sont renseignées";
    root.appendChild(info);
    if (days.length) {
      var details=document.createElement("details"), summary=document.createElement("summary");
      summary.textContent="Voir les valeurs";
      var list=document.createElement("dl");
      entries.forEach(function(pair){
        var date=document.createElement("dt"),value=document.createElement("dd");
        date.textContent=pair[0];
        value.textContent=pair[1];
        list.append(date,value);
      });
      details.append(summary,list);
      root.appendChild(details);
    }
    host.appendChild(root);return root;
  }
  window.KineNavigation={mount:mount,exercises:exercises,pain:pain};
})();
