"""python muscles.py assets/js assets/anatomie three.min.js dossier_sortie
Playwright + Chromium, Three r128. Audit local sans accès réseau."""
import sys,json,base64,shutil,gzip
from pathlib import Path
from playwright.sync_api import sync_playwright
folder,assets,three,out=map(Path,sys.argv[1:5])
out.mkdir(exist_ok=True)
names="""Squat bilatéral
Fente arrière
Pont de hanche
Gainage frontal sur genoux
Pompes complètes
Rowing deux bras penché
Élévation latérale
Rotation externe d'épaule
Élévation des talons
Planche Copenhague
Clamshell
Dead bug
Planche latérale complète
Extension de genou assis
Curl biceps
Développé épaules assis
Crunch inversé
Abduction couché sur le côté
Tirage vertical
Soulevé de terre roumain unipodal""".splitlines()
src=(folder/'kine-avatar.js').read_text()
hook='API = window.KineAvatar = {'
assert src.count(hook)==1
src=src.replace(hook,hook+"""
 setupAudit:async function(){
  R=build();R.renderer.setPixelRatio(1);R.renderer.setSize(540,540);
  R.camera.aspect=1;R.camera.updateProjectionMatrix();
  R.renderer.shadowMap.enabled=false;
  const parts=await (await fetch('/parts')).json();
  anatBuild(await (await fetch('/mesh')).arrayBuffer(),parts);ANAT.state=2;
  let offset=0;const pieces={};
  for(const [c,name,n] of parts)if(c===1||c===2){
   let id=ANAT.muscles.userData.grp[offset];
   (pieces[id?ANAT_GROUPS[id-1][0]:'sans_groupe']??=[]).push(name);
   offset+=n;
  }
  return pieces;
 },
 audit:function(name){
  def=EX[name];curName=name;curSide='L';
  const pose=def.poses[def.thumb]?def.thumb:def.start;
  const groups=KineMuscles.of(name);
  if(!groups?.length)throw Error(name);
  for(const k in R.props)R.props[k].visible=(def.props||[]).includes(k);
  showLoad(def,'L');current=def.poses[pose];applyPose(current);handGrips();
  placeCamera(def,def.camera?.yaw??.6);
  API.anatomy('muscles',groups);anatUpdate();
  const m=ANAT.muscles,colors=m.geometry.attributes.color.array,ids=m.userData.grp,base=m.userData.base;
  const lit={},errors=[];
  for(let i=0;i<ids.length;i++){
   const j=i*3,key=ids[i]?ANAT_GROUPS[ids[i]-1][0]:'sans_groupe';
   const active=Math.abs(colors[j]-Math.min(1,base[j]*1.35+.08))<1e-5;
   if(active)lit[key]=(lit[key]||0)+1;
   if(active!==groups.includes(key)&&!errors.includes(key))errors.push(key);
  }
  const gl=R.renderer.getContext();
  function draw(){
   R.renderer.render(R.scene,R.camera);
   let a=new Uint8Array(540*540*4);gl.readPixels(0,0,540,540,gl.RGBA,gl.UNSIGNED_BYTE,a);return a;
  }
  const first=draw(),url=R.canvas.toDataURL(),pixels={};
  for(const key of groups){
   anatFocus(groups.filter(k=>k!==key).concat(['__audit__']));
   const next=draw();let n=0;
   for(let j=0;j<first.length;j+=4)if(first[j]-next[j]>=10)n++;
   pixels[key]=n;
  }
  anatFocus(groups);
  return {name,pose,groups,lit,errors,pixels,url};
 },
""")
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 t=b.new_page()
 def respond(r):
  path=r.request.url
  if path=='https://audit.test/':r.fulfill(body='<meta charset=utf-8>',content_type='text/html')
  elif path=='https://audit.test/parts':r.fulfill(body=(assets/'yass-anatomie-4.json').read_bytes())
  elif path=='https://audit.test/mesh':r.fulfill(body=gzip.decompress((assets/'yass-anatomie-4.bin').read_bytes()))
  else:r.abort()
 t.route('**/*',respond);t.goto('https://audit.test/')
 t.add_script_tag(path=three);t.add_script_tag(content=src)
 for mod in 'muscles routines recup nouveaux nouveaux2 nouveaux3 salle-ex genou-ex cheville-ex epaule-ex hanche-dos-ex etirements-ex renfo-ex'.split():
  t.add_script_tag(path=folder/('kine-'+mod+'.js'))
 pieces=t.evaluate('()=>KineAvatar.setupAudit()')
 (out/'pieces.json').write_text(json.dumps(pieces,ensure_ascii=False))
 rows=[]
 for i,name in enumerate(names):
  a=t.evaluate('n=>KineAvatar.audit(n)',name)
  (out/f'{i:02}.png').write_bytes(base64.b64decode(a.pop('url').split(',')[1]))
  print(name,a['pixels'],a['errors'],flush=True)
  rows.append(a)
  (out/'audit.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
