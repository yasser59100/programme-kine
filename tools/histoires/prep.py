import json,re,subprocess,sys,wave,numpy as np
r=48000
def prep(n,tail=2.6,lead=.12,gaps={},maxi=.24):
    subprocess.run(f'ffmpeg -v error -y -i {n}.mp3 -ac 1 -ar {r} -af "atempo=1.07,highpass=f=75,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3400:t=q:w=1.1:g=3.5,acompressor=threshold=-22dB:ratio=3.2:attack=6:release=120:makeup=5,alimiter=limit=.9" /tmp/{n}.wav',shell=True,check=True)
    w=wave.open(f'/tmp/{n}.wav');x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
    J=json.load(open(n+'.align.json'));C,D,F=J['c'],[q/1.07 for q in J['d']],[q/1.07 for q in J['f']];W=[];cur='';t0=None;br=0
    for c,d,f in zip(C,D,F):
        if c=='[':br=1
        if br:
            if c==']':br=0
            continue
        if c.isspace():
            if cur:W.append([cur,t0,t1]);cur=''
        else:
            if not cur:t0=d
            cur+=c;t1=f
    if cur:W.append([cur,t0,t1])
    o=[]
    for q in W:
        if q[0] in '!?:;' or q[0]=='…':o[-1][0]+='\u00a0'+q[0]
        else:o.append(q)
    W=o;h=int(.02*r);lv=np.array([20*np.log10(np.sqrt((x[i:i+h]**2).mean())+1e-6) for i in range(0,len(x)-h,h)])
    # découpe en phrases
    P=[];c=[]
    for q in W:
        c.append(q)
        if re.search(r'[.!?…:]$',q[0]) :P.append(c);c=[]
    if c:P.append(c)
    # silences
    keep=np.ones(len(x),bool);st=None;thr=-29
    for i,v in enumerate(list(lv)+[0]):
        if v<thr and st is None:st=i
        if (v>=thr) and st is not None:
            a,b=st*h,i*h;L=(b-a)/r;tq=b/r
            m=maxi
            for k,g in gaps.items():
                if k<len(P) and abs(P[k][0][1]-tq)<.45:m=g
            if st==0:keep[:max(0,b-int(.03*r))]=False
            elif i<len(lv) and L>m:keep[a+int(m*.45*r):b-int(m*.55*r)]=False
            st=None
    cum=np.cumsum(keep)/r;mp=lambda t:lead+float(cum[min(len(cum)-1,max(0,int(t*r)))])
    ins=[(k,g) for k,g in gaps.items()]
    y=x[keep];end=np.flatnonzero(abs(y)>.01)[-1]+int(.12*r);y=np.concatenate([np.zeros(int(lead*r)),y[:end]])
    # allonge les blancs demandés
    parts=[];shift=[];pos=0
    for k,g in sorted(gaps.items()):
        t=mp(P[k][0][1]);i=int(t*r);z=np.array([abs(y[j:j+480]).max() for j in range(max(0,i-int(.4*r)),i,480)] or [0]);j=max(0,i-int(.4*r))+int(np.argmin(z))*480+240;cur=0
        a=j
        while a>0 and abs(y[max(0,a-480):a]).max()<.02:a-=480
        b=j
        while b<len(y) and abs(y[b:b+480]).max()<.02:b+=480
        add=max(0,g-(b-a)/r);shift.append((j/r,add));parts+=[y[pos:j],np.zeros(int(add*r))];pos=j
    parts.append(y[pos:]);y=np.concatenate(parts)
    M=lambda t:(lambda u:u+sum(a for q,a in shift if u>=q-.02))(mp(t))
    ph={};ws=[]
    for i,p in enumerate(P):
        k='p%d'%i;ph[k]=[round(M(p[0][1]),3),round(M(p[-1][2]),3)]
        for q in p:ws.append([k,q[0].replace("'", '’'),round(M(q[1]),3)])
    e=len(y)/r+tail;o=wave.open(n+'_voix.wav','w');o.setparams((1,2,r,0,'NONE',''));o.writeframes((np.clip(y,-1,1)*32000).astype('<i2').tobytes())
    json.dump(dict(ph=ph,words=ws,end=round(e,3)),open(n+'.json','w'),ensure_ascii=False)
    print('##',n,round(e,2));print(' | '.join(f"{i}@{ph['p%d'%i][0]:.1f} "+' '.join(q[0] for q in p) for i,p in enumerate(P)))
if __name__=='__main__':
    for n in sys.argv[1:] or ['sport','bus','agenda','nuit','flamant']:prep(n)
