"""python continuite.py assets/js three.min.js > mesures.json
Python avec Playwright et Chromium, Three r128. Aucune requête externe.
Renvoie [moteur, hypothèse locale]. delta en mm = maximum des déplacements
des centres bassin, hanches, genoux, chevilles et orteils par rapport à
l'extrémité temporelle la plus proche. --check contrôle les bords des deux
exercices de marche latérale sur le moteur seul. Hors respiration et chargement."""
import sys,json,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
folder=Path(sys.argv[1])
src=(folder/'kine-avatar.js').read_text()
hook='API = window.KineAvatar = {'
assert src.count(hook)==1
src=src.replace(hook,hook+"""
 audit:function(probe){
  if(!R)R=build();
  const T=R.T,rows=[];
  function mm(x){return Math.round(1e5*x)/100}
  function snapshot(){
   R.scene.updateMatrixWorld(true);
   const points=[R.pelvis,...['L','R'].flatMap(s=>['hip','knee','ankle','toe'].map(k=>R.legs[s][k]))];
   return points.map(p=>p.getWorldPosition(new T.Vector3()));
  }
  function delta(a,b){return mm(Math.max(...a.map((v,i)=>v.distanceTo(b[i]))))}
  for(const [name,d] of Object.entries(EX)){
   if(!d.poses||!Array.isArray(d.steps))continue;
   const pairs=new Set();
   let last=d.start;
   for(const step of d.steps){
    const from=last,to=step.pose;
    if(!d.poses[to])continue;
    last=to;
    if(!d.poses[from]||step.dur<=.06||pairs.has(from+'>'+to))continue;
    pairs.add(from+'>'+to);
    for(const side of d.sides?['L','R']:['L']){
     const pose=k=>side==='R'?mirror(d.poses[k]):d.poses[k];
     const a=pose(from),b=pose(to);
     const mixed=mismatch(a,b).filter(s=>s.length===1);
     if(!mixed.length)continue;
     def=d;curName=name;curSide=side;
     for(const k in R.props)R.props[k].visible=(d.props||[]).includes(k);
     showLoad(d,side);
     current=b;applyPose(b);const end=snapshot();
     current=a;applyPose(a);const start=snapshot();
     const tw={from:a,to:b,limbs:limbTween(a,b)};
     const bothAuto=[a,b].every(p=>p.pelvis.p[1]==='auto');
     const test=probe&&bothAuto&&mixed.length===1&&[a,b].every(p=>p[mixed[0]==='L'?'R':'L']?.foot);
     const samples=[];
     for(const k of [0,.0001,.01,.25,.5,.75,.99,.9999]){
      const t=easeInOut(k);
      current=blend(a,b,t);
      const auto=current.pelvis.p[1]==='auto'?mm(autoY(current)):null;
      const active=['L','R'].filter(s=>current[s]?.foot).join('');
      if(test){
       // Hypothèse locale uniquement. La hauteur est celle des poses déjà résolues.
       current.pelvis.p[1]=start[0].y+(end[0].y-start[0].y)*t;
       current[mixed[0]]={ang:[0,0,0,0,0]};
      }
      overlap(current,tw,k);applyPose(current);blendLimbs(tw.limbs,t);
      const points=snapshot();
      samples.push({k,active,auto,y:mm(points[0].y),delta:delta(points,k<.5?start:end)});
     }
     rows.push({name,side,from,to,mixed,bothAuto,test,start:mm(start[0].y),end:mm(end[0].y),samples});
    }
   }
  }
  return rows;
 },
""")
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    t=browser.new_page()
    t.route('**/*',lambda r:r.abort())
    t.on('pageerror',lambda e:print(e,file=sys.stderr))
    t.add_script_tag(path=sys.argv[2])
    t.add_script_tag(content=src)
    for module in 'routines recup nouveaux nouveaux2 nouveaux3 salle-ex genou-ex cheville-ex epaule-ex hanche-dos-ex etirements-ex renfo-ex'.split():
        t.add_script_tag(path=folder/('kine-'+module+'.js'))
    results=t.evaluate('()=>[KineAvatar.audit(false),KineAvatar.audit(true)]')
    print(json.dumps(results,ensure_ascii=False))
    if '--check' in sys.argv:
        errors=[]
        for name in ['Montée de marche sur le côté','Descente de marche sur le côté']:
            rows=[r for r in results[0] if r['name']==name]
            if {(r['side'],r['from'],r['to']) for r in rows}!={(s,a,b) for s in 'LR' for a,b in [('up','down'),('down','up')]}:
                errors.append(f'{name} : couverture à vérifier')
            for r in rows:
                jump=max(r['samples'][i]['delta'] for i in (0,1,-1))
                if jump>=1:
                    errors.append(f"{name} {r['side']} {r['from']} vers {r['to']} : {jump} mm")
        if errors:
            sys.exit('\n'.join(errors))
