/* Gabarit de lecture. Le moteur reste seul responsable du temps et des transitions. */
(function () {
  "use strict";
  function mount(host, actions) {
    var root = document.createElement("div");
    root.className = "ka2-reader";
    root.innerHTML =
      '<div class="ka2-controls"><button data-act="stop" aria-label="Arrêter la séance">× Arrêter</button><b data-val="position"></b><button data-act="sound" aria-label="Son de la séance"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path class="on" d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/><path class="off" d="m16 9 6 6m0-6-6 6"/></svg></button></div>'+
      '<progress max="1" value="0" aria-label="Progression de la séance"></progress>'+
      '<div class="ka2-head"><b data-val="titre"></b><span data-val="tour"></span></div><strong data-val="cote"></strong>'+
      '<div class="ka2-arena"><div class="ka2-model"></div><div class="ka2-no-model" hidden><b>Démonstration 3D indisponible</b><span>En cas de doute, mets la séance en pause.</span></div><strong role="status" data-val="statut"></strong></div>'+
      '<div class="ka2-metrics"><div class="ka2-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle class="v" cx="60" cy="60" r="54" pathLength="100"/></svg><b data-val="nombre"></b><span data-val="unite"></span></div>'+
      '<div class="ka2-phase"><b data-val="phase"></b><span data-val="temps"></span></div></div>'+
      '<div data-val="consigne"></div>'+
      '<div class="ka2-controls"><button data-act="toggle"></button><button data-act="pain">J’ai mal</button></div>'+
      '<div class="ka2-extra"><button data-act="review">Revoir le mouvement</button><button data-act="skip" hidden>Exercice suivant →</button></div><div data-val="suite"></div>';
    var fields = {}, buttons = {}, state = {}, bar = root.querySelector("progress"), ring = root.querySelector(".ka2-ring .v");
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
      root.classList.toggle("ka2-reviewing",!!state.reviewing);
      var display = Object.assign({}, state, {
        statut:countdown ? "Reprise dans " + state.decompte + " s" : paused && !state.reviewing ? "En pause" : "",
        phase:paused || countdown ? "" : state.phase,
        temps:paused || countdown ? "" : state.temps,
        position:String(state.position || "").replace(/^(\d+) *\/ *(\d+)$/,"Exercice $1 sur $2"),
        consigne:state.reviewing ? "Démonstration · séance en pause" : paused && !countdown ? "Reprise après un décompte de 3 s" : state.consigne,
        suite:paused || countdown ? "" : state.suite
      });
      Object.keys(fields).forEach(function (k) {
        var str = display[k] == null ? "" : String(display[k]);
        if (fields[k].textContent === str) return;
        // « 3 / 10 » : le numéro en grand, le total en petit (même texte pour les lecteurs d'écran)
        var rep = k === "nombre" && str.match(/^(\d+)( \/ \d+)$/);
        fields[k].textContent = rep ? rep[1] : str;
        if (rep) { var total = document.createElement("small"); total.textContent = rep[2]; fields[k].appendChild(total); }
      });
      // L'anneau se vide pendant chaque temps du mouvement, dans la couleur de la phase
      var kind = paused || countdown ? "stop" : state.genre || "hold";
      if (root.dataset.genre !== kind) root.dataset.genre = kind;
      var left = String(Math.round(100 * Math.max(0,Math.min(1,state.anneau == null ? 1 : Number(state.anneau) || 0))));
      if (ring.dataset.left !== left) { ring.dataset.left = left; ring.style.strokeDashoffset = String(100 - left); }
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
      var sound = String(!!state.son);
      if (buttons.sound.getAttribute("aria-pressed") !== sound) buttons.sound.setAttribute("aria-pressed",sound);
      var hideReview = !paused || countdown || state.canReview === false;
      var hideSkip = !paused || countdown || !state.canSkip || !actions.skip, extra = buttons.review.parentNode, hideExtra = hideReview && hideSkip;
      if (buttons.skip.hidden !== hideSkip) buttons.skip.hidden = hideSkip;
      if (extra.hidden !== hideExtra) extra.hidden = hideExtra;
      var reviewLabel = state.reviewing ? "Arrêter la démo" : "Revoir le mouvement";
      if (buttons.review.textContent !== reviewLabel) buttons.review.textContent = reviewLabel;
      if (hideReview && document.activeElement === buttons.review) buttons.toggle.focus();
      if (buttons.review.hidden !== hideReview) buttons.review.hidden = hideReview;
    }
    ["pause","resume","pain","stop","sound","review"].forEach(function(k) {
      if (!actions || typeof actions[k] !== "function") throw new Error("KineLecteur : action manquante " + k);
    });
    root.addEventListener("keydown",function(e){
      if (e.key !== "Tab" || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      var last = !buttons.skip.hidden ? buttons.skip : buttons.review.hidden ? buttons.pain : buttons.review;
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
