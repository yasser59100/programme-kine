import sys,base64,json,os,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageFont
out='/home/claude/planches';os.makedirs(out,exist_ok=True)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
rows=[]
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  pg=b.new_page(viewport={'width':200,'height':200},device_scale_factor=1)
  pg.goto('http://localhost:8790/bench.html?src=js/kine-avatar.js&all=1&jsdir=js');pg.wait_for_function('window.KineAvatar&&window.THREE');pg.wait_for_timeout(1200)
  names=json.load(open('/home/claude/bench/names.json'))
  for n in names:
    pl=pg.evaluate("""(n)=>{var d=KineAvatar._def(n);if(!d||!d.poses)return null;var o=[];(d.steps||[]).forEach(function(s){if(s.pose&&o.indexOf(s.pose)<0&&d.poses[s.pose])o.push(s.pose)});Object.keys(d.poses).forEach(function(k){if(o.indexOf(k)<0)o.push(k)});return o.slice(0,5)}""",n)
    if not pl: continue
    ims=[]
    for k in pl:
      d=pg.evaluate("([n,k])=>{document.getElementById('h').style.width='180px';document.getElementById('h').style.height='180px';try{return poseShot(n,k)}catch(e){return 'ERR'}}",[n,k])
      if d.startswith('ERR'): continue
      ims.append((k,Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB')))
    rows.append((n,ims))
  b.close()
json.dump([r[0] for r in rows],open(out+'/ordre.json','w'),ensure_ascii=False)
per=10
for pi in range(0,len(rows),per):
  chunk=rows[pi:pi+per];W=180*5+10;H=len(chunk)*(180+22)
  sh=Image.new('RGB',(W,H),'white');dr=ImageDraw.Draw(sh)
  for ri,(n,ims) in enumerate(chunk):
    y=ri*202;dr.text((6,y+3),'%d. %s'%(pi+ri+1,n),fill='black',font=F)
    for ci,(k,im) in enumerate(ims):
      sh.paste(im,(ci*180+5,y+20));dr.text((ci*180+10,y+184),k,fill=(90,90,90),font=F)
  sh.save('%s/p%02d.jpg'%(out,pi//per+1),quality=80)
print(len(rows),'exercices')
