import sys,os,threading,http.server,functools,json
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p):
        p=p.split('?')[0]
        if p=='/three.js': return '/tmp/t3/package/build/three.min.js'
        if p.startswith('/repo/'): return os.environ.get('REPO','/home/claude/programme-kine/')+p[6:]
        return '/tmp/lab'+p
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
INIT="""(()=>{let t=1000,q=[];performance.now=()=>t;window.requestAnimationFrame=f=>{q.push(f);return q.length};window.cancelAnimationFrame=()=>{};
window.tick=ms=>{t+=ms;const p=q;q=[];p.forEach(f=>f(t))};})()"""
def open_page(p,w=720,h=900):
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':w,'height':h}); g.on('pageerror',lambda e:print('ERR',str(e)[:300])); g.add_init_script(INIT)
    g.goto(f'http://127.0.0.1:{srv.server_port}/page.html'); g.wait_for_timeout(800); return b,g
