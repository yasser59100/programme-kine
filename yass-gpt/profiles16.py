"""python profiles16.py assets/js three.min.js > ex16.json puis node test16.cjs"""
import sys,json,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
folder=Path(sys.argv[1])
src=(folder/'kine-avatar.js').read_text()
hook='API = window.KineAvatar = {'
assert src.count(hook)==1
src=src.replace(hook,hook+"""
 dump:function(){return EX},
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
    print(json.dumps(t.evaluate("()=>KineAvatar.dump()"),ensure_ascii=False))
