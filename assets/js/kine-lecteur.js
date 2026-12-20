/* Gabarit de lecture. Le moteur reste seul responsable du temps et des transitions. */
(function () {
  "use strict";
  function mount(host, actions) {
    var root = document.createElement("div");
    root.className = "ka2-reader";
    root.innerHTML =
      '<div class="ka2-controls"><button data-act="stop" aria-label="Arrêter la séance">× Arrêter</button><b data-val="position"></b><button data-act="sound" aria-label="Son de la séance">Son</button></div>'+
      '<progress max="1" value="0" aria-label="Progression de la séance"></progress>'+
      '<div data-val="titre"></div><strong data-val="cote"></strong>'+
      '<div class="ka2-arena"><div class="ka2-model"></div><div class="ka2-no-model" hidden><b>Démonstration 3D indisponible</b><span>En cas de doute, mets la séance en pause.</span></div><strong role="status" data-val="statut"></strong></div>'+
      '<div class="ka2-metrics"><div><span data-val="unite"></span><b data-val="nombre"></b></div>'+
      '<div><span data-val="phase"></span><b data-val="temps"></b></div></div>'+
      '<div data-val="consigne"></div>'+
      '<div class="ka2-controls"><button data-act="toggle"></button><button data-act="pain">J’ai mal</button></div>'+
      '<button data-act="review">Revoir le mouvement</button><div data-val="suite"></div>';
    var fields = {}, buttons = {}, state = {}, bar = root.querySelector("progress");
    root.querySelectorAll("[data-val]").forEach(function (el) { fields[el.dataset.val] = el; });
    root.querySelectorAll("[data-act]").forEach(function (btn) {
      btn.type = "button";
      buttons[btn.dataset.act] = btn;
      btn.addEventListener("click",function () {
        var key = btn.dataset.act;
        if (key === "toggle") key = state.pause && !(Number(state.decompte)>0) ? "resume" : "pause";
        actions[key]();
      });
    });
    function update(values) {
      var previous = parseInt(state.nombre, 10);
      Object.assign(state,values);
      var current = parseInt(state.nombre, 10);
      if (state.unite === "Répétition" && previous > 0 && current === previous + 1 &&
          !state.pause && !state.decompte && !matchMedia("(prefers-reduced-motion: reduce)").matches &&
          fields.nombre.animate) {
        fields.nombre.animate([
          {transform:"scale(.95)",opacity:.78},
          {transform:"scale(1)",opacity:1}
        ], {duration:220,easing:"ease-out"});
      }
      var paused = !!state.pause, countdown = Number(state.decompte) > 0;
      root.classList.toggle("ka2-frozen",paused || countdown);
      var display = Object.assign({}, state, {
        statut:countdown ? "Reprise dans " + state.decompte + " s" : paused ? "En pause" : "",
        phase:paused || countdown ? "Temps figé" : state.phase,
        consigne:paused && !countdown ? "Reprise après un décompte de 3 s" : state.consigne,
        suite:paused || countdown ? "" : state.suite
      });
      Object.keys(fields).forEach(function (k) {
        var str = display[k] == null ? "" : String(display[k]);
        if (fields[k].textContent !== str) fields[k].textContent = str;
      });
      var fraction = Math.max(0, Math.min(1, Number(state.progression) || 0));
      if (bar.value !== fraction) bar.value = fraction;
      var position = String(state.position || "").match(/^(\d+) *\/ *(\d+)$/);
      var label = position ? "Exercice "+position[1]+" sur "+position[2] : null;
      if (bar.getAttribute("aria-valuetext") !== label) {
        if (label) bar.setAttribute("aria-valuetext",label);
        else bar.removeAttribute("aria-valuetext");
      }
      var toggle = paused && !countdown ? "Reprendre" : "Pause";
      if (buttons.toggle.textContent !== toggle) buttons.toggle.textContent = toggle;
      var sound = state.son ? "Son activé" : "Son coupé";
      if (buttons.sound.textContent !== sound) {
        buttons.sound.textContent = sound;
        buttons.sound.setAttribute("aria-pressed",String(!!state.son));
      }
      var hideReview = !paused || countdown;
      if (hideReview && document.activeElement === buttons.review) buttons.toggle.focus();
      if (buttons.review.hidden !== hideReview) buttons.review.hidden = hideReview;
    }
    ["pause","resume","pain","stop","sound","review"].forEach(function(k) {
      if (!actions || typeof actions[k] !== "function") throw new Error("KineLecteur : action manquante " + k);
    });
    root.addEventListener("keydown",function(e){
      if (e.key !== "Tab" || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      var last = buttons.review.hidden ? buttons.pain : buttons.review;
      if (e.target !== (e.shiftKey ? buttons.stop : last)) return;
      e.preventDefault();
      (e.shiftKey ? last : buttons.stop).focus();
    });
    // Le moteur affiche le dialogue de douleur en dehors du lecteur.
    var pain = document.getElementById("rg-pain"), observer, wasOpen = false;
    function painKeys(e) {
      if (e.key !== "Tab" || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      var items = Array.from(pain.querySelectorAll("button:enabled,input:enabled")).filter(function(el) {
        return el.tabIndex >= 0 && el.getClientRects().length;
      });
      var first = items[0], last = items[items.length-1];
      if (!first || e.target !== (e.shiftKey ? first : last)) return;
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
    if (pain) {
      observer = new MutationObserver(function() {
        var open = pain.classList.contains("open");
        if (open) {
          var question = pain.querySelector("#rg-pain-coach");
          if (question) {
            question.tabIndex = -1;
            question.focus();
          }
        } else if (wasOpen && (pain.contains(document.activeElement) || document.activeElement === document.body)) {
          buttons.pain.focus();
        }
        wasOpen = open;
      });
      observer.observe(pain,{attributes:true,attributeFilter:["class","data-step"]});
      pain.addEventListener("keydown",painKeys);
    }
    var notice = root.querySelector(".ka2-no-model");
    var wait = setTimeout(function(){ notice.hidden=false; },1500);
    update({});
    host.appendChild(root);
    return {stage:root.querySelector(".ka2-model"),update:update,destroy:function(){
      if (observer) {
        observer.disconnect();
        pain.removeEventListener("keydown",painKeys);
      }
      clearTimeout(wait);
      root.remove();
    }};
  }
  window.KineLecteur = { mount:mount };
})();
