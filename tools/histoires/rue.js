// 7 000 pas : une journée en un seul travelling
const gyP=x=>-520*E(x,10300,11900);
let M;
function busX(t){const K=T;if(t<K.d+1.0)return-3000;if(t<K.e+.05)return lp(-1700,2900,cl((t-K.d-1.0)/(K.e-.95-K.d-.0))**1*1)*1;return 2900+3200*Math.max(0,t-K.e-1.35)**2}
function busPos(t){const K=T,a=K.d+1.0,b=K.e+.1;if(t<a)return-3500;if(t<b){const u=(t-a)/(b-a);return-1700+4600*(1-(1-u)**2.2)}return 2900+1100*Math.max(0,t-K.e-1.3)**2.2}
function cams(){const K=T;const j=(t,h)=>PAL.push([t,...h]);const aube=['#46509e','#ee9a8f','#ffd19a','#e3cbe0',.25],mat=['#5fb2e6','#a8dcf0','#fff0cc','#fff6e6',0],midi=['#3f9fe0','#8dd3f2','#dff4f6','#ffffff',0],soir=['#5a4a98','#f0785e','#ffc670','#ffd2ac',.35],nuit=['#141a48','#3a3a82','#7a4f8c','#a9abea',1],aube2=['#4b62b4','#f2a088','#ffdba0','#ffe2cc',.1];
 j(0,aube);j(K.d+1,aube);j(K.e+.6,mat);j(K.f,midi);j(K.h+.4,midi);j(K.i+.8,soir);j(K.k+.8,soir);j(K.l,nuit);j(K.q+.2,nuit);j(K.r+.2,aube2);j(K.s+1.8,mat);j(K.v,midi);j(END,midi);
 M=[{a:K.e+1.05,b:K.g-.3,x0:3150,x1:4470,S:215},{a:K.g+1.35,b:K.j+.55,x0:4470,x1:6900,S:235},{a:K.k+1.0,b:K.l-.12,x0:6900,x1:8400,S:150,r:.2},{a:K.q+.5,b:K.s+2.1,x0:10050,x1:12300},{a:K.v-.05,b:K.x+.1,x0:12300,x1:13000,S:225},{a:K.x+.35,b:K.y+1.3,x0:13000,x1:12330,S:205}]}
function yp(t){const K=T;let p,fl=1,vis=true,sign=0;
 if(t<K.e+.35){p=stand(800,{});const u=E(t,K.b+.1,K.b+.5),lk=E(t,K.c-.1,K.c+.2);sign=1-u;p.xn=lp(1030,p.xn,u);p.yn=lp(-560,p.yn,u);p.gn=lp(-1.3,1.5,u);p.f={bl:blk(t),sm:.35+.4*lk,pain:.35*(1-u),open:t<K.a+.55?.9:0,ly:-.9*lk};p.ha=-.22*lk;p.a=.03-.05*lk;const w=E(t,K.d+.2,K.d+.6);p.xn=lp(p.xn,905,w);p.yn=lp(p.yn,-545,w);p.gn=lp(p.gn,-.3,w);p.f.ly=lp(p.f.ly,.8,w);p.ha=lp(p.ha,.12,w);if(t>busT(800))vis=false;return{p,fl,vis,sign}}
 if(t<M[0].a+.02){const u=E(t,K.e+.55,K.e+.95);p=shift(stand(3150),-64*(1-u)-46*Math.sin(P*u));p.f={sm:.9};p.xf+=30*Math.sin(P*u);return{p,fl,vis:true,door:u<.5}}
 const at=M[0].b,go=M[1].a;
 if(t<at){p=move(t,M[0]);p.f={sm:.8,bl:blk(t),ly:t>K.f&&t<K.f+1?-.4:0}}
 else if(t<go){const S0=stand(4470),S1={...SIT(4328),fx1:4456,fx2:4492,a:.14,xn:4460,yn:-300,xf:4490,yf:-300},L={...S1,hx:4352,a:.6,ha:-.4},k=E(t,at,at+.5),u=E(t,go-.85,go-.45),v=E(t,go-.45,go);p=mixp(mixp(mixp(S0,S1,k),L,u),S0,v);p.f={sm:1,bl:Math.max(blk(t),E(t,K.g+.1,K.g+.25)*(1-E(t,K.g+.5,K.g+.6)))}}
 else if(t<M[1].b){p=move(t,M[1]);p.f={sm:.85,bl:blk(t)}}
 else if(t<M[2].a){p=stand(6900);const u=E(t,M[1].b,M[1].b+.5)*(1-E(t,K.k+.5,K.k+.95));p.ha=-.12*u;p.xn=lp(p.xn,6872,u);p.yn=lp(p.yn,-440,u);p.bn=1;p.br=1.8*Math.sin((t-K.j)*2.6)*u;p.f={sm:1,bl:Math.max(blk(t),E(t,K.j+1.3,K.j+1.5)*(1-E(t,K.j+2.1,K.j+2.3))),ly:-.4*u};const q=E(t,K.k+.2,K.k+.6);p.f.ly=lp(p.f.ly,.9,q);p.ha=lp(p.ha,.12,q)}
 else if(t<M[2].b){p=move(t,M[2]);p.f={sm:1,bl:0,ly:.8,open:.3};p.ha+=.08}
 else if(t<K.q+.45){const x=8400,u=spring(t,K.l-.1,7,10),j1=Math.max(0,Math.sin((t-K.l)*7.2))*E(t,K.l-.05,K.l)*(1-E(t,K.l+1.2,K.l+1.4));p=shift(stand(x),-70*j1);p.xn=lp(x-12,x-120,u);p.yn=lp(-345,-800,u)-70*j1;p.xf=lp(x+52,x+170,u);p.yf=lp(-345,-800,u)-70*j1;p.bn=1;p.bf=-1;p.f={sm:1,open:.9,cheek:.7};p.ha=-.1}
 else if(t<M[3].b){p=move(t,M[3],gyP);p.f={sm:.9,bl:blk(t),lx:.4,ly:-.2}}
 else if(t<M[4].a){p=shift(stand(12300),gyP(12300));const u=E(t,M[3].b,M[3].b+.6)*(1-E(t,K.u-.1,K.u+.4));p.xn=lp(p.xn,12085,u);p.yn=lp(p.yn,p.hy-150,u);p.xf=lp(p.xf,12560,u);p.yf=lp(p.yf,p.hy-165,u);p.bf=1;p.bn=u>.3?-1:1;p.br=2*Math.sin((t-K.s)*2.4)*u;p.ha=-.14*u;p.f={sm:1,bl:Math.max(u>.8?1:0,blk(t)),cheek:.5*u}}
 else if(t<M[4].b){p=move(t,M[4],gyP);p.f={sm:.9,bl:blk(t)}}
 else if(t<M[5].a){p=shift(stand(13000),-520);fl=Math.cos(P*E(t,M[4].b,M[5].a));if(Math.abs(fl)<.12)fl=.12*Math.sign(fl||1);p.f={sm:1}}
 else{const D=670,d=trap(t,M[5].a,M[5].b,D),e=Math.min(cl(d/123),cl((D-d)/123));p=shift(gait(13000,d,205,e*e*(3-2*e)),-520);const o=2*d;p=mv(p,-o);p._x=13000-d;fl=-1;p.f={sm:1,bl:blk(t)};if(t>M[5].b){p.f.sm=1.1;const u=spring(t,M[5].b+.1,7,10);p.xf=lp(p.xf,p.hx+150,u);p.yf=lp(p.yf,p.hy-420,u);p.bf=-1}}
 return{p,fl,vis,sign}}
const mv=(p,o)=>({...p,hx:p.hx+o,fx1:p.fx1+o,fx2:p.fx2+o,xn:p.xn+o,xf:p.xf+o});
const blk=t=>{const q=(t+.4)%2.9;return q<.16?1-Math.abs(q-.08)/.08:0};
function busT(x){const K=T,a=K.d+1.0,b=K.e+.1,u=1-(1-(x+1700)/4600)**(1/2.2);return a+u*(b-a)}
function cam(t){const K=T,b=busPos(t),Y=yp(t).p.hx;let x,y=-400,z=1.18;
 if(t<K.e+1.2){const u=E5(t,busT(500),K.e+.0);x=lp(810,3000,u);z=lp(1.09,1.02,E(t,K.d+1,K.d+1.6));y=lp(-480,-430,E(t,K.d+.9,K.d+1.6));const c=E(t,K.d+.05,K.d+.4)*(1-E(t,K.d+.95,K.d+1.3));z+=.12*c;y+=10*c}
 else{x=lp(3000,Y+110,E(t,K.e+1.1,K.e+2));z=lp(1.02,1.18,E(t,K.e+1.2,K.e+2.2));y=lp(-430,-385,E(t,K.e+1.2,K.e+2.2));const n=E(t,K.f-.1,K.f+.7)*(1-E(t,K.f+1.3,K.f+2));z-=.24*n;y-=110*n;
  const v=E(t,K.j-.2,K.j+1)*(1-E(t,K.k,K.k+.8));z-=.3*v;y-=150*v;x+=130*v;const st=E(t,K.k,K.k+.8)*(1-E(t,K.l-.3,K.l+.1));z+=.05*st;y-=25*st;
  if(t>K.q){const h=gyP(Y+60);x=Y+110;y=h-385;const o=E(t,K.r+.3,K.r+2)*(1-E(t,K.u-.3,K.u+.4));z-=.26*o;y-=130*o;
   const w=E(t,K.v-.4,K.v+.5);x=lp(x,12690,w);z=lp(z,.98,w);y=lp(y,-520-450,w);
   const e=E5(t,K.y+1.75,END-1);x=lp(x,11900,e);y=lp(y,-1500,e);z=Math.exp(lp(Math.log(z),Math.log(.24),e))}}
 const up=E5(t,K.m-.45,K.m+.55),dn=E5(t,K.q-.1,K.q+1.05),s=up*(1-dn);if(s>0){x=lp(t<K.q-.05?8510:Y+110,t<K.q-.05?8510:Y+110,s);y=lp(t<K.q-.05?-385:y,-2860,s);z=lp(z,1,s)}
 return[x+3*Math.sin(t*.9),y+3*Math.sin(t*1.3),z]}
function board(t){const K=T;rc(520,-860,22,860,'#2f3358');rc(1060,-860,22,860,'#2f3358');rc(410,-1210,780,400,'#1d2350',30);rc(430,-1190,740,360,'#ffd15c',20);const q=E(t,K.c+.05,K.c+.75),f=Math.abs(Math.cos(P*q)),B=q>.5;g.save();g.beginPath();g.roundRect(430,-1190,740,360,20);g.clip();g.save();g.translate(800,-1100);g.scale(1,Math.max(.03,f));rc(-370,-90,740,180,B?MINT:GOLD);tx(B?'7 000 PAS':'10 000 PAS',0,6,138,B?NAVY:BRUN,{max:690});g.restore();rc(430,-1010,740,180,B?MINT:'#ffffff');tx(B?'avant la nuit':'par jour, vraiment ?',800,-920,B?84:74,B?NAVY:BRUN,{max:680});g.restore();for(const x of[560,800,1040])ov(x,-1222,14,9,'#fff6d8')}
function stopS(x,y){g.save();g.translate(x,y);g.rotate(.06*Math.sin(T.a));rc(-8,-40,16,240,'#7a4a3c',6);ov(0,-130,112,112,'#fff');ov(0,-130,100,100,RED);tx('STOP',0,-126,66,'#fff');g.restore()}
function bus(x,t){const K=T;if(x<-3200||x>9000)return;const j=3*Math.sin(t*23);g.save();g.translate(x,j);ov(0,30,760,26,'rgba(20,10,50,.35)');rc(-740,-960,1480,930,'#ffb53e',60);rc(-740,-625,1480,14,'#e58e24');for(let i=0;i<6;i++){rc(-690+i*232,-900,206,220,'#2f3358',22);g.save();g.beginPath();g.roundRect(-680+i*232,-890,186,200,16);g.clip();g.fillStyle=lin(0,-890,0,-690,'#9fd6ee','#dff2f2');g.fill();if(i%3!=1){ov(-590+i*232,-735,50,56,['#8a5a3c','#f0bd94'][i%2]);ov(-590+i*232,-768,54,38,['#d8a050','#3a2419'][i%2]);rc(-655+i*232,-690,130,60,['#6fc7a8','#ff8a6b'][i%2],30)}g.restore()}rc(-740,-190,1480,60,'#fff6e8');rc(-740,-110,1480,80,'#e58e24',30);rc(700,-150,46,44,'#fff3c4',10);
 for(let i=0;i<6;i++){if(i==4)continue;rc(-690+i*232,-530,206,270,'#2f3358',22);g.save();g.beginPath();g.roundRect(-680+i*232,-520,186,250,16);g.clip();g.fillStyle=lin(0,-520,0,-270,'#9fd6ee','#dff2f2');g.fill();if(i==1&&t<K.e+.4&&t>K.d+1.5){g.save();g.translate(-680+232+88,-250);g.scale(.92,.92);g.rotate(.03*Math.sin(t*5));rc(-70,10,140,80,C.tee,40);head({sm:1,bl:blk(t)});g.restore()}else if(i!=1&&i%2==0){ov(-590+i*232,-330,52,58,['#c98a5e','#f0bd94','#8a5a3c'][i/2]);ov(-590+i*232,-365,56,40,['#2a1a1a','#d8a050','#4a3a68'][i/2]);rc(-655+i*232,-280,130,60,['#8fa4e8','#ff8a6b','#6fc7a8'][i/2],30)}g.restore()}
 // porte
 const o=E(t,K.e+.15,K.e+.4)*(1-E(t,K.e+1.05,K.e+1.3));rc(150,-540,210,490,'#2f3358',16);rc(162,-528,186,470,'#5a4a78',8);if(o<1){rc(162,-528,93*(1-o),470,'#9fd6ee',6);rc(255+93*o,-528,93*(1-o),470,'#9fd6ee',6);}rc(-640,-585,520,50,'#1d2350',12);tx('LIGNE 7',-380,-559,38,GOLD);
 for(const q of[-470,480]){ov(q,-20,74,74,'#20243f');ov(q,-20,40,40,'#c9cbe0');for(let k=0;k<5;k++)ov(q+24*Math.cos(x/74+k*1.257),-20+24*Math.sin(x/74+k*1.257),6,6,'#20243f')}g.restore()}
function tower(t){const x=3760;rc(x-130,-1180,260,1180,'#f5e3c4');rc(x-130,-1180,50,1180,'#d8bf98');sh('#d96a55',`M${x-160}-1180L${x+160}-1180L${x}-1480Z`);rc(x-150,-1190,300,26,'#fff6e8',6);ov(x,-1010,108,108,'#4a3a68');ov(x,-1010,92,92,'#fffaf0');for(let i=0;i<12;i++)ov(x+74*Math.sin(i*P/6),-1010-74*Math.cos(i*P/6),i%3?4:8,i%3?4:8,'#4a3a68');const h=lp(11.2,12,E(t,T.f-1.2,T.f+.2)),b=t>T.f+.2&&t<T.f+1.2?.05*Math.sin((t-T.f)*26):0;g.lineCap='round';g.save();g.translate(x,-1010);g.rotate(b);g.save();g.rotate(h/12*2*P);st('#ff6b52','M0 0L0-42',13);g.restore();g.save();g.rotate((h%1)*2*P);st('#4a3a68','M0 0L0-66',9);g.restore();g.restore();rc(x-60,-780,120,170,'#7fb4d8',60);rc(x-60,-240,120,240,'#7a4a3c',50)}
function table(x,y,o={}){shadow(x,y-2,120,.3);rc(x-9,y-190,18,190,'#7a4a3c');rc(x-70,y-12,140,12,'#7a4a3c',6);rc(x-130,y-212,260,24,'#fff6e8',10);ov(x-20,y-216,70,11,'#e6e2f0');ov(x-20,y-219,56,8,'#fff');ov(x-34,y-221,12,3,'#e8543f');ov(x-8,y-219,8,2.5,'#57b98a');rc(x+70,y-262,34,50,al('#cfeaf5',.9),6)}
function chair(x,y){rc(x-60,y-218,140,20,'#ff8a6b',9);rc(x-66,y-440,18,440,'#d96a55',8);rc(x+58,y-205,16,205,'#d96a55',6);rc(x-66,y-430,18,150,'#ff8a6b',8)}
function house7(x,y){rc(x-300,y-430,600,430,'#fff0d6');rc(x-300,y-430,70,430,'#e6cfa8');sh('#d96a55',`M${x-360} ${y-420}L${x+360} ${y-420}L${x+210} ${y-700}L${x-210} ${y-700}Z`);for(let i=1;i<4;i++)rc(x-350+i*36,y-420-i*66,700-i*72,9,al('#ffd1b0',.4));rc(x+110,y-790,76,130,'#b85a4a');rc(x+20,y-270,130,270,'#36a58d',10);ov(x+126,y-130,8,8,GOLD);rc(x-190,y-300,150,140,'#fff',10);rc(x-180,y-290,130,120,'#8fd0ee',6);rc(x-119,y-290,8,120,'#fff');for(let i=0;i<5;i++)ov(x-180+i*32,y-158,20,18,i%2?'#ff8a6b':'#57b98a');bush(x+230,y,1)}
function skyIn(t){const K=T;g.save();g.translate(t<K.q-.05?8510:yp(t).p.hx+110,-2900);
 const a=spring(t,K.m+.35)*(1-E(t,K.n-.25,K.n));if(a>.01){g.save();g.scale(a,a);glow(0,-60,520,'#6fe0c6',.4);tx('7 000 ?',0,-60,270,'#fff',{max:900});g.restore()}
 const M1=[[-215,-330,K.n+.0,'2 000 pas','#ff6b52',1,160],[215,170,K.o+.0,'7 000 pas','#6fe0c6',.53,430]];M1.forEach(([x,y,q,s,c,fr,sp],i)=>{const k=spring(t,q,8,11);if(k<=0)return;const f=i?lp(1,fr,E(t,q+.5,q+2.4)):E(t,q+.25,q+1.2);g.save();g.translate(x,y);g.scale(k,k);glow(0,0,420,c,.28);ov(0,0,232,232,'#2c3578');g.save();g.beginPath();g.arc(0,0,224,0,7);g.clip();
  g.fillStyle=i?lin(0,-230,0,230,'#8edbe8','#fff0c8'):lin(0,-230,0,230,'#6d74c4','#e8a59a');g.fillRect(-230,-230,460,460);const d=(t-q)*sp;for(let k=0;k<6;k++){const hx=((k*170-d*.12)%1020+1020)%1020-380;ov(hx,170,150,100,i?'#7ccfa4':'#5a5ca8')}rc(-240,150,480,100,i?'#3f9f78':'#3f417f');for(let k=0;k<7;k++)rc(((k*120-d*.5)%840+840)%840-380,176,60,8,i?'#6fc79a':'#6d74c4',4);g.translate(-12,154);g.scale(.42,.42);const p=mv(gait(0,d,i?215:130,1),-d);p.f=i?{sm:1,lx:.4}:{sm:0,pain:.2,bl:.45};if(!i){p.ha=.14;p.a+=.05}shadow(0,2,110,.25);yass(p);g.restore();
  g.lineCap='butt';g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=34;g.beginPath();g.arc(0,0,250,0,7);g.stroke();g.strokeStyle=c;g.lineCap='round';g.beginPath();g.arc(0,0,250,-P/2,-P/2+2*P*f*.9999);g.stroke();g.restore();
  const tx0=i?-262:282;g.globalAlpha=cl(k);tx(s,tx0,y-46-(i?0:62),62,'#fff',{max:380});tx('risque : '+Math.round(100*f),tx0,y+30-(i?0:62),56,c,{max:380});g.globalAlpha=1});
 const k=spring(t,K.p+.75,7,10);if(k>0){g.save();g.translate(265,-215);g.rotate(.04);pill('−47 %',25,45,92,GOLD,BRUN,k*(1+.02*Math.sin(t*5)));g.restore()}
 const s=E(t,K.n,K.n+.4);if(s>0){g.globalAlpha=.9*s;tx('Risque relatif de décès, base 100',0,-700,40,'#fff');tx('Ding et al., Lancet Public Health, 2025',0,-650,32,'#cfdcff');g.globalAlpha=1}
 lab(t,'un lien observé, pas une garantie',0,478,42,K.o+1.3,K.q-.1,'#fff',NAVY);g.restore()}
function counter(t){const K=T,q=[[K.e+1.05,0],[K.f-.1,1700],[K.f+1.0,2000],[K.g+1.3,2000],[K.h+.1,4000],[K.h+1.1,4000],[K.j+.5,6990]];if(t>=M[2].a){const d=trap(t,M[2].a,M[2].b,1500,.2);return 6990+Math.min(10,Math.floor(d/150+.52))}let i=0;while(i<q.length-2&&t>=q[i+1][0])i++;return Math.min(6990,Math.round(lp(q[i][1],q[i+1][1],cl((t-q[i][0])/(q[i+1][0]-q[i][0])))))}
function world(t){const K=T,[cx,cy,z]=cam(t),p=skyBase(t),n=p.n;starsBg(cl(n*1.4-.35),cx,cy,z,t);
 g.save();g.translate(540,960);g.scale(z,z);g.translate(-cx,-cy);const vis=(a,b)=>b>cx-560/z&&a<cx+560/z;
 if(t>K.m-.6&&t<K.q+1.1)skyIn(t);
 // soleil : sa course suit la journée
 const base=t>K.q?gyP(cx):0;{let h;if(t<K.m)h=t<K.f?lp(.1,1,E(t,K.d,K.f)):lp(1,-.02,E(t,K.h,K.l-1.2));else h=lp(-.05,.62,E(t,K.q+.3,K.u));const sx=cx+(t<K.m?lp(-330,300,E(t,0,K.l)):230)/z*(t>K.y+1.7?1:1),sy=(t>K.y+1.7?cy+(-240)/z:base-250-820*h),c=mixc('#ff9a55','#fff3c4',cl(h*2));if(h>-.04&&n<.97){glow(sx,sy,900,mixc('#ff7a45','#ffe7a5',cl(h*2)),.5);ov(sx,sy,92,92,c)}}
 for(let i=0;i<7;i++)para(.2,cx,q=>{const x=Math.floor((q-1800)/700)*700+i*700+t*12;cloud(x,base-880-190*rnd(Math.round((x-t*12)/700)),1.1+.7*rnd(i),.75*(1-n*.75))});
 const far=mixc('#9cc3e0','#2c2f6b',n),hl=mixc('#86c3a4','#2b3a66',n);
 if(t<K.m+.6){city(cx,.25,-190,mixc(far,'#c98a9a',n>.1&&n<.8?.4:0),n,520);}
 if(t>K.q){hills(cx,.25,base-120,mixc('#9fd3c0','#4a5a9a',n),420);hills(cx,.45,base-60,mixc('#7fc79c','#3f4f8a',n),300,.0032)}
 // rue
 if(vis(-1200,6200)){let x=-1300,i=0;while(x<4950){const w=430+Math.round(rnd(i+4)*4)*60,h=760+Math.round(rnd(i+40)*3)*150;if(!(x+w>3560&&x<3960)&&vis(x,x+w))facade(i,x,w-14,h,n,i%3==1?['#ff6b52','#36a58d','#5a68d8'][i%9/3|0]:0);x+=w;i++}if(vis(3500,4000)){rc(3480,-430,560,430,'#c7dbe8');tower(t)}}
 if(vis(4950,6300)){rc(4950,-200,1300,200,mixc('#7fc79c','#3f6f7a',n));for(let i=0;i<8;i++)bush(5000+i*170,-20,.9+.3*rnd(i),'#4fae84','#6cc598');tree(5120,0,1.2,t);tree(5560,0,1.45,t,['#e59a4a','#f2b45c','#ffd07f']);tree(5960,0,1.2,t);}
 if(vis(6200,9100)){// quai
  g.fillStyle=lin(0,-330,0,0,mixc('#7fc4e0',n>.15?'#f08a6a':'#7fc4e0',1),mixc('#4a90c4','#3a3f86',cl(n*1.6)));g.fillRect(6200,-330,3000,330);for(let i=0;i<70;i++){const x=6220+rnd(i)*2900,y=-310+250*rnd(i+50),w=60+90*rnd(i+8);rc(x+16*Math.sin(t*1.6+i),y,w,6,al(i%3?'#ffd9a0':'#ffffff',.25+.25*Math.sin(t*2+i)),3)}
  for(let i=0;i<20;i++)rc(6240+i*150,-270,16,270,'#2f3358',4);rc(6200,-284,3000,20,'#3d4270',8);rc(6200,-160,3000,10,'#3d4270')}
 for(const x of[-150,1650,2350,5330,6480,7300,8120,8900])if(vis(x-200,x+300))lamp(x,0,n);
 if(vis(300,1300))board(t);
 if(vis(4200,4800)){chair(4330,0);rc(4640,-690,14,480,'#fff6e8');sh('#ff6b52','M4400-660C4440-800 4850-800 4890-660Z');sh('#fff6e8','M4520-660C4550-760 4600-782 4640-782L4650-782C4700-782 4745-750 4770-660Z');table(4645,0)}
 // sol
 const grass=t>K.q;if(!grass){g.fillStyle=lin(0,-8,0,150,mixc('#e8d3bb','#a08aa8',n*.4),'#b79a92');g.fillRect(-9000,-6,30000,80);for(let i=0;i<150;i++)if(vis(-1500+i*120,-1490+i*120))rc(-1500+i*120,-6,4,60,'rgba(90,50,60,.22)');rc(-9000,60,30000,26,'#8f7a86');rc(-9000,86,30000,3000,'#1a1f47');for(let i=0;i<50;i++)rc(-1500+i*260,190,130,12,'rgba(255,255,255,.12)',6)}
 else{g.beginPath();g.moveTo(8200,4000);g.lineTo(8200,-6);for(let x=9000;x<=15500;x+=40)g.lineTo(x,gyP(x)-6);g.lineTo(19000,-526);g.lineTo(19000,4000);g.fillStyle='#5fb985';g.fill();g.beginPath();for(let x=9000;x<=15500;x+=40)g[x==9000?'moveTo':'lineTo'](x,gyP(x)+12);g.strokeStyle='#f0d9a6';g.lineWidth=40;g.stroke();g.beginPath();for(let x=8200;x<=15500;x+=40)g[x==8200?'moveTo':'lineTo'](x,gyP(x)+44);g.strokeStyle='#4a9f72';g.lineWidth=12;g.stroke();rc(-3000,-6,11300,4000,'#5fb985');
  const Y=yp(t).p._x||yp(t).p.hx;for(let i=0;i<46;i++){const x=10150+i*62,k=t>K.y?1:E(Y,x-60,x+120),y=gyP(x)-4;if(k>0&&vis(x-40,x+40)){st('#3f8f63',`M${x} ${y+6}L${x+4*Math.sin(t*2+i)} ${y-(34+26*rnd(i))*k}`,5);const fy=y-(34+26*rnd(i))*k,c=['#ffd15c','#ff8a6b','#ffffff','#b79cf0'][i%4];for(let q=0;q<5;q++)ov(x+11*k*Math.cos(q*1.257),fy+11*k*Math.sin(q*1.257),9*k,9*k,c);ov(x,fy,6*k,6*k,'#ff9a3c')}}
  tree(10020,0,1.3,t);tree(10700,gyP(10700),1,t,['#e59a4a','#f2b45c','#ffd07f']);tree(11350,gyP(11350),1.2,t);house7(12620,-520);table(12140,-520);tree(13230,-520,1.35,t);
  if(t>K.v-.3){const k=spring(t,K.v-.2);g.save();g.translate(13060,-520);g.scale(k,k);rc(-8,-300,16,300,'#7a4a3c',5);rc(-90,-370,180,96,GOLD,16);tx('5 min',0,-320,56,BRUN);g.restore()}}
 // dix dalles
 if(vis(6800,8600)&&!grass)for(let i=1;i<=10;i++){const x=6900+150*i-8,d=t<M[2].a?0:trap(t,M[2].a,M[2].b,1500,.2),on=d>150*(i-.52)?1:0,ap=E(t,K.k+.1+i*.06,K.k+.4+i*.06);if(ap>0){g.save();g.globalAlpha=ap;rc(x-58,-4,122,26,on?MINT:'#ffffff',10);if(on){glow(x,-10,170,'#6fe0c6',.75);tx(String(i),x+3,-56-10*on,0.1,'#fff')}g.restore()}}
 const Y=yp(t),bx=busPos(t);
 if(t>=K.e-.2&&t<K.f+2)bus(bx,t);
 if(Y.vis){const x=Y.p._x||Y.p.hx,gy=t>K.q?gyP(x):0;if(!Y.door)shadow(x+12,gy-1,105,.32);if(Y.sign>.02){g.save();g.globalAlpha=1;const q=Y.p;stopS(q.xn+6,q.yn-10-0*Y.sign);g.restore()}
  if(Y.fl<0&&Y.p._x){flip(Y.p._x,-1,()=>yass({...Y.p,mir:1}))}else flip(x,Y.fl,()=>yass({...Y.p,mir:Y.fl<0}))}
 if(t<K.e-.2)bus(bx,t);
 confetti(t,K.l-.02,8400,-760);
 // lumière
 g.save();g.globalCompositeOperation='multiply';g.fillStyle=p.m;if(cy>-1700||t<K.m||t>K.q+.6){const k=t>K.m-.5&&t<K.q+1?cl((cy+1900)/700):1;if(k>0){g.globalAlpha=k;g.fillRect(cx-3500/z,cy-1000/z,7000/z,2000/z)}}g.restore();
 if(t<K.m+.4)for(const x of[-150,1650,2350,5330,6480,7300,8120,8900])if(vis(x-300,x+400))lampL(x,0,cl(n*1.6-.45));
 g.restore();return[cx,cy,z]}
function overlay(t){const K=T;lab(t,'1 arrêt plus tôt',540,378,62,K.e+1.2,K.f-.35,GOLD,BRUN,.02);
 const k=spring(t,K.e+1.0)*(1-E(t,K.m-.5,K.m-.3));if(k>.01){const v=counter(t),b=t>=M[2].a?1+.12*Math.exp(-10*(((trap(t,M[2].a,M[2].b,1500,.2)/150+.52)%1)*.3)):1;g.save();g.translate(540,225);g.scale(k*b,k*b);rc(-245,-78,490,164,'rgba(8,10,30,.35)',46);rc(-250,-86,500,164,v>=7000?MINT:'#141b45',46);const s=v>=1000?Math.floor(v/1000)+' '+String(v%1000).padStart(3,'0'):String(v);tx(s,-52,-2,104,v>=7000?NAVY:'#fff',{a:'center',max:300});tx('pas',165,14,56,v>=7000?NAVY:MINT);g.restore()}
 lab(t,'Midi',540,378,64,K.f-.05,K.f+1.5,GOLD,BRUN,-.02);lab(t,'Tour du quartier',540,378,60,K.g+1.3,K.h+1.4,'#fff',NAVY,.02);lab(t,'Retour à pied',540,378,60,K.i,K.j+.3,'#ffb870',BRUN,-.02);
 lab(t,'Petit à petit',540,320,84,K.r+.6,K.s-.1,MINT,NAVY,-.025);lab(t,'En meilleure santé',540,320,76,K.s+1.6,K.u-.1,GOLD,BRUN,.02);
 lab(t,'Après le repas',540,320,80,K.u+.5,K.v+.1,'#fff',NAVY,-.02);lab(t,'5 min aller',330,320,70,K.v+.35,K.y+.2,MINT,NAVY,-.04);lab(t,'5 min retour',740,440,70,K.x+.4,K.y+.2,GOLD,BRUN,.03);lab(t,'+ 10 minutes !',540,340,104,K.y+.4,K.y+1.9,MINT,NAVY,-.03);
 fin(t,'Chaque pas compte.')}
