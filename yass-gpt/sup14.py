"""python supports.py assets/js three.min.js > mesures.json
Python avec Playwright et Chromium, Three r128. Aucune requête externe."""
import sys,json,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
folder=Path(sys.argv[1])
src=(folder/'kine-avatar.js').read_text()
hook='API = window.KineAvatar = {'
assert src.count(hook)==1
src=src.replace(hook,hook+"""
 audit:function(reverse){
  R=build();
  const T=R.T,rows=[];
  for(const [name,key] of [['Copenhague dynamique','bench'],['Copenhague dynamique genou','bench'],['Copenhague inversée dynamique','bench'],['Montée de marche sur le côté','step'],['Squat bulgare','chair']]){
   def=EX[name];curName=name;
   for(const k in R.props)R.props[k].visible=(def.props||[]).includes(k);
   for(const side of ['L','R']){
    curSide=side;showLoad(def,side);R.scene.updateMatrixWorld(true);
    const root=R.props[key],box=root.isMesh?root:root.children[0],inv=box.matrixWorld.clone().invert(),g=box.geometry.parameters;
    let a=def.poses.up,b=def.poses.down;if(reverse)[a,b]=[b,a];
    if(side==='R'){a=mirror(a);b=mirror(b)}
    current=a;applyPose(a);R.scene.updateMatrixWorld(true);
    const tw={from:a,to:b,limbs:limbTween(a,b)};
    for(let i=0;i<=100;i++){
     let k=i/100,t=easeInOut(k);
     current=i===0?a:i===100?b:blend(a,b,t);
     if(i>0&&i<100&&tw.limbs?.mixed){if(tw.limbs.yFrom!=null)current.pelvis.p[1]=tw.limbs.yFrom+(tw.limbs.yTo-tw.limbs.yFrom)*t;for(const l of tw.limbs.legs)current[l]={ang:[0,0,0,0,0]};}
     if(i>0&&i<100)overlap(current,tw,k);
     applyPose(current);
     if(i>0&&i<100&&tw.limbs)blendLimbs(tw.limbs,t);
     handGrips();R.scene.updateMatrixWorld(true);
     for(const s of ['L','R']){
      const leg=R.legs[s],v=new T.Vector3();
      const shoe=leg.ankle.children.filter(o=>o.isSkinnedMesh);
      const pants=R.scene.children.filter(o=>o.isSkinnedMesh&&o.skeleton.bones[2]===leg.knee);
      if(shoe.length!==3||pants.length!==1)throw Error('maillages inattendus');
      for(const meshes of [shoe,pants]){
       let min=Infinity,top=Infinity;
       for(const m of meshes){
        const pos=m.geometry.attributes.position;
        for(let j=0;j<pos.count;j++){
         v.fromBufferAttribute(pos,j);m.boneTransform(j,v);v.applyMatrix4(m.matrixWorld).applyMatrix4(inv);
         const x=Math.abs(v.x)-g.width/2,y=Math.abs(v.y)-g.height/2,z=Math.abs(v.z)-g.depth/2;
         let d=Math.min(Math.max(x,y,z),0)+Math.hypot(Math.max(x,0),Math.max(y,0),Math.max(z,0));
         min=Math.min(min,d);
         if(x<=0&&z<=0)top=Math.min(top,v.y-g.height/2);
        }
       }
       rows.push({name,side,s,i,part:meshes===shoe?'chaussure':'jogging',mm:+(min*1000).toFixed(2),top:Number.isFinite(top)?+(top*1000).toFixed(2):null});
      }
     }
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
    if "--reverse" in sys.argv:t.evaluate("location.hash='reverse'")
    print(json.dumps(t.evaluate('()=>KineAvatar.audit(location.hash==="#reverse")'),ensure_ascii=False))
