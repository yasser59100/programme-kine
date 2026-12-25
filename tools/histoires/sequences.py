import json,threading,http.server,subprocess,re
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
  def __init__(s,*a):super().__init__(*a,directory='/home/claude')
  def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8698),Q);threading.Thread(target=sv.serve_forever,daemon=True).start()
p='/home/claude/programme-kine/assets/js/kine-histoires.js';s=open(p).read()
ids=re.findall(r'\{ id: "(\w+)", th',s)
src={'cafe':('film/i.html','film/t.json'),'chien':('serie/walk.html','serie/walk.json'),'pas':('serie/pas.html','serie/pas.json')}
out={}
with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--no-sandbox','--no-proxy-server'])
  for n in ids:
    h,j=src.get(n,(f'serie2/{n}.html',f'serie2/{n}.json'));J=json.load(open('/home/claude/'+j));ph=sorted(v[0] for v in J['ph'].values());PL=[]
    if n not in src:
      pg=b.new_page();pg.goto('http://127.0.0.1:8698/'+h);pg.evaluate('j=>init(j)',J)
      PL=pg.evaluate("()=>{try{return PLN.map(q=>q.a)}catch(e){return []}}");pg.close()
    D=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'/home/claude/programme-kine/assets/histoires/{n}.mp4']))
    c=[x for x in sorted(PL) if x>0] or [x-.12 for x in ph if x>1]
    c=[x for x in c if 3<x<D-4];k=max(4,min(8,round(D/6.5)));S=[0]
    for i in range(1,k):
      t=D*i/k;q=[x for x in c if x-S[-1]>=3]
      if q:
        x=min(q,key=lambda x:abs(x-t))
        if abs(x-t)<D/k*.9:S.append(x)
    out[n]=[round(x+.03,2) if x else 0 for x in S];print(n,round(D,1),len(PL),out[n])
def f(m):
  return m.group(0)[:-2]+', s: ['+', '.join(('%g'%x) for x in out[m.group(1)][1:])+'] }'
s=re.sub(r'\{ id: "(\w+)", th: [^}]*? \}',f,s);open(p,'w').write(s)
