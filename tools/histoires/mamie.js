// Les genoux de Mamie
let VD;
const D1=()=>T.p11-.12,D2=()=>T.p15-.15;
function dM(t){const a=D1(),b=mot('p13','trottines')-.15,c=T.p13+1.95,V=[230,600,230];let d=0;d+=V[0]*(Math.min(t,b)-a);if(t>b)d+=V[1]*(Math.min(t,c)-b);if(t>c)d+=V[2]*(t-c);return d}
function marcheur(t){const b=mot('p13','trottines')-.15,c=T.p13+1.95,d=dM(t),r=E(t,b,b+.3)*(1-E(t,c,c+.3)),A=gait(0,d,205,1),B=courir(0,d,300,.8);const p=mixp(A,B,r);p.f={sm:.9,bl:clin(t),lx:.4,open:.3*r,cheek:.5*r};return p}
cams=function(){const K=T;
 plan(0,t=>{let x=60,y=-110,z=2.5;const a=E5(t,K.p0+.9,K.p1+.6);x=lp(x,20,a);y=lp(y,-330,a);z=lp(z,1.25,a);const b=E5(t,K.p2-.12,K.p2+.2);x=lp(x,-250,b);y=lp(y,-560,b);z=lp(z,1.65,b);const c=E5(t,K.p3-.05,K.p3+.5);x=lp(x,-110,c);y=lp(y,-420,c);z=lp(z,1.12,c);const q=secou(t,K.p2,20),r=secou(t,mot('p3','genoux'),16);return[x+q[0]+r[0],y+q[1]+r[1],z]},JOUR,scA,0);
 plan(K.p4-.05,null,NUIT,etude);
 plan(D1(),t=>[dM(t)+80,-400+(t>K.p14?0:0),1.1+.35*E(t,K.p14,K.p14+.5)],JOUR,scM);
 plan(D2(),t=>{const x=(t-D2())*560;let z=1.05,y=-400,X=x+60;const a=E5(t,mot('p16','baskets')-.25,mot('p16','baskets')+.05)*(1-E5(t,K.p17-.25,K.p17+.1));z=lp(z,2.1,a);y=lp(y,-150,a);X=lp(X,mamX(t)+40,a);const e=E5(t,K.p17+.6,END-1);X+=lp(0,170,e);z=lp(z,.82,e);y=lp(y,-520,e);return[X,y,z]},DORE,scF)};
function scA(t,cx,cy,z){const K=T;glow(cx+300,-900,800,'#fff0c0',.5);for(let i=0;i<4;i++)cloud(-900+i*560+t*8,-1150-90*rnd(i),1.1,.8);parc(t,cx,z);
 const up=E(t,K.p2+.1,K.p2+.55),s=squat(60,1,{hx:-10,hy:-215,a:.95,ha:-.35}),w=9*Math.sin(t*14)*(1-E(t,K.p1,K.p1+.2));s.xn=98+w;s.yn=-62;s.xf=118-w;s.yf=-58;s.gn=1.2;s.gf=1.2;const e=stand(120);e.a=.1;e.xn=78;e.yn=-520;e.xf=205;e.yf=-520;e.bn=e.bf=1;const p=mixp(s,e,up);const fear=E(t,K.p1,K.p1+.4);p.f={sm:.8*(1-fear),pain:.8*fear,bl:clin(t),ly:.7*(1-up),lx:-.9*fear,open:.7*up*(1-E(t,K.p3+.3,K.p3+.6))};
 // mamie arrive par derrière
 const m=spring(t,K.p2-.1,7,9);if(t>K.p2-.15){const x=lp(-900,-330,Math.min(1.05,m)),M=stand(x);M.V=V_MAMIE;const f=E(t,K.p3-.1,K.p3+.1),wg=Math.sin(t*15)*34*f;M.xf=x+165+wg;M.yf=-680;M.bf=1;M.gf=-1.4;M.xn=x-70;M.yn=-420;M.bn=1;M.a=.03+.1*f;M.f={sm:-.2,pain:.7,open:.75*f*Math.abs(Math.sin(t*11)),bl:clin(t+1),lx:.5};shadow(x,-1,100,.25);yass(M)}
 shadow(lp(30,120,up),-1,120,.28);if(up>.5)flip(120,-1,()=>yass({...p,mir:1}));else yass(p);
 if(up<.5){g.lineCap='round';st('#ff5a45',`M112-50q-34-34-10-40q20 2 14 34q26-30 42-14q4 20-40 22`,7)}}
function etude(t){const K=T,a=K.p5;
 // foule qui se compte
 const f=(1-E(t,K.p6-.3,K.p6));if(f>0){g.save();g.globalAlpha=f;const k=E(t,K.p4+.1,K.p5+2.2);for(let i=0;i<900*k;i++){const x=90+(i%30)*31+6*Math.sin(i*7),y=700+Math.floor(i/30)*24,j=6*Math.abs(Math.sin(t*5+i));ov(x,y-j,7,7,['#ff8a6b','#8fa4e8','#ffd15c','#6fc7a8','#f2ede2'][i%5]);rc(x-8,y+7-j,16,14,['#ff8a6b','#8fa4e8','#ffd15c','#6fc7a8','#f2ede2'][(i*3)%5],6)}g.restore()}
 const p1=spring(t,K.p6+.0,7,11),p2=spring(t,K.p8-.05,7,11);
 const bloc=(y,k,n,c,s1,big,q0,g0)=>{if(k<.02)return;g.save();g.translate(540,y);g.scale(k,k);rc(-470,-300,940,590,'rgba(20,24,70,.72)',50);tx(s1,0,-238,58,'#fff',{max:860});const r=E(t,g0,g0+1.1),nb=spring(t,q0+.4,7,10),l=E(t,q0+.35,q0+.95)*n;g.translate(0,30);grille(-180,0,n,c,r,t,{dx:50,dy:47,s:.82,on:i=>l-MEL[i]});if(nb>.02){g.save();g.translate(285,30);g.scale(nb,nb);tx(big,0,-40,150,c,{max:300});tx('sur 100',0,60,52,'#fff');g.restore()}g.restore()};
 bloc(530,p1,10,'#ff6b52','Ceux qui ne courent pas','10',mot('p7','dix')-.3,K.p6+.25);bloc(1150,p2,3.5,MINT,'Ceux qui courent pour le plaisir','3,5',K.p9-.5,K.p8+.2);
 g.globalAlpha=.9*E(t,K.p6,K.p6+.4);tx('Arthrose de la hanche ou du genou',540,130,46,'#fff');tx('Alentorn-Geli et al., JOSPT, 2017',540,187,32,'#cfdcff');g.globalAlpha=1}
function scM(t,cx,cy,z){const K=T;glow(cx+300,-900,800,'#fff0c0',.5);for(let i=0;i<4;i++)para(.8,cx,()=>cloud(cx*.2-900+i*560,-1080-90*rnd(i),1.1,.8));parc(t,cx,z);const p=marcheur(t);shadow(p.hx+10,-1,110,.28);yass(p);const k=spring(t,K.p14+.1,7,10);if(k>.02){const kx=(p.hx+p.fx1)/2+30,ky=-205;g.save();g.globalAlpha=cl(k);glow(kx,ky,170,MINT,.7);g.strokeStyle='#fff';g.lineWidth=5;for(let i=0;i<3;i++){const u=(t*1.2+i/3)%1;g.globalAlpha=1-u;g.beginPath();g.arc(kx,ky,40+110*u,0,7);g.stroke()}g.restore()}}
function mamX(t){const K=T,x=(t-D2())*560;return x+lp(-900,-260,E(t,K.p16-.3,K.p16+.6))+(t>K.p17-.2?760*E(t,K.p17-.2,K.p17+1.1):0)}
function scF(t,cx,cy,z){const K=T;glow(cx,-520,1000,'#ffd9a0',.6);ov(cx+200/z,-560,100,100,'#fff3c4');parc(t,cx,z,{h1:'#e0a98f',h2:'#8fbf8a'});const x=(t-D2())*560,mx=mamX(t),d2=mx+3000;
 traits(cx,cy,z,t,10,'#ffffff',.35);
 const p=courir(0,x,310,1),st_=t>K.p17-.1;p.f={open:st_?.95:.35,pain:.3,lx:st_?1:-.9*E(t,K.p15,K.p15+.3),bl:0,cheek:.8,sm:.2};shadow(x+12,-1,110,.28);
 const m=courir(-3000,d2,300,1);m.V=V_MAMF;m.f={sm:1,open:t>K.p17?.9:.2,bl:clin(t),lx:t>K.p17+.2&&t<K.p17+1?-.9:.3,cheek:.7};if(t>K.p17+.15){const k=E(t,K.p17+.15,K.p17+.4);const s=Math.sin(t*12)*40;m.xn=lp(m.xn,m.hx-90,k);m.yn=lp(m.yn,-790+s,k);m.bn=k>.4?1:m.bn}
 yass(p);shadow(mx+12,6,110,.3);for(let i=0;i<5;i++){const u=(t*3+i/5)%1;ov(mx-120-190*u,-20-50*u*rnd(i),16+34*u,14+26*u,al('#fff4d8',.7*(1-u)))}yass(m);teinte('#ffeedd',cx,cy,z);if(t>K.p17)confetti(t,K.p17+.1,mamX(K.p17+.1)+560,-820)}
overlay=function(t){const K=T;const o=1-E(t,K.p1+.2,K.p1+.45);if(o>0){g.save();g.globalAlpha=o;tx('COURIR,',540,240,170,'#fff',{s:34,r:-.03});pill('ÇA USE LES GENOUX ?',540,410,78,GOLD,BRUN,1+.02*Math.sin(t*4),-.03);g.restore()}
 gros(t,'MAMIE !',300,200,K.p2,K.p3-.1,GOLD);lab(t,'« Ça use les genoux ! »',540,300,84,K.p3+.2,K.p4-.15,'#fff',NAVY,-.03);
 if(t>K.p4&&t<K.p6-.05){lab(t,'Elle a raison ?',540,330,96,K.p4,K.p5+.1,GOLD,BRUN,-.02);const n=Math.floor(100000*E(t,K.p5,K.p5+2.4)/1000)*1000;if(t>K.p5+.15)pill(n<1000?'on compte…':(n>=100000?'+ de ':'')+String(n/1000)+' 000 personnes',540,420,78,'#141b45',GOLD,spring(t,K.p5+.15)*(1-E(t,K.p6-.3,K.p6-.05)),-.02)}
 lab(t,'un lien, pas une garantie',540,1480-10,58,K.p10,K.p11-.3,'#fff',NAVY,-.02);
 lab(t,'Reprends doucement',540,300,88,K.p12-.1,K.p13-.1,MINT,NAVY,-.02);const b=mot('p13','trottines'),c=K.p13+1.85;lab(t,'Tu marches',540,300,96,K.p13,b-.12,'#fff',NAVY,.02);lab(t,'Tu trottines',540,300,110,b-.05,c-.05,GOLD,BRUN,-.03);lab(t,'Tu marches',540,300,96,c,K.p14-.05,'#fff',NAVY,.02);lab(t,'Alors, genou ? Ça va ?',540,300,80,K.p14+.15,K.p15-.2,MINT,NAVY,-.02);
 gros(t,'MAMIE !!!',330,210,K.p17,K.p17+1.35,'#c6ff4a',-.05);fin(t,'À ton rythme.');coupes(t)};
