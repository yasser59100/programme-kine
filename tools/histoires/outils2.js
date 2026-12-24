day=()=>.55;
const mvp=(p,o)=>({...p,hx:p.hx+o,fx1:p.fx1+o,fx2:p.fx2+o,xn:p.xn+o,xf:p.xf+o});
const clin=t=>{const q=(t+.4)%2.9;return q<.16?1-Math.abs(q-.08)/.08:0};
function courir(x0,d,S=330,w=1,gy=flat){const x=x0+d,s=stand(x),F=[];for(const k of[0,1]){const q=(d/S-k)/2,m=Math.floor(q),f=q-m,p0=S*(2*m+k)+.34*S;let fx=p0,y=0,a=0;const e=.34;
  if(f<e){a=lp(-.12,.75,E(f,e*.4,e));y=-34*E(f,e*.55,e)}else{const u=(f-e)/(1-e);fx=p0+2*S*E(u,-.05,1.02);y=-34*(1-u)-150*Math.sin(P*Math.pow(u,.8));a=lp(1.5,-.15,E(u,.2,.95))}F.push([fx+x0,y-27,a])}
 const ph=d/S*P,o={...s,hy:lp(-383,-352-24*Math.abs(Math.sin(ph-.5)),w),a:.03+.27*w,ha:-.2*w,br:.5};const L=k=>lp(k?s.fx2:s.fx1,F[k][0],w);
 o.fx1=L(0);o.fy1=lp(-27,F[0][1],w);o.fa1=F[0][2]*w;o.fx2=L(1);o.fy2=lp(-27,F[1][1],w);o.fa2=F[1][2]*w;const sw=Math.cos(ph)*.95,sx=x+72,sy=o.hy-200;
 const br=(s2)=>{const a=-s2*1.0,ex=sx+Math.sin(a)*132,ey=sy+Math.cos(a)*132,b=a+1.55;return[ex+Math.sin(b)*120,ey+Math.cos(b)*120]};const n=br(sw),f=br(-sw);o.xn=lp(s.xn,n[0],w);o.yn=lp(s.yn,n[1],w);o.xf=lp(s.xf,f[0]+24,w);o.yf=lp(s.yf,f[1],w);o.bn=o.bf=1;return o}
function squat(x,k,o={}){const s=stand(x);return{...s,hx:x-74*k,hy:lp(-383,-232,k),a:.03+.55*k,ha:-.42*k,fx1:x-16,fx2:x+26,xn:lp(s.xn,x+190,k),yn:lp(s.yn,-440,k),xf:lp(s.xf,x+215,k),yf:lp(s.yf,-436,k),...o}}
function traits(cx,cy,z,t,n=16,c='#ffffff',a=.5){for(let i=0;i<n;i++){const u=(rnd(i)*7+t*(2.6+rnd(i+3)))%1,x=cx+(900-1800*u)/z,y=cy+(-560+1050*rnd(i+20))/z;rc(x,y,(150+220*rnd(i+5))/z,5/z,al(c,a*Math.sin(P*u)),3)}}
function jauge(x,y,R,fr,c,w=34){g.lineCap='butt';g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=w;g.beginPath();g.arc(x,y,R,0,7);g.stroke();if(fr>0){g.strokeStyle=c;g.lineCap='round';g.beginPath();g.arc(x,y,R,-P/2,-P/2+2*P*Math.min(.9999,fr));g.stroke()}}
function lune(x,y,R,c,k,fn){if(k<=.01)return;g.save();g.translate(x,y);g.scale(k,k);glow(0,0,R*1.8,c,.3);ov(0,0,R+14,R+14,c);g.beginPath();g.arc(0,0,R,0,7);g.clip();fn();g.restore()}
function tampon(t,s,x,y,z,a,c=RED,r=-.12){if(t<a)return;const k=1+1.6*Math.exp(-16*(t-a));g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);g.globalAlpha*=cl((t-a)*14);g.font=`${z}px Bri`;const w=g.measureText(s).width+z*.9;g.strokeStyle=c;g.lineWidth=z*.12;g.beginPath();g.roundRect(-w/2,-z*.75,w,z*1.5,z*.25);g.fillStyle='rgba(255,255,255,.93)';g.fill();g.stroke();tx(s,0,z*.05,z,c);g.restore()}
function gros(t,s,y,z,a,b,c='#fff',r=-.03,sc='#10142e'){if(t<a||t>b+.2)return;const k=spring(t,a,8,13)*(1-E(t,b,b+.18));if(k<.02)return;g.save();g.translate(540,y);g.scale(k,k);tx(s,0,0,z,c,{max:980,s:z*.2,r,sc});g.restore()}
function eclair(t,a,d=.25,c='#fff'){const u=t-a;if(u<0||u>d)return;g.save();g.globalAlpha=(1-u/d)*.9;g.fillStyle=c;g.fillRect(0,0,W,H);g.restore()}
const secou=(t,a,f=16)=>t<a?[0,0]:[f*Math.exp(-7*(t-a))*Math.sin(t*71),f*Math.exp(-7*(t-a))*Math.cos(t*83)];
// mouton : origine au sol
function mouton(x,y,t,o={}){const {s=1,r=0,fat=0,dort=0,ph=0,num='',co='#fbf7ee',vol=0}=o;g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);const co2=mixc(co,'#8f97c4',.35);const lg=dort?0:1;
 if(lg)for(const [lx,f,k] of[[-52,1,0],[44,1,1.6],[-66,0,1.6],[58,0,0]]){const a=vol?(lx<0?-.9:.9):.45*Math.sin(ph+k*2)*(o.w||0),c=f?'#3a3350':'#4c4468';g.save();g.translate(lx,-66);g.rotate(a);rc(-11,0,22,66,c,9);rc(-13,52,28,16,'#241f38',7);g.restore()}
 const by=dort?-54:-112+3*Math.sin(t*3+ph);for(const [a,b,q] of[[-74,-6,42],[-44,-44,44],[4,-56,48],[52,-40,42],[76,0,40],[46,30,42],[-4,38,46],[-50,30,42]])ov(a,by+b*(dort?.7:1),q,q*.94,co2);ov(0,by-4,88,52,co);for(const [a,b,q] of[[-52,-26,32],[-6,-40,36],[42,-26,32]])ov(a,by+b,q,q*.9,co);
 g.save();g.translate(98,by-(dort?-14:26)+16*fat);g.rotate(.12+.35*fat+(dort?.35:0));ov(0,0,38,46,'#4c4468');ov(-34,-14,22,11,'#3a3350',-.5);ov(-4,-42,34,24,co);ov(16,-50,20,17,co);
 if(dort||fat>.7){g.lineCap='round';st('#fff','M-6-4Q3 5 12-3',5);st('#fff','M18-3Q25 4 31-4',4.5)}else{ov(4,-8,9,11,'#fff');ov(24,-8,8,10,'#fff');ov(6,-7+3*fat,4.5,5.5,'#1b1630');ov(26,-7+3*fat,4,5,'#1b1630');if(fat>.2){rc(-6,-21,20,11*fat+4,'#4c4468');rc(16,-20,17,10*fat+4,'#4c4468')}}
 g.lineCap='round';st('#d9a7b5',fat>.4?'M8 24Q16 17 25 23':'M8 20Q16 27 25 19',4);if(fat>.4&&!dort)sh('#8fd8ff',`M-30 ${-30+20*((t*1.2)%1)}q-9 16 0 20q9-4 0-20Z`);g.restore();
 if(num){rc(-58,by-26,116,62,'#ffd15c',14);tx(num,0,by+7,48,BRUN)}g.restore()}
// flamant : origine sous le pied d'appui ; b = balancement, tete : 0 dort, 1 éveillé
function flamant(x,y,t,o={}){const {s=1,b=0,tete=1,leve=1,peur=0}=o,R='#ff8fa3',R2='#f56b88',R3='#ffc0c9';g.save();g.translate(x,y);g.scale(s,s);g.rotate(b);
 g.lineCap='round';g.lineJoin='round';st(R2,'M0-6L4-150L-4-300',15);ov(4,-152,13,13,'#e0506f');sh('#e0506f','M-26 0L34 0L6-20Z');
 if(leve)st('#e0506f','M34-300L58-190L-4-196',13);else{st('#e0506f','M34-300L40-150L36-6',13);sh('#e0506f','M12 0L70 0L42-20Z')}
 g.save();g.translate(0,-370+3*Math.sin(t*2.2));sh(R2,'M-150-30C-210 0-190 40-120 40C-60 60 70 70 104 10C120-50 40-84-30-76C-90-72-130-50-150-30Z');sh(R,'M-136-34C-100-86 60-96 98-30C108 10 40 40-30 34C-90 34-130 10-136-34Z');sh(R3,'M-150-26C-110-60-30-62 10-34C-20 0-90 22-150-26Z');sh('#3a2a3a','M-186-6C-170 14-140 26-112 26C-136 8-150-8-156-24Z');
 if(tete<.5){st(R,'M84-20C140-60 130-150 60-140C0-130-20-90-40-60',30);ov(-46,-52,34,27,R);g.lineCap='round';st('#7a2c45','M-56-56Q-46-48-36-56',5)}
 else{const h=8*Math.sin(t*1.7);st(R,`M80-20C170-50 40-180 ${108+h}-262`,30);g.save();g.translate(112+h,-276);g.rotate(peur*.12*Math.sin(t*30));ov(0,0,36,30,R);sh('#fff4ea','M22-14C62-16 78 14 60 46C52 40 44 24 20 16Z');sh('#2a1f2c','M66 8C76 22 72 42 60 46C54 40 50 32 48 24Z');ov(6,-6,peur?13:10,peur?15:10,'#fff');ov(8+3*Math.sin(t),-5,5.5,6.5,'#2a1f2c');if(peur)st('#c9445f','M-10-28L14-24',6);else{rc(-6,-18,26,7,R2,3)}g.restore()}
 g.restore();g.restore()}
function sac(x,y,r,c,n){g.save();g.translate(x,y);g.rotate(r);g.lineCap='round';st('#8a5a48','M-26 34C-24-6 24-6 26 34',8);rc(-46,30,92,112,c,10);rc(-46,30,24,112,'rgba(0,0,0,.12)',10);if(n){sh('#57b98a','M10 34C6-20 26-52 40-60C44-30 34 4 26 34Z');rc(-34,-14,18,50,'#e6a673',8)}else{ov(-18,22,20,20,'#ff8a4f');ov(14,20,20,20,'#e8543f')}g.restore()}
function sol(){g.fillStyle=lin(0,-8,0,150,'#e8d3bb','#b79a92');g.fillRect(-9000,-6,60000,80);for(let i=0;i<420;i++)rc(-6000+i*120,-6,4,60,'rgba(90,50,60,.22)');rc(-9000,60,60000,26,'#8f7a86');rc(-9000,86,60000,3000,'#1a1f47')}
