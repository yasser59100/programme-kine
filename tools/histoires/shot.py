import sys,json,base64,threading,http.server,functools,subprocess,time
from playwright.sync_api import sync_playwright
port=int(sys.argv[1]);mode=sys.argv[3]
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory='.');h.log_message=lambda *a:None
class Q(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',port),Q);threading.Thread(target=sv.serve_forever,daemon=True).start()
with sync_playwright() as p:
  b=p.chromium.launch(args=['--no-sandbox','--no-proxy-server']);pg=b.new_page();pg.on('pageerror',lambda e:print('ERR',e));pg.goto(f'http://127.0.0.1:{port}/{sys.argv[2]}.html')
  pg.evaluate('j=>init(j)',json.load(open(sys.argv[2]+'.json')))
  cap=lambda n:base64.b64decode(pg.evaluate("n=>{draw(n);return cv.toDataURL('image/jpeg',.93)}",n).split(',')[1])
  if mode=='s':
    t0=time.time()
    for a in sys.argv[4:]:open('s_%05.2f.jpg'%float(a),'wb').write(cap(round(float(a)*30)))
    print((time.time()-t0)/len(sys.argv[4:]),'s/img')
  else:
    a,z,out=int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]
    f=subprocess.Popen(f'ffmpeg -y -loglevel error -f image2pipe -framerate 30 -c:v mjpeg -i - -c:v libx264 -preset veryfast -crf 18 -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -video_track_timescale 30000 tmp_{out}',shell=True,stdin=subprocess.PIPE)
    for n in range(a,z):f.stdin.write(cap(n))
    f.stdin.close()
    if f.wait()==0:subprocess.run(['mv','tmp_'+out,out])
