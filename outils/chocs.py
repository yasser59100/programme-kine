# pénétrations pendant TOUT le mouvement : membres/corps, charge/corps, corps/décor. usage: chocs.py L|R noms.json [indices]
from shot import *
import re,time
side=sys.argv[1]; N=json.load(open(sys.argv[2])); W=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else range(len(N)); PAS=int(os.environ.get('PAS','4'))
idx=open('/home/claude/programme-kine/index.html').read(); sc=[x for x in re.findall(r'src="(assets/js/kine-[^"]+)" defer',idx) if re.search('biblio|nouveaux|-ex|themes|renfo|variantes|mobilite|salle|ludique|reactif',x)]
JS="""window.CH=()=>{const R=KineAvatar._R(),T=THREE,d=KineAvatar._def(window.NOM);R.scene.updateMatrixWorld(true);
const o={},put=(k,x,y)=>{x=Math.round(x*1000);if(x<-4&&(!(k in o)||x<o[k]))o[k]=x};const v=new T.Vector3(),l=new T.Vector3();
const vis=m=>{for(let p=m;p;p=p.parent)if(!p.visible)return false;return true};
const skin=m=>{const p=m.geometry.attributes.position,n=p.count,P=new Float32Array(n*3),Nn=new Float32Array(n*3),I=m.geometry.index.array;for(let i=0;i<n;i++){v.fromBufferAttribute(p,i);m.boneTransform(i,v);v.applyMatrix4(m.matrixWorld);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z}
for(let f=0;f<I.length;f+=3){const a=I[f]*3,b=I[f+1]*3,c=I[f+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],wx=P[c]-P[a],wy=P[c+1]-P[a+1],wz=P[c+2]-P[a+2],x=uy*wz-uz*wy,y=uz*wx-ux*wz,z=ux*wy-uy*wx;for(const q of [a,b,c]){Nn[q]+=x;Nn[q+1]+=y;Nn[q+2]+=z}}
let mx=0,my=0,mz=0;for(let i=0;i<n;i++){mx+=P[i*3];my+=P[i*3+1];mz+=P[i*3+2]}mx/=n;my/=n;mz/=n;let s=0;for(let i=0;i<n;i++)s+=Nn[i*3]*(P[i*3]-mx)+Nn[i*3+1]*(P[i*3+1]-my)+Nn[i*3+2]*(P[i*3+2]-mz);s=s<0?-1:1;for(let i=0;i<n;i++){const h=s/(Math.hypot(Nn[i*3],Nn[i*3+1],Nn[i*3+2])||1);Nn[i*3]*=h;Nn[i*3+1]*=h;Nn[i*3+2]*=h}return{P,N:Nn,n}};
const pts=(root,ex)=>{const a=[];root.traverse(m=>{if(!m.isMesh||!vis(m)||m.isSkinnedMesh)return;if(ex)for(let p=m;p;p=p.parent)if(p===ex)return;const p=m.geometry.attributes.position,s=Math.max(1,Math.floor(p.count/150));for(let i=0;i<p.count;i+=s){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);a.push(v.x,v.y,v.z)}});return a};
const M={tronc:skin(R.trunk),jL:skin(R.legsk.L.mesh),jR:skin(R.legsk.R.mesh),bL:skin(R.armsk.L.mesh),bR:skin(R.armsk.R.mesh)};
const far=(S,c,r)=>{const a=[];for(let i=0;i<S.n;i++){const x=S.P[i*3],y=S.P[i*3+1],z=S.P[i*3+2];if(!c||Math.hypot(x-c.x,y-c.y,z-c.z)>r)a.push(x,y,z)}return a};
const wp=g=>g.getWorldPosition(new T.Vector3());
const A={};for(const s of ['L','R']){const g=R.arms[s];A['main'+s]=pts(g.hand,g.load);A['charge'+s]=g.load&&vis(g.load)?pts(g.load):[];A['bras'+s]=far(M['b'+s],wp(g.sh),0.17);A['jambe'+s]=far(M['j'+s],wp(R.legs[s].hip),0.2)}A.tete=pts(R.head);A.troncP=far(M.tronc,null,0);
const depth=(a,S,k)=>{for(let i=0;i<a.length;i+=3){let b=1e9,j=-1;const x=a[i],y=a[i+1],z=a[i+2];for(let q=0;q<S.n;q++){const dx=S.P[q*3]-x,dy=S.P[q*3+1]-y,dz=S.P[q*3+2]-z,e=dx*dx+dy*dy+dz*dz;if(e<b){b=e;j=q}}if(b<0.0064){put(k,(x-S.P[j*3])*S.N[j*3]+(y-S.P[j*3+1])*S.N[j*3+1]+(z-S.P[j*3+2])*S.N[j*3+2])}}};
for(const s of ['L','R']){const u=s==='L'?'R':'L';for(const w of ['main','bras','charge']){if(!A[w+s].length)continue;depth(A[w+s],M.tronc,w+s+'>tronc');depth(A[w+s],M.jL,w+s+'>jambeL');depth(A[w+s],M.jR,w+s+'>jambeR');depth(A[w+s],M['b'+u],w+s+'>bras'+u)}}
depth(A.jambeL,M.jR,'jambeL>jambeR');depth(A.jambeL,M.tronc,'jambeL>tronc');depth(A.jambeR,M.tronc,'jambeR>tronc');
const B=[];(d.props||[]).forEach(k=>R.props[k]&&R.props[k].traverse(m=>{if(m.isMesh&&vis(m)){m.geometry.computeBoundingBox();B.push([new T.Matrix4().copy(m.matrixWorld).invert(),m.geometry.boundingBox,k])}}));let ball=null;R.scene.traverse(m=>{const g=m.isMesh&&m.geometry.parameters;if(g&&g.radius===.27&&g.widthSegments===48&&vis(m))ball=new T.Matrix4().copy(m.matrixWorld).invert()});
for(const k in A){const a=A[k];for(let i=0;i<a.length;i+=3){v.set(a[i],a[i+1],a[i+2]);put(k+'>SOL',v.y);for(const b of B){l.copy(v).applyMatrix4(b[0]);const q=b[1],m=Math.max(q.min.x-l.x,l.x-q.max.x,q.min.y-l.y,l.y-q.max.y,q.min.z-l.z,l.z-q.max.z);if(m<0)put(k+'>'+b[2],m)}if(ball){l.copy(v).applyMatrix4(ball);put(k+'>BALLON',(l.length()-.27)*1.1)}}}
return o}"""
with sync_playwright() as p:
    b,g=open_page(p,120,150)
    for x in sc: g.evaluate("u=>new Promise((r,j)=>{const s=document.createElement('script');s.src='/repo/'+u;s.onload=r;s.onerror=j;document.head.appendChild(s)})",x)
    g.evaluate(JS+";0")
    for i in W:
        n=N[i]; g.evaluate("n=>{window.NOM=n;KineAvatar.show(document.getElementById('h'),n)}",n); st=g.evaluate("n=>KineAvatar.plan(n,1,{},1).steps",n); best={}
        if 'lank' in n or 'Planche' in n: st=[{'pose':'hold','dur':1.6},{'pose':'hold','dur':1},{'pose':'rest','dur':1.6}]
        for r in (0,1):
            for q in st:
                g.evaluate("([s,d])=>KineAvatar.step({pose:s,dur:d,side:'%s'})"%side,[q['pose'],min(q['dur'],3)]); T=round(min(q['dur'],3)*24)
                if r==0: g.evaluate("([a,b])=>{for(let i=0;i<b;i++)tick(a)}",[250,int(T/6)+1]); continue
                for k in range(0,T,PAS):
                    g.evaluate("k=>{for(let i=0;i<k;i++)tick(1000/24)}",PAS)
                    for a,z in g.evaluate("CH()").items():
                        if a not in best or z<best[a][0]: best[a]=(z,q['pose'],round((k+PAS)/T,2))
        print(i,n[:34],{a:best[a] for a in sorted(best,key=lambda a:best[a][0])},flush=True)
    b.close()
