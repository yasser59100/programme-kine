import json,base64,threading,http.server,io
from PIL import Image
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
  def __init__(s,*a):super().__init__(*a,directory='/home/claude')
  def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8699),Q);threading.Thread(target=sv.serve_forever,daemon=True).start()
L=[(n,f'serie2/{n}.html',f'serie2/{n}.json',t) for n,t in [('hiver',2.0),('mamie',6.0),('rene',14.4),('ceinture',.95),('usure',35.0)]]
with sync_playwright() as p:
  b=p.chromium.launch(args=['--no-sandbox','--no-proxy-server'])
  for n,h,j,t in L:
    pg=b.new_page();pg.goto('http://127.0.0.1:8699/'+h);J=json.load(open('/home/claude/'+j));pg.evaluate('j=>init(j)',J)
    if t is None:t=J['ph']['t'][0]+.9 if n=='cafe' else J['ph']['r'][0]+1
    d=pg.evaluate("n=>{overlay=()=>{};try{caps=()=>{}}catch(e){};draw(n);return cv.toDataURL('image/png')}",round(t*30))
    im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((360,640),Image.LANCZOS);im.save(f'/home/claude/programme-kine/assets/histoires/{n}.webp',quality=82,method=6);im.save(f'v_{n}.png');pg.close()
