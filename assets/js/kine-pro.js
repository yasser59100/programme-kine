(function(){
"use strict";
function el(parent,tag,text,cls){
  const node=document.createElement(tag);
  if(cls) node.className="ka2-"+cls;
  if(text!=null) node.textContent=text;
  parent.append(node);
  return node;
}
function btn(parent,label,fn,cls,active){
  const b=el(parent,"button",label,cls);
  b.type="button";
  b.onclick=fn;
  if(active!=null) b.setAttribute("aria-pressed",active);
  return b;
}
function screen(host,title){
  host.replaceChildren();
  const root=el(host,"section",null,"pro");
  const main=el(root,"div",null,"body");
  const heading=el(main,"h2",title);
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
  return [main,el(root,"div",null,"foot")];
}
function input(parent,label,value,fn,type="text"){
  const field=el(parent,"input");
  field.type=type;
  field.placeholder=label;
  field.setAttribute("aria-label",label);
  field.value=value??"";
  field.oninput=()=>fn(field.value);
  return field;
}
function patient(p){
  return [p.age!=null?p.age+" ans":"",p.group,p.condition].filter(Boolean).join(" · ");
}
function dashboard(host,data,action){
  const states=["À revoir","Suivi à vérifier","Pas de nouvelles","Suit son programme"];
  let group="Tous",search="",page=0,tab=0,selected;
  const pages=["Aujourd’hui","Patients","Bibliothèque","Réglages"];
  const rank=p=>states.includes(p.status)?states.indexOf(p.status):2;
  function render(){
    const [main,foot]=screen(host,selected?selected.name:pages[page]);
    if(selected){
      const p=selected;
      main.prepend(btn(main,"‹ Patients",()=>{selected=null;page=1;render()},"back"));
      el(main,"p",patient(p));
      el(main,"strong",p.stage);
      if(p.total>0){
        const bar=el(main,"progress");
        bar.max=p.total;bar.value=p.step;bar.setAttribute("aria-label","Étape du programme");
      }
      const box=el(main,"div",null,"card");
      badge(box,p);
      el(box,"h3",p.reason);
      if(p.action) btn(box,p.action,()=>action("review",p.id),"primary");
      if(p.reminder) btn(box,"Reporter le rappel",()=>action("defer",p.id));
      const tabs=el(main,"div",null,"row");
      ["Suivi","Programme","Bilans"].forEach((label,i)=>btn(tabs,label,()=>{tab=i;render()},null,i===tab));
      const rows=[p.follow,p.program,p.reports][tab]||[];
      if(!rows.length) el(main,"p","Aucune donnée");
      rows.forEach(r=>btn(main,r.title+" · "+r.detail,()=>action("open",p.id,r.id),"card"));
      if(tab) btn(main,tab===1?"Composer la séance":"Nouveau bilan",()=>action(tab===1?"compose":"assess",p.id),"primary");
      return;
    }
    function badge(box,p){
      el(box,"strong",p.status||"Statut indisponible","state"+(states.includes(p.status)?rank(p):4));
      el(box,"small",p.date);
    }
    function row(box,p,task){
      const card=el(box,"div",null,"card");
      badge(card,p);
      const who=el(card,"div",null,"who");
      el(who,"i",String(p.name||"?").replace(/[^A-Za-zÀ-ÿ ]/g," ").trim().split(/\s+/).slice(0,2).map(w=>w.charAt(0).toUpperCase()).join("")||"?","av"+(states.includes(p.status)?rank(p):4));
      el(who,"h3",p.name);
      el(card,"div",p.reason);
      btn(card,task?p.action:"Ouvrir la fiche",()=>{
        if(task) return action("task",p.patientId,p.id);
        selected=p;tab=0;render();
      });
    }
    if(!page){
      el(main,"p",data.date);
      data.tasks.forEach(t=>row(main,t,true));
      if(!data.tasks.length) el(main,"p","Rien à traiter aujourd’hui");
      btn(main,"Voir tous les patients",()=>{page=1;render()},"card");
    }else{
      btn(main,"‹ Aujourd’hui",()=>{page=0;render()},"back");
      input(main,"Rechercher un patient",search,v=>{search=v;list()},"search");
      const filters=el(main,"div",null,"row");
      ["Tous","Cabinet","Hôpital"].forEach(g=>btn(filters,g,()=>{group=g;render()},null,group===g));
      el(main,"h3","Suivi par priorité");
      const results=el(main,"div");
      function list(){
        results.replaceChildren();
        const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
        data.patients.filter(p=>(group==="Tous"||p.group===group)&&norm(p.name).includes(norm(search.trim())))
          .sort((a,b)=>rank(a)-rank(b)).forEach(p=>row(results,p,false));
        if(!results.children.length) el(results,"p","Aucun patient trouvé");
      }
      list();
    }
    pages.forEach((s,i)=>btn(foot,s,()=>{if(i>1)return action(i===2?"library":"settings");page=i;render()},null,i===page));
  }
  render();
}
function submit(foot,label,fn){
  const b=btn(foot,label,async()=>{
    const root=b.closest(".ka2-pro"); root.inert=true; b.disabled=true;
    try{await fn()}catch(err){
      root.inert=false; b.disabled=false;
      b.textContent="Échec · Réessayer";
    }
  },"primary");
  return b;
}
function assessment(host,p,d,api){
  let i=d.index||0,side=d.side||"right";
  const sides={left:"Gauche",right:"Droite"};
  function render(){
    const m=d.measures[i];
    const [main,foot]=screen(host,m?m.name:"Résumé du bilan");
    el(main,"p",p.name+" · "+patient(p));
    if(!m){
      d.measures.forEach((x,j)=>{
        const card=btn(main,x.name,()=>{i=j;render()},"card");
        for(const k in sides) el(card,"div",sides[k]+" · "+(x[k]==null?"Non mesuré":x[k]+" "+x.unit));
        if(x.goal)el(card,"small",x.goal);
      });
      el(main,"p","L’étape du programme reste inchangée.");
      btn(foot,"Retour",()=>{i--;render()});
      submit(foot,"Enregistrer le bilan",()=>api.save(p.id,structuredClone(d)));
      return;
    }
    btn(main,"Quitter le brouillon",()=>api.back());
    el(main,"p","Mesure "+(i+1)+" sur "+d.measures.length+" · "+m.unit);
    const pair=el(main,"div",null,"row"),buttons={};
    for(const k in sides)buttons[k]=btn(pair,sides[k],()=>{side=k;render()},null,k===side);
    let raw=String(m[side]??""),fresh=true;
    const hint=el(main,"p");
    hint.setAttribute("aria-live","polite");
    function refresh(){
      for(const k in sides)buttons[k].textContent=sides[k]+" · "+(k===side&&raw?raw.replace(".",",")+" "+m.unit:m[k]==null?"—":m[k]+" "+m.unit);
      hint.textContent=m[side]==null?"Mesure non renseignée":m.goal||"Mesure saisie";
    }
    const pad=el(main,"div",null,"pad");
    function key(s){
      if(s==="Non mesuré")raw="";
      else if(s==="Effacer")raw=raw.slice(0,-1);
      else{
        if(fresh)raw="";
        if(s===","){if(raw.includes("."))return;raw=(raw||"0")+"."}
        else if(raw.length<9)raw+=s;
      }
      fresh=false;
      m[side]=raw===""?null:Number(raw);
      d.index=i;d.side=side;
      refresh();api.draft(p.id,structuredClone(d));
    }
    refresh();
    "123456789,0".split("").concat("Effacer").forEach(s=>btn(pad,s,()=>key(s)));
    btn(main,"Non mesuré",()=>key("Non mesuré"));
    btn(foot,"Précédent",()=>{i--;render()}).disabled=i===0;
    btn(foot,"Suivant",()=>{i++;render()},"primary");
  }
  render();
}

function composer(host,p,initial,api){
  const d=structuredClone(initial);
  function payload(){return structuredClone(d)}
  function edit(scroll=0){
    const [main,foot]=screen(host,"Composer la séance");
    btn(main,"Retour",()=>api.back());
    el(main,"p",p.name+" · "+d.items.length+" exercices");
    function counter(parent,obj,key,label){
      const line=el(parent,"div",null,"row");
      const n=el(line,"strong",label+" · "+obj[key]);
      for(const delta of [-1,1]){
        const b=btn(line,delta<0?"−":"+",()=>{
          obj[key]=Math.max(1,obj[key]+delta);
          n.textContent=label+" · "+obj[key];
        });
        b.setAttribute("aria-label",(delta<0?"Réduire ":"Augmenter ")+label);
      }
    }
    counter(main,d,"rounds","Tours");
    const models=el(main,"details");
    el(models,"summary","Modèles");
    api.templates.forEach(t=>btn(models,"Ajouter "+t.name,()=>{d.items.push(...structuredClone(t.items));edit(main.scrollTop)}));
    input(main,"Rechercher un exercice","",q=>{
      results.replaceChildren();
      if(q.trim())api.catalog.filter(x=>x.name.toLowerCase().includes(q.trim().toLowerCase()))
        .forEach(x=>btn(results,"Ajouter "+x.name,()=>{d.items.push(structuredClone(x));edit(main.scrollTop)}));
    },"search");
    const results=el(main,"div");
    d.items.forEach((x,i)=>{
      const card=el(main,"div",null,"card");
      el(card,"h3",(i+1)+" · "+x.name);
      counter(card,x,"count",x.unit||"Répétitions");
      input(card,"Tempo et maintiens",x.tempo,v=>x.tempo=v);
      const row=el(card,"div",null,"row");
      function move(j){
        d.items.splice(i,1);
        if(j!=null)d.items.splice(j,0,x);
        edit(main.scrollTop);
      }
      btn(row,"Monter",()=>move(i-1)).disabled=!i;
      btn(row,"Descendre",()=>move(i+1)).disabled=i===d.items.length-1;
      btn(row,"Retirer",()=>move());
    });
    btn(foot,"Voir l’aperçu",preview,"primary").disabled=!d.items.length;
    main.scrollTop=scroll;
  }
  function preview(){
    const model=api.model(payload());
    host.replaceChildren();
    KineApercu.mount(host,model,{label:"Vérifier l’envoi",start:verify,back:()=>edit(),detail:()=>edit()});
  }
  function verify(){
    const [main,foot]=screen(host,"Vérifier l’envoi");
    el(main,"h3",p.name+" · "+patient(p));
    el(main,"p",d.items.length+" exercices · "+d.rounds+" tours");
    d.items.forEach(x=>el(main,"div",x.name+" · "+x.count+" "+(x.unit||"répétitions")));
    if(d.replaceDate) el(main,"p","Cette séance remplacera celle du "+d.replaceDate+" pour "+p.name+".","warning");
    el(main,"h3","Quand envoyer ?");
    const row=el(main,"div",null,"row");
    btn(row,"Maintenant",()=>{d.scheduled=false;verify()},null,!d.scheduled);
    btn(row,"Programmer",()=>{d.scheduled=true;verify()},null,!!d.scheduled);
    function valid(){send.disabled=!!d.scheduled&&!(new Date(d.at).getTime()>Date.now())}
    if(d.scheduled)input(main,"Date et heure locales",d.at,v=>{d.at=v;valid()},"datetime-local");
    input(main,"Consigne facultative",d.message,v=>d.message=v);
    btn(foot,"Retour",preview);
    const send=submit(foot,(d.scheduled?"Programmer pour ":"Envoyer à ")+p.name,()=>{
      const out=payload();
      out.at=d.scheduled?new Date(d.at).toISOString():null;
      if(d.scheduled&&Date.parse(out.at)<=Date.now())throw Error("Date passée");
      return api.send(p.id,out);
    });
    valid();
  }
  edit();
}
window.KinePro={dashboard,assessment,composer};
})();
