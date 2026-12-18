"""Usage: python contacts.py kine-avatar.js three.min.js [basket.js]
Requiert Playwright et Chromium. Instrumentation locale en mémoire, aucune écriture dans le moteur.
"""
import json,sys,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
src=Path(sys.argv[1]).read_text()
if len(sys.argv)>3:
    start=src.index('      shoePart(new T.CylinderGeometry')
    end=src.index('      return { side: side, hip:',start)
    src=src[:start]+Path(sys.argv[3]).read_text()+'\n construireBasketYass(T,ankle,toe,side,M);\n'+src[end:]
hook='API = window.KineAvatar = {'
assert src.count(hook)==1
src=src.replace(hook,hook+"""
 contactsTest:function(){
  R=build();
  const v=new R.T.Vector3(),rows=[];
  function low(root){
   let y=Infinity;
   root.traverseVisible(m=>{
    if(!m.isMesh)return;
    const pos=m.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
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
     for(let i=0;i<=40;i++){
      let k=i/40,t=easeInOut(k);
      current=i===40?to:blend(from,to,t);
      if(i<40)overlap(current,tw,k);
      applyPose(current);
      if(i<40&&tw.limbs)blendLimbs(tw.limbs,t);
      handGrips();R.scene.updateMatrixWorld(true);
      for(const s of ['L','R']){
       let arm=R.arms[s],leg=R.legs[s],h=arm.hand;
       let palm=h.children.find(o=>o.isMesh);
       const fingers=arm.doigts.doigts.map(d=>low(d[0]));
       rows.push({name,side,s,frame:from===a?i:40+i,grip:arm.grip,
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
