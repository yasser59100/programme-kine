// Fabrique assets/js/kine-dessin.js : le strict nécessaire du dessin des histoires + les scènes du « Vrai ou faux ».
// npm i acorn acorn-walk terser (dans un dossier à part), puis : NODE_PATH=<ce dossier>/node_modules node dessin.build.js
const fs = require("fs"), acorn = require("acorn"), walk = require("acorn-walk"), { minify } = require("terser");
const FILES = ["core", "commun", "outils2", "outils3", "outils4", "outils5", "chambre", "scenes_vf"];
const items = [], by = {};
for (const f of FILES) {
  const src = fs.readFileSync(__dirname + "/" + f + ".js", "utf8");
  for (const n of acorn.parse(src, { ecmaVersion: 2022 }).body) {
    const it = { code: src.slice(n.start, n.end), names: [], sets: [], ids: new Set(), n };
    if (n.type === "FunctionDeclaration") it.names.push(n.id.name);
    else if (n.type === "VariableDeclaration") n.declarations.forEach(d => it.names.push(d.id.name));
    else if (n.type === "ExpressionStatement" && n.expression.type === "AssignmentExpression" && n.expression.left.type === "Identifier") it.sets.push(n.expression.left.name);
    walk.full(n, x => { if (x.type === "Identifier") it.ids.add(x.name); if (x.type === "Property" && x.shorthand) it.ids.add(x.key.name); });
    items.push(it); it.names.forEach(k => (by[k] = by[k] || []).push(it));
  }
}
const keep = new Set(), todo = ["SCN", "RV"];
while (todo.length) {
  const k = todo.pop();
  const L = (by[k] || []).slice(-1).concat(items.filter(i => i.sets.includes(k)));   // la dernière définition gagne, plus ses remplacements (head)
  for (const it of L) if (!keep.has(it)) { keep.add(it); it.ids.forEach(x => by[x] && todo.push(x)); }
}
const corps = items.filter(i => keep.has(i)).map(i => i.code).join("\n;").replace(/px Bri/g, "px Figtree,sans-serif").replace(/g\.font=`\$/g, "g.font=`800 $");
const out = `(function(){"use strict";${corps}
;window.KineDessin={noms:Object.keys(SCN),scene:function(c,nom,t,r,o){var x=c.getContext("2d"),z;g=x;RV=r;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation="source-over";x.lineCap="butt";x.lineJoin="round";x.clearRect(0,0,c.width,c.height);
z=Math.min(c.width/880,c.height/1060);x.translate(c.width/2,c.height*.93);x.scale(z,z);x.save();SCN[nom](t,r<0?0:E(r,.15,1),o);x.restore()}}})();`;
minify(out, { compress: { passes: 2 }, mangle: true }).then(r => {
  fs.writeFileSync(__dirname + "/../../assets/js/kine-dessin.js", "/* KinéForce — petites scènes animées (canvas). Fichier fabriqué par tools/histoires/dessin.build.js : ne pas le modifier ici. */\n" + r.code + "\n");
  console.log(keep.size, "définitions,", Math.round(r.code.length / 1024), "Ko", require("zlib").gzipSync(r.code).length, "gzip");
});
