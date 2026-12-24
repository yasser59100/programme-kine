import json,base64,threading,http.server,io
from PIL import Image
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
  def __init__(s,*a):super().__init__(*a,directory='/home/claude')
  def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8699),Q);threading.Thread(target=sv.serve_forever,daemon=True).start()
L=[(n,f'serie2/{n}.html',f'serie2/{n}.json',t) for n,t in [('semaine', 26.6), ('canape', 9.0), ('meteo', 31.4), ('cles', 36.6), ('grince', 30.0), ('os', 29.0), ('sol', 34.6), ('chaise', 4.7), ('sprint', 2.2), ('cerveau', 33.5), ('poigne', 28.6), ('feu', 28.2), ('chemins', 34.6), ('kilo', 18.6), ('chantier', 4.6), ('nuage', 31.5), ('banc', 31.9)]]
with sync_playwright() as p:
  b=p.chromium.launch(args=['--no-sandbox','--no-proxy-server'])
  for n,h,j,t in L:
    pg=b.new_page();pg.goto('http://127.0.0.1:8699/'+h);J=json.load(open('/home/claude/'+j));pg.evaluate('j=>init(j)',J)
    if t is None:t=J['ph']['t'][0]+.9 if n=='cafe' else J['ph']['r'][0]+1
    d=pg.evaluate("n=>{overlay=()=>{};try{caps=()=>{}}catch(e){};draw(n);return cv.toDataURL('image/png')}",round(t*30))
    im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((360,640),Image.LANCZOS);im.save(f'/home/claude/programme-kine/assets/histoires/{n}.webp',quality=82,method=6);im.save(f'v_{n}.png');pg.close()
