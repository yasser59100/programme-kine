/* Gabarit de lecture. Le moteur reste seul responsable du temps et des transitions. */
(function () {
  "use strict";
  function mount(host, actions) {
    var root = document.createElement("div");
    root.className = "ka2-reader";
    root.innerHTML =
      '<div class="ka2-controls"><button data-act="stop">× Arrêter</button><b data-val="position"></b><button data-act="sound">Son</button></div>'+
      '<progress max="1" value="0" aria-label="Progression de la séance"></progress>'+
      '<div data-val="titre"></div><strong data-val="cote"></strong>'+
      '<div class="ka2-arena"><div class="ka2-model"></div><strong role="status" data-val="statut"></strong></div>'+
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
      Object.assign(state,values);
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
      bar.value = Math.max(0, Math.min(1, Number(state.progression) || 0));
      buttons.toggle.textContent = paused && !countdown ? "Reprendre" : "Pause";
      buttons.sound.textContent = state.son ? "Son activé" : "Son coupé";
      buttons.sound.setAttribute("aria-pressed",String(!!state.son));
      buttons.review.hidden = !paused || countdown;
    }
    ["pause","resume","pain","stop","sound","review"].forEach(function(k) {
      if (!actions || typeof actions[k] !== "function") throw new Error("KineLecteur : action manquante " + k);
    });
    update({});
    host.appendChild(root);
    return {stage:root.querySelector(".ka2-model"),update:update,destroy:function(){ root.remove(); }};
  }
  window.KineLecteur = { mount:mount };
})();
