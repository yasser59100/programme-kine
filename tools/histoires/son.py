import numpy as np,json,wave,sys
NOM=sys.argv[1]
r=48000;J=json.load(open(NOM+'.json'));T={k:v[0] for k,v in J['ph'].items()};D=J['end'];N=int((D+.02)*r);L=np.zeros(N);R_=np.zeros(N);rg=np.random.default_rng(4)
def add(t,y,g=1,p=0):
    i=int(t*r);
    if i<0:y=y[-i:];i=0
    y=y[:max(0,N-i)]*g;L[i:i+len(y)]+=y*np.cos((p+1)*np.pi/4)*1.2;R_[i:i+len(y)]+=y*np.sin((p+1)*np.pi/4)*1.2
tt=lambda d:np.arange(int(d*r))/r
def bp(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/r);F*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);return np.fft.irfft(F,len(x))
def note(f,d=1.6,a=3.2):
    t=tt(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)*np.exp(-5*t)+.12*np.sin(2*np.pi*f*5.4*t)*np.exp(-22*t))*np.exp(-a*t)*np.minimum(1,t/.004)
def pop(f=520):t=tt(.14);return np.sin(2*np.pi*(f*t+900*t*t))*np.exp(-32*t)*np.minimum(1,t/.002)
def whoosh(d,lo=250,hi=2600):
    n=rg.standard_normal(int(d*r));a=bp(n,lo,hi*.4);b=bp(n,lo*2.5,hi);u=np.linspace(0,1,len(n));e=np.sin(np.pi*u**.8)**2;x=(a*(1-e)+b*e)*e;return x/abs(x).max()
def thud(f=85,d=.22,n=.25):t=tt(d);return np.sin(2*np.pi*(f*t-60*t*t))*np.exp(-20*t)+n*bp(rg.standard_normal(len(t)),300,1800)*np.exp(-45*t)
def cloth(d):
    n=bp(rg.standard_normal(int(d*r)),900,5200);t=tt(d)[:len(n)];return n/abs(n).max()*np.sin(np.pi*t/d)*(.5+.5*np.abs(np.sin(t*17)))
def chirp(f):t=tt(.11);return np.sin(2*np.pi*(f*t+60*np.sin(2*np.pi*22*t)/22*8))*np.sin(np.pi*t/.11)**2

def steps(a,b,x,S=205,rr=.4,vol=.3,f=88,only=None):
    TT=b-a;v=x/(TT-rr);d=S*.5;k=0
    while d<x:
        q=min(d/v+rr/2,TT-.08);add(a+q,thud(f+4*(k%2),.16,.35),vol,(-.12,.12)[k%2]);d+=S;k+=1
def bark(p=1):
    t=tt(.16);f=(520*p-900*t);return (np.sign(np.sin(2*np.pi*np.cumsum(f)/r))*.35+np.sin(2*np.pi*np.cumsum(f)/r)+.5*bp(rg.standard_normal(len(t)),600,2600)*3)*np.exp(-18*t)*np.minimum(1,t/.008)
def birds(a,b,n,g=.022):
    for i in range(n):
        q=a+rg.random()*(b-a);f=rg.uniform(2600,4300);p=rg.uniform(-.9,.9)
        for k in range(rg.integers(2,5)):add(q+k*.13,chirp(f*(1+.06*k)),g,p)
def tada(a,g=.16):
    for i,f in enumerate([523,659,784,1047,1319]):add(a+i*.055,note(f,1.6,2.4),g,(i-2)*.3)
def wsh(a,d,g=.32):add(a,whoosh(d),g)

K=lambda i:J['ph']['p%d'%i][0]
MAJ=[[261.6,329.6,392,493.9],[220,261.6,329.6,392],[174.6,220,261.6,329.6],[196,246.9,293.7,392]]
NUI=[[220,261.6,329.6,392],[174.6,220,261.6,329.6],[146.8,220,261.6,349.2],[164.8,207.7,246.9,329.6]]
VMUS=1.3;TEMPO=.33;ACC=MAJ;OCT=lambda q:2;CALME=lambda q:False
def P(*a):
    for t0,f in a:add(t0,pop(f),.28)
def foule(a,d,g=.12):
    n=int(d*r);x=bp(rg.standard_normal(n),350,2600)*(1+.5*np.convolve(rg.standard_normal(n),np.ones(2400)/2400,'same')*30);u=np.linspace(0,1,n);x=x/abs(x).max()*np.minimum(1,u*12)*np.minimum(1,(1-u)*5);add(a,x,g,-.4);add(a+.03,x,g*.8,.4)
def boum(a,g=.6):add(a,thud(55,.6,.35),g);add(a,thud(110,.2,.8),g*.5)
def stamp(a):add(a,thud(95,.18,1.4),.7)
def cloche(a,f=880,g=.12,d=1.6):
    t=tt(d)
    for k,q in [(1,1),(2.76,.5),(5.4,.25)]:add(a,np.sin(2*np.pi*f*k*t)*np.exp(-(2.5+k)*t),g*q)
def bip(a,f=1900,g=.08):t=tt(.05);add(a,np.sin(2*np.pi*f*t)*np.exp(-60*t),g)
def trombone(a):
    for i,(f,d) in enumerate([(233,.24),(220,.24),(208,.24),(196,.75)]):
        t=tt(d);v=f*(1+.012*np.sin(2*np.pi*6*t)*(i==3));ph=2*np.pi*np.cumsum(np.full(len(t),1.)*v)/r;add(a+[0,.26,.52,.78][i],(np.sin(ph)+.5*np.sin(2*ph)+.33*np.sin(3*ph))*np.sin(np.pi*np.clip(t/d,0,1))**.4,.12)
def mouton(a,p=1,g=.1):t=tt(.55);f=360*p*(1+.05*np.sin(2*np.pi*9*t));ph=2*np.pi*np.cumsum(f)/r;add(a,(np.sin(ph)+.6*np.sin(2*ph)+.5*np.sin(3*ph)+.3*np.sin(5*ph))*(.65+.35*np.sin(2*np.pi*9*t))*np.sin(np.pi*t/.55)**.5,g)
def moteur(a,d,g=.12):t=tt(d);f=58+40*t/d;ph=np.cumsum(f)/r;add(a,(np.sin(2*np.pi*ph)+.5*np.sin(4*np.pi*ph)+.3*np.sign(np.sin(2*np.pi*ph)))*np.sin(np.pi*t/d)**.6,g)
def course(a,b,v=890,S=330,g=.36):
    q=a;k=0
    while q<b:add(q,thud(92+6*(k%2),.13,.5),g,(-.12,.12)[k%2]);q+=S/v;k+=1
def coeur(a,b):
    q=a
    while q<b:add(q,thud(58,.2,0),.4);add(q+.16,thud(50,.2,0),.28);q+=.37
def eau(a):n=bp(rg.standard_normal(int(1.1*r)),250,5200);add(a,n/abs(n).max()*np.exp(-4*tt(1.1)),.5);add(a,thud(60,.5,.2),.5)
def pshh(a,d=.5,g=.13):n=bp(rg.standard_normal(int(d*r)),2500,9000);add(a,n/abs(n).max()*np.exp(-7*tt(d)),g)
if NOM=='bus':
    VMUS=1.5;TEMPO=.235;CALME=lambda q:q<K(4) or K(7)<q<K(11)-.4
    bip(.42,900,.2);cloche(.05,660,.1);P((K(2)+.15,420),(K(1)+.1,560),(K(10),600));wsh(K(2)-.15,.7,.42);moteur(K(1)-.2,2,.09)
    for i in range(6):bip(K(3)+.2+.12*i,1500+90*i,.05)
    wsh(K(4)+.1,.6,.4);course(K(4)+.4,K(7));coeur(K(5),K(7)-.1);boum(K(7)+.02,.8);tada(K(8),.12);stamp(K(8)+.02);wsh(K(8)+.75,.9,.36)
    w=[q for q in J['words'] if q[0]=='p9'];a=[q[2] for q in w if q[1].startswith('trois')][0];c=[q[2] for q in w if q[1].startswith('trente')][0]
    for i in range(3):add(a+.35*i,pop(480+90*i),.3);cloche(a+.35*i,[659,784,988][i],.08,1)
    for i in range(16):bip(c+1.25*i/16,700+40*i,.06)
    boum(c+1.25,.5)
    wsh(K(11)-.5,.4,.3);q=K(11)-.3;k=0
    while q<K(13)-.15:add(q,thud(150+6*(k%8),.1,.7),.26);q+=.303;k+=1
    wsh(K(13)-.2,.3,.25);q=K(13)
    while q<K(15)-.2:add(q,thud(92,.14,.4),.26);add(q+.1,cloth(.12),.05);q+=.65
    P((K(11)-.3,520),(K(13),620));course(K(15)-.05,K(16)-.1);moteur(K(15)+.4,2.4,.16);pshh(K(15)+.3);boum(K(16),.5);stamp(K(16));trombone(K(16)+.12);wsh(K(18)-.2,.6,.34);course(K(18)+.05,K(18)+2.5,1060)
    pshh(K(18)+2.4);tada(K(18)+2.5,.18);cloche(K(18)+2.55,1047,.1)
elif NOM=='nuit':
    ACC=NUI;TEMPO=.46;VMUS=1.35;OCT=lambda q:2 if K(11)<q else 1;CALME=lambda q:q<K(5)
    for i in range(9):bip(.15+i*.5,1400 if i%2 else 1100,.045)
    for i,q in enumerate([K(1)+.1,K(1)+.95,K(2)+.05,K(3)+.05]):
        add(q,np.sin(2*np.pi*(300*tt(.5)+260*tt(.5)**2))*np.sin(np.pi*tt(.5)/.5)*.7,.1);add(q+1.55,thud(80,.2,.2),.22)
        if i:mouton(q+.55,1.1-.1*i,.075)
    for i in range(4):add(K(4)+.5+.12*i,thud(66,.3,.3),.45);
    mouton(K(4)+.75,.72,.09);wsh(K(5)-.15,.35,.3);birds(K(5),K(6),7);steps(K(5),K(5)+1.75,340,170);boum(K(5)+1.75,.7)
    for i in range(3):add(K(5)+2.05+.39*i,thud(100,.12,.3),.25)
    wsh(K(6),.95,.42);P((K(8)-.1,560),);q=K(7)
    while q<K(12):add(q,thud(48,.25,0),.3);q+=.62
    for i in range(24):bip(K(9)+3.2+i*.15,500+70*i,.05+.002*i)
    boum(K(9)+4.2,.7);t=tt(2);add(K(10),np.sin(2*np.pi*(180*t+60*t*t))*np.sin(np.pi*t/2)*.6,.09)
    t=tt(2.1);add(K(12),np.sin(2*np.pi*(420*t-80*t*t))*np.sin(np.pi*t/2.1)*.5,.09);mouton(K(12)+.4,1.15,.06)
    wsh(K(13)-.3,.4,.2);P((K(13)+.05,560),(K(14)+.05,480),(K(15)+.1,400));add(K(14)+.12,pop(260),.35);add(K(15)+.26,thud(300,.05,1),.4)
    for i in range(4):add(K(16)+.1+i*1.05,bp(rg.standard_normal(int(.9*r)),200,900)*np.sin(np.pi*tt(.9)/.9)**2*3,.06)
    mouton(K(18)+1.3,.8,.045)
elif NOM=='sport':
    TEMPO=.25;VMUS=1.45;CALME=lambda q:K(9)-.2<q<K(11) or K(16)-.1<q<K(17)
    foule(0,3.4,.2);cloche(.05,520,.12);wsh(0,1.2,.2)
    for a in (3,5,7):wsh(K(a)-.25,.45,.3);add(K(a+1)-.03,thud(90,.25,.6),.5);foule(K(a+1),.9,.1)
    for i in range(12):bip(K(9)+i*.18,1000,.03)
    coeur(K(9)+.2,K(11)-.2);boum(K(11)-.02,1.1);n=bp(rg.standard_normal(int(.5*r)),600,7000);add(K(11)-.02,n/abs(n).max()*np.exp(-9*tt(.5)),.6);foule(K(11)+.05,K(13)-K(11)+.2,.22);course(K(11)+.2,K(13),445,215,.22)
    q=K(12)
    while q<K(13)-.5:bip(q,1300,.05);q+=.06
    n=bp(rg.standard_normal(int(.35*r)),3000,11000);add(K(13),n/abs(n).max()*np.exp(-14*tt(.35)),.5);add(K(13)+.02,thud(400,.05,1),.4);P((K(13)+.75,600),(K(14)+.8,560),(K(15)+.8,520))
    wsh(K(14)-.1,.4,.25);steps(K(14)+.05,K(15)-.2,850);wsh(K(15)-.25,.35,.25)
    for i in range(3):boum(K(15)-.05+.12*i,.35)
    foule(K(15)+.3,2.6,.16)
    q=K(16)
    while q<K(17)-.15:add(q,thud(180,.05,1.2),.14+.05*(q-K(16)));q+=.045
    tada(K(17)-.1,.12)
    for i in range(28):bip(K(17)+.05+i/36,1500,.045)
    for i in range(28):bip(K(17)+1.0+i/26,1700,.045)
    boum(K(18)-.12,.6);foule(K(18)-.1,D-K(18)-.2,.26);tada(K(18),.2);tada(K(19)+.1,.14)
elif NOM=='agenda':
    TEMPO=.27;VMUS=1.4;CALME=lambda q:K(4)+.4<q<K(7) or K(13)<q<K(15)
    for i in range(5):add(.05+i*.12,cloth(.09),.16);add(K(2)+.02+i*.12,cloth(.09),.16);add(K(4)+.05+i*.17,cloth(.1),.18)
    stamp(K(1));stamp(K(3));wsh(K(2)-.15,.35,.25);wsh(K(4)-.15,.35,.25)
    for i in range(64):add(K(4)+1.4+i*.022,cloth(.08),.11,rg.uniform(-.7,.7))
    boum(K(5)-.3,.9);add(K(5)-.3,cloth(1),.3);P((K(6)+.2,420),(K(10)+.05,560),(K(11),700));add(K(7)-.08,pop(700),.4);add(K(7)-.08,cloth(.4),.25)
    wsh(K(8)-.05,.4,.35);boum(K(8)+.33,.6);boum(K(9)-.02,.9);wsh(K(9),.5,.4);tada(K(11),.12)
    add(K(12)-.8,cloth(.7),.3);n=bp(rg.standard_normal(int(2.1*r)),2500,6000);add(K(12)+.15,n/abs(n).max()*(.6+.4*np.sin(tt(2.1)*30)),.06);tada(K(12)+1.95,.12)
    wsh(K(13)-.35,.35,.25)
    for i in range(56):bip(K(13)+.05+i*1.6/56,600+22*i,.04)
    wsh(K(14)+.2,K(15)-K(14)-.1,.4);boum(K(15),.7);cloche(K(15)+.02,1047,.16);add(K(16)-.02,pop(640),.35);add(K(16)+.12,pop(780),.35);wsh(K(16)+1.05,.4,.25)
    for a in (17,18):stamp(K(a)-.02);cloche(K(a),[784,988][a-17],.12)
    for a in (.12,.42):add(K(19)+a+.12,thud(900,.04,2),.35);cloche(K(19)+a+.14,2100,.05,.3)
    boum(K(20),.8);tada(K(20)+.03,.2)
elif NOM=='hiver':
    VMUS=1.4;TEMPO=.27;CALME=lambda q:q<K(11)-.1;ACC=NUI if 0 else MAJ
    n=bp(rg.standard_normal(int(K(6)*r)),250,900);add(0,n/abs(n).max()*(.6+.4*np.sin(np.arange(len(n))/r*1.1)),.12);bip(K(2)+.5,2200,.08);add(K(2)+.55,cloth(.12),.2)
    for i,a in enumerate((3,4,5)):
        t=tt(.55);f=70-22*t;ph=2*np.pi*np.cumsum(f)/r;add(K(a)-.02,(np.sin(ph)+.6*np.sign(np.sin(ph*3)))*np.exp(-5*t)*(.6+.4*np.sin(2*np.pi*13*t)),.3);pshh(K(a)+.2,.5,.08)
    wsh(K(6)-.25,.35,.3);boum(K(6)+1.0,.7);d=K(7)-K(6)-1.0;t=tt(d);f=60+190*(t/d)**1.3;ph=np.cumsum(f)/r;add(K(6)+1.0,(np.sin(2*np.pi*ph)+.5*np.sign(np.sin(2*np.pi*ph))+.4*np.sin(6*np.pi*ph))*np.minimum(1,t*6),.14)
    boum(K(7)-.02,1);t=tt(.5);add(K(7),bp(np.sign(np.sin(2*np.pi*620*t))*np.exp(-5*t),400,5000),.12);wsh(K(8)-.2,.35,.3)
    for i in range(26):add(K(8)+.1+i*.11,thud(900+200*(i%3),.03,1.5),.07)
    P((K(9)+.1,520),);wsh(K(10)-.3,.35,.3);course(K(10)+.1,K(11)-.4,600,300,.13);w=[q[2] for q in J['words'] if q[0]=='p10' and q[1].startswith('trente')][0]
    for i in range(16):bip(w+1.2*i/16,700+40*i,.05)
    boum(w+1.2,.5);tada(w+1.25,.1)
    for i,a in enumerate((11,12,13,14)):boum(K(a)-.08,.4);cloche(K(a)-.05,[523,659,784,1047][i],.12)
    course(K(11),K(12)-.1,470,270,.2);wsh(K(12)+.2,.5,.15);t=tt(.5);add(K(14)+.1,np.sin(2*np.pi*(300*t+500*t*t))*np.sin(np.pi*t/.5),.08);boum(K(14)+.62,.4)
    wsh(K(15)-.3,.35,.3);tada(K(16)-.1,.1);stamp([q[2] for q in J['words'] if q[0]=='p16' and q[1].startswith('saute')][0]);wsh(K(17)-.3,.35,.3);moteur(K(17)+.1,.9,.1)
    moteur(K(18)-.05,3.2,.26);pshh(K(18),.5,.16);wsh(K(18)+.2,1.2,.4);tada(K(18)+.35,.18);birds(K(18)+.6,D-.3,8)
elif NOM=='rene':
    VMUS=1.4;TEMPO=.29;CALME=lambda q:K(7)-.2<q<K(11) or K(17)<q<K(19)
    cloche(.1,2100,.07,.7);wsh(K(1)-.25,.4,.25)
    def grince(a,b):
        n=int((b-a)*r);t=np.arange(n)/r;f=260+90*np.sin(2*np.pi*1.7*t)+30*rg.standard_normal(n).cumsum()/np.sqrt(np.arange(n)+1);ph=2*np.pi*np.cumsum(f)/r;add(a,np.sign(np.sin(ph))*(.5+.5*np.sin(2*np.pi*23*t))*np.sin(np.pi*np.arange(n)/n),.035)
    for a,b in ((1,2),(3,4),(5,6)):grince(K(a)+.05,K(b)-.08);stamp(K(b)-.02)
    add(K(6)+.2,np.sin(2*np.pi*(300*tt(.6)-150*tt(.6)**2))*np.sin(np.pi*tt(.6)/.6),.08);wsh(K(3)-.3,.4,.3);wsh(K(5)-.3,.4,.3);boum(K(7)-.12,.5)
    t=tt(1.2);add(K(8)-.1,np.sign(np.sin(2*np.pi*np.cumsum(90+40*np.sin(2*np.pi*1.2*t))/r))*np.sin(np.pi*t/1.2)*.6,.05);boum(K(9)-.03,.9);tada(K(9),.14);boum(K(10)-.03,1);foule(K(10),1.4,.1)
    wsh(K(11)-.2,.35,.25)
    for i in range(10):add(K(12)+1.0+i*.05,pop(480+40*i),.16)
    q=K(13)
    while q<K(14)-.2:add(q+.3,thud(170,.15,.8),.22);bip(q,900,.05);q+=1.257
    for i in range(20):bip(K(15)+.1+i*.055,420+45*i,.05)
    boum(K(15)+1.2,.6);tada(K(15)+1.2,.16);wsh(K(16)-.3,.35,.25)
    for i in range(3):P((K(16)+.4+.35*i,500+90*i),)
    wsh(K(17)-.3,.35,.25);coeur(K(17)+.7,K(19)-.25)
    grince(K(18)+.35,K(19)-.05);add(K(19)-.02,pop(300),1.3);add(K(19)-.02,thud(220,.2,.8),.8);pshh(K(19)+.02,.4,.12);tada(K(19)+.15,.22);foule(K(19)+.15,2,.2)
    for i in range(5):add(K(19)+1.45+i*.21,thud(700,.06,2.4),.28)
elif NOM=='usure':
    VMUS=1.35;TEMPO=.33;OCT=lambda q:2 if q>K(8) else 1;ACC=NUI;CALME=lambda q:K(1)+.3<q<K(9)
    add(.1,cloth(.35),.25);wsh(K(1)-.1,1.2,.2);boum(K(2)-.02,1.1);stamp(K(2)-.02);cloche(K(2),110,.16,2.4)
    for i in range(16):add(K(3)+.05+i*.09,pop(700+300*rg.random()),.09)
    P((K(4),420),(K(6),420));stamp(K(5));stamp(K(7));boum(K(5),.4);boum(K(7),.4)
    t=tt(.35);add(K(8)-.3,np.sin(2*np.pi*(200*t+2400*t*t))*np.sin(np.pi*t/.35),.08);boum(K(8)-.02,.8);tada(K(8),.12);P((K(9)+.25,520),(K(9)+.47,600),(K(9)+.69,680))
    for i in range(37):bip(K(10)+.1+i*.045,600+12*i,.035)
    for i in range(50):bip(K(11)+i*.035,700+16*i,.035)
    boum(K(12)+.3,.6);tada(K(12)+.3,.12);wsh(K(13)-.3,.35,.25);w=[q[2] for q in J['words'] if q[0]=='p13' and q[1].startswith('cheveu')][0];cloche(w,1568,.14);cloche(w+.12,2093,.1);t=tt(.3);add(w-.05,np.sin(2*np.pi*(400*t+1500*t*t))*np.exp(-6*t),.12);P((K(14),560),(K(14)+1.2,700));wsh(K(15)-.25,.35,.22);P((K(15)+.1,520),)
    wsh(K(16)-.3,.35,.25);add(K(16)+.35,cloche and pop(900),.2);cloche(K(16)+.4,2400,.05,.3);add(K(16)+1.3,thud(130,.15,.6),.4);wsh(K(16)+1.4,.5,.2);tada(K(16)+2.15,.2)
    for i in range(4):add(K(16)+2.35+i*.524,thud(92,.14,.4),.3)
    wsh(K(17)-.35,.35,.25);t=tt(.4);add(K(18)-.05,np.sin(2*np.pi*(400*t+1500*t*t))*np.exp(-5*t),.14);cloche(K(18)+.1,1568,.16);cloche(K(18)+.22,2093,.12);tada(K(18)+.9,.14)
elif NOM=='ceinture':
    VMUS=1.45;TEMPO=.235;CALME=lambda q:K(3)+.6<q<K(11) or K(15)-.1<q<K(16)
    foule(0,K(4),.13);tada(.05,.14);cloche(K(1),1568,.14);tada(K(1)+.05,.12)
    for i in range(18):cloche(K(1)+.2+i*.16,2093+300*(i%4),.025,.3)
    steps(K(2),K(2)+1.1,670);add(K(3)+.35,cloth(.2),.2)
    for i in range(5):cloche(K(3)+.6+i*.13,2600+200*(i%2),.05,.25)
    t=tt(.5);add(K(4)-.3,bp(rg.standard_normal(len(t)),300,3000)*np.sin(np.pi*t/.5)*(1+np.sin(2*np.pi*18*t)),.25);boum(K(4)-.1,.6)
    q=K(4);i=0
    while q<K(7)-.1:bip(q,1400 if i%2 else 1100,.05);q+=.42;i+=1
    for i in range(21):add(K(5)+.035*i,cloth(.07),.12)
    boum(K(6),.5);wsh(K(7)-.25,.35,.25);cloche(K(7),1568,.08);stamp(K(8));boum(K(8),.7);trombone(K(8)+.1);P((K(9),480),);stamp(K(10));boum(K(10),.5)
    P((K(11)+.1,520),(K(11)+.4,460));wsh(K(12)-.25,.3,.25);tada(K(12),.13);w=[q[2] for q in J['words'] if q[0]=='p12' and q[1].startswith('comprendre')][0];tada(w,.13)
    for i in range(18):bip(K(13)+.1+1.4*i/18,500+50*i,.05)
    boum(K(13)+1.5,.6);tada(K(13)+1.5,.12)
    for i in range(4):wsh(K(14)-.2+(K(15)-K(14))*i/4,.3,.2)
    wsh(K(15)-.35,.35,.3);foule(K(15),2,.06);P((K(16),620),);cloche(K(16)+.3,1047,.1)
    a=K(16)+1.75;t=tt(.45);add(a-.05,np.sin(2*np.pi*(1500*t-1300*t*t))*np.sin(np.pi*t/.45),.1);add(a+.05,cloth(.3),.4);boum(a+.27,.8);trombone(a+.35);foule(a+.3,1.9,.2)
elif NOM=='mamie':
    VMUS=1.45;TEMPO=.25;CALME=lambda q:K(1)-.1<q<K(4) or K(14)<q<K(16)
    birds(0,K(3),14,.03);add(.3,cloth(.4),.3);add(.9,cloth(.4),.3);t=tt(1.5);add(K(1)+.1,np.sin(2*np.pi*(150*t+40*t*t))*np.sin(np.pi*t/1.5)*.7,.12);boum(K(2)-.03,1.1);tada(K(2),.12);wsh(K(2)-.25,.35,.35);stamp(K(3)+.1)
    for i in range(8):wsh(K(3)+.1+i*.21,.16,.1)
    wsh(K(4)-.25,.35,.25);P((K(4)+.05,480),)
    for i in range(50):bip(K(5)+i*.048,500+14*i,.03)
    P((K(6),520),(K(8),620));w=[q[2] for q in J['words'] if q[0]=='p7' and q[1].startswith('dix')][0]
    for i in range(10):add(w+.05+i*.06,pop(380+15*i),.16)
    for i in range(4):add(K(9)-.1+i*.13,pop(620+60*i),.2)
    boum(w+.6,.4);tada(K(9)+.05,.14);wsh(K(11)-.35,.35,.25);b=[q[2] for q in J['words'] if q[0]=='p13' and q[1].startswith('trottines')][0]-.15
    q=K(11)-.1
    while q<K(15)-.3:
        v=600/300 if b<q<K(13)+1.95 else 230/205;add(q,thud(92,.14,.45),.26);q+=1/v
    birds(K(11),K(15),9,.025);P((K(12),560),(K(14)+.1,640));cloche(K(14)+.3,1047,.08);wsh(K(15)-.35,.35,.25);course(K(15)-.1,K(17)+.1,560,310,.24);t=tt(1.2);add(K(16)-.1,bp(rg.standard_normal(len(t)),200,2500)*np.minimum(1,t*1.5),.2)
    course(K(16)+.05,K(17)+2.4,700,220,.2);boum(K(17)-.03,.9);tada(K(17),.24);wsh(K(17)-.1,.9,.45);foule(K(17)+.1,1.8,.12)
elif NOM in __import__('son4').S:
    import son4;exec(son4.W);exec(son4.S[NOM])
elif NOM in __import__('son5').S:
    import son4,son5;exec(son4.W);exec(son5.S[NOM])
else:
    TEMPO=.4;VMUS=1.35;CALME=lambda q:q<K(4) or K(13)<q<K(18)
    birds(0,K(8),26,.03);t=tt(7);n=bp(rg.standard_normal(len(t)*2),200,900);add(0,n/abs(n).max()*.6*(.6+.4*np.sin(np.arange(len(n))/r*1.3)),.05)
    wsh(K(3)+.35,1.1,.18);P((K(1)+.4,480),(K(4),520),(K(7)+.1,640))
    for i in range(int((K(6)-K(5))/.25)):bip(K(5)+i*.25,1200,.07)
    t=tt(.4);add(K(6),np.sin(2*np.pi*(700*t-600*t*t))*np.sin(np.pi*t/.4),.12);eau(K(6)+.32);eau(K(6)+.75);wsh(K(8)-.95,.95,.34)
    for i in range(54):bip(K(8)+.02+i*.027,800+14*i,.04)
    w=[q[2] for q in J['words'] if q[0]=='p9' and q[1].startswith('vingt')][0];tada(w+.25,.14);boum(w+.25,.4)
    wsh(K(10)-.3,.35,.3);boum(K(10)-.02,.5);P((K(11)+.05,520),(K(12)+.05,600),(K(13)+.05,680))
    for i in range(5):boum(K(14+i),.35+.08*i);cloche(K(14+i),[523,587,659,784,1047][i],.13,1)
    tada(K(18)+.05,.2);foule(K(18),1.2,.06);t=tt(1.1);add(K(19)+.2,np.sin(2*np.pi*(500*t+90*np.sin(2*np.pi*5*t)/5))*np.sin(np.pi*t/1.1)*.6,.06)
    t=tt(.36);add(K(20),np.sin(2*np.pi*(900*t-1000*t*t)),.09);boum(K(20)+.34,1.1);add(K(20)+.34,cloth(.6),.3)
    for i in range(8):bip(K(20)+.7+i*.14,2100+300*(i%3),.04)
# piano à pouces : 4 accords, s'éclaircit avec le matin
ch=ACC;b=TEMPO;mus=(L.copy(),R_.copy());L[:]=0;R_[:]=0
k=0
while k*b<D-.8:
    c=ch[(k//8)%4];q=k*b;up=OCT(q);pat=[0,2,1,3,2,1,3,2][k%8]
    if not CALME(q) or k%4==0:add(q,note(c[pat]*2 if up==2 else c[pat],1.5,3.4),.055,(pat-1.5)*.35)
    if k%8==0:
        t=tt(3.1);y=sum(np.sin(2*np.pi*f/2*t+i)+.5*np.sin(2*np.pi*f*1.003*t) for i,f in enumerate(c));add(q,y*np.sin(np.pi*t/3.1)**1.2,.016)
    k+=1
v=wave.open(NOM+'_voix.wav');v=np.frombuffer(v.readframes(v.getnframes()),'<i2')/32768;v=np.pad(v,(0,max(0,N-len(v))))[:N]
e=np.convolve(np.abs(v),np.ones(9600)/9600,'same');duck=1/(1+4.5*e)
o=np.stack([v+(mus[0]*1.25+L*VMUS)*duck,v+(mus[1]*1.25+R_*VMUS)*duck],1)
f=int(.35*r);o[-f:]*=np.linspace(1,.0,f)[:,None];o/=abs(o).max()/.9
w=wave.open(NOM+'_mix.wav','w');w.setparams((2,2,r,0,'NONE',''));w.writeframes((o*32767).astype('<i2').tobytes())
