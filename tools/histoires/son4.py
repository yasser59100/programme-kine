# Bruitages du lot 3, un bloc par film (exécuté dans son.py)
W="""
def w_(p,m):
    for q in J['words']:
        if q[0]==p and q[1].lower().startswith(m):return q[2]
    return T[p]
def rep_(a,b,pas,f):
    q=a;i=0
    while q<b:f(q,i);q+=pas;i+=1
def bips(a,d,n=30,f0=600,df=14,g=.032):
    for i in range(n):bip(a+i*d/n,f0+df*i,g)
def ding(a,f=1047,g=.12):cloche(a,f,g,1.2)
def zip_(a,f0=300,f1=1500,d=.4,g=.1):
    t=tt(d);add(a,np.sin(2*np.pi*(f0*t+(f1-f0)*t*t/(2*d)))*np.sin(np.pi*t/d)**.5,g)
def pas_(a,b,p=.6,g=.24):rep_(a,b,p,lambda q,i:add(q,thud(92,.14,.45),g))
def grin(a,d=.9,g=.05,f0=420):
    n=int(d*r);t=np.arange(n)/r;f=f0+180*np.sin(np.pi*t/d)+40*np.sin(2*np.pi*7*t);ph=2*np.pi*np.cumsum(f)/r;add(a,(np.sign(np.sin(ph))*.5+np.sin(ph*2.01)*.5)*(.55+.45*np.sin(2*np.pi*31*t))*np.sin(np.pi*t/d)**.7,g)
def plan_(*k):
    for i in k:wsh(K(i)-.3,.35,.22)
"""
S={
'semaine':"""
VMUS=1.4;TEMPO=.28;CALME=lambda q:K(4)<q<K(7)
for a in (K(1),K(3),K(5),K(5)+.35,K(5)+.7):stamp(a-.02)
trombone(K(5)+1.0);stamp(w_('p6','raté'));P((K(7),520),);plan_(7);bips(K(8),3.2,40,500,16)
for i in range(5):add(K(9)+.2+.06*i,pop(420+40*i),.14)
for i in range(2):add(w_('p9','celles')+.3+.1*i,pop(620+90*i),.22)
ding(w_('p9','aussi'));P((K(10),480),);plan_(11,13,16,17);tada(K(11),.2);foule(K(11),1.2,.06)
rep_(K(12)-1,K(13)-.2,.16,lambda q,i:bip(q,2300,.02));cloche(K(12)+.1,2349,.09,.6);cloche(K(12)+.25,2349,.09,.6)
birds(K(11),K(16),10,.022);pas_(K(13),K(16)-.3,.82);P((K(16)+.1,560),(K(16)+.35,680));stamp(K(16)+1.2);tada(K(16)+1.25,.12);birds(K(17),D-.4,8,.025);P((K(18),600),)
""",
'canape':"""
VMUS=1.4;TEMPO=.3;ACC=NUI;CALME=lambda q:K(3)-.1<q<K(8);OCT=lambda q:2 if q>K(8) else 1
P((K(0),480),(K(1),520),(K(2),560));t=tt(1.3);add(K(4)-.2,(np.sin(2*np.pi*(62*t+6*np.sin(9*t)))+.5*np.sign(np.sin(2*np.pi*31*t)))*np.sin(np.pi*t/1.3),.2);boum(K(4)-.1,.6)
for k in (5,6,7):
    for i in range(3):add(K(k)+.3+i*.13,thud(150-20*i,.1,1.6),.4)
    t=tt(.4);add(K(k)+.6,np.sin(2*np.pi*(190*t-150*t*t))*np.sin(np.pi*t/.4),.16)
boum(K(8)-.02,1);tada(K(8),.2);zip_(K(8),260,1300,.5,.12);plan_(9,11,15);rep_(K(9),K(10)-.6,.5,lambda q,i:bip(q,1200,.04));P((K(10)-.1,560),);bips(K(10)+.7,3.4,44,420,9,.026);ding(K(10)+4.1)
P((K(12),560),);pas_(K(13),K(15)-.4,.6);birds(K(12),K(15),4,.018);t=tt(1.1);add(K(15)+.2,np.sin(2*np.pi*(60*t+8*np.sin(11*t)))*np.sin(np.pi*t/1.1),.3);zip_(K(16)+.3,1200,300,.6,.08);boum(K(16)+.9,.7);rep_(K(16)+1.0,K(16)+2.2,.2,lambda q,i:add(q,thud(160,.09,1.5),.35));t=tt(.5);add(K(16)+2.4,np.sin(2*np.pi*(120*t-50*t*t))*np.exp(-4*t)*np.sign(np.sin(2*np.pi*34*t)),.16)
""",
'meteo':"""
VMUS=1.35;TEMPO=.27;ACC=NUI;OCT=lambda q:2;CALME=lambda q:K(4)-.1<q<K(10)
for i,f in enumerate((784,988,1175,1568)):cloche(.05+i*.16,f,.12,1)
P((K(2),560),(K(3),480),(K(5),480),(K(7),480))
for a,g in ((K(4),.9),(K(6),.8),(K(8),1.1)):
    n=bp(rg.standard_normal(int(1.6*r)),30,420);add(a,n/abs(n).max()*np.exp(-2.6*tt(1.6)),g);add(a,cloth(.12),.4)
n=bp(rg.standard_normal(int((K(10)-K(4))*r)),1800,7000);add(K(4),n/abs(n).max()*np.linspace(.4,1,len(n)),.08);n=bp(rg.standard_normal(int(3*r)),200,900);add(K(7),n/abs(n).max()*np.sin(np.pi*tt(3)/3)*(.7+.3*np.sin(tt(3)*5)),.3)
stamp(K(8)+.05);plan_(10,13,15);P((K(10)+.3,520),);t=tt(3.6);add(K(11),np.sin(2*np.pi*(700*t-90*t*t)),.018);ding(K(12)-.3,1319);tada(K(12),.13);birds(K(12),K(14),9,.024);pas_(K(13),K(14)-.2,.82);wsh(K(14)-.3,.3,.2);P((w_('p14','consulte'),640),);tada(K(16),.2);birds(K(16),D-.3,6,.022);wsh(K(17)+.1,.35,.3);rep_(K(17)+.6,D-.6,.23,lambda q,i:add(q,pop(1300+200*(i%3)),.045))
""",
'grince':"""
VMUS=1.4;TEMPO=.29;ACC=NUI;OCT=lambda q:2 if q>K(6) else 1;CALME=lambda q:q<K(6) or K(14)<q<K(16)
grin(.35,1.0,.07);P((K(1),520),);stamp(K(2));wsh(K(3)-.1,.5,.25)
for a in (K(3)+.5,K(3)+1.75):add(a,thud(900,.05,2.2),.3);add(a+.05,thud(700,.05,2),.24);grin(a,.35,.045,620)
t=tt(.5);add(K(4)+.1,np.sin(2*np.pi*(1800*t+900*t*t))*np.exp(-6*t),.07);boum(K(6)-.02,1);tada(K(6),.2);plan_(7,9,10,11,12,14)
for i in range(54):add(K(7)+.08+i*.045,cloth(.05),.08)
zip_(K(8)+.2,900,350,1.0,.05);zip_(w_('p8','gestes'),350,1000,1.0,.05);ding(w_('p8','gestes')+1)
P((K(9),520),(K(10),600),(K(11),680));pas_(K(12),K(14)-.2,.82);add(K(12)+.4,thud(900,.05,2),.18);add(K(12)+1.4,thud(900,.05,2),.18);birds(K(12),K(14),6,.022)
grin(K(15),1.1,.075);P((K(16)+.3,620),);rep_(K(16)+1.1,D-.8,.3,lambda q,i:add(q,pop(500+80*(i%3)),.07));tada(K(16)+1.3,.14)
""",
'sol':"""
VMUS=1.35;TEMPO=.31;CALME=lambda q:K(5)<q<K(7)
P((.15,420),);wsh(K(2)-.2,.45,.25);trombone(K(2)+.1);wsh(K(3)+.1,.7,.14);boum(K(4)+.75,.5);mouton(K(4)+.2,2.3,.03)
rep_(K(5)+.1,K(7)-.3,.52,lambda q,i:add(q,cloth(.3),.16));plan_(7,11,13,18);P((K(7)+.4,480),(K(8),540),(K(9),620),(K(10),700));bips(K(11)+.2,2,24,500,18,.026);P((w_('p11','ceux'),560),);ding(w_('p11','vivaient'));P((K(12),480),)
boum(K(14)-.1,.35);add(K(15)+.3,thud(110,.15,.6),.4);wsh(K(15)-.1,.5,.14);add(K(16)+.4,thud(110,.15,.6),.4);wsh(K(16),.4,.14);zip_(K(17),250,900,.4,.09);tada(K(17)+.35,.22);wsh(K(18)+.3,.9,.2);mouton(K(19),2.4,.05);add(K(19),pop(300),.3)
""",
'cles':"""
VMUS=1.45;TEMPO=.25;CALME=lambda q:K(14)-.1<q<K(15)
def cl_(a,g=.05):
    for i in range(5):cloche(a+i*.05,2600+330*((i*7)%5),g,.35)
P((K(1),500),);add(K(2),cloth(.7),.35);stamp(K(3));plan_(4,6,7,8,12,14);wsh(K(4)+.1,.4,.35);rep_(K(4)+.3,K(6)-.2,.2,lambda q,i:add(q,cloth(.12),.16));stamp(K(5));n=bp(rg.standard_normal(int(1*r)),90,260);add(K(6)-.1,n/abs(n).max()*.6,.12);ding(K(6),1568,.1);trombone(K(6)+.1)
P((K(7),460),(K(7)+.2,520),(K(7)+.4,580),(K(8),620));pas_(K(9)-.1,K(10)-.3,.63,.18)
for i in range(38):bip(K(10)+i*(w_('p10','pas')-K(10))/38,520+16*i,.034)
boum(w_('p10','pas')+.1,.5);tada(w_('p10','pas')+.1,.14);P((K(11),480),);birds(K(12),K(14),10,.024);pas_(K(12),K(14)-.2,.79);wsh(K(15)-.15,.35,.35);cl_(K(15));cl_(K(15)+.35);cl_(K(15)+.75);tada(K(15)+.05,.17);add(K(15)+1.15,thud(300,.06,1.4),.4)
""",
'chaise':"""
VMUS=1.45;TEMPO=.26;CALME=lambda q:K(2)-.1<q<K(4) or K(15)<q<K(16)
cloche(.08,660,.13,1.4);cloche(.45,660,.1,1.4);wsh(K(1)+.1,.5,.15);boum(K(2)+.05,.4);boum(K(3)-.02,.7);trombone(K(3)+.15)
for i in range(4):add(K(3)+.3+i*.3,thud(320,.07,1.2),.24)
rep_(K(5),K(6)-.2,.5,lambda q,i:(add(q,thud(92,.14,.45),.2),add(q+.12,thud(330,.06,1.2),.14)));plan_(6,8,11,12,13,14);bips(K(6)+.1,1.6,20,400,14,.03);P((w_('p6','soixante'),600),);zip_(w_('p6','effaçait'),900,300,1,.05);ding(w_('p6','effaçait')+.9);P((K(7),480),(K(8),480));stamp(K(9));boum(K(10),.6)
for i in range(3):add(K(10)+.1+i*.1,pop(480+110*i),.3)
for a in (K(11)+.38,K(12)+.4,K(13)+.2):add(a,thud(260,.12,1.8),.6);zip_(a+.02,900,300,.5,.06)
pas_(K(11),K(12)-.2,.65,.2);tada(K(14),.12);t=tt(.7);add(K(15),np.sin(2*np.pi*(120*t+160*t*t))*np.minimum(1,t*3)*(.6+.4*np.sin(2*np.pi*22*t)),.14);add(K(16)-.02,pop(280),1.3);boum(K(16),.8);zip_(K(16)+.05,300,1500,.7,.12);tada(K(16)+.1,.24);foule(K(16)+.1,1.6,.12);add(K(16)+1.5,thud(200,.2,1.6),.4)
""",
'cerveau':"""
VMUS=1.35;TEMPO=.3;ACC=NUI;OCT=lambda q:2 if q>K(5) else 1;CALME=lambda q:q<K(5) or K(12)-.1<q<K(16)
wsh(.9,1.2,.2);boum(K(1)-.02,.8);cloche(K(1),180,.1,1.6);P((K(2)+.1,420),);trombone(K(3)-.1);wsh(K(4)-.3,.35,.2);tada(K(5),.2);pas_(K(4),K(6)-.2,.7);birds(K(4),K(6),5,.02);plan_(6,8,12)
for m in ('mémoire','attention'):zip_(w_('p7','la' if m=='mémoire' else 'l'),400,1000,.9,.03)
P((K(7)+.4,520),(w_('p7','l’attention'),600),(w_('p7','la'),680),(K(8),520),(K(9),600),(K(10),680),(K(11),480))
for a,b in ((12,13),(14,15)):
    add(K(a)+.45,thud(80,.3,.4),.7);n=bp(rg.standard_normal(int(.3*r)),2500,9000);add(K(b),n/abs(n).max()*np.exp(-12*tt(.3)),.12);cloche(K(b),[784,988][a==14],.16,1.6);add(K(b)-.01,thud(500,.05,1),.4)
for i in range(18):add(K(16)-.1+i*.035,thud(260,.04,1.6),.2)
tada(K(16)+.15,.24);foule(K(16)+.2,2,.08);P((w_('p17','acheté'),700),);rep_(K(17),D-.6,.63,lambda q,i:add(q,thud(130,.12,1.2),.18))
""",
'os':"""
VMUS=1.4;TEMPO=.27;ACC=NUI;CALME=lambda q:q<K(3);OCT=lambda q:2 if q>K(3) else 1
def osb(a,g=.25):add(a,thud(620,.06,1.4),g);add(a+.045,thud(820,.05,1.2),g*.8)
for i in range(3):add(K(1)+.16+i*.37,thud(190,.12,1),.9)
P((K(2),520),);wsh(K(3)-.35,.45,.35);boum(K(3)-.05,.8);tada(K(3),.14)
rep_(K(3)+.3,K(6)-.2,.36,lambda q,i:osb(q,.13));stamp(K(5));plan_(6,9,10,12);P((K(6)+.1,480),(K(7),540));zip_(K(8)-.1,300,900,.9,.06);tada(K(8)+.1,.12);bips(K(9)+.1,1.3,26,700,10,.024);bips(w_('p9','huit'),2.2,8,500,60,.06);zip_(w_('p9','amélioré'),350,1000,1.3,.05);ding(w_('p9','amélioré')+1.3)
rep_(K(10),K(12)-.3,.86,lambda q,i:(add(q,thud(92,.14,.45),.22),osb(q+.1,.12)));P((w_('p10','porte'),560),(w_('p10','renforce'),640));birds(K(10),K(12),5,.02)
rep_(K(13)-.05,D-.7,.449,lambda q,i:(add(q,thud(58,.22,.15),.55),osb(q+.22,.24)));tada(K(13),.2);foule(K(13),1.6,.08)
""",
'kilo':"""
VMUS=1.35;TEMPO=.3;CALME=lambda q:K(4)-.2<q<K(5)
boum(.12,.6);add(.15,thud(240,.2,.8),.5);P((K(1),520),(K(3),600));ding(K(2),1175,.09);plan_(4,8,10,11);boum(K(4),.6);t=tt(1);add(K(4)+.2,np.sin(2*np.pi*(150*t-40*t*t))*np.sin(np.pi*t)*.7,.14)
a=w_('p5','moins')-.15;zip_(a,400,1100,.45,.1);q=w_('p5','quatre')-.05
for i in range(4):add(q+i*.13,pop(430+70*i),.35);cloche(q+i*.13,[523,659,784,1047][i],.09,.8)
rep_(K(6),K(8)-.3,.785,lambda q,i:boum(q,.35));tada(K(7),.2);pas_(K(8),K(10)-.2,.83);birds(K(8),K(10),7,.022);P((K(9),620),(w_('p10','si'),560));t=tt(1.5);n=bp(rg.standard_normal(len(t)),300,2400);add(K(12),n/abs(n).max()*np.sin(np.pi*t/1.5)**1.5,.28);ding(K(12)+.8,784,.1);tada(K(12)+1.2,.1)
""",
'chemins':"""
VMUS=1.35;TEMPO=.31;CALME=lambda q:K(9)-.1<q<K(10)
boum(.15,.3);wsh(K(1)-.15,.8,.25);birds(K(1),K(7),9,.022);wsh(K(2)-.1,.35,.15);boum(K(3),.4);P((K(3),420),);wsh(K(4)-.1,.35,.15);boum(K(5),.4);P((K(5),560),(K(6),480));plan_(7,12,13)
bips(K(7)+.1,.9,30,700,8,.022);rep_(K(8),K(10)-.2,.11,lambda q,i:add(q,thud(130+20*(i%3),.05,.6),.11));wsh(K(9)-.1,.6,.2);t=tt(1.1);add(K(9)+.1,np.sin(2*np.pi*(200*t+90*t*t))*np.minimum(1,t*2),.05);boum(K(10),.7);tada(K(10),.24);foule(K(10),1.8,.14);P((K(11)+.1,560),(K(12)+.1,520));pas_(K(13),K(14)-.2,.9,.28);n=bp(rg.standard_normal(int(2.6*r)),200,900);add(K(14)-.4,n/abs(n).max()*np.sin(np.pi*tt(2.6)/2.6),.12);tada(K(14),.22);birds(K(14),D-.3,7,.022)
""",
'sprint':"""
VMUS=1.45;TEMPO=.235;CALME=lambda q:K(2)-.02<q<K(6) or K(13)-.2<q<K(14)
foule(0,K(2),.2);foule(K(14),D-K(14)-.2,.2);course(.1,K(2),900,320,.3);boum(K(2)-.02,1);t=tt(.45);add(K(2),bp(np.sign(np.sin(2*np.pi*640*t))*np.exp(-5*t),400,5000),.12)
t=tt(K(4)-K(3)-.2);add(K(3),np.sin(2*np.pi*(1500*t-420*t*t))*(.5+.5*np.sign(np.sin(2*np.pi*19*t))),.045);n=bp(rg.standard_normal(len(t)),900,6000);add(K(3),n/abs(n).max(),.09)
coeur(K(4),K(6)-.3);plan_(6,11,12,13);P((K(6)+.1,520),);stamp(K(7));tada(K(8),.12);t=tt(K(11)-K(9)-.4);add(K(9)+.1,np.sin(2*np.pi*(420*t-55*t*t))*np.sin(np.pi*t/t[-1]),.05);boum(K(11)-.3,.35)
bips(K(11)+.2,3.6,44,420,9,.024);a=w_('p11','jusqu')-.6;zip_(a,900,350,1.4,.05);boum(a+1.5,.5);tada(a+1.5,.12);P((K(12)+.1,520),(w_('p12','avec'),620))
course(K(14),K(15)-.35,900,320,.34);wsh(K(14)-.1,.6,.3);add(K(15)-.27,thud(120,.18,1.2),1);boum(K(15)-.02,1);tada(K(15),.26);foule(K(15)-.05,D-K(15)-.1,.34);n=bp(rg.standard_normal(int(.4*r)),1500,7000);add(K(15)+.02,n/abs(n).max()*np.exp(-9*tt(.4)),.2)
""",
'feu':"""
VMUS=1.45;TEMPO=.24;CALME=lambda q:K(1)-.1<q<K(4) or q>K(13)
ding(.1,1319,.12);rep_(.3,K(4),.25,lambda q,i:bip(q,1000,.05));wsh(K(0)+1.1,.6,.2)
for k in (1,2,3):boum(K(k),.4);cloche(K(k),523,.12,.8)
cloche(K(4),1047,.16,1);tada(K(4),.14);pas_(K(4),K(5)-.2,.6);plan_(5,8,9,10,11,12);rep_(K(6),K(8)-.4,.55,lambda q,i:add(q,thud(100,.1,.4),.11));P((w_('p6','marcher'),560),);bips(w_('p6','allait'),1.6,24,500,20,.028);P((K(7),480),)
coeur(w_('p8','cœur'),w_('p8','cœur')+.6);P((w_('p8','cœur')-.05,480),(w_('p8','jambes')-.05,560),(w_('p8','l’équilibre')-.05,640),(K(9),520),(K(10),600),(K(11),680));pas_(K(11),K(12)-.2,.52);birds(K(9),K(12),6,.02)
rep_(K(12),K(13)-.1,.449,lambda q,i:add(q,thud(60,.2,.2),.4));tada(K(12),.12);boum(K(13),.6)
for a in (K(13)+.25,K(14)+.1):
    t=tt(.42);add(a,(np.sign(np.sin(2*np.pi*392*t))+np.sign(np.sin(2*np.pi*494*t)))*np.minimum(1,(.42-t)*20),.06)
course(K(14),K(14)+.55,760,320,.32);pshh(K(14)-.1,.5,.14);trombone(K(14)+.9)
""",
'poigne':"""
VMUS=1.4;TEMPO=.27;CALME=lambda q:K(1)-.1<q<K(2) or K(11)<q<K(13)
birds(0,K(1),5,.024);P((.2,520),);boum(K(1)-.02,.9)
for a in (K(1),K(13)):
    for i in range(6):add(a+i*.055,thud(500-40*i,.05,1.8),.3)
    t=tt(.5);add(a,np.sin(2*np.pi*(500*t+700*t*t))*np.exp(-3*t),.12)
plan_(3,5,7,8,9,10,11);P((K(3)+.2,480),(K(3)+.5,540),(K(3)+.8,600));bips(w_('p4','bonne'),2,28,420,18,.03);ding(w_('p4','meilleure')+.5);boum(K(5),.4);zip_(K(6)-.1,250,1000,1.3,.07);tada(K(6)+1.1,.12);pas_(K(7),K(8)-.2,.85);P((K(7),520),(K(8),600),(K(9),680));grin(K(8)+.2,.5,.03,240);boum(K(9)+.55,.4)
for i in range(4):add(K(10)+.1+i*.32,pop(440+80*i),.3);cloche(K(10)+.1+i*.32,[523,659,784,1047][i],.09,.8)
foule(K(11),K(13)-K(11),.14);cloche(K(12),880,.2,1.6);cloche(K(12)+.22,880,.18,1.6);boum(K(13)-.02,1);foule(K(13),D-K(13)-.2,.28);tada(K(14),.22)
""",
'chantier':"""
VMUS=1.35;TEMPO=.28;ACC=NUI;OCT=lambda q:2 if K(2)<q<K(5) or q>K(9) else 1;CALME=lambda q:q<K(2) or K(5)-.3<q<K(9)
coeur(.3,K(2)-.3);wsh(K(1)+.1,1.5,.3);boum(K(2)-.05,.6);tada(K(2),.14)
rep_(K(2)+.1,K(5)-.4,.698,lambda q,i:(add(q,thud(700,.06,2),.32),add(q,thud(160,.1,1),.24)));moteur(K(2),2.6,.06);moteur(K(3)+1.6,2.4,.06);cloche(K(3)+.4,1175,.06,.6)
n=bp(rg.standard_normal(int(3.4*r)),200,1500);add(K(5)-.4,n/abs(n).max()*np.sin(np.pi*tt(3.4)/3.4),.22);t=tt(1.6);add(K(6),(np.sin(2*np.pi*(80*t-20*t*t))+.4*np.sign(np.sin(2*np.pi*(40*t-10*t*t))))*(1-t/1.6),.16);stamp(K(7));boum(K(7),.5)
for i in range(2):
    t=tt(.3);add(K(7)+.35+i*.36,np.sign(np.sin(2*np.pi*330*t))*np.minimum(1,(.3-t)*20),.035)
plan_(8,9,11,13);P((K(8)+.2,460),(K(8)+.4,520));zip_(w_('p8','doublé')-.3,300,800,.8,.06);boum(w_('p8','doublé')+.3,.5);P((K(9),560),);n=bp(rg.standard_normal(int(2*r)),400,2600);add(K(10),n/abs(n).max()*np.sin(np.pi*tt(2)/2),.16);P((K(11),520),(K(12),580))
for i,f in enumerate((941,1336,941,1477)):bip(w_('p12','trente')+i*.16,f,.12)
zip_(K(14),300,900,.4,.08);boum(K(14)+.02,.6);tada(K(14)+.05,.22);moteur(K(14)+.1,2.6,.12);rep_(K(14)+.2,D-.5,.537,lambda q,i:(add(q,thud(700,.06,2),.3),add(q,thud(160,.1,1),.22)))
t=tt(.35);add(K(14)+.35,np.sign(np.sin(2*np.pi*440*t))*np.minimum(1,(.35-t)*20),.04)
""",
'nuage':"""
VMUS=1.25;TEMPO=.46;ACC=NUI if False else [[220,261.6,329.6,392],[174.6,220,261.6,349.2],[196,246.9,293.7,392],[261.6,329.6,392,493.9]];OCT=lambda q:2 if q>K(3) else 1;CALME=lambda q:q<K(3)
n=bp(rg.standard_normal(int(K(3)*r)),900,5200);add(0,n/abs(n).max()*np.minimum(1,tt(K(3))[:len(n)]*1.5),.05);n=bp(rg.standard_normal(int((K(2)-K(1))*r)),700,6500);add(K(1)-.1,n/abs(n).max()*.9,.09)
rep_(.4,K(1)-.2,1.55,lambda q,i:add(q,thud(80,.16,.3),.16));P((w_('p5','marcher'),480),(w_('p5','renforcer')-.2,540),(w_('p5','yoga')-.3,600))
add(K(8)+.4,cloth(.4),.16);add(K(8)+.6,thud(120,.12,.4),.24);add(w_('p8','puis')+.4,cloth(.4),.16);add(w_('p8','puis')+.6,thud(120,.12,.4),.24);birds(K(10)-.1,D-.4,8,.022);rep_(K(10),D-.6,1.03,lambda q,i:add(q,thud(88,.14,.4),.14))
""",
'banc':"""
VMUS=1.3;TEMPO=.42;ACC=[[261.6,329.6,392,493.9],[220,261.6,329.6,392],[174.6,220,261.6,349.2],[196,246.9,293.7,392]];CALME=lambda q:q<K(2) or K(12)-.2<q<K(13)
birds(0,K(5)-.3,16,.026);birds(K(6),K(10),7,.02);P((w_('p3','sport'),480),(w_('p3','sommeil'),540),(w_('p3','repas'),600));plan_(5,6)
for i in range(22):add(K(5)+i*.05,pop(420+18*i),.05)
for i in range(14):cloche(w_('p5','être')+i*.3,[523,659,784,988,1175][i%5],.035,1.4)
P((K(6),520),(K(7),580),(K(8),640));rep_(K(11)-.4,K(12)-.5,.075,lambda q,i:add(q,thud(1500,.02,1.6),.06));zip_(K(12)-.42,600,1500,.28,.1)
rep_(K(13)-1.2,K(14)-.3,.48,lambda q,i:add(q,thud(90,.14,.45),.2));cloche(K(13),1319,.1,1.4);cloche(K(13)+.14,1568,.09,1.6);boum(K(14)+.2,.2);cloche(K(14)+.9,2093,.06,.8)
"""}
