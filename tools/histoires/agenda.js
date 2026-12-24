// L'agenda plein : une page géante, Yass au pied
day=()=>.6;
cams=function(){const K=T,j=(t,h)=>PAL.push([t,...h]);const s=['#ffd9b0','#ffc79a','#f7a98a','#ffffff',0];j(0,s);j(END,s)};
const JR=['LUNDI','MARDI','MERCREDI','JEUDI','VENDREDI','SAMEDI','DIMANCHE'],CW=430,PX0=-1505,HH=1500; // colonnes de la page
const colx=i=>PX0+i*CW+CW/2;const COUL=['#ff8a6b','#ffd15c','#8fa4e8','#6fe0c6','#ffb3c4','#c7a6d6'];
const TA=[['RÉUNION','COURSES','DENTISTE','MAILS','GARAGE'],['LESSIVE','RÉUNION','RDV BANQUE','CUISINE','MAILS'],['TOUT','LE','RESTE','AUSSI','ENCORE'],['RÉUNION','ÉCOLE','MAILS','COURSES','FACTURES'],['BOUCLAGE','RÉUNION','PLOMBIER','MAILS','DÎNER'],['MÉNAGE','ANNIV','COURSES','LINGE','JARDIN'],['REPAS','DEVOIRS','LINGE','MAILS','PRÉPA']];
const NET=()=>T.p9+.0,VIDE=()=>T.p12-.35,GR=()=>T.p13-.25,UN=()=>T.p15,DEUX=()=>T.p16-.05,PA=()=>T.p16+1.1;
cam=function(t){const K=T;let x=colx(0),y=-900,z=1.75;
 if(t<GR()){const P3=[[K.p2-.15,1],[K.p4-.15,2]];for(const [a,i] of P3)x=lp(x,colx(i),E5(t,a,a+.4));z=lp(1.75,1.9,E(t,0,K.p4));const q0=secou(t,K.p1,14),q1=secou(t,K.p3,14),q2=secou(t,K.p5-.3,30);x+=q0[0]+q1[0]+q2[0];y+=q0[1]+q1[1]+q2[1];
  const a=E5(t,K.p4+.9,K.p5+.3);x=lp(x,colx(2)+30,a);y=lp(y,-640,a);z=lp(z,1.0,a);const b=E5(t,K.p6-.1,K.p6+.7);y=lp(y,-470,b);z=lp(z,1.3,b);const c=E5(t,K.p8-.1,K.p8+.4);y=lp(y,-560,c);z=lp(z,1.02,c);const s=secou(t,K.p9,22);x+=s[0];y+=s[1];
  const d=E5(t,VIDE()-.1,VIDE()+.7);x=lp(x,colx(3),d);y=lp(y,-700,d);z=lp(z,.86,d)}
 else if(t<PA()){x=30000;y=0;z=1;const n=E5(t,K.p14+.2,K.p15+.1);const [cx,cy]=cel(CI);x=lp(x,30000+cx,n);y=lp(y,cy,n);z=Math.exp(lp(0,Math.log(6.6),n));}
 else{x=lp(colx(3),colx(2),E5(t,PA(),PA()+.5));y=-690;z=.8;const m=E5(t,K.p17-.2,K.p17+.25);x=lp(x,colx(1),m);y=lp(y,-760,m);z=lp(z,1.35,m);const j=E5(t,K.p18-.2,K.p18+.25);x=lp(x,colx(3),j);const f=E5(t,K.p19-.15,K.p19+.45);x=lp(x,colx(2),f);y=lp(y,-560,f);z=lp(z,.95,f);const q=secou(t,K.p20,18);x+=q[0];y+=q[1];const e=E5(t,K.p20+1.1,END-.9);y=lp(y,-900,e);z=lp(z,.62,e)}
 return[x+2*Math.sin(t*.9),y+2*Math.sin(t*1.2),z]};
function postit(x,y,s,c,r,k,w=330,h=150){if(k<=0)return;g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);rc(-w/2+7,-h/2+10,w,h,'rgba(60,30,50,.2)',6);rc(-w/2,-h/2,w,h,c,6);rc(-w/2,-h/2,w,24,'rgba(255,255,255,.28)',6);if(s)tx(s,0,10,58,'#3a2340',{max:w-36});g.restore()}
function page_(t,vide){const K=T;rc(PX0-60,-HH-190,7*CW+120,HH+190,'#c9553f',26);rc(PX0-20,-HH-150,7*CW+40,HH+150,'#fffaf0',14);for(let i=0;i<22;i++){const x=PX0+60+i*138;ov(x,-HH-148,20,20,'#8f3a2c');rc(x-9,-HH-230,18,92,'#d5d8e6',9)}
 for(let i=0;i<7;i++){const x=PX0+i*CW;if(i)rc(x-2,-HH-150,4,HH+150,'#e6dccb');rc(x+18,-HH-110,CW-36,110,i>4?'#8fa4e8':'#4b5bff',18);tx(JR[i],x+CW/2,-HH-52,62,'#fff',{max:CW-70});for(let h=0;h<13;h++)rc(x+24,-HH+60+h*108,CW-48,3,'#efe6d6')}
 if(!vide)for(let i=0;i<7;i++)for(let q=0;q<5;q++){const a=i==0?-1+q*.0+.0:i==1?K.p2+.02+q*.12:i==2?K.p4+.05+q*.17:K.p5-.2+.05*q+.08*(i-3),k=i==0?spring(t,K.p0-.3+q*.12,9,12)||1:spring(t,a,9,12);postit(colx(i)+18*Math.sin(i*3+q*2),-HH+130+q*225,TA[i][q],COUL[(i*2+q)%6],.07*Math.sin(i*5+q*3),i==0?(t<.05?1:Math.max(.2,Math.min(1.2,k))):k)}}
function bureau(t,cx,z){const w=900/z;rc(cx-w,-6,2*w,3000,'#b97a58');rc(cx-w,-6,2*w,30,'#d99a72');for(let i=0;i<8;i++)rc(cx-w,70+i*90,2*w,5,'rgba(90,40,30,.14)');
 g.save();g.translate(colx(2)-560,0);rc(-130,-330,260,330,'#ff6b52',34);rc(-130,-330,70,330,'#d94c3b',34);ov(0,-330,130,30,'#ffd9c4');ov(0,-328,110,22,'#5b2d1c');g.strokeStyle='#e0523f';g.lineWidth=36;g.beginPath();g.ellipse(-150,-170,70,80,0,1.6,4.7);g.stroke();tx('K',30,-150,150,'#fff');g.restore();steam(colx(2)-560,-345,t,.6,2);
 g.save();g.translate(colx(4)+140,-70);g.rotate(-.05);rc(-330,-26,560,52,GOLD,8);rc(-330,-26,560,17,'#ffe39a',8);sh('#f0c9a0','M230-26L318 0L230 26Z');sh('#3a2340','M290-9L318 0L290 9Z');rc(-390,-26,64,52,'#ff8fa3',12);g.restore()}
function avalanche(t){const K=T,a=K.p4+.55,x0=colx(2)+40,ex=E(t,K.p7-.1,K.p7+.35);for(let i=0;i<64;i++){const s=a+i*.022,u=t-s;if(u<0)continue;const gx=x0+(rnd(i)-.5)*900,lay=Math.floor(i/8),pile=-28-lay*46*(1-Math.min(1,Math.abs(gx-x0)/620)),y=Math.min(pile,-1700+1900*u*u*1.1),done=y>=pile;const o=t>VIDE()-.5?E(t,VIDE()-.5+.004*i,VIDE()+.1+.004*i):0;const ox=(gx<x0?-1:1)*(1400*o+ex*70),oy=-500*Math.sin(P*o);if(o<1)postit(gx+ox,y+oy,'',COUL[i%6],.5*(rnd(i+7)-.5)+(done?0:t*3)+(o*4),1,250,170)}}
function yag(t){const K=T,x=colx(2)+40;let p=stand(x);const im=E(t,K.p4+1.2,K.p5+.2),po=E(t,K.p7-.1,K.p7+.3),fr=E(t,K.p4+.4,K.p4+.8);if(t<K.p7){p.xn=lp(p.xn,x-60,fr);p.yn=lp(p.yn,-800,fr);p.xf=lp(p.xf,x+120,fr);p.yf=lp(p.yf,-800,fr);p.bf=-1;p.f={pain:.8,open:.6*fr,bl:t>K.p6?.35:0,ly:-.8*(1-im),lx:.2*Math.sin(t*3)};if(t>K.p6){p.f.open=0;p.ha=.05*Math.sin(t*2)}p=shift(p,190*im)}
 else if(t<VIDE()+.3){p=shift(p,190*(1-po));const h=E(t,K.p8-.05,K.p8+.2)*(1-E(t,K.p10-.1,K.p10+.3)),no=E(t,K.p9-.12,K.p9);p.xn=lp(p.xn,x-70,h);p.yn=lp(p.yn,-790,h);p.xf=lp(p.xf,x+lp(130,220,no),h);p.yf=lp(p.yf,lp(-790,-880,no),h);p.bf=lp(1,-1,h>.3?1:0);p.f={pain:.7*h*(1-no),open:.7*h,bl:clin(t),ly:-.9*Math.max(h,.5*E(t,K.p10,K.p10+.3)),sm:.9*E(t,K.p10,K.p10+.4)};p.ha=-.14*h}
 return p}
// courbe du bénéfice (forme en J de l'étude)
const cb=m=>{const u=m/60;return -900+(m<45?470*(1-Math.pow(1-m/45,2)):470-300*Math.pow((m-45)/110,1.35))*-1+470};
function courbe(t){const K=T,a=VIDE()+.25,k=E(t,a,a+.4),X=m=>colx(3)-560+m*7.6,Y=m=>-420-(m<45?480*(1-Math.pow(1-m/45,2)):480-260*Math.pow((m-45)/110,1.4));if(k<=0)return;g.save();g.globalAlpha=k;rc(X(0)-70,-1290,1290,1130,'rgba(255,255,255,.96)',36);const z=E(t,a+1.5,a+2.0);rc(X(30),-1090,X(60)-X(30),690,al('#6fe0c6',.45*z),14);st('#3a2340',`M${X(0)}-1080L${X(0)}-400L${X(148)}-400`,9);tx('minutes de renforcement par semaine',X(74),-255,46,'#3a2340');for(const m of[0,30,60,90,120])tx(String(m),X(m),-340,52,m==30||m==60?'#1f8f78':'#8a7f98');g.save();g.translate(X(0)-38,-800);g.rotate(-P/2);tx('bénéfice',0,0,44,'#3a2340');g.restore();
 const d=145*E(t,a+.25,a+2.4);g.beginPath();for(let m=0;m<=d;m+=1.5)g[m?'lineTo':'moveTo'](X(m),Y(m));g.lineWidth=20;g.lineCap='round';g.lineJoin='round';g.strokeStyle='#4b5bff';g.stroke();g.save();g.translate(X(d),Y(d));if(d<144){g.rotate(-.9);rc(0,-16,220,32,GOLD,6);sh('#f0c9a0','M0-16L-34 0L0 16Z')}g.restore();
 const q=spring(t,a+2.0,8,12);if(q>0){g.save();g.translate(X(45),Y(45)-4);g.scale(.27*q,.27*q);const s=stand(0);s.xn=-110;s.yn=-790;s.xf=170;s.yf=-790;s.bf=-1;s.f={sm:1,open:.7};yass(s);g.restore()}g.restore()}
// 168 heures
const CI=45,GW=122,GH=44;const cel=i=>[(i%7-3)*GW,-520+Math.floor(i/7)*GH];
function heures(t){const K=T,a=GR();g.save();g.translate(30000,0);g.fillStyle=lin(0,-960,0,960,'#1f2660','#3a2f7c');g.fillRect(-2000,-2000,4000,4000);for(let i=0;i<7;i++)tx(JR[i].slice(0,3),(i-3)*GW,-585,40,'#cfdcff');const n=168*E(t,a+.3,a+1.9),on=t>=UN();
 for(let i=0;i<168;i++){const [x,y]=cel(i);const k=cl(n-i);if(k>0&&!(i==CI&&on)){const l=on?.55:1;rc(x-GW*.45*k,y-GH*.42*k,GW*.9*k,GH*.84*k,al(['#5a68d8','#4f5cc6'][(i%7+(i/7|0))%2],l),7)}}
 if(on){const [x,y]=cel(CI),s=spring(t,UN(),9,12);const sp=E5(t,DEUX(),DEUX()+.4);glow(x,y,130,'#6fe0c6',.6);for(const q of[-1,1]){const dx=q*lp(GW*.225,GW*.27,sp);rc(x+dx-GW*.225*s,y-GH*.42*s,GW*.45*s+ (sp<.05?1:0),GH*.84*s,MINT,sp<.05?0:5)}
  g.save();g.beginPath();g.rect(x-GW*.45,y-GH*.42,GW*.9,GH*.84);g.clip();for(const q of sp>.1?[-1,1]:[0]){g.save();g.translate(x+q*GW*.27,y+GH*.38);g.scale(.041,.041);const o=squat(0,.5-.5*Math.cos((t-UN())*4.2+(q>0?1:0)));o.f={sm:1,bl:clin(t),open:.2,lx:.3};yass(o);g.restore()}g.restore()}
 g.restore()}
function cadenas(x,y,k,fe){if(k<=0)return;g.save();g.translate(x,y);g.scale(k,k);g.strokeStyle='#c9cbe0';g.lineWidth=24;g.beginPath();const h=lp(-64,-34,fe);g.arc(0,h,46,P,0);g.lineTo(46,h+(fe>.9?40:10));g.moveTo(-46,h);g.lineTo(-46,20);g.stroke();rc(-78,-20,156,130,GOLD,24);rc(-78,-20,156,30,'#ffe39a',20);ov(0,38,16,16,BRUN);rc(-7,42,14,34,BRUN,6);g.restore()}
world=function(t){const K=T,[cx,cy,z]=cam(t);g.fillStyle='#f2b48e';g.fillRect(0,0,W,H);g.save();g.translate(540,960);g.scale(z,z);g.translate(-cx,-cy);
 if(t>=GR()&&t<PA()){heures(t);g.restore();return[cx,cy,z]}
 g.fillStyle=lin(0,-2400,0,0,'#7fa8e6','#ffd2ae');g.fillRect(cx-1500/z,-4000,3000/z,4000);glow(colx(6),-2100,1500,'#fff0c0',.5);
 const fin2=t>=PA(),vide=t>VIDE()-.1;page_(t,false);
 if(vide&&!fin2){g.fillStyle=al('#fffaf0',.86*E(t,VIDE()-.1,VIDE()+.3));g.fillRect(PX0-20,-HH+20,7*CW+40,HH-20)}
 if(!fin2&&t>VIDE())courbe(t);
 bureau(t,cx,z);
 if(!fin2){const Y=yag(t);if(t>K.p4-.6){shadow(colx(2)+52,-1,120,.25);g.save();g.beginPath();g.rect(cx-2000,-4000,4000,3994);g.clip();if(t<VIDE()+.25)yass(Y);g.restore();}
  if(t>K.p4+.5)avalanche(t);
  if(t>K.p8-.1&&t<K.p10+.1){const f=E(t,K.p8-.05,K.p8+.4),no=t>K.p9-.04?t-K.p9+.04:0,x=colx(2)+90+no*2600,y=lp(-2000,-985,f)-no*1500;g.save();g.translate(x,y);g.rotate(.03*Math.sin(t*20)*f+no*9);rc(-290,-26,580,52,'#c9cbe0',14);for(const q of[-1,1]){rc(q*290-62,-150,124,300,'#2f3358',26);rc(q*390-40,-104,80,208,'#444a7a',20)}pill('1 H / JOUR',0,0,84,'#fff',RED,1);g.restore()}}
 else{const m=K.p17,j=K.p18;for(const [i,a] of[[1,m],[3,j]]){const k=spring(t,a-.05,9,13);if(k>0){const x=colx(i),y=-820;if(t>a)glow(x,y,520,'#6fe0c6',.35);postit(x,y,'',MINT,0,k,CW-20,330);g.save();g.translate(x,y+18);g.scale(k,k);tx('KINÉFORCE',0,-104,54,NAVY,{max:340});tx('30 min',0,-36,72,NAVY);g.restore();const f=E(t,K.p19+.1+(i==3?.3:0),K.p19+.25+(i==3?.3:0));cadenas(x+118,y+100,spring(t,K.p19-.1+(i==3?.25:0),9,12)*.85,f)}}
  const x=colx(2),q=t<K.p20?0:.5-.5*Math.cos((t-K.p20)*4.6);let Y=t<K.p20?stand(x):squat(x,q);if(t<K.p20){const u=spring(t,PA()+.2,7,9);Y.xf=lp(Y.xf,x+lp(-0,190,E(t,j-.3,j)),u);Y.yf=lp(Y.yf,-690,u);Y.f={sm:1,bl:clin(t),lx:t<j-.2?-.8:.7,ly:-.6,open:.3}}else Y.f={sm:1,bl:clin(t),open:.5*q,lx:.3,cheek:.5};shadow(x+10,-1,120,.28);yass(Y);confetti(t,K.p20+.05,x,-900)}
 g.restore();return[cx,cy,z]};
overlay=function(t){const K=T;const o=1-E(t,K.p2-.25,K.p2-.02);if(o>0){g.save();g.globalAlpha=o;g.translate(540,310);const k=1+.02*Math.sin(t*4);g.scale(k,k);tx('PAS LE TEMPS ?',0,0,170,'#fff',{max:980,s:34,r:-.03});g.restore();g.globalAlpha=1}
 if(t>=K.p1&&t<K.p2-.05)tampon(t,'PLEIN',540,1010,190,K.p1,RED,-.12);if(t>=K.p3&&t<K.p4-.05)tampon(t,'PLEIN',540,1010,190,K.p3,RED,.1);
 lab(t,'Se muscler ? Quand ?',540,300,76,K.p6+.2,K.p7-.1,'#fff',NAVY,-.02);gros(t,'COMBIEN ?',330,200,K.p7+.05,K.p8-.15,GOLD);if(t>=K.p9&&t<K.p10+.1)gros(t,'NON !',420,300,K.p9,K.p10-.1,RED,-.08,'#fff');
 gros(t,'30 min à 1 h',300,170,K.p10+.05,VIDE()-.1,GOLD);const k=spring(t,K.p11,8,12)*(1-E(t,VIDE()-.1,VIDE()+.05));pill('PAR SEMAINE',540,455,100,MINT,NAVY,k,.02);
 const s=E(t,VIDE()+.6,VIDE()+1)*(1-E(t,GR()-.2,GR()));if(s>0){g.globalAlpha=s;tx('16 études réunies · lien observé',540,484,44,'#3a2340');tx('Momma et al., British Journal of Sports Medicine, 2022',540,530,30,'#6b5a7a');g.globalAlpha=1}
 if(t>=GR()+.2&&t<K.p15-.1){const n=Math.floor(168*E(t,GR()+.3,GR()+1.9)+.01),q=1-E(t,K.p14+.3,K.p14+.7);g.globalAlpha=q;pill(n+' heures',540,235,96,GOLD,BRUN,1,-.02);g.globalAlpha=1}
 lab(t,'1 heure',540,330,150,K.p15+.02,DEUX()-.02,MINT,NAVY,-.03);lab(t,'2 × 30 min',540,330,130,DEUX()+.1,PA()+.1,MINT,NAVY,.02);
 lab(t,'Bloque-les !',540,320,100,K.p19+.1,K.p20-.05,'#fff',NAVY,-.02);gros(t,'MAINTENANT !',330,190,K.p20,K.p20+1.0,GOLD);fin(t,'Deux cases. C’est tout.');eclair(t,GR(),.14);eclair(t,PA(),.16)};
