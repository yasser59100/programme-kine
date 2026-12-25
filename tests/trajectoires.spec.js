const {test, expect} = require('@playwright/test');
const fs = require('fs'), path = require('path');

// Expose l'interpolation du moteur seulement dans la page de test.
test('appuis guidés, sauts et pédalage', async ({page}) => {
  const script = name => fs.readFileSync(path.join(__dirname,'../assets/js/kine-'+name+'.js'),'utf8');
  if (process.env.THREE_LOCAL) await page.addScriptTag({path:process.env.THREE_LOCAL});
  else await page.addScriptTag({url:'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'});
  await page.addScriptTag({content:script('avatar').replace('_def: function (name)', '_sample: function(a,b,t){return blend(a,b,easeInOut(t));}, _def: function (name)')});
  for (const f of ['nouveaux','nouveaux2','nouveaux3','salle-ex','genou-ex','cheville-ex','hanche-dos-ex','renfo-ex'])
    await page.addScriptTag({content:script(f)});
  const errors = await page.evaluate(() => {
    const A = KineAvatar, errors = new Set();
    A.snapshot('Squat bilatéral',32);
    for(const name of ["Vélo d'appartement","Rouler une balle sous le pied","Presse à cuisses","Flexion assise, le pied recule",
        "Sauts latéraux par-dessus une ligne","Sauts en croix sur une jambe","Corde à sauter imaginaire","Squat sauté",
        "Step-up sur marche","Saut en contrebas puis rebond (drop jump)","Réception de saut stabilisée"]) {
      const d=A._def(name);
      let a=d.poses[d.start];
      for(const st of d.steps) {
        const b=d.poses[st.pose];
        for(let i=0;i<=60;i++) {
          const p=A._sample(a,b,i/60);
          for(const k of ['L','R']) {
            if (!p[k].foot) continue;
            const [,y,z]=p[k].foot.at;
            if(!Number.isFinite(y+z)) errors.add(name+' : valeur invalide');
            if(p.pathKind==='bike' && Math.abs(Math.hypot(y-.35,z-.12)-.17)>1e-6) errors.add(name+' : rayon');
            if(p.pathKind==='contact' || p.pathKind==='hop')
              if(y>Math.max(a[k].foot.at[1],b[k].foot.at[1])+1e-6) errors.add(name+' : double élévation');
            if(p.pathKind==='stair' && z+.08>.25 && y<.1799) errors.add(name+' : bord de marche');
            if(p.pathKind==='drop' && z-.21<-.08 && y<.1799) errors.add(name+' : retour marche');
          }
        }
        a=b;
      }
    }
    return [...errors];
  });
  expect(errors).toEqual([]);
});
