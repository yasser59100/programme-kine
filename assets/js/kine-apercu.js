(function () {
  "use strict";
  function day(id) {
    var d = window.SEQ_DAYS[id], plan = KineProgress.plan();
    var seconds = Math.round(KineProgram.estimate(id)), parts = [0,0,0];
    var items = d.exercises.map(function (ex, index) {
      var work = ex.phase === "work", block = work ? 1 : ex.phase === "warm" ? 0 : 2;
      if (!work) {
        var steps = window.KineRoutine && KineRoutine.steps(ex.name);
        parts[block] += steps ? steps.reduce(function (a,s) { return a+s.dur; },0) : 300;
      }
      var tempo = work && window.KF ? KF.tempoText(ex) : "";
      return {name:ex.name, block:block, index:index, dose:work ?
        (d.circuit ? "40 s · 20 s de transition" : KineProgress.repsLabel(ex))+(ex.tours ? " · "+seqToursDe(d,ex)+(seqToursDe(d,ex)>1 ? " séries" : " série") : " par tour") : ex.repsLabel,
        detail:(tempo || "").replace(/isométrique de/gi,"Maintien de"), variant:work && KineProgress.variant(id,index)};
    });
    parts[1] = Math.max(0,seconds-parts[0]-parts[2]);
    return {title:d.label, parts:parts, rounds:d.gym ? plan.series : seqToursMax(d), rmin:d.gym ? 0 : Math.min.apply(null, d.exercises.filter(function (e) { return e.phase === "work"; }).map(function (e) { return seqToursDe(d,e); })), items:items, kit:window.KF ? KF.kitFor(d) : []};
  }
  function mount(host, data, actions) {
    function add(parent,tag,cls,value) {
      var el=document.createElement(tag);
      if (cls) el.className="ka2-"+cls;
      if (value!=null) el.textContent=value;
      parent.appendChild(el);
      return el;
    }
    function button(parent,cls,text,fn) {
      var btn=add(parent,"button",cls,text);
      btn.type="button"; btn.addEventListener("click",fn); return btn;
    }
    var box=add(host,"div","preview"), head=add(box,"div","prevhead");
    var list=data.items.filter(function (x) {return x.block===1;});
    var total=data.parts.reduce(function (n,x) {return n+x;},0);
    var motion=matchMedia("(prefers-reduced-motion: reduce)"), paused=motion.matches;
    var timer, index=0, av=window.KineAvatar, destroyed=false;
    function leave(fn) {return function () {destroy();fn();};}
    var bk=button(head,"back","",leave(actions.back)); bk.setAttribute("aria-label","Retour"); bk.innerHTML="<svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='m15 5-7 7 7 7'/></svg>";
    add(head,"strong",null,"Aperçu de séance");
    var scroll=add(box,"div","prevscroll"), hero=add(scroll,"div","prevhero");
    add(hero,"strong",null,data.title);
    add(hero,"h2",null,"≈ "+Math.ceil(total/60)+" min");
    add(hero,"div",null,list.length+" exercice"+(list.length>1?"s":"")+" · "+(data.rmin && data.rmin < data.rounds ? data.rmin+" à " : "")+data.rounds+" tour"+(data.rounds>1?"s":""));
    var stage=add(hero,"div","mini"), name=add(hero,"div","mini-title");
    var notice=add(hero,"div","no-preview","Aperçu 3D indisponible");
    notice.hidden=true;
    var wait=setTimeout(function(){notice.hidden=false;},1500);
    var toggle=button(hero,"motion","",function(){paused=!paused;play();});
    function play() {
      clearTimeout(timer);
      if (destroyed || !list.length) {toggle.hidden=true;return;}
      var item=list[index];
      name.textContent=item.name+" · "+(index+1)+"/"+list.length;
      toggle.textContent=paused?"Lire l’aperçu":"Pause";
      if (!av || !av.supports(item.name) || !av.show(stage,item.name)) {
        if (stage.querySelector("canvas") && av) av.hide();
        stage.replaceChildren();
      } else {
        av.pause(paused);
        if (!paused && av.hasSteps(item.name)) {
          var inf=av.info(item.name,item.dose,window.KineProgress?KineProgress.week():1);
          var seq=av.plan(item.name,1,inf,window.KineProgress?KineProgress.week():1).steps;
          if (seq.length) av.step(Object.assign({},seq[0],{dur:0.85}));
        }
      }
      if (!paused) timer=setTimeout(function(){
        if (!box.isConnected || box.closest("[hidden]")) {destroy();return;}
        index=(index+1)%list.length;play();
      },1200);
    }
    function freeze() {if (motion.matches || document.hidden) {paused=true;play();}}
    function destroy() {
      destroyed=true; clearTimeout(timer); clearTimeout(wait);
      motion.removeEventListener("change",freeze);
      document.removeEventListener("visibilitychange",freeze);
      if (av && stage.querySelector("canvas")) {av.pause(false);av.hide();}
      box.remove();
    }
    var bar=add(scroll,"div","segments"), legend=add(scroll,"div","durations");
    var cum=0;
    data.parts.forEach(function (sec,i) {
      if (!sec) return;
      var stripe=add(bar,"i","block"+i);stripe.style.flexGrow=sec;
      var min=Math.ceil((cum+sec)/60)-Math.ceil(cum/60);cum+=sec;
      var part=add(legend,"div",null,["Échauffement","Renforcement","Étirements"][i]);
      add(part,"b",null,min ? min+" min" : "< 1 min");
    });
    if (data.kit && data.kit.length) add(scroll,"p",null,"Matériel · "+data.kit.join(", "));
    if (data.resume) add(scroll,"strong",null,"Séance interrompue · exercice "+data.resume);
    data.items.forEach(function(item) {
      var row=button(scroll,"prevrow","",leave(function(){actions.detail(item);}));
      if (window.KineProg && window.KineAvatar && KineAvatar.supports(item.name)) { var im=add(row,"span","previm"); im.innerHTML=KineProg.image(item.name); row.classList.add("ka2-avecim"); }
      add(row,"b",null,item.name);add(row,"span",null,item.dose);
      if (item.detail) add(row,"small","tempo",item.detail);
      if (item.variant) add(row,"small",null,"Variante · "+item.variant);
    });
    button(box,"begin",actions.label || (data.resume?"Reprendre":"Commencer la séance"),leave(actions.start));
    motion.addEventListener("change",freeze);
    document.addEventListener("visibilitychange",freeze);
    play();
    return {destroy:destroy};
  }
  window.KineApercu={day:day,mount:mount};
})();
