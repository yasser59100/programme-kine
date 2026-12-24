// Trois heures du matin
cams=function(){const K=T,j=(t,h)=>PAL.push([t,...h]);const n=['#0f1440','#2a2c6e','#4a3f86','#adb5f4',1],m=['#5a8ed8','#ffc0a0','#ffe3b0','#fff0dc',0],r=['#2a1250','#5a1f6a','#a03a6a','#ffd9e6',.6];j(0,n);j(K.p5-.12,n);j(K.p5-.05,m);j(K.p6+.5,m);j(K.p6+.9,r);j(K.p12-.1,r);j(K.p13-.2,n);j(END,n)};
day=()=>.02;
const CE=()=>T.p6+.55,RT=()=>T.p13-.18; // entrée dans la tête, retour chambre
cam=function(t){const K=T;let x=700,y=-430,z=1.35;
 if(t<K.p5-.08){x=lp(430,690,E5(t,K.p0+.75,K.p1+.2));y=lp(-330,-470,E5(t,K.p0+.75,K.p1+.2));z=lp(2.6,1.12,E5(t,K.p0+.75,K.p1+.2));const c=E(t,K.p2-.1,K.p2+.7)*(1-E(t,K.p4-.2,K.p4+.4));y-=70*c;z-=.06*c;x+=40*c;const d=E5(t,K.p4-.15,K.p4+.7);x=lp(x,1440,d);y=lp(y,-400,d);z=lp(z,1.15,d)}
 else if(t<CE()+.35){const p=yj(t);x=p.hx+150;y=-420;z=1.12;const a=E5(t,K.p6+.0,CE()+.35);x=lp(x,p.hx+70,a);y=lp(y,p.hy-350,a);z=Math.exp(lp(Math.log(z),Math.log(9),a));const q=secou(t,K.p5+1.75,16);x+=q[0];y+=q[1]}
 else if(t<RT()){x=20000;y=0;z=lp(.55,1,1-Math.exp(-5*(t-CE()-.35)));const q=secou(t,K.p10,20);x+=q[0];y+=q[1]}
 else{x=720;y=-450;z=1.12;const c=E(t,K.p13,K.p13+.5)*(1-E(t,K.p14-.3,K.p14+.2));x=lp(x,430,c);y=lp(y,-420,c);z=lp(z,1.75,c);const d=E(t,K.p16-.2,K.p16+.7)*(1-E(t,K.p17-.1,K.p17+.8));x=lp(x,600,d);y=lp(y,-400,d);z=lp(z,1.7,d);const e=E5(t,K.p18+.6,END-.8);x=lp(x,960,e);y=lp(y,-600,e);z=lp(z,.7,e)}
 return[x+2*Math.sin(t*.8),y+2*Math.sin(t*1.1),z]};
// matin : il avance, se cogne l'orteil
function yj(t){const K=T,a=K.p5-.08,b=K.p5+1.75;let p;if(t<b){p=gait(2050,(t-a)*200,170,1);p.a+=.12;p.ha=.14;p.f={bl:.45,pain:.3,sm:0}}else{const x=2050+(b-a)*200,s=stand(x),h=E(t,b,b+.1),hop=Math.abs(Math.sin((t-b)*8))*46*Math.exp(-.5*(t-b));p=mixp(s,{...s,fx2:x+130,fy2:-190,fa2:-.5,xn:x+118,yn:-225,xf:x+150,yf:-215,a:.2,ha:-.2},h);p=shift(p,-hop);p.f={pain:1,open:.9,bl:0,cheek:.8,ly:.3}}return p}
function lampe(x,on){rc(x-6,-350,12,100,'#f3d9a4');sh(on?'#ffe9a8':'#8f8468',`M${x-44}-350L${x+44}-350L${x+22}-440L${x-22}-440Z`);if(on)glow(x,-390,520,'#ffb765',.5)}
function chambre(t,h,on){const K=T;rc(-1600,-1150,5000,1210,'#e9dcc6');g.fillStyle=lin(0,-1080,0,0,'#7f8fd0','#a3addf');g.fillRect(-1600,-1080,5000,1080);for(let i=-16;i<34;i++)rc(i*100+46,-1080,8,900,'rgba(255,255,255,.07)');rc(-1600,-170,5000,170,'#c7cdef');rc(-1600,-176,5000,12,'#e6e9fb');
 rc(860,-920,420,470,'#f3ead9',14);g.save();g.beginPath();g.roundRect(878,-902,384,434,8);g.clip();g.fillStyle=lin(0,-900,0,-470,'#141a52','#4a4594');g.fillRect(870,-910,400,450);for(let i=0;i<26;i++)ov(880+rnd(i)*380,-895+rnd(i+30)*360,1.6+2*rnd(i+7),1.6+2*rnd(i+7),al('#ffffff',.4+.6*Math.abs(Math.sin(t*1.4+i))));ov(1150,-800,52,52,'#fff3cf');ov(1172,-814,46,46,'#1f2560');g.restore();rc(1064,-902,12,434,'#f3ead9');rc(836,-452,468,22,'#fff6e6',8);
 for(const s of[-1,1]){const cx=1070+s*262,q=5*Math.sin(t+s);sh('#5a5fb4',`M${cx-60}-970L${cx+60}-970C${cx+48+q}-760 ${cx+66-q}-560 ${cx+54+q}-400L${cx-62+q}-400C${cx-50}-600 ${cx-66}-760 ${cx-60}-970Z`)}
 rc(110,-250,170,250,'#8a5a48',14);rc(124,-232,142,90,'#a56f57',8);rc(124,-130,142,100,'#a56f57',8);ov(195,-187,9,9,'#ffd98a');ov(195,-80,9,9,'#ffd98a');lampe(150,on);
 rc(196,-318,118,68,'#1a1f3f',12);tx(h,255,-281,40,'#6fe0c6');
 rc(420,-880,230,230,'#f5ead3',10);rc(438,-862,194,194,'#5a68d8',6);sh('#ffd98a','M460-690L535-810L610-690Z');
 g.fillStyle=lin(0,-14,0,60,'#b87a55','#8c523f');g.fillRect(-1600,-14,5000,74);rc(-1600,60,5000,3000,'#151a40')}
function sauts(t){const K=T;const J=[[K.p1+.1,''],[K.p1+.95,'411'],[K.p2+.05,'412'],[K.p3+.05,'413']];J.forEach(([a,n],i)=>{const u=(t-a)/1.55;if(u<-.35||u>1.6)return;const x=lp(420,1420,u),h=u<0||u>1?0:Math.sin(P*u),r=u<0||u>1?0:lp(-.4,.4,u);glow(x,-420-330*h,190,'#cdd6ff',.3);mouton(x+(u>1?(u-1)*160:0),-330-330*h+(u>1?330:0)+(u<0?330:0)+0,t,{s:1.0,r,vol:h>.05,num:n,ph:t*12,w:1,fat:i>1?.35*(i-1):0})})}
function tas(t,a){const L=[[1500,0,.95],[1660,0,.9],[1585,-105,.85],[1390,0,.8]];L.forEach(([x,y,s],i)=>{const k=E(t,a+.12*i,a+.4+.12*i);if(k>0){const q=(1-k)*(-700);mouton(x,y+q,t,{s,fat:1,dort:k>.98&&t>a+1.1+.15*i,r:.12*Math.sin(i*2)*(k),vol:k<1})}})}
// ---- la tête : console de la douleur ----
function cerveau(t){const K=T;g.save();g.translate(20000,0);glow(0,-200,1100,'#ff5a8a',.28);
 const up=E(t,K.p9+3.2,K.p10+.15),dn=E(t,K.p12,K.p12+2.1),lvl=lp(lp(.38,1,up),.42,dn),b=1+.012*Math.sin(t*6)+.03*lvl*Math.pow(Math.abs(Math.sin(t*5)),8);
 g.save();g.translate(0,-270);g.scale(b,b);sh('#b84a78','M-400 60C-470-90-400-250-250-270C-190-370-10-390 70-320C210-370 380-290 390-150C470-60 420 100 300 120C260 210 120 220 40 170C-60 230-190 210-220 140C-300 170-380 130-400 60Z');sh('#f08aa8','M-380 40C-440-90-380-230-240-250C-180-345-10-365 65-298C200-345 355-270 366-145C440-60 395 80 285 98C245 185 115 195 40 145C-55 205-180 185-210 118C-285 148-362 110-380 40Z');
 g.lineCap='round';for(const p of['M-330-20C-280-80-230-40-250 20','M-240-200C-180-170-190-110-240-100','M-90-300C-110-240-50-220-60-160C-70-110-130-110-120-60','M190-290C160-230 210-200 180-150','M330-150C270-160 260-100 300-70','M250 60C230 10 170 10 160 50','M-160 130C-150 80-100 70-60 100','M60 130C60 80 100 60 80 20','M-20-40C-60-10-40 40-90 40'])st('#c95c86',p,13);
 const zc=mixc('#ffd15c','#ff3a2d',cl((lvl-.35)*1.5));glow(60,-190,lp(200,520,lvl),zc,.75*lvl+.2);g.save();g.lineCap='round';st(zc,'M40-318C10-250 90-200 60-130C40-80 80-50 70-10',lp(38,66,lvl));st(al('#ffffff',.55),'M36-300C12-246 82-200 54-136',9);g.restore();g.restore();
 // console
 rc(-430,150,860,330,'#1c2250',44);rc(-430,150,860,26,'#3a4390',20);tx('DOULEUR',-205,215,46,'#fff');
 const ang=lp(-2.3,2.3,lvl);g.save();g.translate(-205,345);for(let i=0;i<=12;i++){const a=lp(-2.3,2.3,i/12);ov(112*Math.sin(a),-112*Math.cos(a),7,7,i/12<=lvl+.02?mixc('#6fe0c6','#ff3a2d',i/12):'#424a8a')}ov(0,6,84,84,'#0c1030');ov(0,0,82,82,'#e8ecf6');ov(0,0,66,66,'#c9d0e6');g.rotate(ang);rc(-8,-76,16,44,'#ff5a45',8);g.restore();
 for(let i=0;i<9;i++){const h=lvl*(.45+.55*Math.abs(Math.sin(t*(5+i%4)+i*1.7))),n=Math.round(h*9);for(let k=0;k<9;k++)rc(-20+i*46,440-k*24,36,17,k<n?(k>6?'#ff3a2d':k>4?GOLD:MINT):'#2a3270',5)}
 // mouton aux platines
 const tir=up*(1-E(t,K.p10+1,K.p10+1.4))+dn*(1-E(t,K.p12+2.1,K.p12+2.5));mouton(-330,150,t,{s:.92,fat:dn>.3?0:.15,ph:t*4,w:tir});
 if(up>.05&&dn<.9)for(let i=0;i<3;i++){const u=(t*1.3+i/3)%1;g.save();g.globalAlpha=(1-u)*.7*lvl;g.strokeStyle='#ff8a7a';g.lineWidth=14;g.beginPath();g.arc(60,-450,200+520*u,-2.7,-.44);g.stroke();g.restore()}
 g.restore()}
world=function(t){const K=T,[cx,cy,z]=cam(t),p=skyBase(t);g.save();g.translate(540,960);g.scale(z,z);g.translate(-cx,-cy);
 if(t>=CE()+.35&&t<RT()){for(let i=0;i<26;i++){const u=(rnd(i)+t*.12)%1;ov(20000+(rnd(i+4)-.5)*1300,900-1900*u,5+9*rnd(i+9),5+9*rnd(i+9),al('#ff9ac0',.35*Math.sin(P*u)))}cerveau(t);g.restore();return[cx,cy,z]}
 const matin=t>=K.p5-.08&&t<CE()+.35,ret=t>=RT();
 if(matin){rc(1000,-1150,4000,1210,'#e9dcc6');g.fillStyle=lin(0,-1080,0,0,'#ffd9b0','#ffe9c6');g.fillRect(1000,-1080,4000,1080);rc(1000,-300,4000,300,'#e8b48c');rc(1000,-312,4000,16,'#fff6e6');for(let i=0;i<30;i++)rc(1020+i*124,-272,96,240,'#f0c39c',8);const o=day;day=()=>.75;win(2520,-900,360,380,t,0);day=o;rc(2200,-820,180,220,'#fff4e2',8);rc(2214,-806,152,192,'#ff8a6b',4);
  sol();rc(2470,-190,300,190,'#8a5a48',10);rc(2450,-210,340,26,'#a56f57',8);rc(2560,-290,70,80,'#36a58d',14);for(let i=-1;i<2;i++)sh('#57b98a',`M2595-286Q${2595+i*40}-370 ${2595+i*52}-420Q${2595+i*16}-360 2595-286Z`);const Y=yj(t),b=K.p5+1.75;shadow(Y.hx+20,-1,110,.3);yass(Y);if(t>b){for(let i=0;i<8;i++){const a=i*P/4+.3,r=60+260*(1-Math.exp(-5*(t-b)));g.save();g.translate(Y.hx+110+r*Math.cos(a),Y.fy2+r*Math.sin(a)*.8);g.rotate(a);g.globalAlpha=cl(1.6-(t-b)*1.4);rc(-30,-7,60,14,i%2?GOLD:'#ff5a45',7);g.restore()}}}
 else{const off=ret&&t>K.p15+.28;chambre(t,ret?'22:30':'3:00',ret?!off:false);bed();const L=lie(t);
  if(!ret){L.f={bl:clin(t)*.9,lx:.6,ly:-.5+.6*Math.sin(t*2.6),pain:.35,sm:0};if(t>K.p4)L.f.bl=.35}
  else{const s=E(t,K.p16-.3,K.p16+.4);L.f={bl:Math.max(s,clin(t)),sm:.7,ly:.4};if(t>K.p14-.2&&t<K.p15+.1){}}
  L.br=1.3*Math.sin(t*1.7);
  if(!ret){sauts(t);if(t>K.p4+.15)tas(t,K.p4+.15)}
  const ph=ret?1-E(t,K.p14+.15,K.p14+.6):0; if(ret&&t<K.p14+.65){L.xn=735;L.yn=-520;L.gn=-1.4}
  yass(L,()=>blanket(690,0,t*1.7));
  if(ret&&t<K.p14+.75){const fx=lp(200,L.xn+6,ph),fy=lp(-140,L.yn-46,ph);g.save();g.translate(fx,fy);g.rotate(lp(1.2,-.35,ph));rc(-34,-62,68,124,'#1a1f3f',12);rc(-28,-54,56,108,t<K.p14+.1?'#8fd8ff':'#0b0f26',6);g.restore();if(t<K.p14+.1)glow(fx-20,fy,300,'#8fd8ff',.45)}
  if(ret){const a=K.p16-.1;[[1180,-345,.62],[1020,-340,.6],[1560,0,.9],[1730,0,.85],[1645,-100,.8],[-60,0,.85]].forEach(([x,y,s],i)=>{const k=t>RT()+.0?1:0;mouton(x,y+(k?0:0),t,{s,dort:t>a+.1*i,fat:t>a?1:.5})});
   if(t>K.p16)for(let i=0;i<7;i++){const u=(t*.32+i/7)%1,X=[640,1180,1560,1730,1020,1645,-60][i];tx('z',X+70*u+18*Math.sin(u*9),-460-210*u-(i>1&&i!=4?-200:0),40+44*u,al('#ffffff',.85*Math.sin(P*u)))}}}
 g.save();g.globalCompositeOperation='multiply';let m=p.m;if(ret)m=mixc('#ffe2c4','#9aa4ee',E(t,K.p15+.25,K.p15+.4));g.fillStyle=m;g.fillRect(cx-1600/z,cy-1200/z,3200/z,2400/z);g.restore();
 if(!matin){g.save();g.globalCompositeOperation='screen';g.fillStyle=lin(1100,-900,600,0,al('#9fb4ff',.3),al('#9fb4ff',.02));g.beginPath();g.moveTo(880,-900);g.lineTo(1260,-900);g.lineTo(900,-10);g.lineTo(330,-10);g.fill();g.restore();if(!ret)glow(255,-285,260,'#6fe0c6',.25)}
 g.restore();return[cx,cy,z]};
overlay=function(t){const K=T;const o=1-E(t,K.p1-.1,K.p1+.15);if(o>0){g.save();g.globalAlpha=o;g.translate(540,330);const k=1+.02*Math.sin(t*3);g.scale(k,k);tx('3 H DU MATIN',0,0,170,'#fff',{max:960,s:34,r:-.03});g.restore();pill('TOUJOURS PAS DODO ?',540,505,66,GOLD,BRUN,o*(1+.03*Math.sin(t*3+1)),-.03)}
 if(t>K.p1-.1&&t<K.p4+.2){const n=t<K.p2?411:t<K.p3?412:413,k=spring(t,K.p1),q=n==411?K.p1:n==412?K.p2:K.p3;pill('Moutons : '+n,540,300,78*(1+.16*Math.exp(-7*(t-q))),'#141b45',GOLD,k*(1-E(t,K.p4,K.p4+.2)),-.02)}
 lab(t,'Pause syndicale',540,300,84,K.p4+.9,K.p5-.2,'#fff',NAVY,-.03);if(t>K.p5+1.75&&t<K.p6+.2)gros(t,'AÏE !!',350,250,K.p5+1.75,K.p6+.1,'#ff5a45',-.06,'#fff');lab(t,'Le lendemain',540,320,80,K.p5+.05,K.p5+1.6,'#fff',NAVY,-.02);
 if(t>CE()+.4&&t<RT()){lab(t,'Dans son cerveau',540,260,72,K.p8-.1,K.p9-.1,'#fff',NAVY,-.02);const s=E(t,K.p9+.4,K.p9+.8)*(1-E(t,K.p11-.2,K.p11));if(s>0){g.globalAlpha=s*.92;tx('Zone qui reçoit la douleur, après une nuit blanche',540,205,36,'#fff');tx('Krause et al., Journal of Neuroscience, 2019',540,250,29,'#ffd0de');g.globalAlpha=1}
  {const k=spring(t,K.p9+4.2,7,10)*(1-E(t,K.p11-.2,K.p11));pill('× 2,3',730,800,120,GOLD,BRUN,k*(1+.03*Math.sin(t*9)),.04)}lab(t,'Le sommeil baisse le son',540,270,64,K.p12+.2,RT()-.15,MINT,NAVY,.02)}
 lab(t,'1. Même heure',540,320,84,K.p13+.05,K.p14-.1,MINT,NAVY,-.03);lab(t,'2. Écrans coupés',540,320,84,K.p14+.05,K.p15-.05,GOLD,BRUN,.02);lab(t,'3. Lumière éteinte',540,320,80,K.p15+.1,K.p16-.1,'#fff',NAVY,-.02);lab(t,'Chut…',540,320,90,K.p17,K.p18-.1,'#fff',NAVY,.03);
 fin(t,'Bien dormir, ça aide aussi.');eclair(t,K.p5-.08,.3);eclair(t,RT(),.2,'#141a48')};
