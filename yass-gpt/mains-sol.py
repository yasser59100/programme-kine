"""python mains-sol.py assets/js three.min.js > mesures.json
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
      const minima={};
      let zone='chaussure';
      function measure(m){
       if(!m.isMesh)return;
       const pos=m.geometry.attributes.position;
       for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i);
        if(m.isSkinnedMesh)m.boneTransform(i,v);
        v.applyMatrix4(m.matrixWorld);
        minima[zone]=Math.min(minima[zone]??Infinity,v.y);
        d.sol=Math.min(d.sol,v.y);

       }
      }
      if(hand){
       zone='paume';
       measure(root.children.find(m=>m.isMesh));
       [...arm.doigts.doigts,arm.doigts.pouce].forEach((chain,index)=>{
        zone=['index','majeur','annulaire','auriculaire','pouce'][index];
        chain[0].traverseVisible(measure);
       });
      }else root.traverseVisible(measure);
      if(Object.keys(minima).length!==(hand?6:1))throw Error('Maillage incomplet');
      for(const key in minima)minima[key]=+(1000*minima[key]).toFixed(2);
      for(let [surface,val] of [['sol',d.sol]]){
       if(!Number.isFinite(val))throw Error(name+' '+pose);
       rows.push({minima,grip:hand?arm.grip:null,wrist:hand?+(1000*root.getWorldPosition(v).y).toFixed(2):null,name,pose,side,s,part:hand?'main':'pied',surface,mm:+(val*1000).toFixed(2),expected:expected.includes(surface),target});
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
