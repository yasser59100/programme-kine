# Bruitages du lot hôpital : plus doux, peu de coups sourds
S={
'moral':"""
VMUS=1.3;TEMPO=.32;CALME=lambda q:K(2)<q<K(4)
P((.2,420),);rep_(K(1)+.15,K(2)-.3,.45,lambda q,i:add(q,thud(260,.07,1.2),.2));plan_(2,4,5,7,8,10,12);rep_(K(2)+.3,K(3)-.1,.12,lambda q,i:add(q,cloth(.05),.07))
for i in range(7):add(K(3)-.02+i*.045,thud(700,.03,1.8),.18)
trombone(K(3)+.8);t=tt(.7);add(K(4)+.35,np.sin(2*np.pi*(240*t+90*t*t))*np.sin(np.pi*t/.7)*(.6+.4*np.sin(2*np.pi*19*t)),.05);birds(K(4)+.6,K(5),3,.02);bips(K(5)+.1,1.6,34,480,14,.028)
P((w_('p6','déprime')-.55,520),(w_('p6','l’anx')-.55,580));zip_(w_('p6','alléger'),700,350,1.2,.05);birds(K(7),K(8),6,.024);pas_(K(7),K(8)-.3,.95,.16);ding(K(8),1047,.12);rep_(K(8)+.3,K(10)-.3,.5,lambda q,i:bip(q,1200,.04));P((K(9),620),)
for a in (K(10)+.5,K(11)+.5):add(a,thud(100,.18,.6),.55)
P((K(10),520),(K(11),600));pas_(K(12),D-.6,1.1,.2);rep_(K(12)+.3,D-.6,.286,lambda q,i:add(q,pop(700+120*(i%2)),.05));birds(K(12),D-.4,9,.022);tada(K(13),.2);ding(K(14)+.1,1319,.09)
""",
'dodo':"""
VMUS=1.2;TEMPO=.44;ACC=NUI;CALME=lambda q:q<K(3) or q>K(15);OCT=lambda q:2 if K(10)<q<K(12) else 1
rep_(.2,K(3)-.2,.5,lambda q,i:bip(q,1400 if i%2 else 1100,.03))
def sau_(q,p,g=.07):
    t=tt(.5);add(q,np.sin(2*np.pi*(300*t+260*t*t))*np.sin(np.pi*t/.5),.07);mouton(q+.5,p,g)
P((K(2)+.05,480),);sau_(K(3)+.05,1.1);sau_(K(4)+.1,1.0)
for i in range(11):add(K(5)+.75+i*.13,thud(80,.16,.3),.2)
for i,p in enumerate((1.2,.85,1.05)):mouton(K(5)+.35+.35*i,p,.045)
wsh(K(6)-.3,.35,.2);zip_(K(7)-.45,260,900,.8,.08);tada(K(7)+.15,.14);birds(K(7),K(8),5,.024);bips(K(8)+.05,1.5,33,500,10,.026);P((w_('p9','s’endormir')-.1,520),(w_('p9','peu'),620),(w_('p9','mieux')-.1,560));ding(w_('p9','mieux')+.2,784,.08)
plan_(10,11,12,14);pas_(K(10),K(10)+.9,.8,.18);wsh(K(10)+.8,.3,.18);birds(K(10),K(11),3,.022)
for i in range(7):cloche(K(11)+.2+i*.17,[523,587,659,784,880,1047,1175][i],.05,1)
rep_(K(12)+.1,K(13),.449,lambda q,i:(add(q,thud(90,.16,.5),.35),add(q+.2,thud(900,.05,2),.1)));stamp(K(13)+.1);mouton(K(13)+.6,.7,.05);cloche(K(14),523,.07,1.6)
sau_(K(15)+.05,1.05,.05);t=tt(.5);add(K(16)+.05,np.sin(2*np.pi*(300*t+200*t*t))*np.sin(np.pi*t/.5),.06);t=tt(1.3);add(K(16)+.95,np.sin(2*np.pi*(520*t-110*t*t))*np.sin(np.pi*t/1.3),.05)
for i in range(3):add(K(17)+.5+i*1.15,bp(rg.standard_normal(int(1.0*r)),200,900)*np.sin(np.pi*tt(1.0)/1.0)**2*3,.05)
""",
'prenom':"""
VMUS=1.35;TEMPO=.29;CALME=lambda q:q<K(4) or K(7)<q<K(8)
birds(0,K(1),4,.024);P((.75,440),);plan_(1,4,6,7,8,9,11);course(K(1),K(4)-.2,430,310,.2)
for k in (2,3):
    for i in range(12):add(K(k)+i*.05,cloth(.1),.17,rg.uniform(-.6,.6))
P((K(2),480),(K(3),540),(K(4)+.1,420),(K(4)+1.4,520));ding(K(5),1047,.13);tada(K(5)+.05,.13);pas_(K(6),K(7)-.2,.79,.2);birds(K(6),K(7),4,.022)
for i in range(10):add(K(7)+.1+i*.09,pop(400+32*i),.15)
P((w_('p7','avec')-.1,520),);pas_(w_('p7','avec')+.2,K(8)-.3,.85,.12);pas_(K(8),w_('p8','pédaler')-.3,.68,.22);birds(K(8),w_('p8','améliorait'),6,.022);wsh(w_('p8','pédaler')-.4,.35,.22);rep_(w_('p8','pédaler'),w_('p8','améliorait')-.3,.17,lambda q,i:bip(q,2300,.016));cloche(w_('p8','pédaler')+.3,2349,.07,.6);cloche(w_('p8','pédaler')+.45,2349,.07,.6)
wsh(w_('p8','améliorait')-.35,.35,.2);zip_(w_('p8','mémoire')-.3,400,900,1.2,.05);zip_(w_('p8','attention')-.3 if any(q[1].startswith('attention') for q in J['words']) else K(9)-1,450,1000,1.2,.05)
for i in range(12):add(K(9)+.15+i*.11,pop(480+24*i),.12)
P((K(10),620),);pas_(K(11),K(14)-.2,.87,.2);birds(K(11),D-.4,8,.022);ding(K(12),1568,.14);ding(K(12)+.12,2093,.1);tada(K(14),.2);n=bp(rg.standard_normal(int(.25*r)),900,6000);add(K(14)+.6,n/abs(n).max()*np.exp(-22*tt(.25)),.6)
""",
'clope':"""
VMUS=1.3;TEMPO=.33;ACC=NUI;CALME=lambda q:q<K(7);OCT=lambda q:2 if q>K(12) else 1
def souf_(a,d=.8,g=.16):
    n=bp(rg.standard_normal(int(d*r)),300,2200);add(a,n/abs(n).max()*np.sin(np.pi*tt(d)[:len(n)]/d)**1.2,g)
for a,b,c in ((0,1,2),(4,5,6)):
    t=tt(.6);add(K(a),np.sin(2*np.pi*70*t)*(.5+.5*np.sin(2*np.pi*13*t))*np.sin(np.pi*t/.6),.22);pshh(K(b)+.1,.35,.09);zip_(K(c),800,260,.6,.06);souf_(K(c)+.1)
wsh(K(3)-.3,.3,.2);rep_(K(3),K(4)-.15,.09,lambda q,i:bip(q,1300,.035));wsh(K(4)-.25,.25,.2);plan_(7,9,11,13,15)
rep_(K(7)+.1,K(9)-.4,.8,lambda q,i:(souf_(q,.35,.1),add(q+.3,thud(180,.08,.9),.2)));bips(K(9)+.05,1.4,26,480,14,.028)
for i in range(6):add(K(10)+.15+i*.2,pop(460+50*i),.15)
for m in ('d’anxiété',):P((w_('p10',m)-.3,520),(K(11)-1.2,580))
zip_(w_('p10','d’anxiété'),600,320,.9,.04);pas_(K(11),K(13)-.3,.86,.22);ding(K(12)+.1,784,.12);ding(K(12)+.3,988,.1);P((w_('p13','traitement')-.35,560),(K(14)+.3,480))
birds(K(15),D-.4,12,.026);P((K(16),440),);pas_(K(17),D-.4,.84,.22);zip_(K(17),700,260,1.2,.04);tada(K(18),.18);souf_(K(18)+.1,1,.13)
""",
'assiette':"""
VMUS=1.4;TEMPO=.27;CALME=lambda q:q<K(4)-.1
cloche(.05,1319,.09,1)
for p,m,o in ((1,'beige',.1),(2,'beige',.35),(3,'beige',.45)):
    a=w_('p%d'%p,m)-o;add(a,thud(150,.12,1),.55);add(a+.02,thud(1100,.05,.8),.12)
trombone(K(3)+1.3);plan_(4,5,7,9,12,14);a=w_('p4','couleur')-.35
for i in range(8):cloche(a+i*.06,[523,587,659,698,784,880,988,1047][i],.09,1)
for i in range(16):add(K(5)+.05+i*.05,pop(400+18*i),.1)
foule(w_('p5','plus'),1.6,.07);zip_(w_('p6','allégeait'),650,360,1.4,.05);rep_(K(7)+.1,K(7)+.8,.09,lambda q,i:add(q,pop(500+90*(i%4)),.08));stamp(K(7)+.8);ding(K(8),988,.12)
for p,m in ((9,'fruit'),(10,'légume')):
    a=w_('p%d'%p,m)-.1;add(a,thud(170,.12,.9),.5);ding(a+.03,1175,.08)
wsh(K(11)-.3,.45,.2);rep_(K(11)+.2,K(11)+1.1,.11,lambda q,i:add(q,pop(380+45*i),.09));zip_(w_('p11','place')-.2,500,200,.5,.07);P((K(12),520),);tada(K(13),.17);P((K(13)+.4,760),(K(13)+.7,860))
for i in range(8):add(K(14)+i*.11,pop(420+60*i),.2)
for i in range(9):
    a=K(15)+i*.4
    if a<D-.6:zip_(a,500,1500,.3,.035);n=bp(rg.standard_normal(int(.7*r)),400,6000);add(a+.3,n/abs(n).max()*np.exp(-7*tt(.7)),.12,(-.4,.4)[i%2]);cloche(a+.32,[784,988,1175][i%3],.05,1)
tada(K(15),.14)
""",
'tirelire':"""
VMUS=1.4;TEMPO=.27;CALME=lambda q:K(9)<q<K(10) or K(14)<q<K(15)
def cling_(a):
    cloche(a,2093,.16,1);cloche(a+.05,2637,.13,1.1);cloche(a+.1,3136,.07,.8);add(a+.02,pop(320),.3)
P((.1,520),);t=tt(.3);add(K(1)+.2,np.sin(2*np.pi*(700*t-700*t*t))*np.sin(np.pi*t/.3),.1);stamp(K(1)+.35);rep_(K(2),K(3)-.2,.449,lambda q,i:add(q,thud(300,.06,1.4),.2));ding(K(2),1568,.12);plan_(3,5,7,9,11,13,14,17)
rep_(K(3),K(4)-.15,.48,lambda q,i:add(q,thud(190+8*i,.09,1),.32));pas_(K(5),K(6)-.2,.8,.24);birds(K(5),K(6),4,.024);rep_(K(7),K(8)-.15,.449,lambda q,i:add(q,cloth(.3),.24))
for k in (4,6,8):cling_(K(k)+.02)
P((K(9)+.1,440),);ding(K(10),1047,.13);rep_(K(10),K(10)+.5,.1,lambda q,i:cloche(q,2400+200*(i%3),.04,.3));P((w_('p11','mondiale'),520),)
for i in range(60):bip(K(12)+i*.026,700+14*i,.028)
a=w_('p13','cent')-.1
for i in range(30):bip(a+i*.053,420+22*i,.032)
ding(a+1.6);b=w_('p13','renforcement')-.35;add(b,thud(120,.2,1),.5);add(b+.2,thud(120,.2,1),.4)
P((K(15),520),);rep_(K(15)+.2,K(16)-.3,.35,lambda q,i:add(q,thud(220,.08,.7),.16));cling_(K(16)+.77);t=tt(1.2);add(K(18)-1.3,np.sin(2*np.pi*(110*t+50*t*t))*np.sin(np.pi*t/1.2)*(.6+.4*np.sin(2*np.pi*22*t)),.12)
rep_(K(17)+1,K(18)+.9,.09,lambda q,i:cloche(q,2300+260*((i*5)%4),.022,.25));add(K(18)+1.25,thud(110,.25,.8),.7);cling_(K(18)+1.28);tada(K(18)+1.35,.2)
"""}
