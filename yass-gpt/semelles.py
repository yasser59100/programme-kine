"""Usage: python semelles.py kine-avatar.js three.min.js
Requiert Playwright et Chromium. Instrumentation locale en mémoire, aucune écriture dans le moteur.
"""
import json,sys,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
src=Path(sys.argv[1]).read_text()
hook='API = window.KineAvatar = {'
assert src.count(hook)==1
src=src.replace(hook,hook+"""
 contactsTest:function(){
  R=build();
  const v=new R.T.Vector3(),rows=[];
  function low(root,limit){
   let y=Infinity;
   root.traverseVisible(m=>{
    if(!m.isMesh)return;
    const pos=m.geometry.attributes.position;
    for(let i=0;i<(limit||pos.count);i++){
     v.fromBufferAttribute(pos,i);
     if(m.isSkinnedMesh)m.boneTransform(i,v);
     y=Math.min(y,v.applyMatrix4(m.matrixWorld).y);
    }
   });
   if(!Number.isFinite(y))throw Error('Maillage absent');
   return +(1000*y).toFixed(2);
  }
  for(const name of ['Pompes complètes',"Toucher d'épaule en planche",'Fente arrière']){
   def=bandDef=EX[name];
   for(const side of (def.sides?['L','R']:['L'])){
    bandSide=side;
    let a=def.poses[def.start],b=def.poses[def.thumb];
    if(side==='R'){a=mirror(a);b=mirror(b)}
    for(const [from,to] of [[a,b],[b,a]]){
     const tw={from,to,limbs:limbTween(from,to)};
     for(let i=0;i<=100;i++){
      let k=i/100,t=easeInOut(k);
      current=i===100?to:blend(from,to,t);
      if(i<100)overlap(current,tw,k);
      applyPose(current);
      if(i<100&&tw.limbs)blendLimbs(tw.limbs,t);
      handGrips();R.scene.updateMatrixWorld(true);
      for(const s of ['L','R']){
       let arm=R.arms[s],leg=R.legs[s],h=arm.hand;
       let palm=h.children.find(o=>o.isMesh);
       const fingers=arm.doigts.doigts.map(d=>low(d[0]));
       // 20 sections, 8 points de semelle et 4 de gomme avant les accessoires.
       const layers=leg.ankle.children.filter(m=>m.isSkinnedMesh);
       if(layers.length!==3 || layers[0].geometry.attributes.position.count!==360)
         throw Error('Profil de chaussure différent du modèle 33ac4b4');
       const sole=Math.min(low(layers[0],160),low(layers[2],80));
       const A=leg.ankle.getWorldPosition(new R.T.Vector3());
       const Q=leg.ankle.getWorldQuaternion(new R.T.Quaternion());
       const ellipse=+(1000*soleLow(A,Q,leg.toe.rotation.x/D2R)).toFixed(2);
       rows.push({sole,ellipse,retour:from!==a,name,side,s,frame:from===a?i:100+i,grip:arm.grip,
        wrist:+(1000*h.getWorldPosition(v).y).toFixed(2),
        palm:low(palm),fingers,thumb:low(arm.doigts.pouce[0]),
        foot:low(leg.ankle),toe:+(-leg.toe.rotation.x*180/Math.PI).toFixed(1)});
      }
     }
    }
   }
  }
  return rows;
 },
""")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    t=b.new_page()
    t.route('**/*',lambda route:route.abort())
    t.add_script_tag(path=sys.argv[2])
    t.add_script_tag(content=src)
    print(json.dumps(t.evaluate('()=>KineAvatar.contactsTest()'),ensure_ascii=False))
