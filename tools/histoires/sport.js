// La grande finale : trois Yass, trois couloirs
const VR={tee:'#ff6b52',teD:'#c9432f',K:'#ffffff'},VB={tee:'#4b7bff',teD:'#2f55c4',K:'#ffffff'},VV={tee:'#3cc9a5',teD:'#24967a',K:'#ffffff'};
const NOM=[['LE GAINAGE',RED],['LE PILATES','#4b7bff'],['LA MARCHE','#24a583']],X0=1000,ARR=9000;
day=()=>.3;
cams=function(){const K=T,j=(t,h)=>PAL.push([t,...h]);const s=['#1c1f5c','#6a3f94','#ff9a78','#ffe6e0',.55];j(0,s);j(END,s)};
const FIL=()=>T.p12+.05,PH0=()=>T.p13,PO=()=>T.p14+0,POD=()=>T.p15-.12,CAL=()=>T.p17-.12,FINI=()=>T.p18-.12;
const VX=[440,452,446];
function xr(i,t){const K=T,a=K.p11+.12;if(t<a)return X0;const u=t-a;return X0+(u-.35*(1-Math.exp(-u/.35)))*(VX[i]+70*Math.sin(u*1.1+i*2.1))}
// trois façons de courir
function gainage(x,t,w){const d=x-X0,k=Math.sin(d/60)*w,p={hx:x,hy:-168-10*Math.abs(Math.sin(d/60))*w,a:1.34,ha:-1.05,fx1:x-318+26*k,fy1:-30,fx2:x-306-26*k,fy2:-30,fa1:1.1,fa2:1.1,xn:x+318-34*k,yn:-24,xf:x+336+34*k,yf:-26,bn:1,bf:1,gn:0,gf:0,br:.6*Math.sin(t*6),V:VR,f:{pain:.35,open:.2,bl:clin(t),cheek:.9,lx:.4}};return p}
function pilates(x,t,w){const q=18*Math.sin(t*13);return{hx:x,hy:-112,a:-.62+.03*Math.sin(t*13),ha:.36,fx1:x+262,fy1:-338,fx2:x+276,fy2:-326,fa1:-.3,fa2:-.3,xn:x+118,yn:-205+q,xf:x+146,yf:-205-q,bn:1,bf:1,br:Math.sin(t*7),V:VB,f:{sm:.5,bl:clin(t+1),open:.35,lx:.3}}}
function marche(x,t,w){const p=gait(X0,x-X0,215,w);p.V=VV;p.f={sm:.9,bl:clin(t+.6),lx:.4};if(w>.5){p.a+=.05}return p}
function planche(x){rc(x-150,-66,300,20,'#7a4a3c',10);for(const q of[-105,105]){ov(x+q,-26,26,26,'#20243f');ov(x+q,-26,11,11,'#c9cbe0');for(let k=0;k<3;k++)ov(x+q+16*Math.cos(x/26+k*2.1),-26+16*Math.sin(x/26+k*2.1),4,4,'#8f95b8')}}
function coureur(i,x,t,w){shadow(x+(i==0?0:20),-1,i==0?330:140,.28);if(i==1)planche(x);yass([gainage,pilates,marche][i](x,t,w))}
const LY=[-455,-95,315],LS=[.8,.84,.64]; // couloirs : fond → devant
const ORD=[0,1,2];
function public_(cx,z,t,ex){for(let l=8;l>=0;l--){const y=-560-l*62,dx=62,a=Math.floor((cx-620/z)/dx),b=Math.ceil((cx+620/z)/dx);rc(cx-900/z,y+18,1800/z,64,l%2?'#39306e':'#40367a');for(let i=a;i<b;i++){const h=i*13+l*71,j=Math.abs(Math.sin(t*(5+rnd(h)*4)+h))*26*ex,x=i*dx+(l%2)*31,c=['#ff8a6b','#8fa4e8','#ffd15c','#6fc7a8','#c7a6d6','#f2ede2'][Math.floor(rnd(h)*6)];rc(x-19,y-26-j,38,50,c,16);ov(x,y-42-j,17,18,['#e2a472','#f0bd94','#8a5a3c','#c98a5e'][Math.floor(rnd(h+3)*4)]);ov(x,y-51-j,17,11,['#3b2419','#1b1220','#d8a050','#7a3f26'][Math.floor(rnd(h+5)*4)]);if(ex>.6&&rnd(h+9)>.72)cap(x+15,y-22-j,6,x+24,y-74-j,6,'#e2a472')}}}
function stade(t,cx,cy,z,ex){const w=900/z;for(const q of[-1,0,1,2]){const x=Math.floor(cx/2600)*2600+q*2600+500;rc(x-16,-2050,32,1100,'#2a2558');rc(x-230,-2150,460,170,'#2a2558',16);for(let i=0;i<10;i++)ov(x-180+(i%5)*90,-2105+(i>4?74:0),30,30,'#fff6d8');glow(x,-2060,900,'#ffe7b0',.5)}
 rc(cx-w,-1160,2*w,700,'#352c68');public_(cx,z,t,ex);rc(cx-w,-1190,2*w,40,'#5a4fa0');
 rc(cx-w,-505,2*w,150,'#1c1f4c');for(let i=-3;i<5;i++){const x=Math.floor(cx/760)*760+i*760;rc(x+10,-492,740,124,['#ff6b52','#4b5bff','#24a583','#ffb53e'][((Math.round(x/760)%4)+4)%4],10);tx(['BOUGE','KINÉFORCE','À TON RYTHME','ALLEZ !'][((Math.round(x/760)%4)+4)%4],x+380,-426,74,'#fff')}
 g.fillStyle=lin(0,-360,0,420,'#c9503e','#e8735a');g.fillRect(cx-w,-355,2*w,830);for(const y of[-352,-300,68,462])rc(cx-w,y,2*w,8,'rgba(255,255,255,.85)');for(let i=0;i<60;i++){const x=Math.floor((cx-w)/70)*70+i*70;if(x>cx+w)break;rc(x+30*rnd(i),-330+720*rnd(x/70),26,4,'rgba(255,255,255,.10)')}
 rc(cx-w,472,2*w,3000,'#3f9f6b');rc(cx-w,472,2*w,26,'#2f7f55')}
function ligne(x,n){for(let j=0;j<21;j++)for(let i=0;i<2;i++)rc(x+i*38,-352+j*38.5,38,38.5,(i+j)%2?'#fff':'#1b1f3f')}
function course(t,w,gel){for(const i of ORD){g.save();g.translate(0,LY[i]+130);const x=gel??xr(i,t);g.translate(x,0);g.scale(LS[i],LS[i]);g.translate(-x,0);coureur(i,x,t,w);g.restore()}}
cam=function(t){const K=T;let x=X0+180,y=-330,z=.62;
 if(t<K.p11+.1){x=lp(2300,X0+120,E5(t,0,K.p2+.2));y=lp(-700,-420,E5(t,0,K.p2+.2));z=lp(.5,.72,E5(t,0,K.p2+.2));
  const P3=[[K.p3-.2,0],[K.p5-.2,1],[K.p7-.2,2]];for(const [a,i] of P3){const k=E5(t,a,a+.45);x=lp(x,X0+(i==0?20:i==1?70:20),k);y=lp(y,LY[i]+130+[-150,-190,-330][i]*LS[i],k);z=lp(z,[1.42,1.42,1.45][i],k)}
  const e=E5(t,K.p9-.2,K.p9+.45);x=lp(x,X0+60,e);y=lp(y,-60,e);z=lp(z,.86,e);z+=.08*E(t,K.p10,K.p11)}
 else if(t<PO()){x=(xr(0,t)+xr(1,t)+xr(2,t))/3+90;y=-60;z=lp(.94,.84,E(t,K.p11,K.p11+.8));if(t>=PH0()){x=ARR-60;z=.92+.05*(t-PH0());const q=secou(t,PH0(),14);x+=q[0];y+=q[1]}}
 else if(t<POD()){x=30000;y=0;z=1}
 else if(t<CAL()){x=40000;y=-470;z=.88;const c=E5(t,K.p16-.1,K.p16+.7);z=lp(z,1.02,c);y=lp(y,-560,c)}
 else if(t<FINI()){x=50000;y=0;z=1}
 else{x=60000;y=-470;z=lp(1.0,1.12,E(t,FINI(),FINI()+.5));const e=E5(t,K.p19+.9,END-.9);z=lp(z,.8,e);y=lp(y,-640,e)}
 return[x+2*Math.sin(t),y+2*Math.sin(t*1.3),z]};
function podium(x,h=[230,230,230],n=['1','1','1']){[-330,0,330].forEach((q,i)=>{rc(x+q-160,-h[i],320,h[i],['#ff6b52','#4b7bff','#24a583'][i],14);rc(x+q-160,-h[i],320,26,'rgba(255,255,255,.35)',12);tx(n[i],x+q,-h[i]/2+14,130,'#fff')})}
world=function(t){const K=T,[cx,cy,z]=cam(t),p=skyBase(t);starsBg(.7,cx,cy,z,t);g.save();g.translate(540,960);g.scale(z,z);g.translate(-cx,-cy);
 if(t<PO()){const pre=t<K.p11,ex=t<K.p2?1:t<K.p9?.35:t<K.p11?.05:1;const lapse=t>=FIL()&&t<PH0();
  if(lapse){const u=(t-FIL())*9;const a=u%(2*P),j=.5+.5*Math.sin(u);g.fillStyle=lin(0,-2600,0,-900,mixc('#0f1440','#4aa3e2',j),mixc('#3a2c7e','#bfe6f5',j));g.fillRect(cx-1500/z,-3200,3000/z,2400);const s=(u/P)%1;ov(cx-900/z+1800/z*s,-1300-520*Math.sin(P*s),110,110,Math.floor(u/P)%2?'#fff3c4':'#e6ebff')}
  stade(t,cx,cy,z,ex);ligne(X0+430,0);if(t>=FIL())ligne(ARR+230);
  if(t>=PH0())course(PH0(),1,ARR-120+0);else course(t,pre?0:1);
  if(t>K.p11&&t<PH0())traits(cx,cy,z,t,16,'#ffffff',.4);
  if(t>K.p11-.05&&t<K.p11+.7){const u=t-K.p11;g.save();g.globalAlpha=1-u/.7;for(let i=0;i<9;i++)ov(X0-260+Math.cos(i)*160*u*2,-520+Math.sin(i*2)*120*u*2-60*u,50+90*u,50+90*u,'#fff');g.restore()}}
 else if(t<POD())relief(t);
 else if(t<CAL()){stadeP(t,40000);const c=E(t,K.p16-.1,K.p16+.5);const h=[230,230,230].map((q,i)=>lp(0,q,1-Math.exp(-6*Math.max(0,t-POD()-.12*i))));podium(40000,h);
  [0,1,2].forEach(i=>{const x=40000-330+i*330;g.save();g.translate(x,-h[i]);g.scale(.72,.72);const q=stand(0);q.V=[VR,VB,VV][i];const u=spring(t,POD()+.5+.1*i,7,10)*(1-c);q.xn=lp(q.xn,-70,u);q.yn=lp(q.yn,-800,u);q.f={sm:.9*(1-c),bl:clin(t+i*.4),open:.7*u,lx:c*(i==0?1:i==2?-1:0),ly:-.2*c,pain:.4*c};const f=i==2?-1:1;flip(0,f,()=>yass({...q,mir:f<0}));g.restore()});
  if(c>0){g.fillStyle=`rgba(12,10,48,${.55*c})`;g.fillRect(cx-1500,cy-1500,3000,3000);const s=Math.sin(t*2.4)*330;g.save();g.globalCompositeOperation='screen';g.fillStyle=lin(0,-1700,0,0,'rgba(255,240,190,.6)','rgba(255,240,190,.12)');g.beginPath();g.moveTo(40000-60,-1750);g.lineTo(40060,-1750);g.lineTo(40000+s+230,-200);g.lineTo(40000+s-230,-200);g.fill();g.restore()}}
 else if(t<FINI())calend(t);
 else{stadeP(t,60000);podium(60000,[150,330,150],['','1','']);const x=60000,a=FINI(),q=stand(x);const m=E(t,K.p19-.1,K.p19+.35),u=spring(t,a+.15,7,10);q.xn=lp(lp(q.xn,x-90,u),x+62,m);q.yn=lp(lp(q.yn,-800,u),-520,m);q.xf=lp(lp(q.xf,x+190,u),x+86,m);q.yf=lp(lp(q.yf,-800,u),-500,m);q.bf=m>.4?1:-1;q.gn=m>.4?-.3:undefined;q.f={sm:1,open:.9*(1-m),bl:Math.max(clin(t),m*.95),cheek:.6*m};q.a+=.04*Math.sin(t*3)*m;q.ha=.12*m;g.save();g.translate(0,-330);shadow(x,-1,100,.3);yass(q,null,()=>{const my=lp(-470,-520,m);st('#ff5a45',`M${x-28}-618L${x+44} ${my}L${x+78}-618`,16);ov(x+46,my+34,50,50,'#d99a1c');ov(x+46,my+30,48,48,GOLD);tx('TOI',x+46,my+33,40,BRUN)});g.restore();confetti(t,a+.1,60000,-1000);confetti(t,a+1.1,59700,-900);confetti(t,a+1.9,60300,-900)}
 if(t<PO()||(t>=POD()&&t<CAL())||t>=FINI()){g.save();g.globalCompositeOperation='multiply';g.fillStyle=p.m;g.fillRect(cx-1500/z,cy-1200/z,3000/z,2400/z);g.restore()}
 g.restore();return[cx,cy,z]};
function stadeP(t,x){g.save();const z=cam(t)[2];rc(x-1500,-2600,3000,1600,'rgba(0,0,0,0)');for(const q of[-620,620]){rc(x+q-14,-1900,28,1000,'#2a2558');rc(x+q-190,-1990,380,150,'#2a2558',16);for(let i=0;i<8;i++)ov(x+q-140+(i%4)*93,-1950+(i>3?66:0),27,27,'#fff6d8');glow(x+q,-1910,760,'#ffe7b0',.5)}rc(x-1500,-1160,3000,1160,'#352c68');public_(x,z,t,t>=FINI()?1:t>T.p16-.1?.03:.8);rc(x-1500,-1190,3000,40,'#5a4fa0');rc(x-1500,-6,3000,3000,'#3f9f6b');rc(x-1500,-6,3000,24,'#2f7f55');g.restore()}
function relief(t){const K=T,a=PO();g.save();g.translate(30000,0);g.fillStyle=lin(0,-960,0,960,'#1d2a6b','#3f2f86');g.fillRect(-900,-1100,1800,2200);const k=spring(t,a+.05,8,11),less=E(t,a+.7,a+2.2);g.save();g.translate(0,-170);g.scale(k,k);lune(0,0,350,mixc('#ff6b52',MINT,less*.75),1,()=>{g.fillStyle=lin(0,-350,0,350,'#8fa8ff','#ffe0c4');g.fillRect(-360,-360,720,720);rc(-360,215,720,200,'#5fb985');g.translate(-20,220);g.scale(.62,.62);const d=(t-a)*330,p=mvp(gait(0,d,205,1),-d);p.f={sm:.2+.8*less,pain:.8*(1-less),bl:clin(t)};const h=1-less;p.a+=.16*h;p.xn=lp(p.xn,p.hx-62,h);p.yn=lp(p.yn,p.hy-60,h);p.lumb=lp(1,.35,less);p.t=t;for(let i=0;i<7;i++)rc(((i*200-d)%1400+1400)%1400-700,26,90,14,'rgba(255,255,255,.35)',6);yass(p)});jauge(0,0,350,lp(1,.62,less),mixc('#ff3a2d','#ffb53e',less),34);g.restore();g.globalAlpha=E(t,a+.3,a+.7);tx('Mal de dos chronique',0,-640,56,'#fff');tx('Hayden et al., Cochrane, 2021',0,-585,31,'#cfdcff');g.globalAlpha=1;g.restore()}
function calend(t){const K=T,a=CAL();g.save();g.translate(50000,0);g.fillStyle=lin(0,-960,0,960,'#ffd9a0','#ff9a78');g.fillRect(-900,-1100,1800,2200);const k=spring(t,a+.02,8,11);g.save();g.translate(0,-250);g.scale(k,k);g.rotate(-.015);rc(-420,-330,860,900,'rgba(120,40,30,.22)',36);rc(-430,-345,860,900,'#fffaf0',36);rc(-430,-345,860,150,'#ff5a45',36);rc(-430,-250,860,55,'#ff5a45');tx(t<a+1.1?'CE MOIS-CI':'LE MOIS PROCHAIN',0,-262,72,'#fff');for(const q of[-280,280]){rc(q-12,-400,24,90,'#c9cbe0',12)}
 const n=t<a+1.1?0:Math.min(30,Math.floor((t-a-1.1)*24)),n0=t<a+1.1?Math.min(30,Math.floor((t-a-.15)*36)):0,m=Math.max(n,n0);for(let i=0;i<30;i++){const x=-348+(i%6)*139,y=-120+Math.floor(i/6)*134;rc(x-56,y-54,112,108,i<m?'#dff7ef':'#f1ece0',16);if(i<m){g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x-28,y+2);g.lineTo(x-6,y+24);g.lineTo(x+32,y-24);g.strokeStyle='#24a583';g.lineWidth=16;g.stroke()}else tx(String(i+1),x,y+2,44,'#c9bfae')}g.restore();
 g.save();g.translate(330,560);g.scale(.62,.62);const d=(t-a)*330,p=mvp(gait(0,d,205,1),-d);p.f={sm:1,bl:clin(t)};shadow(0,0,110,.2);yass(p);g.restore();g.restore()}
overlay=function(t){const K=T;const o=1-E(t,K.p2-.15,K.p2+.1);if(o>0){g.save();g.globalAlpha=o;g.translate(540,330);const k=1+.02*Math.sin(t*4);g.scale(k,k);tx('MAL DE DOS',0,0,170,'#fff',{max:960,s:34,r:-.03});g.restore();pill('LA GRANDE FINALE',540,505,74,GOLD,BRUN,o*(1+.03*Math.sin(t*4+1)),-.03)}
 lab(t,'Quel est le meilleur ?',540,330,78,K.p2+.4,K.p3-.2,'#fff',NAVY,-.02);[[K.p3,K.p4,K.p5],[K.p5,K.p6,K.p7],[K.p7,K.p8,K.p9]].forEach(([a,b,c],i)=>{lab(t,'COULOIR '+(i+1),540,250,60,a,c-.25,'#fff',NAVY,-.02);lab(t,NOM[i][0],540,375,104,b-.05,c-.25,NOM[i][1],'#fff',.02)});
 gros(t,'À VOS MARQUES',340,150,K.p9,K.p10-.1);gros(t,'PRÊTS…',340,190,K.p10,K.p11-.05,GOLD);gros(t,'PARTEZ !',340,230,K.p11,K.p12-.1,MINT);
 if(t>K.p12&&t<PH0()){const n=Math.min(249,Math.floor(249*E(t,K.p12,PH0()-.6)));pill(n+' essais',540,300,110,'#141b45',GOLD,1,-.02)}
 if(t>=PH0()&&t<PO()){eclair(t,PH0(),.35);const k=E(t,PH0()+.15,PH0()+.35);g.strokeStyle=`rgba(255,255,255,${k})`;g.lineWidth=26;g.strokeRect(40,200,1000,1230);pill('PHOTO-FINISH',540,215,92,RED,'#fff',k,-.03);rc(538,230,5,1190,al('#ff3a2d',.9*k));lab(t,'Égalité !',540,1360,84,PH0()+.75,PO()+.1,GOLD,BRUN,.03)}
 lab(t,'Bouger soulage',540,1230,96,PO()+.8,POD()-.1,MINT,NAVY,-.02);lab(t,'Aucun n’écrase les autres',540,310,72,POD()+.8,K.p16-.2,'#fff',NAVY,-.02);gros(t,'QUI GAGNE ?',330,170,K.p16+.05,CAL()-.05,GOLD);
 lab(t,'Celui que tu gardes',540,240,84,CAL()+.6,FINI()-.05,NAVY,'#fff',-.02);
 fin(t,'Le meilleur, c’est le tien.');for(const a of[PO(),POD(),CAL(),FINI()])eclair(t,a,.16)};
