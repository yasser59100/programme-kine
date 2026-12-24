// Lot 2 : montage par plans, personnages et objets communs
let PLN=[];const plan=(a,c,s,f,fl=.14)=>PLN.push({a,c,s,f,fl});
const cur=t=>{let i=0;while(i<PLN.length-1&&t>=PLN[i+1].a)i++;return PLN[i]};
day=()=>.8;
cam=t=>{const q=cur(t);return q.c?q.c(t):[540,960,1]};
world=t=>{const q=cur(t),[cx,cy,z]=cam(t);g.fillStyle=lin(0,0,0,1500,...q.s);g.fillRect(0,0,W,H);if(q.s==NUIT)starsBg(.8,cx,cy,z,t);g.save();g.translate(540,960);g.scale(z,z);g.translate(-cx,-cy);q.f(t,cx,cy,z);g.restore();return[cx,cy,z]};
const coupes=t=>{for(const q of PLN.slice(1))if(q.fl)eclair(t,q.a,q.fl)};
const NUIT=['#141a48','#34367c','#7a4f8c'],JOUR=['#5fb2e6','#a8dcf0','#fff0cc'],DORE=['#4a7fd0','#ffb894','#ffe2ac'];
const teinte=(c,cx,cy,z)=>{g.save();g.globalCompositeOperation='multiply';g.fillStyle=c;g.fillRect(cx-1500/z,cy-1300/z,3000/z,2600/z);g.restore()};
// accessoires de tête : lunettes, chignon, chapeau, moustache, givre
const head0=head;head=function(f){if(C.chi){ov(-66,-176,44,42,C.hair);ov(-72,-182,24,20,al(C.haL,.7))}head0(f);
 if(C.givre>0){g.save();g.globalAlpha*=C.givre;for(let i=0;i<9;i++){const x=-34+i*13,y=-8-10*Math.abs(Math.sin(i*2));sh('#dff4ff',`M${x} ${y-16}L${x+12} ${y-16}L${x+6} ${y+16+12*rnd(i)}Z`)}for(let i=0;i<8;i++)ov(-44+i*17,-190-8*Math.sin(i*1.2),13,9,'#f2fbff');ov(92,-88,14,12,'#ff7a7a');g.restore()}
 if(C.mou){sh(C.mou,'M58-60C40-72 14-66 2-46C24-40 44-44 58-54C72-44 88-44 100-52C94-66 74-72 58-60Z')}
 if(C.glass){g.strokeStyle=C.glass;g.lineWidth=6;g.beginPath();g.arc(32,-111,23,0,7);g.stroke();g.beginPath();g.ellipse(78,-111,18,23,0,0,7);g.stroke();st(C.glass,'M9-114L-38-104',6);ov(32,-111,20,20,'rgba(200,235,255,.22)')}
 if(C.hat){g.save();g.translate(4,-184);g.rotate(-.08);rc(-92,-14,190,26,C.hat,13);rc(-58,-128,122,120,C.hat,12);rc(-58,-44,122,30,'#ffd15c');g.restore()}
 if(C.blanc>0){g.lineCap='round';st('#ffffff',`M6-196C${10-10*C.blanc} ${-196-60*C.blanc} ${30+20*C.blanc} ${-196-92*C.blanc} ${70*C.blanc} ${-196-74*C.blanc}`,11)}};
const V_MAMIE={hair:'#d9d3dc',haL:'#ffffff',tee:'#b58ae8',teD:'#8d63c4',K:'#b58ae8',pan:'#5a4a8a',paD:'#42356a',paL:'#7a69ae',nob:1,chi:1,glass:'#e0486f',skin:'#f3c6a3',skD:'#d39a78',skL:'#ffdcc2'};
const V_MAMF={...V_MAMIE,sock:'#ff3d9a',soD:'#e0287f',tee:'#c6ff4a',teD:'#93cf24',K:'#c6ff4a',pan:'#3a2f6a'};
const V_RENE={hair:'#eceae6',haL:'#ffffff',brd:'#e2dedb',tee:'#c9543f',teD:'#9a3829',K:'#c9543f',pan:'#6d5a4c',paD:'#4d3f37',paL:'#8a7463',nob:1,mou:'#eceae6',glass:'#3a3350',skin:'#eebd98',skD:'#cc8f6c',skL:'#ffd9bd'};
const V_BONI={hair:'#1d1626',haL:'#4a3a5a',tee:'#8a2f6e',teD:'#5f1d4c',K:'#8a2f6e',pan:'#3a2350',paD:'#28163a',paL:'#5a3a78',nob:1,mou:'#1d1626',hat:'#5f1d4c',skin:'#f0bd94',skD:'#cf9068',skL:'#ffd9b5'};
function lever(p,k,o={}){const x=p.hx;return{...p,xn:lp(p.xn,x-110,k),yn:lp(p.yn,-800,k),xf:lp(p.xf,x+180,k),yf:lp(p.yf,-800,k),bf:k>.3?-1:p.bf,...o}}
function unij(x,k,o={}){const s=stand(x);return{...s,hx:x-6*k,fx1:x+6,fx2:lp(s.fx2,x+64,k),fy2:lp(-27,-262,k),fa2:.25*k,hy:-386,...o}}
function sol3(c1='#e8d3bb',c2='#b79a92',d='#1a1f47'){g.fillStyle=lin(0,-8,0,150,c1,c2);g.fillRect(-9000,-6,60000,120);rc(-9000,86,60000,3000,d)}
function cuis3(t,x0,x1){rc(x0,-1500,x1-x0,1600,'#e9dcc6');g.fillStyle=lin(0,-1180,0,0,'#ffd9a0','#ffe9c6');g.fillRect(x0,-1180,x1-x0,1180);for(let i=0;i<(x1-x0)/92;i++)for(let j=0;j<5;j++)rc(x0+i*92,-720+j*66,86,60,(i*3+j)%7==2?'#ffcf94':'#fff1d8',6);
 for(let q=x0+300;q<x1-300;q+=1100){win(q,-1040,380,300,t,0);rc(q+520,-840,340,20,'#a96a4c',6);[[540,60,90,'#ff9c6b'],[615,50,120,'#6fc7a8'],[680,64,76,'#ffd15c'],[760,56,104,'#8fa4e8']].forEach(([a,w,h,c])=>{rc(q+a,-840-h,w,h,c,10);rc(q+a+4,-852-h,w-8,16,'#7a4a3c',5)})}
 rc(x0,-370,x1-x0,370,'#2e8f8b');for(let q=x0;q<x1;q+=200){rc(q+8,-350,184,320,'#38a7a0',10);rc(q+58,-325,78,12,'#ffe3a3',6)}rc(x0,-398,x1-x0,34,'#c98253');rc(x0,-398,x1-x0,10,'#e6a673');
 g.fillStyle=lin(0,-14,0,60,'#b87a55','#8c523f');g.fillRect(x0,-14,x1-x0,90);rc(x0,70,x1-x0,3000,'#1a1f47')}
// bocal : origine au milieu du fond
function bocal(x,y,s,r=0,o={}){const {ouv=0,mq=0}=o;g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);rc(-54,-134,108,134,'rgba(190,232,214,.75)',22);g.save();g.beginPath();g.roundRect(-48,-108,96,102,18);g.clip();rc(-60,-104,120,110,'#b9d98a');for(let i=0;i<9-mq;i++){g.save();g.translate(-32+(i%3)*32,-26-Math.floor(i/3)*32);g.rotate(.5*Math.sin(i*2.3));rc(-13,-22,26,44,i%2?'#4f8f3a':'#6aa84a',13);ov(-4,-8,3,3,'#b9e07a');ov(5,6,3,3,'#b9e07a');g.restore()}g.restore();rc(-40,-122,12,104,'rgba(255,255,255,.55)',6);rc(-34,-78,68,40,'#fff6e2',6);tx('CORNI',0,-57,22,'#3f7a32');
 if(!ouv){rc(-58,-158,116,34,'#e0523f',9);for(let i=0;i<9;i++)rc(-52+i*13,-156,5,30,'rgba(120,20,20,.3)')}g.restore()}
function cornichon(x,y,r=0,s=1){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);rc(-14,-40,28,80,'#5a9a40',14);ov(-4,-16,4,4,'#b9e07a');ov(5,6,4,4,'#b9e07a');ov(-3,24,4,4,'#b9e07a');g.restore()}
// 100 personnes, n colorées
function grille(x,y,n,c,k,t,o={}){const {dx=52,dy=54,s=1,base='#6f7bc4',cheveu=0}=o;for(let i=0;i<100;i++){const a=cl(k*100-i);if(a<=0)continue;const X=x+(i%10-4.5)*dx,Y=y+(Math.floor(i/10)-4.5)*dy,on=o.on?o.on(i):0;const f=cl(on),c2=f>=1?c:f>0?null:base,j=f?1+.08*Math.sin(t*6+i):1;g.save();g.translate(X,Y);g.scale(s*a*j,s*a*j);if(c2){ov(0,-13,9,9,c2);rc(-11,-3,22,24,c2,9)}else{for(const [q,col]of[[0,base],[1,c]]){g.save();g.beginPath();g.rect(q?-14:0,-30,14,60);g.clip();ov(0,-13,9,9,col);rc(-11,-3,22,24,col,9);g.restore()}}if(cheveu)rc(-9,-24,18,8,'#ffffff',4);g.restore()}}
// ordre éparpillé mais fixe
const MEL=(()=>{const a=[...Array(100).keys()];for(let i=99;i>0;i--){const j=Math.floor(rnd(i+3)*(i+1));[a[i],a[j]]=[a[j],a[i]]}const r=[];a.forEach((v,i)=>r[v]=i);return r})();
const mot=(p,m)=>{const w=WD.filter(q=>q[0]==p).find(q=>q[1].toLowerCase().startsWith(m));return w?w[2]:T[p]};
// colonne vertébrale vue de profil, origine au bassin
function colonne(x,y,s,t,o={}){const {us=0,c='#f7f0de'}=o;g.save();g.translate(x,y);g.scale(s,s);for(let i=0;i<9;i++){const X=22*Math.sin(i*.62+.4),Y=-i*54,r=.12*Math.cos(i*.62+.4);g.save();g.translate(X,Y);g.rotate(r);rc(-40,-18,80,36,c,10);rc(-78,-7,40,13,c,6);if(i<8){const u=us&&(i==1||i==2);rc(-36,-34,72,u?9:15,u?'#ff8a6b':'#8fd8ff',6)}g.restore()}g.restore()}
function neige(t,cx,cy,z,n=70){for(let i=0;i<n;i++){const w=1300/z,h=2100/z,x=cx-w/2+((rnd(i)*w+40*Math.sin(t*.8+i)+t*30*(rnd(i+3)-.3))%w+w)%w,y=cy-h/2+((rnd(i+50)*h+t*(120+160*rnd(i+9)))%h);ov(x,y,(4+7*rnd(i+7))/z,(4+7*rnd(i+7))/z,'rgba(255,255,255,.9)')}}
function parc(t,cx,z,o={}){hills(cx,.25,-120,o.h1||'#9fd3c0',380);hills(cx,.45,-60,o.h2||'#7fc79c',260,.0032);g.fillStyle='#5fb985';g.fillRect(-9000,-60,60000,4000);g.fillStyle='#f0d9a6';g.fillRect(-9000,-10,60000,70);rc(-9000,60,60000,14,'#4a9f72');const a=Math.floor((cx-900/z)/520),b=Math.ceil((cx+900/z)/520);for(let i=a;i<b;i++){tree(i*520+130*rnd(i),-50,.85+.4*rnd(i+4),t,i%3==0?['#e59a4a','#f2b45c','#ffd07f']:undefined);bush(i*520+300,-46,.8)}for(let i=a*4;i<b*4;i++){const x=i*130+60*rnd(i),y=110+180*rnd(i+7);for(let q=0;q<4;q++)ov(x+9*Math.cos(q*1.57),y+9*Math.sin(q*1.57),7,7,['#ffd15c','#ff8a6b','#ffffff'][((i%3)+3)%3])}}
function cloche_(x,y,k){pill('NON',x,y,120,RED,'#fff',k,-.08)}
function horloge3(x,y,R,u,c=GOLD){ov(x,y,R+16,R+16,'#141b45');jauge(x,y,R,u,c,R*.16)}
function house7(x,y){rc(x-300,y-430,600,430,'#fff0d6');rc(x-300,y-430,70,430,'#e6cfa8');sh('#d96a55',`M${x-360} ${y-420}L${x+360} ${y-420}L${x+210} ${y-700}L${x-210} ${y-700}Z`);for(let i=1;i<4;i++)rc(x-350+i*36,y-420-i*66,700-i*72,9,al('#ffd1b0',.4));rc(x+110,y-790,76,130,'#b85a4a');rc(x+20,y-270,130,270,'#36a58d',10);ov(x+126,y-130,8,8,GOLD);rc(x-190,y-300,150,140,'#fff',10);rc(x-180,y-290,130,120,'#8fd0ee',6);rc(x-119,y-290,8,120,'#fff');for(let i=0;i<5;i++)ov(x-180+i*32,y-158,20,18,i%2?'#ff8a6b':'#57b98a');bush(x+230,y,1)}
