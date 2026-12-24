// Le bus de 8 h 12
const AR=6300,V0=890;let D1;
cams=function(){const K=T,j=(t,h)=>PAL.push([t,...h]);const m=['#4a7fd0','#ffb894','#ffe2ac','#ffeedd',.08],n=['#141a48','#34367c','#7a4f8c','#b9baf0',1];j(0,m);j(K.p8+1.0,m);j(K.p9+.15,n);j(K.p11-.5,n);j(K.p11-.05,m);j(END,m);D1=(K.p7-(K.p4+.25))*V0};
const t0=()=>T.p4+.25;
function dist(t){return t<t0()?0:Math.max(0,(t-t0())-.22*(1-Math.exp(-(t-t0())/.22)))*V0}
const S0=()=>T.p11-.42;const S1b=()=>T.p13-.12;const S2b=()=>T.p15-.12; // coupes : escalier, courses, retour au bus
function yas(t){const K=T;let p;
 if(t<t0()){p=stand(300);const r=E(t,K.p4-.05,K.p4+.12);p.xf=lp(p.xf,430,1);p.yf=lp(p.yf,-560,1);p.bf=1;p.f={bl:clin(t),sm:.1,open:r*.9+.55*E(t,K.p2,K.p2+.1),lx:.8,ly:-.2,pain:.3};p.a-=.1*r;p.ha=-.08*r;return p}
 if(t<K.p11-.4){const d=Math.min(dist(t),D1);p=courir(300,d,330,Math.min(1,d/160));p.f={open:.65,pain:.35,sm:.2,lx:.6,bl:0,cheek:.8};return p}
 return stand(0)}
function finb(t){const K=T,a=S2b(),x1=AR-190,d0=1150;let p;const b=K.p16+.05,go=K.p18-.1;
 if(t<b){const d=d0*Math.min(1,(t-a)/(b-a-.1));p=courir(x1-d0,d,330,Math.min(1,(d0-d)/200+.0));p.f={open:.7,pain:.4,lx:.8,cheek:.9}}
 else if(t<go){const s=stand(x1),h={...squat(x1,.28),a:.62,ha:-.25,xn:x1+38,yn:-262,xf:x1+80,yf:-262,br:2.2*Math.sin(t*9)},k=E(t,b,b+.3)*(1-E(t,K.p17-.15,K.p17+.2));p=mixp(s,h,k);const u=E(t,K.p17,K.p17+.25)*(1-E(t,go-.25,go));p.xn=lp(p.xn,x1-130,u);p.yn=lp(p.yn,-560,u);p.xf=lp(p.xf,x1+200,u);p.yf=lp(p.yf,-560,u);if(u>.3)p.bn=-1;p.f={pain:.7*k,sm:.9*u,open:.5*k,bl:Math.max(clin(t),k*.6),cheek:.7}}
 else{const DM=2660,d=Math.min(DM,Math.max(0,t-go-.1)*1060);if(d<DM){p=courir(x1,d,330,Math.min(1,d/160,(DM-d)/120));p.f={sm:1,open:.5,lx:.6,cheek:.7}}else{const q=t-go-.1-DM/1060,u=spring(t,go+.1+DM/1060,7,10),j=Math.max(0,Math.sin(q*8))*60*Math.exp(-.6*q);p=stand(x1+DM);p.xn=lp(p.xn,p.hx-120,u);p.yn=lp(p.yn,-790,u);p.xf=lp(p.xf,p.hx+170,u);p.yf=lp(p.yf,-790,u);p.bf=-1;p=shift(p,-j);p.f={sm:1,open:.9,cheek:.8}}}return p}
function busp(t){const K=T;if(t<S2b())return AR+(t<K.p7?0:0);const g0=K.p15+.75;return AR+(t<g0?0:Math.min(2300,t<T.p17+.6?420*(t-g0)**1.9:2300))}
cam=function(t){const K=T;let x,y=-400,z=1.05;
 if(t<K.p1+.1){x=AR+20;y=-1080;z=1.3}
 if(t<K.p1+.5){const k=E5(t,K.p1-.25,K.p1+.35);x=lp(AR+250,AR+60,k);y=lp(-1080,-420,k);z=lp(1.5,.86,k)}
 else if(t<K.p2-.1){x=AR+60;y=-420;z=.86}
 else if(t<t0()+.6){const k=E5(t,K.p2-.12,K.p3+.05);x=lp(AR+60,360,k);y=lp(-420,-430,k);z=lp(.86,1.25,k);const c=E(t,K.p3+.25,K.p4);z+=.35*c;y-=90*c;const r=E(t,K.p4,t0()+.5);z=lp(z,1,r);y=lp(y,-400,r);x+=dist(t)}
 else if(t<S0()){const d=Math.min(dist(t),D1);x=360+d+60;z=1+.05*Math.sin(t*2);y=-400;const f=E5(t,K.p7,K.p8+.1);z+=.42*f;y-=90*f;x-=30*f;const u=E5(t,K.p8+.75,K.p9+.35);y=lp(y,-2860,u);z=lp(z,1,u)}
 else if(t<S1b()){const u=t-S0();x=20100+u*330;y=-440-.52*u*330;z=1.02}
 else if(t<S2b()){x=24120+(t-S1b())*330;y=-400;z=1.08}
 else{const p=finb(t);x=p.hx+230;z=1.02;const w=E(t,K.p15,K.p15+.8)*(1-E(t,K.p16,K.p16+.5));x+=120*w;z-=.1*w;const c=E(t,K.p16,K.p16+.4)*(1-E(t,K.p18-.1,K.p18+.4));z+=.2*c;x-=140*c;const e=E5(t,K.p18+1.5,END-1.0);x=lp(x,AR+2560,e);y=lp(y,-700,e);z=lp(z,.6,e)}
 const q=secou(t,K.p16,12);return[x+q[0],y+q[1],z]};
function rue2(t,cx,cy,z,n){const vis=(a,b)=>b>cx-600/z&&a<cx+600/z;let x=-1500,i=0;while(x<11500){const w=430+Math.round(rnd(i+14)*4)*60,h=760+Math.round(rnd(i+45)*3)*150;if(vis(x,x+w))facade(i+2,x,w-14,h,n,i%2?['#ff6b52','#36a58d','#5a68d8'][i%9/3|0]:0);x+=w;i++}for(let k=0;k<14;k++){const q=-700+k*900;if(vis(q-200,q+300))k%2?tree(q,0,.95,t):lamp(q,0,n)}}
function abri(x,t){rc(x-230,-640,14,640,'#2f3358');rc(x+60,-640,14,640,'#2f3358');rc(x-260,-660,360,26,'#ff6b52',8);rc(x-216,-600,276,430,'rgba(190,225,240,.4)',4);rc(x+120,-820,12,820,'#2f3358');ov(x+126,-840,84,84,'#fff');ov(x+126,-840,72,72,'#4b5bff');tx('BUS',x+126,-836,54,'#fff')}
function horloge(x,y,t){rc(x-290,y-130,580,260,'#1a1f3f',34);rc(x-268,y-108,536,216,'#0b0f26',24);tx(t<.42?'8:11':'8:12',x,y+8,190,'#ffd15c');rc(x-20,y+130,40,300,'#2f3358')}
function busS(x,t,depart){g.save();const o={...T};T=Object.assign({},T,{e:depart?t-9:t-.7,d:-99});bus(x,t);T=o;g.restore()}
function etude(t){const K=T;g.save();g.translate(cam(t)[0],-2900);const w=WD.filter(q=>q[0]=='p9'),at=m=>(w.find(q=>q[1].startsWith(m))||[0,0,K.p9])[2];const a=at('trois'),b=at('trente');
 const L=[[-250,-390,a],[250,-390,a+.35],[0,60,a+.7]];const mg=E5(t,b-.5,b+.2);
 L.forEach(([x,y,q],i)=>{const k=spring(t,q,8,11)*lp(1,.72,mg);lune(lp(x,[-330,0,330][i],mg),lp(y,-450,mg),205,[GOLD,MINT,'#ff8a6b'][i],k,()=>{g.fillStyle=lin(0,-210,0,210,['#8fd0ee','#b9c4ff','#ffd9a8'][i],'#fff3d6');g.fillRect(-220,-220,440,440);rc(-220,135,440,100,['#7a86c8','#8a5a48','#5fb985'][i]);g.translate(-20,138);g.scale(.4,.4);const d=(t-q)*700;
   if(i==0){for(let s=0;s<5;s++)rc(((s*260-d)%1300+1300)%1300-600,30,120,14,'rgba(255,255,255,.5)',6);const p=mvp(courir(0,d,330,1),-d);p.f={open:.5,lx:.5};yass(p)}
   if(i==1){const e=(t-q)*330;g.translate(0,.52*e);for(let s=-9;s<14;s++){const n=Math.floor(e/100)+s;rc(n*100-50-e,-52*n,100,700,s%2?'#a96a4c':'#c98253')}esc_(e)}
   if(i==2){const e=(t-q)*330;const p=mvp(gait(0,e,205,1),-e);p.f={sm:.7};courses(p,t)}}) ;if(k>.05){g.globalAlpha=cl(k)*(1-mg);tx('1 min',lp(x,[-330,0,330][i],mg),lp(y,-450,mg)+258,58,'#fff');g.globalAlpha=1}});
 if(mg>0){const f=lp(1,.62,E(t,b,b+1.3));g.save();g.globalAlpha=mg;jauge(0,40,250,f,f>.8?'#ff6b52':MINT,46);tx('−'+Math.round(100-100*f)+' %',0,14,150,'#fff',{max:400});tx('de mortalité',0,112,48,'#cfdcff');g.restore()}
 const s=E(t,K.p9,K.p9+.4);g.globalAlpha=.9*s;tx('Adultes ne faisant pas de sport',0,-745,40,'#fff');tx('Stamatakis et al., Nature Medicine, 2022',0,-694,31,'#cfdcff');g.globalAlpha=1;lab(t,'un lien, pas une garantie',0,390,56,K.p10,K.p11-.45,'#fff',NAVY,-.02);g.restore()}
function esc_(e){const p=mvp(gait(0,e,100,1),-e),F=walkFeet(e+50,100);const h=q=>-52*Math.round((q-50)/100);[p.fx1,p.fy1]=[F[0][0]-50-e,0];[p.fx2,p.fy2]=[F[1][0]-50-e,0];for(const k of[0,1]){const q=(e+50)/100-k,m=Math.floor(q/2),f=q/2-m,n0=2*m+k,u=f<.58?0:E((f-.58)/.42,0,1),y=-52*(n0+2*u)-(f>.58?70*Math.sin(P*(f-.58)/.42):0);p['fy'+(k+1)]=y-27;p['fa'+(k+1)]*=.5}p.hy=-372-.52*e-6*Math.cos(e/100*2*P);p.a=.16;const dy=-.52*e;p.yn=p.yn+dy;p.yf=p.yf+dy;const sw=Math.cos(e/100*P)*.7,sy=p.hy-205;p.xn=20-Math.sin(sw)*190+70*Math.max(0,-sw);p.yn=sy+205;p.xf=60+Math.sin(sw)*190;p.yf=sy+200;p.f={sm:.8,lx:.5,ly:-.3,cheek:.6};yass(p)}
function courses(p,t){const a=.12*Math.sin(t*9);p.xn=p.hx-34+16*Math.sin(t*9);p.yn=-352;p.xf=p.hx+92-16*Math.sin(t*9);p.yf=-352;p.gn=p.gf=1.57;sac(p.xf,p.yf+4,-a,'#8fa4e8',0);yass(p,null,()=>sac(p.xn,p.yn+4,a,'#e6b98a',1))}
world=function(t){const K=T,[cx,cy,z]=cam(t),p=skyBase(t),n=p.n;starsBg(cl(n*1.4-.35),cx,cy,z,t);g.save();g.translate(540,960);g.scale(z,z);g.translate(-cx,-cy);
 if(t>K.p8+.6&&t<S0())etude(t);
 if(cy>-2000){const gel=t>K.p7&&t<S0();glow(cx+300/z,-420,900,'#ffd9a0',.5);ov(cx+300/z,-520,90,90,'#fff3c4');for(let i=0;i<6;i++)para(.2,cx,q=>{const x=Math.floor((q-1800)/700)*700+i*700;cloud(x,-1000-190*rnd(i),1.2,.7)});
  if(t<S0()||t>=S2b()){city(cx,.25,-190,'#a9b6dc',.1,560);rue2(t,cx,cy,z,.05);abri(AR-420,t);if(t<K.p1+1)horloge(AR+250,-1290,t);sol();const F=t>=S2b(),Y=F?finb(t):yas(t);
   if(!F||t<K.p17+.4||t>K.p18)busS(F?busp(t):AR+500,t,F&&t>K.p15+.35&&t<K.p18);
   if(!F&&dist(t)>200&&!gel)traits(cx,cy,z,t,18);
   if(F&&t>K.p18+.2)traits(cx,cy,z,t,8,'#ffffff',.35);
   if(gel){const f=E(t,K.p7,K.p7+.15);g.fillStyle=`rgba(20,20,70,${.62*f})`;g.fillRect(cx-2000,cy-2000,4000,4000);g.save();g.translate(Y.hx+60,Y.hy-60);g.rotate(t*.12);for(let i=0;i<14;i++){g.rotate(2*P/14);sh(al('#ffd15c',.34*f),'M0 0L-70-1100L70-1100Z')}g.restore()}
   shadow(Y.hx+12,-1,115,.3);yass(Y);
   if(F){const pf=t-K.p15-.75;if(pf>0&&pf<1.6)for(let i=0;i<9;i++)ov(AR-560-90*i*pf-60*rnd(i),-50-60*rnd(i+3)-60*pf,(26+30*rnd(i))*(1+pf),(22+24*rnd(i))*(1+pf),al('#d9cfe0',.55*(1-pf/1.6)));
    abri(AR+3000,t);confetti(t,K.p18+2.5,AR+2470,-780)}}
  else if(t<S1b()){const u=(t-S0())*330;g.fillStyle=lin(cx-600,0,cx+600,0,'#8f9be0','#c9b6e8');g.fillRect(cx-900,cy-1100,1800,2200);for(let i=-6;i<12;i++){const q=Math.floor(cx/420)*420+i*420,yy=-.52*(q-20000);win(q,yy-1150,190,300,t,0);}for(let s=-12;s<16;s++){const m=Math.floor(u/100)+s;rc(20000+m*100-50,-52*m,100,1600,m%2?'#a96a4c':'#b97a58');rc(20000+m*100-50,-52*m,100,12,'#ffe0b8')}g.strokeStyle='#5d3540';g.lineWidth=22;g.lineCap='round';g.beginPath();g.moveTo(18500,780-270);g.lineTo(23000,-1560-270);g.stroke();g.save();g.translate(20000+u,0);const e=u;g.save();esc_(e);g.restore();g.restore();}
  else{const e=(t-S1b())*330;city(cx,.25,-190,'#a9b6dc',.1,500);let x=22600;for(let i=0;i<9;i++){facade(i+1,x,560,900,0,['#ff6b52','#36a58d','#5a68d8'][i%3]);x+=570}sol();shadow(24012+e,-1,110,.3);const p=gait(24000,e,215,1);p.f={sm:.9,bl:clin(t),cheek:.3};courses(p,t)}
  g.save();g.globalCompositeOperation='multiply';g.fillStyle=p.m;g.fillRect(cx-1500/z,cy-1200/z,3000/z,2400/z);g.restore()}
 g.restore();return[cx,cy,z]};
overlay=function(t){const K=T;if(t>K.p8+.8){}const o=1-E(t,K.p1+.0,K.p1+.25);if(o>0){g.save();g.globalAlpha=o;pill('TU COURS APRÈS LE BUS ?',540,330,74,GOLD,BRUN,1+.02*Math.sin(t*4),-.03);g.restore();g.globalAlpha=1}
 lab(t,'Bus',540,320,90,K.p1+.1,K.p2-.15,'#fff',NAVY,-.02);lab(t,'…Yass',540,320,90,K.p2+.15,K.p4-.1,'#fff',NAVY,.02);gros(t,'COURS !',360,230,K.p4,K.p5-.15,GOLD);
 if(t>K.p5-.1&&t<K.p7+.1){const k=spring(t,K.p5-.1)*(1-E(t,K.p7-.05,K.p7+.1)),f=cl((t-t0())/(K.p7-t0())),b=1+.1*Math.pow(Math.abs(Math.sin(t*8.5)),6);g.save();g.translate(540,330);g.scale(k,k);ov(0,0,170,170,'#141b45');jauge(0,0,150,f,f>.75?RED:GOLD,30);tx(String(Math.round(60*f)),0,-8,130,'#fff');tx('sec',0,72,44,MINT);g.restore();g.save();g.translate(800,470);g.scale(k*b,k*b);sh('#ff4a5d','M0 62C-90 4-74-70-34-70C-12-70 0-52 0-40C0-52 12-70 34-70C74-70 90 4 0 62Z');sh('rgba(255,255,255,.45)','M-46-40C-44-56-30-58-26-52C-36-46-40-36-42-26Z');g.restore()}
 gros(t,'1 MINUTE',330,200,K.p7+.02,K.p8+.75);if(t>K.p8&&t<K.p8+.95)tampon(t,'ÇA COMPTE',540,1290-820+60,96,K.p8+.02,MINT,-.05);

 lab(t,'Escalier',540,320,92,S0()+.1,S1b()-.15,GOLD,BRUN,-.03);lab(t,'Courses à la main',540,320,84,S1b()+.1,S2b()-.15,MINT,NAVY,.02);
 lab(t,'Et le bus ?',540,320,92,S2b()+.1,K.p16-.1,'#fff',NAVY,-.02);if(t>K.p16&&t<K.p17+.1)tampon(t,'RATÉ',540,360,150,K.p16,RED,-.1);lab(t,'Prochain arrêt : 400 m',540,340,68,K.p18+.1,END-1.9,GOLD,BRUN,-.02);
 fin(t,'Une minute, ça compte.');eclair(t,S0(),.14);eclair(t,S1b(),.14);eclair(t,S2b(),.14)};
