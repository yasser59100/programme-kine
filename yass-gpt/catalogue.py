"""python catalogue.py assets/js three.min.js > mesures.json
Python avec Playwright et Chromium, Three r128. Aucune requête externe."""
import sys,json,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
folder=Path(sys.argv[1])
src=(folder/'kine-avatar.js').read_text()
hook='API = window.KineAvatar = {'
assert src.count(hook)==1
src=src.replace(hook,hook+"""
 audit:function(){
  R=build();
  const T=R.T,v=new T.Vector3(),p=new T.Vector3(),rows=[],names=Object.keys(EX).filter(n=>EX[n].poses);
  for(const name of names){
   def=EX[name];curName=name;
   for(const k in R.props)R.props[k].visible=(def.props||[]).includes(k);
   for(const side of def.sides?['L','R']:['L']){
    curSide=side;showLoad(def,side);
    R.scene.updateMatrixWorld(true);
    let boxes=[];
    for(let k of ['wall','wallSide','wallBack','step','chair','bench','table']){
     let root=R.props[k];if(!root.visible)continue;
     let obj=root.isMesh?root:root.children[0];
     if(!obj.geometry||!obj.geometry.parameters.width)continue;
     let {width,height,depth}=obj.geometry.parameters;
     boxes.push({k,inv:obj.matrixWorld.clone().invert(),x:width/2,y:height/2,z:depth/2});
    }
    function dist(b,a){
     p.copy(a).applyMatrix4(b.inv);
     let x=Math.abs(p.x)-b.x,y=Math.abs(p.y)-b.y,z=Math.abs(p.z)-b.z;
     return Math.min(Math.max(x,y,z),0)+Math.hypot(Math.max(x,0),Math.max(y,0),Math.max(z,0));
    }
    for(const [pose,raw] of Object.entries(def.poses)){
     current=side==='R'?mirror(raw):raw;
     applyPose(current);handGrips();R.scene.updateMatrixWorld(true);
     for(const s of ['L','R'])for(const hand of [false,true]){
      const arm=R.arms[s],root=hand?arm.hand:R.legs[s].ankle;
      const limb=current[s+(hand?'A':'')]||{},goal=hand?limb.hand:limb.foot;
      let target=goal&&!goal.pv&&!goal.sp?goal.at:null;
      if(hand&&arm.load.visible)target=null;
      const d={sol:Infinity},expected=[];
      if(target&&Math.abs(target[1])<=(hand?.051:.001))expected.push('sol');
      for(let b of boxes){
       d[b.k]=Infinity;
       if(target&&Math.abs(dist(b,v.fromArray(target)))<=(hand?.065:.003))expected.push(b.k);
      }
      function measure(m){
       if(!m.isMesh)return;
       const pos=m.geometry.attributes.position;
       for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i);
        if(m.isSkinnedMesh)m.boneTransform(i,v);
        v.applyMatrix4(m.matrixWorld);
        d.sol=Math.min(d.sol,v.y);
        for(let b of boxes)d[b.k]=Math.min(d[b.k],dist(b,v));
       }
      }
      if(hand){
       measure(root.children.find(m=>m.isMesh));
       for(let chain of [...arm.doigts.doigts,arm.doigts.pouce])chain[0].traverseVisible(measure);
      }else root.traverseVisible(measure);
      for(let [surface,val] of Object.entries(d)){
       if(!Number.isFinite(val))throw Error(name+' '+pose);
       rows.push({name,pose,side,s,part:hand?'main':'pied',surface,mm:+(val*1000).toFixed(2),expected:expected.includes(surface),target});
      }
     }
    }
   }
  }
  return {names,rows};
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
    reactive=(folder/'kine-reactif.js').read_text()
    t.add_script_tag(content=reactive[:reactive.index('  function demo(')]+"""
      for(const ex of EXOS){
        let cols=ex.arrows?arrowCols({diag:true}):COLS.slice(0,Math.min(4,ex.av?.length||4));
        const d=avDef(ex,cols);d.sides=ex.sides;
        KineAvatar.register(ex.name,d);
      }
    })();""")
    result=t.evaluate('()=>KineAvatar.audit()')
    print(len(result['names']),len(result['rows']),file=sys.stderr)
    print(json.dumps(result,ensure_ascii=False))
