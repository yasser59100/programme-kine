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
    // Bandeau : la date, le nombre de patients ou l'étape du patient, avec le titre
    const heading=main.firstChild, band=el(main,"div",null,"tete");
    if(!selected) el(band,"p",page?data.patients.length+(data.patients.length>1?" patients suivis":" patient suivi"):data.date);
    band.append(heading); heading.focus({preventScroll:true});
    if(selected){
      const p=selected;
      band.classList.add("ka2-tete-p");
      main.prepend(btn(main,"‹ Patients",()=>{selected=null;page=1;render()},"back"));
      band.prepend(face(p));
      el(band,"p",patient(p));
      el(band,"strong",p.stage);
      if(p.total>0){
        const bar=el(band,"progress");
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
    function face(p){
      const i=document.createElement("i");
      i.className="ka2-av"+(states.includes(p.status)?rank(p):4);
      i.textContent=String(p.name||"?").replace(/[^A-Za-zÀ-ÿ ]/g," ").trim().split(/\s+/).slice(0,2).map(w=>w.charAt(0).toUpperCase()).join("")||"?";
      return i;
    }
    function badge(box,p){
      el(box,"strong",p.status||"Statut indisponible","state"+(states.includes(p.status)?rank(p):4));
      el(box,"small",p.date);
    }
    function row(box,p,task){
      const card=el(box,"div",null,"card");
      badge(card,p);
      const who=el(card,"div",null,"who");
      who.append(face(p));
      el(who,"h3",p.name);
      el(card,"div",p.reason);
      btn(card,task?p.action:"Ouvrir la fiche",()=>{
        if(task) return action("task",p.patientId,p.id);
        selected=p;tab=0;render();
      });
    }
    if(!page){
      const n=f=>data.patients.filter(f).length, stats=el(main,"div",null,"stats");
      [["à revoir",n(p=>p.status===states[0]),0],["à vérifier",n(p=>p.status===states[1]||p.status===states[2]),1],["dans le rythme",n(p=>p.status===states[3]),3]].forEach(([label,v,k])=>{
        const b=btn(stats,null,()=>{page=1;render()},"stat"+k);
        el(b,"b",v); el(b,"span",label);
      });
      el(main,"h3","À faire"+(data.tasks.length?" · "+data.tasks.length:""),"sec");
      data.tasks.forEach(t=>row(main,t,true));
      if(!data.tasks.length){
        const vide=el(main,"div",null,"vide"), im=el(vide,"img");
        im.src="assets/lumiere/yass-salut.webp"; im.alt="";
        const t=el(vide,"div");
        el(t,"b","Rien à traiter aujourd’hui");
        el(t,"p",data.patients.length?"Une demande, une douleur à revoir ou un bilan prévu s’affichera ici.":"Ajoute ton premier patient avec le bouton +.");
      }
      const vus=new Set(data.tasks.map(t=>t.patientId)), suite=data.patients.filter(p=>!vus.has(p.id)).sort((a,b)=>rank(a)-rank(b)).slice(0,3);
      if(suite.length){
        el(main,"h3","Mes patients","sec");
        suite.forEach(p=>{
          const b=btn(main,null,()=>{selected=p;tab=0;render()},"ligne");
          b.append(face(p));
          const t=el(b,"span"); el(t,"b",p.name); el(t,"small",p.reason);
        });
      }
      btn(main,"Voir tous les patients",()=>{page=1;render()},"card");
      // changement d'espace replié, avec un libellé clair (le retour reste toujours possible)
      if(window.KineCabinet&&KineCabinet.proSet){
        const set=el(main,"details",null,"set");
        el(set,"summary","Réglages du cabinet");
        btn(set,"Revenir à l'ancien espace",()=>KineCabinet.proSet(false),"legacy");
      }
    }else{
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
        if(!results.children.length) el(results,"p",!data.patients.length ? "Aucun patient pour le moment. Utilise le bouton + pour ajouter une fiche." : search.trim() ? "Aucun résultat. Essaie une autre orthographe ou change de filtre." : "Aucun patient dans ce groupe. Sélectionne Tous pour voir la liste complète.").setAttribute("aria-live","polite");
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
    el(main,"p",[p.name,patient(p),p.tracked?"Côté suivi · "+sides[p.tracked]:null].filter(Boolean).join(" · "));
    if(!m){
      d.measures.forEach((x,j)=>{
        const card=btn(main,x.name,()=>{i=j;render()},"card");
        for(const k in sides) el(card,"div",sides[k]+" · "+(x[k]==null?"Non mesuré":x[k]+" "+x.unit));
        if(x.goal)el(card,"small",x.goal);
      });
      el(main,"p","L’étape du programme reste inchangée.");
      btn(foot,"Retour",()=>{i--;render()});
      submit(foot,"Enregistrer le bilan",()=>api.save(p.id,structuredClone(d))).disabled=!d.measures.some(x=>x.left!=null||x.right!=null);
      return;
    }
    btn(main,"Quitter le brouillon",()=>api.back());
    if(api.complete)btn(main,"Bilan complet séparé (photos, séries et tests)",api.complete);
    if(m.goal)el(main,"p",m.goal);
    el(main,"p","Mesure "+(i+1)+" sur "+d.measures.length+" · "+m.unit);
    const pair=el(main,"div",null,"row"),buttons={};
    for(const k in sides)buttons[k]=btn(pair,sides[k],()=>{
      side=k;
      raw=String(m[side]??"");
      fresh=true;
      for(const name in buttons)buttons[name].setAttribute("aria-pressed",name===side);
      labelPad();
      refresh();
    },null,k===side);
    let raw=String(m[side]??""),fresh=true;
    const hint=el(main,"p");
    hint.setAttribute("aria-live","polite");
    function refresh(){
      for(const k in sides)buttons[k].textContent=sides[k]+" · "+(k===side&&raw?raw.replace(".",",")+" "+m.unit:m[k]==null?"—":m[k]+" "+m.unit);
      hint.textContent=sides[side]+" · "+(m[side]==null?"Mesure non renseignée":raw.replace(".",",")+" "+m.unit);
    }
    const pad=el(main,"div",null,"pad");
    pad.setAttribute("role","group");
    function labelPad(){
      pad.setAttribute("aria-label","Saisie de "+m.name+" · "+sides[side]+" · "+m.unit);
    }
    labelPad();
    function key(s){
      if(s==="Non mesuré")raw="";
      else if(s==="Effacer")raw=raw.slice(0,-1);
      else{
        if(fresh)raw="";
        if(s===","){
          if(raw.includes(".") || raw.length>=8)return;
          raw=(raw||"0")+".";
        }
        else if(raw.length<9)raw+=s;
      }
      fresh=false;
      m[side]=raw==="" || (s==="," && raw==="0." && m[side]!==0)?null:Number(raw);
      d.index=i;d.side=side;
      refresh();api.draft(p.id,structuredClone(d));
    }
    refresh();
    "123456789,0".split("").concat("Effacer").forEach(s=>{
      const button=btn(pad,s,()=>key(s));
      if(s===",")button.setAttribute("aria-label","Virgule");
      if(s==="Effacer")button.setAttribute("aria-label","Effacer le dernier caractère");
    });
    btn(main,"Non mesuré",()=>key("Non mesuré"));
    btn(foot,"Précédent",()=>{i--;render()}).disabled=i===0;
    btn(foot,"Suivant",()=>{i++;render()},"primary");
  }
  render();
}

function composer(host,p,initial,api){
  const d=structuredClone(initial);
  const note="Le patient reçoit la liste des exercices à la date choisie. Le dosage suit son programme.";
  function edit(scroll=0){
    const [main,foot]=screen(host,"Composer la séance");
    btn(main,"Retour",()=>api.back());
    el(main,"h3",p.name);
    el(main,"p",note);
    el(main,"small",d.items.length+" / 10 exercices");
    input(main,"Rechercher un exercice","",q=>{
      results.replaceChildren();
      if(!q.trim())return;
      const found=api.catalog.filter(x=>x.name.toLowerCase().includes(q.trim().toLowerCase()));
      if(!found.length)el(results,"p","Aucun exercice trouvé");
      found.forEach(x=>{
        const exists=d.items.some(item=>item.name===x.name);
        btn(results,(exists?"Déjà ajouté · ":"Ajouter ")+x.name,()=>{
          d.items.push({name:x.name});edit(main.scrollTop);
        },"card").disabled=exists||d.items.length>=10;
      });
    },"search");
    const results=el(main,"div");
    d.items.forEach((x,i)=>{
      const card=el(main,"div",null,"card");
      el(card,"h3",(i+1)+" · "+x.name);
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
    btn(foot,"Voir l’aperçu",preview,"primary").disabled=!d.items.length||d.items.length>10;
    main.scrollTop=scroll;
  }
  function preview(){
    const [main,foot]=screen(host,"Aperçu de la liste");
    el(main,"h3",p.name);
    el(main,"p",note);
    d.items.forEach((x,i)=>el(main,"div",(i+1)+" · "+x.name,"card"));
    btn(foot,"Modifier",()=>edit());
    btn(foot,"Vérifier l’envoi",verify,"primary");
  }
  function verify(){
    const [main,foot]=screen(host,"Vérifier l’envoi");
    el(main,"h3",p.name);
    el(main,"p",note);
    d.items.forEach(x=>el(main,"div",x.name));
    el(main,"h3","Quand envoyer ?");
    const row=el(main,"div",null,"row");
    btn(row,"Maintenant",()=>{d.scheduled=false;verify()},null,!d.scheduled);
    btn(row,"Programmer",()=>{d.scheduled=true;verify()},null,!!d.scheduled);
    let field, hint;
    if(d.scheduled){
      const tomorrow=new Date();
      tomorrow.setDate(tomorrow.getDate()+1);
      field=input(main,"Date d’envoi",d.at,v=>{d.at=v;valid()},"date");
      field.min=api.today(tomorrow);
      field.required=true;
      field.setAttribute("aria-describedby","ka2-date-hint");
    }
    if(d.hasCurrent)el(main,"p","La séance de "+p.name+(d.replaceDate?" du "+d.replaceDate:"")+" sera remplacée à la date choisie.","warning");
    if(d.pending)el(main,"p","Cet envoi annule aussi la séance programmée le "+d.pending+".","warning");
    btn(foot,"Retour",preview);
    const send=submit(foot,(d.scheduled?"Programmer pour ":"Envoyer à ")+p.name,
      ()=>api.send(p.id,structuredClone(d)));
    if(field){
      hint=el(foot,"small");
      hint.id="ka2-date-hint";
      hint.setAttribute("role","status");
      foot.prepend(hint);
      send.setAttribute("aria-describedby",hint.id);
    }
    function valid(){
      if(!field)return;
      send.disabled=!field.validity.valid || !(d.at>api.today());
      hint.textContent=!field.value?"Choisis une date":send.disabled?"Choisis une date après aujourd’hui.":"";
      hint.hidden=!send.disabled;
      field.setAttribute("aria-invalid",String(!!field.value && send.disabled));
    }
    valid();
  }
  edit();
}
window.KinePro={dashboard,assessment,composer};
})();
