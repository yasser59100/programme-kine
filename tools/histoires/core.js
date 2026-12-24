const W=1080,H=1920,P=Math.PI;let X,g; // g = contexte courant
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lp=(a,b,k)=>a+(b-a)*k;
const E=(t,a,b)=>{const z=cl((t-a)/(b-a));return z*z*(3-2*z)},E5=(t,a,b)=>{const z=cl((t-a)/(b-a));return z*z*z*(z*(z*6-15)+10)};
const spring=(t,a,k=9,w=13)=>t<a?0:1-Math.exp(-k*(t-a))*Math.cos(w*(t-a));
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16));
const mixc=(a,b,k)=>{a=hex(a);b=hex(b);return '#'+a.map((v,i)=>Math.round(lp(v,b[i],cl(k))).toString(16).padStart(2,'0')).join('')};
const al=(c,a)=>{const h=hex(c);return `rgba(${h[0]},${h[1]},${h[2]},${a})`};
function ov(x,y,a,b,c,r=0){g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,7);g.fillStyle=c;g.fill()}
function rc(x,y,w,h,c,r=0){g.beginPath();r?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fillStyle=c;g.fill()}
function sh(c,s){g.fillStyle=c;g.fill(typeof s=='string'?new Path2D(s):s)}
function st(c,s,w){g.strokeStyle=c;g.lineWidth=w;g.stroke(typeof s=='string'?new Path2D(s):s)}
function lin(x0,y0,x1,y1,...s){const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach((c,i)=>q.addColorStop(i/(s.length-1),c));return q}
function rad(x,y,r,...s){const q=g.createRadialGradient(x,y,0,x,y,r);s.forEach((c,i)=>q.addColorStop(i/(s.length-1),c));return q}
function glow(x,y,r,c,a){g.save();g.globalCompositeOperation='lighter';g.fillStyle=rad(x,y,r,al(c,a),al(c,a*.35),al(c,0));g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
function tx(s,x,y,z,c,o={}){g.save();g.translate(x,y);g.rotate(o.r||0);g.font=`${z}px Bri`;g.textAlign=o.a||'center';g.textBaseline='middle';
 if(o.max){const m=g.measureText(s).width;if(m>o.max)g.scale(o.max/m,o.max/m)}
 if(o.s){g.lineJoin='round';g.strokeStyle=o.sc||'#10142e';g.lineWidth=o.s;g.strokeText(s,0,0)}g.fillStyle=c;g.fillText(s,0,0);g.restore()}
function pill(s,x,y,z,bg,c,k=1,r=0){if(k<=.01)return;g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);g.font=`${z}px Bri`;const w=g.measureText(s).width+z*1.1;
 rc(-w/2+5,-z*.82+9,w,z*1.64,'rgba(8,10,30,.35)',z*.5);rc(-w/2,-z*.82,w,z*1.64,bg,z*.5);tx(s,0,z*.05,z,c);g.restore()}
// ---------- personnage ----------
const C={skin:'#e2a472',skD:'#c07f52',skL:'#f3bf90',hair:'#3b2419',haL:'#64412d',brd:'#2b1912',tee:'#fbf8f0',teD:'#cfd4e2',pan:'#353b5a',paD:'#232742',paL:'#4a5179',sock:'#e8ecf6',soD:'#b3bcd3',K:'#2583d8',ink:'#1b1220'};
function cap(ax,ay,ra,bx,by,rb,c){const a=Math.atan2(by-ay,bx-ax),L=Math.hypot(bx-ax,by-ay),k=Math.acos(cl((ra-rb)/Math.max(L,1),-1,1));g.beginPath();g.arc(ax,ay,ra,a+k,a-k+2*P);g.arc(bx,by,rb,a-k,a+k);g.closePath();g.fillStyle=c;g.fill()}
function ik(ax,ay,bx,by,l1,l2,s){let dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy),m=(l1+l2)*.998;if(L>m){bx=ax+dx*m/L;by=ay+dy*m/L;dx=bx-ax;dy=by-ay;L=m}
 const a=Math.atan2(dy,dx),b=Math.acos(cl((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1));return[ax+l1*Math.cos(a+s*b),ay+l1*Math.sin(a+s*b),bx,by]}
function head(f){ // origine : base du cou, regard vers la droite
 const {bl=0,lx=0,ly=0,pain=0,sm=0,open=0,cheek=0}=f;
 sh(C.hair,'M-66-92C-92-150-62-206-4-206C62-206 98-170 90-120L40-60L-46-52Z');
 sh(C.skin,'M-46-140C-20-172 78-172 88-128C93-106 92-70 86-46C78-8 40 6 14 2C-22-2-44-32-48-66Z');
 sh(al(C.skL,.75),'M8-150C50-160 80-150 85-122C88-100 86-84 84-74C60-66 34-72 22-92C12-112 4-134 8-150Z');
 if(C.pony){const w=6*Math.sin((f.w||0));sh(C.hair,`M-52-150C-110-170-${128+w}-120-${112+w}-52C-${104+w}-40-92-60-84-84C-76-110-60-116-46-122Z`)}
 if(!C.nob){ // barbe
 sh(C.brd,'M-50-98C-44-88-34-84-26-74C-14-56 8-58 28-62C44-74 66-76 80-70C88-68 91-60 90-48C88-8 52 16 20 12C-22 8-50-24-52-64Z');
 sh(al('#5a3826',.55),'M-44-70C-36-30-12-2 24 2C8 8-26 0-40-30Z');
 }
 // bouche
 if(open>.05){ov(56,-38,15+4*sm,4+11*open,'#5a1f22');ov(56,-33+4*open,9,4*open,'#d9706a')}
 else{g.lineCap='round';const p=new Path2D();p.moveTo(38,-42+6*pain-3*sm);p.quadraticCurveTo(57,-40-9*pain+12*sm,75,-44+5*pain-4*sm);st(C.nob?'#a34a3f':'#f0b9a0',p,6)}
 // nez, joue
 sh(C.skD,'M70-104C84-96 98-84 92-74C86-66 72-68 68-74Z');sh(C.skL,'M70-108C84-98 97-86 91-78C85-71 72-73 68-78Z');
 if(cheek)ov(20,-82,17,10,al('#e8705a',.4*cheek));
 // yeux
 for(const [x,k] of [[34,1],[74,.86]]){const y=-112;const v=1-bl;
  if(v>.12){ov(x+lx*6,y+ly*5,9.5*k,15*v,C.ink);if(v>.5)ov(x+lx*6+3,y+ly*5-6*v,3.4*k,4*v,'#fff')}
  else{g.lineCap='round';const p=new Path2D();p.moveTo(x-12*k,y+(pain>.4?-3:0));p.quadraticCurveTo(x,y+(pain>.4?-8:9),x+12*k,y+(pain>.4?3:0));st(C.ink,p,5.5)}}
 // sourcils
 for(const [x,d] of [[33,1],[75,-1]]){const y=-142-4*sm-7*Math.max(0,-ly)+4*pain;const p=new Path2D();p.moveTo(x-15,y+d*8*pain*(d>0?1:1)+ (d>0?3:0));p.quadraticCurveTo(x,y-7,x+14,y-d*8*pain+(d<0?3:0));g.lineCap='round';st(C.hair,p,9)}
 // oreille, cheveux
 ov(-40,-92,17,23,C.skD,-.15);ov(-38,-93,13,19,C.skin,-.15);st(C.skD,'M-44-102C-32-104-30-90-40-84',4);
 sh(C.hair,'M-58-86C-82-128-78-178-38-196C-20-218 38-222 62-206C92-204 106-172 94-138C86-148 78-152 66-152C52-146 40-158 26-152C10-144-2-156-16-146C-28-136-24-116-34-108C-40-106-46-100-46-84Z');
 g.lineCap='round';for(const s of ['M-50-150C-46-178-26-194-4-198','M-28-160C-18-184 6-196 28-198','M4-164C14-184 36-192 54-190','M38-164C48-176 64-180 76-172'])st(al(C.haL,.8),s,6);
}
function foot(x,y,a,far){g.save();g.translate(x,y);g.rotate(a);sh(far?C.soD:C.sock,'M-21-14C-27 10-27 27-14 27L52 27C66 27 66 8 50 2C34-3 24-10 21-18Z');sh(al('#8d99bb',.5),'M-20 18L60 18C60 24 57 27 52 27L-14 27C-18 27-20 24-20 18Z');g.fillStyle=far?'#58b9a5':'#6fe0c6';g.fillRect(-22,-15,44,7);g.restore()}
function hand(x,y,a,far,grip=0){g.save();g.translate(x,y);g.rotate(a);const c=far?C.skD:C.skin;ov(9,0,22,18,c);
 if(grip){for(let i=0;i<4;i++)cap(6,-15+i*10,7,30,-15+i*10,6.5,far?C.skD:(i%2?C.skin:C.skL))}
 else{for(let i=0;i<3;i++)cap(18,-8+i*8,7.5,37-Math.abs(i-1)*4,-7+i*8,6,c);cap(4,-10,8,20,-22,6,far?C.skD:C.skL)}g.restore()}
function yass(p,mid,cup){if(p.V&&!p.V_){const o={...C};Object.assign(C,p.V);const r=yass({...p,V_:1},mid,cup);for(const k in C)delete C[k];Object.assign(C,o);return r}
 // p : hx hy a(torse) ha(tete) feet hands f
 const ca=Math.cos(p.a),sa=Math.sin(p.a),loc=(x,y)=>[p.hx+x*ca-y*sa,p.hy+x*sa+y*ca];
 const br=(p.br||0),shN=loc(-6,-212-br*3),shF=loc(30,-210-br*3);
 const arm=(s,hx,hy,far)=>{const [ex,ey,wx,wy]=ik(s[0],s[1],hx,hy,132,126,far?(p.bf??1):(p.bn??1));
  const c=far?C.skD:C.skin;cap(ex,ey,23,wx,wy,17,c);if(!far)cap(ex+ (wy-ey)*.04,ey-(wx-ex)*.04,12,wx,wy,9,al(C.skL,.6));
  const mx=lp(s[0],ex,.8),my=lp(s[1],ey,.8);cap(s[0],s[1],32,ex,ey,24,c);cap(s[0],s[1],far?35:38,mx,my,34,far?(C.tee=='#fbf8f0'?'#bcc3d6':C.teD):C.tee);
  if(!far){cap(s[0]-6,s[1]+8,26,mx-6,my+4,22,al(C.teD,.55));const u=.82,qx=lp(ex,wx,u),qy=lp(ey,wy,u),n=Math.atan2(wy-ey,wx-ex);g.save();g.translate(qx,qy);g.rotate(n);rc(-8,-21,16,42,'#20263f',6);rc(-9,-10,18,20,'#6fe0c6',5);g.restore()}
  hand(wx,wy,(far?p.gf:p.gn)??Math.atan2(wy-ey,wx-ex),far,!far&&p.grip)};
 const leg=(hx,hy,fx,fy,fa,far)=>{const [kx,ky,wx,wy]=ik(hx,hy,fx,fy,182,176,-1),c=far?C.paD:C.pan;cap(kx,ky,36,wx,wy-2,25,c);cap(hx,hy,51,kx,ky,36,c);
  if(!far){cap(hx+8,hy-20,14,kx+4,ky-14,10,al(C.paL,.7));cap(kx+11,ky+4,9,lp(kx,wx,.8)+9,lp(ky,wy,.8),6,al(C.paL,.6))}
  foot(wx,wy,fa,far);g.save();g.translate(wx,wy-4);g.rotate(Math.atan2(wy-ky,wx-kx)-P/2);rc(-27,-26,54,24,far?'#1b1f36':'#2a2f4b',8);g.restore()};
 arm(shF,p.xf,p.yf,true);
 leg(p.hx+14*ca,p.hy+14*sa,p.fx2,p.fy2,p.fa2||0,true);leg(p.hx,p.hy,p.fx1,p.fy1,p.fa1||0,false);
 g.save();g.translate(p.hx,p.hy);g.rotate(p.a);
 cap(10,-225,32,14,-262,30,C.skD);
 sh(C.pan,'M-50-24L56-24C60 10 52 40 2 46C-44 44-54 10-50-24Z');
 const b=br*4;
 sh(C.tee,`M-56 4C-60-60-${70+b}-120-${62}-190C-54-232-22-246 6-240C30-236 52-232 62-204C${84+b}-150 ${74+b}-70 62 4C20 14-20 14-56 4Z`);
 sh(al(C.teD,.8),`M-56 4C-60-60-${70+b}-120-62-190C-58-214-46-230-30-237C-46-190-44-90-26 9C-38 8-48 7-56 4Z`);
 st(al('#aab2c8',.7),'M50-60C36-44 20-38 4-38M56-24C40-14 28-12 16-14',5);
 sh(C.skD,'M-16-243C-4-222 30-222 40-238L30-252L-10-252Z');
 g.save();g.translate(38,-162);if(p.mir)g.scale(-1,1);g.transform(1,0,-.22,1,0,0);sh(C.K,'M-15-24L-4-24L-4-5L10-24L24-24L7-2L24 24L10 24L-4 5L-4 24L-15 24Z');g.restore();
 if(p.lumb>0){g.restore();const l=loc(-48,-52);glow(l[0],l[1],120+20*Math.sin(p.t*14),'#ff4a3d',.85*p.lumb);g.save();g.translate(p.hx,p.hy);g.rotate(p.a)}
 g.translate(10,-252);g.rotate(p.ha||0);head(p.f||{});g.restore();
 if(mid)mid();
 if(cup)cup();
 arm(shN,p.xn,p.yn,false);
 return loc;
}
const mixp=(a,b,k)=>{const o={...a};for(const q in b)o[q]=typeof b[q]=='number'&&typeof a[q]=='number'?lp(a[q],b[q],k):(q=='f'?mixp(a.f||{},b.f||{},k):(k<.5?(a[q]??b[q]):b[q]));return o};
function walkFeet(d,S){const r=[];for(const k of[0,1]){const q=(d/S-k)/2,m=Math.floor(q),f=q-m,p0=S*(2*m+k+.5);let x=p0,y=0,a=0;
  if(f<.08)a=lp(-.38,0,E(f,0,.08));else if(f>.44&&f<=.58){a=.62*E(f,.44,.58);y=-26*E(f,.44,.58)}
  else if(f>.58){const u=(f-.58)/.42;x=p0+2*S*E(u,0,1);y=-26*(1-u)-34*Math.sin(P*u);a=lp(.62,-.38,E(u,.15,.95))}
  r.push([x,y-27,a])}return r}
function trap(t,a,b,D,r=.4){const T=b-a,v=D/(T-r);t=cl(t-a,0,T);if(t<r)return v*t*t/(2*r);if(t>T-r){const q=T-t;return D-v*q*q/(2*r)}return v*(t-r/2)}
const stand=(x,o={})=>({hx:x,hy:-383,a:.03,ha:0,fx1:x-14,fy1:-27,fx2:x+22,fy2:-27,fa1:0,fa2:0,xn:x-12,yn:-345,xf:x+52,yf:-345,bn:1,bf:1,f:{},...o});
function walkPose(t,a,b,x0,D,S=205){const d=trap(t,a,b,D),x=x0+d,F=walkFeet(d+S*.5,S).map(q=>[q[0]+x0-S*.5,q[1],q[2]]),e=Math.min(cl(d/(S*.6)),cl((D-d)/(S*.6))),w=e*e*(3-2*e),ph=(d/S+.5)*P;
 const s=stand(x),sw=Math.cos(ph)*.42*w; // bras opposés aux jambes
 const o={...s,hy:-383+13*w-7*w*Math.cos(2*ph+.6)*-1*.8,a:.03+.05*w,ha:-.03*w+.02*Math.sin(2*ph)*w};
 const L=k=>lp(k?s.fx2:s.fx1,F[k][0],w);
 o.fx1=L(0);o.fy1=lp(-27,F[0][1],w);o.fa1=F[0][2]*w;o.fx2=L(1);o.fy2=lp(-27,F[1][1],w);o.fa2=F[1][2]*w;
 const sx=x+16,sy=o.hy-210;o.xn=sx-6-Math.sin(sw)*235;o.yn=sy+232*Math.cos(sw)+5-18*Math.max(0,-sw);o.xf=sx+34+Math.sin(sw)*235;o.yf=sy+232*Math.cos(sw)-18*Math.max(0,sw);o.bn=o.bf=1;return o}
// ---------- décor ----------
let T,WD,END;
let day=t=>cl(.04+.5*E(t,T.k3,T.o)+.3*E(t,T.q2,T.r)+.2*E(t,T.r,T.s));
function skyc(t){const d=day(t);return d<.5?[mixc('#141a48','#3d4a94',d*2),mixc('#3a3a82','#e58b86',d*2),mixc('#8d5c93','#ffc58a',d*2)]:[mixc('#3d4a94','#58aee0',d*2-1),mixc('#e58b86','#a9dcec',d*2-1),mixc('#ffc58a','#ffe6b0',d*2-1)]}
function win(x,y,w,h,t,px){g.save();g.beginPath();g.roundRect(x,y,w,h,14);g.clip();const s=skyc(t),d=day(t);g.fillStyle=lin(0,y,0,y+h,...s);g.fillRect(x,y,w,h);
 const sy=y+h*(1.02-.72*d);glow(x+w*.62,sy,260,'#ffd27a',.75);ov(x+w*.62,sy,46,46,'#fff3c4');
 for(let i=0;i<9;i++){const bw=60,bx=x+i*bw-30+px*.15,bh=60+90*rnd(i+3);rc(bx,y+h-bh,bw-6,bh,mixc('#23285c','#7f9bc4',d));for(let j=0;j<4;j++)if(rnd(i*7+j)>.5)rc(bx+10+(j%2)*22,y+h-bh+14+(j>>1)*24,10,13,al('#ffd98a',.9-.7*d))}
 g.restore();g.strokeStyle='#f3ead9';g.lineWidth=20;g.beginPath();g.roundRect(x,y,w,h,14);g.stroke();rc(x+w/2-6,y,12,h,'#f3ead9');rc(x-26,y+h+4,w+52,22,'#fff6e6',8);rc(x-20,y+h+26,w+40,10,'rgba(30,20,60,.18)')}
function shadow(x,y,w,a=.3){ov(x,y,w,15,`rgba(25,15,55,${a})`)}
const CUP=[3640,-396];
function cupD(x,y,r=0,s=1){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);g.strokeStyle='#e0523f';g.lineWidth=13;g.beginPath();g.ellipse(46,-38,24,22,0,-1.5,1.6);g.stroke();
 sh('#ff6b52','M-46-78L46-78C46-30 38 0 20 0L-20 0C-38 0-46-30-46-78Z');sh('#d94c3b','M-46-78L-24-78C-24-30-18-8-8 0L-20 0C-38 0-46-30-46-78Z');ov(0,-78,46,12,'#ffd9c4');ov(0,-77,38,8.5,'#5b2d1c');g.save();g.translate(12,-40);g.transform(.8,0,-.18,.8,0,0);sh('#fff','M-15-24L-4-24L-4-5L10-24L24-24L7-2L24 24L10 24L-4 5L-4 24L-15 24Z');g.restore();g.restore()}
function house(t,view){const [vx0,vx1]=view,vis=(a,b)=>b>vx0&&a<vx1;
 // structure
 rc(-60,-1150,4620,1210,'#e9dcc6',10);
 if(vis(0,1700)){g.fillStyle=lin(0,-1080,0,0,'#7f8fd0','#a3addf');g.fillRect(0,-1080,1700,1080);for(let i=0;i<17;i++)rc(i*100+46,-1080,8,900,'rgba(255,255,255,.07)');rc(0,-170,1700,170,'#c7cdef');rc(0,-176,1700,12,'#e6e9fb');
  // fenêtre et rideaux
  win(860,-900,380,430,t,vx0-600);for(const s of[-1,1]){const cx=1050+s*265,q=6*Math.sin(t*1.1+s);sh('#5a5fb4',`M${cx-60}-960L${cx+60}-960C${cx+48+q}-760 ${cx+66-q}-560 ${cx+54+q}-400L${cx-62+q}-400C${cx-50}-600 ${cx-66}-760 ${cx-60}-960Z`);for(const k of[-28,4,34])st('#474b9c',`M${cx+k}-955C${cx+k+6}-760 ${cx+k-6+q}-560 ${cx+k+q}-405`,7)}rc(740,-972,620,16,'#f3d9a4',8);
  // cadre dos
  rc(420,-880,230,290,'#f5ead3',10);rc(440,-860,190,250,'#38407f',6);for(let i=0;i<6;i++)rc(535-32+i*1.5,-835+i*34,60-i*2,20,'#f7c873',9);
  // table de nuit
  rc(110,-250,170,250,'#8a5a48',14);rc(124,-232,142,90,'#a56f57',8);rc(124,-130,142,100,'#a56f57',8);ov(195,-187,9,9,'#ffd98a');ov(195,-80,9,9,'#ffd98a');
  rc(188,-350,12,100,'#f3d9a4');sh('#ffe3a3','M150-350L238-350L216-440L172-440Z');rc(214,-292,62,42,'#262b52',8);tx(t<T.m?'6:58':'7:00',245,-270,22,'#6fe0c6');
  // rouleau, haltère
  ov(1560,-52,52,52,'#3cbfa6');ov(1560,-52,26,26,'#1f7c78');
  sh('rgba(90,70,170,.35)','M1260 0L1690 0L1670-14L1280-14Z');}
 if(vis(1690,2950)){g.fillStyle=lin(0,-1080,0,0,'#d9b8b4','#ecd0bd');g.fillRect(1740,-1080,1160,1080);rc(1740,-300,1160,300,'#b98f8f');for(let i=0;i<10;i++)rc(1764+i*116,-270,90,240,'#c9a09c',8);rc(1740,-312,1160,16,'#f1ddd0');
  [[1820,-760,150,190,'#4c62b8'],[1995,-700,120,120,'#e98a5b'],[2540,-790,200,150,'#3aa892']].forEach(([x,y,w,h,c],i)=>{rc(x+8,y+10,w,h,'rgba(60,20,50,.2)',8);rc(x,y,w,h,'#fff4e2',8);rc(x+14,y+14,w-28,h-28,c,4);if(i==0){sh('#ffd98a',`M${x+30} ${y+150}L${x+75} ${y+70}L${x+120} ${y+150}Z`);ov(x+105,y+50,14,14,'#fff')}if(i==1)ov(x+60,y+60,26,26,'#ffd98a');if(i==2){sh('#fff4e2',`M${x+20} ${y+120}C${x+70} ${y+20} ${x+110} ${y+140} ${x+180} ${y+50}L${x+180} ${y+130}L${x+20} ${y+130}Z`)}});
  // horloge
  const k=E(t,T.q2+.75,T.q2+2.3),q=.6+k*2*P*3;ov(2275,-800,92,92,'rgba(60,20,50,.2)');ov(2268,-808,92,92,'#4a3a68');ov(2268,-808,76,76,'#fff6e6');for(let i=0;i<12;i++)ov(2268+62*Math.sin(i*P/6),-808-62*Math.cos(i*P/6),i%3?3.5:6,i%3?3.5:6,'#4a3a68');g.lineCap='round';st('#4a3a68',`M2268-808L${2268+50*Math.sin(q)} ${-808-50*Math.cos(q)}`,8);st('#ff6b52',`M2268-808L${2268+33*Math.sin(3.6+q/12)} ${-808-33*Math.cos(3.6+q/12)}`,10);ov(2268,-808,8,8,'#4a3a68');
  // banc
  shadow(2265,-4,150);rc(2170,-200,22,200,'#7a4a3c',6);rc(2338,-200,22,200,'#7a4a3c',6);rc(2145,-226,240,34,'#a96a4c',12);rc(2150,-246,230,28,'#3cbfa6',14);
  // plante, porte-manteau
  rc(2745,-110,90,110,'#e98a5b',12);for(let i=0;i<7;i++){const a=-P/2+(i-3)*.36+.03*Math.sin(t*1.5+i),L=230-22*Math.abs(i-3);sh(i%2?'#3f9f78':'#57b98a',`M2790-105Q${2790+Math.cos(a-.22)*L*.6} ${-105+Math.sin(a-.22)*L*.6} ${2790+Math.cos(a)*L} ${-105+Math.sin(a)*L}Q${2790+Math.cos(a+.22)*L*.6} ${-105+Math.sin(a+.22)*L*.6} 2790-105Z`)}
 }
 if(vis(2900,4560)){g.fillStyle=lin(0,-1080,0,0,'#ffd9a0','#ffe9c6');g.fillRect(2940,-1080,1560,1080);
  for(let i=0;i<13;i++)for(let j=0;j<5;j++)rc(3322+i*92,-720+j*66,86,60,(i+j)%5==2?'#ffcf94':'#fff1d8',6);
  win(3760,-960,460,440,t,vx0-3400);
  // frigo
  rc(2990,-760,270,745,'#f7f3ec',26);rc(2990,-760,60,745,'rgba(120,130,170,.18)',26);rc(2990,-500,270,8,'#c9c9d2');rc(3222,-690,14,130,'#b4b8c8',7);rc(3222,-460,14,170,'#b4b8c8',7);rc(3080,-690,64,76,'#ffd98a',4);rc(3110,-440,80,60,'#8fd8ff',4);ov(3090,-590,11,11,'#ff6b52');
  // étagère
  rc(3330,-770,340,20,'#a96a4c',6);[[3350,60,90,'#ff9c6b'],[3425,50,120,'#6fc7a8'],[3490,64,76,'#ffd15c'],[3570,56,104,'#8fa4e8']].forEach(([x,w,h,c])=>{rc(x,-770-h,w,h,c,10);rc(x+4,-782-h,w-8,16,'#7a4a3c',5);rc(x+8,-770-h+10,10,h-24,'rgba(255,255,255,.35)',5)});
  // plan de travail
  rc(3560,-370,940,370,'#2e8f8b');for(let i=0;i<5;i++){rc(3576+i*184,-350,168,320,'#38a7a0',10);rc(3626+i*184,-325,68,12,'#ffe3a3',6)}rc(3536,-398,964,34,'#c98253',8);rc(3536,-398,964,10,'#e6a673',5);
  // cafetière
  rc(3790,-640,170,242,'#3a3560',18);rc(3806,-622,138,60,'#544d86',10);ov(3930,-592,9,9,'#6fe0c6');rc(3815,-520,120,104,'#8b5a3c',12);rc(3815,-520,120,34,'rgba(255,255,255,.35)',12);
  rc(4060,-440,150,42,'#fff4e2',18);ov(4100,-452,30,28,'#ff8a4f');ov(4150,-456,32,30,'#ffc34d');ov(4128,-482,28,26,'#e8543f');
  glow(3485,-700,700,'#ffd08a',.3*(1-day(t)));rc(3480,-1080,8,160,'#7a4a3c');sh('#ff6b52','M3424-905C3430-960 3540-960 3546-905Z');glow(3485,-890,190,'#ffd98a',.35);}
 // sol
 g.fillStyle=lin(0,-14,0,60,'#b87a55','#8c523f');g.fillRect(0,-14,4500,34);g.fillStyle='#5d3540';g.fillRect(-60,20,4620,44);
 for(let i=0;i<40;i++)rc(i*118,-14,3,34,'rgba(70,25,30,.35)');
 // cloisons avec ouverture
 for(const x of[1700,2900]){rc(x,-1080,40,210,'#fff3e0');rc(x-16,-884,72,22,'#a96a4c',5);rc(x+34,-870,12,856,'#a96a4c');rc(x-6,-870,12,856,'#c98253')}
}
function bed(){shadow(810,-2,560,.35);rc(270,-560,54,560,'#7a4a3c',22);rc(284,-540,26,500,'#a96a4c',12);rc(300,-150,1030,86,'#8a5a48',14);rc(330,-70,34,70,'#5d3540');rc(1270,-70,34,70,'#5d3540');rc(310,-225,1020,88,'#fff4e2',34);rc(310,-172,1020,35,'#dcd5ea',16);
 sh('#ffffff','M335-228C318-300 350-330 420-322C500-330 590-318 604-268C612-232 590-216 540-220L372-218Z');sh('#d8d6ee','M335-228C500-238 560-240 606-256C608-232 590-216 540-220L372-218C350-218 338-220 335-228Z')}
function blanket(edge,off,br){ // edge : bord côté tête ; off : 0 posée, 1 rejetée
 const b=5*Math.sin(br),R=lp(1312,1010,off),h=k=>lp(k,-262,off)-b*(1-off);edge=lp(edge,640,off);const top=edge<600?-392:-352;
 const p=`M${edge} ${lp(-205,-212,off)}C${edge-16} ${h(-300)} ${edge+6} ${h(top)} ${edge+60} ${h(top)}C${lp(edge,R,.35)} ${h(-342)} ${lp(edge,R,.55)} ${h(-318)} ${lp(edge,R,.72)} ${h(-318)}C${lp(edge,R,.85)} ${h(-322)} ${lp(edge,R,.9)} ${h(-362)} ${lp(edge,R,.95)} ${h(-352)}C${R+14} ${h(-300)} ${R+16}-190 ${R+6}-110C${lp(edge,R,.7)}-86 ${lp(edge,R,.3)}-88 ${edge+6}-112Z`;
 sh('#ff7d5c',p);g.save();g.clip(new Path2D(p));
 for(let i=0;i<14;i++)rc(edge-20+i*90,-420,38,340,'rgba(255,214,150,.33)');rc(edge-60,-172,R-edge+100,100,'rgba(140,30,70,.28)');
 g.restore();st('#ffd9a8',`M${edge+3}-116C${edge-10} ${h(-290)} ${edge+8} ${h(top+6)} ${edge+58} ${h(top+4)}`,17);
}
function ribbon(x0,y0,t,a,rev=1){if(a<=.01)return;const x1=CUP[0],y1=CUP[1]-95;g.save();g.globalCompositeOperation='screen';g.lineCap='round';g.lineJoin='round';
 for(let k=0;k<4;k++){const p=new Path2D(),N=110;for(let i=0;i<=N*rev;i++){const u=i/N,x=lp(x1,x0,u),e=Math.min(1,u*7)*Math.min(1,(1-u)*9);
   let y=lp(y1,y0,E(u,.75,1))-(e*250*(1-E(u,.85,1)))+e*(46*Math.sin(x*.0058+t*2.1+k*.35)+22*Math.sin(x*.013-t*1.6+k));i?p.lineTo(x,y+k*9*e):p.moveTo(x,y)}
  st(al(k%2?'#ffe9c0':'#ffb870',a*(k==0?.2:.42)),p,k==0?46:9-k)}g.restore()}
function steam(x,y,t,a=.7,s=1){g.save();g.globalCompositeOperation='screen';g.lineCap='round';for(let k=0;k<3;k++){const p=new Path2D();for(let i=0;i<=14;i++){const v=i/14;p[i?'lineTo':'moveTo'](x+(k-1)*20*s+Math.sin(v*5+t*3.2+k*2)*16*v*s,y-v*130*s)}g.strokeStyle=lin(0,y,0,y-130*s,al('#fff3dc',a),al('#fff3dc',0));g.lineWidth=10*s;g.stroke(p)}g.restore()}
// ---------- jeu de Yass ----------
const blinkAt=t=>{for(const b of[2.1,5.9,28.0,30.3,33.1,35.4,38.2,40.6,43.6,45.9,47.6]){const d=Math.abs(t-b);if(d<.09)return 1-d/.09}return 0};
function lie(t){return{hx:880,hy:-256,a:-P/2+.05,ha:.02,fx1:1236,fy1:-244,fx2:1232,fy2:-250,fa1:-1.35,fa2:-1.3,xn:812,yn:-352,xf:830,yf:-330,bn:-1,bf:-1,br:Math.sin(t*2),f:{bl:1}}}
const SIT=x=>({hx:x,hy:-268,a:.04,ha:.02,fx1:x+178,fy1:-27,fx2:x+205,fy2:-27,fa1:0,fa2:0,xn:x+110,yn:-318,xf:x+140,yf:-312,bn:1,bf:1,gn:.35,gf:.35,f:{}});
function act(t){ // -> {p, edge, off, cup}
 let p,edge=690,off=0,cup=null;
 if(t<T.m-.05){p=lie(t);const wk=E(t,.45,.75),pn=E(t,T.c+.1,T.c+.4)*(1-E(t,T.c+1.25,T.d-.05));p.f={bl:Math.max(1-wk,blinkAt(t)),lx:0,ly:.3*E(t,1.3,1.6),pain:pn,sm:.15};
  const tr=E(t,T.b+1.55,T.c+.15)*(1-E(t,T.c+.55,T.c+1.1));p.a+=.42*tr;p.ha-=.16*tr;p.lumb=pn;p.t=t;p.f.bl=Math.max(p.f.bl,pn>.6?1:0);
  if(pn>0){p.hx+=3*Math.sin(t*60)*pn*(1-E(t,T.c+.5,T.c+.9))}
  if(t>T.d+1.5){const cv=E5(t,T.e+.75,T.e+1.45),pk=E(t,T.f+.1,T.f+.4),dn=E(t,T.l+.15,T.l+.8);edge=lp(lp(lp(690,428,cv),566,pk),690,dn);const hold=E(t,T.e+.4,T.e+.75)*(1-E(t,T.l+.8,T.l+1.3));
   p.xn=lp(p.xn,edge+16,hold);p.yn=lp(p.yn,edge<600?-396:-362,hold);p.gn=lp(0,2.4,hold);p.f={bl:Math.max(cv*(1-pk),blinkAt(t)),lx:0,ly:pk*(1.5-1.2*dn)+.4*(1-cv),pain:.35*(1-pk),sm:.7*dn};}
 }else if(t<T.o-.1){ // s'assoir au bord
  const A=lie(t);A.f={bl:blinkAt(t),sm:.6,ly:.5};A.xn=700;A.yn=-360;
  const B={hx:930,hy:-262,a:-.32,ha:.12,fx1:1130,fy1:-240,fx2:1190,fy2:-240,fa1:0,fa2:0,xn:860,yn:-226,xf:1050,yf:-330,bn:-1,bf:1,gn:1.2,f:{bl:0,pain:.25,sm:.1}};
  const C2={hx:1130,hy:-266,a:.2,ha:-.05,fx1:1400,fy1:-250,fx2:1440,fy2:-215,fa1:-.5,fa2:-.35,xn:1040,yn:-226,xf:1240,yf:-330,bn:-1,bf:1,gn:1.2,f:{bl:0,sm:.2}},D=SIT(1282);
  const k1=E(t,T.m,T.m+.75),k2=E(t,T.m+.65,T.m+1.25),k3=E(t,T.m+1.15,T.m+1.85);p=mixp(mixp(mixp(A,B,k1),C2,k2),D,k3);off=E(t,T.m+.05,T.m+.75);p.br=Math.sin(t*2);
  const land=t-(T.n+.35);if(land>0)p.hy+=4*Math.exp(-6*land)*Math.sin(20*land);p.f.bl=Math.max(p.f.bl||0,blinkAt(t));const dw=E(t,T.n-.1,T.n+.3)*(1-E(t,T.o-.5,T.o-.2));p.f.ly=.9*dw;const tp=E(t,T.n+.75,T.n+.8)*(1-E(t,T.n+1.45,T.n+1.55));p.fa1=-.2*tp*Math.abs(Math.sin((t-T.n)*9));p.fa2=-.2*tp*Math.abs(Math.cos((t-T.n)*9));p.ha+=.14*dw;p.f.sm=.5;
 }else if(t<T.p+.05){off=1;const A=SIT(1282),L={...A,hx:1300,a:.62,ha:-.4,xn:1392,yn:-290,xf:1420,yf:-285,f:{sm:.2,pain:.15}},U={...stand(1474),fx1:1460,fx2:1487,a:.3,hy:-345,ha:-.2,xn:1470,yn:-345,xf:1520,yf:-340,f:{sm:.5}},S={...stand(1474),fx1:1460,fx2:1487,f:{sm:.8}};
  p=mixp(mixp(mixp(A,L,E(t,T.o-.1,T.o+.3)),U,E(t,T.o+.3,T.o+.85)),S,E(t,T.o+.75,T.o+1.2));p.f.bl=blinkAt(t);
 }else if(t<T.q1+.15){off=1;p=walkPose(t,T.p+.05,T.q1+.15,1474,930);const h=E(t,T.p+2.7,T.q1);p.f={sm:.8*(1-h),pain:.8*h,bl:blinkAt(t),lx:.4};p.a+=.12*h;p.lumb=.8*h;p.t=t;p.xn=lp(p.xn,p.hx-62,h);p.yn=lp(p.yn,p.hy-60,h);p.bn=h>.4?1:p.bn;if(h>.4)p.gn=.4;
 }else if(t<T.r+1.05){off=1;const S0={...stand(2404),a:.15,xn:2342,yn:-434,gn:.4,lumb:.8,t,f:{pain:.8,lx:.4}},S1={...SIT(2262),lumb:0,t},k=E(t,T.q1+.2,T.q1+.95),u=E(t,T.r+.1,T.r+.55),v=E(t,T.r+.5,T.r+1.05);S1.fx1=2390;S1.fx2=2426;S1.a=.12;
  const L={...S1,hx:2285,a:.6,ha:-.4,f:{sm:.3}},S2={...stand(2404),lumb:0,t,f:{sm:.8}};p=mixp(mixp(mixp(S0,S1,k),L,u),S2,v);const rel=E(t,T.q2,T.q2+.6)*(1-u);p.br=1.6*Math.sin((t-T.q2)*3.4)*rel;p.f={...p.f,pain:.8*(1-E(t,T.q2-.2,T.q2+.5)),sm:Math.max(p.f.sm||0,.45*rel),bl:Math.max(blinkAt(t),E(t,T.q2+.1,T.q2+.3)*(1-E(t,T.q2+.8,T.q2+1)))};const lk=E(t,T.q2+.9,T.q2+1.2)*(1-u);p.ha-=.3*lk;p.f.ly=-.8*lk;
 }else{off=1;p=walkPose(t,T.r+1.0,T.s+.1,2404,1070);p.f={sm:.9,bl:blinkAt(t),lx:.5};const r=E(t,T.s+.15,T.s+.65),up=E5(t,T.s+1.0,T.t+.25),dn=E(t,T.t+1.35,T.t+1.9);
  const mo=[p.hx+92,p.hy-262],hx=lp(lp(p.xn,CUP[0]-40,r),lp(mo[0],mo[0]+18,dn),up),hy=lp(lp(p.yn,CUP[1]-42,r),lp(mo[1]+4,mo[1]+120,dn),up);
  if(t>T.s+.1){p.xn=hx;p.yn=hy;p.gn=lp(p.gn??0,-.1,r);p.bn=1;p.grip=r>.85;p.a+=.1*r*(1-up)-.05*up*(1-dn);const sip=E(t,T.t+.2,T.t+.45)*(1-dn);p.ha=-.16*sip;p.f={sm:1,bl:Math.max(sip,blinkAt(t)),cheek:E(t,T.t+.4,T.t+1),ly:.5*r*(1-up)};
   if(t>T.t+1.9)p.f.sm=1.15;const got=t>T.s+.68;cup=got?[hx+40,hy+44,-.42*sip]:null;cup=cup||[...CUP,0]}
 }
 return{p,edge,off,cup:cup||[...CUP,0]}}
// ---------- ciel : l'étude ----------
function sheet(x,y,s,r,k){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);glow(0,0,150,'#9fc4ff',.3*k);rc(-60,-78,120,156,'#fdfaf0',12);rc(-42,-56,48,12,'#ff7d5c',6);for(let i=0;i<5;i++)rc(-42,-28+i*18,i==4?50:84,6,'#b9c0dc',3);g.restore()}
function sky2(t){const K=T;g.save();g.translate(620,-2900);
 // dix essais
 const n=Math.min(10,Math.floor((t-K.g-.1)/.11)+1),mg=E5(t,K.h+.55,K.h+1.35);
 if(t>K.g&&t<K.h+1.4){const c=1-E(t,K.h+.4,K.h+.8);g.globalAlpha=c;tx(String(Math.max(0,n)),0,-560,230,'#ffd15c');tx('essais comparés',0,-420,58,'#fff');g.globalAlpha=1;
  for(let i=0;i<10;i++){const a=K.g+.1+i*.11,s=spring(t,a);if(s<=0)continue;const c5=i%5-2,ro=i/5|0,to=i%2?[215,200]:[-215,-300];sheet(lp(c5*188,to[0],mg)+Math.sin(mg*P)*(i%2?-90:90),lp(-215+ro*215,to[1],mg),s*lp(1.18,.2,mg),lp(.05*Math.sin(t*1.6+i),1.5,mg),1)}}
 // deux lunes
 const out=E(t,K.k1-.3,K.k1+.1);
 if(t>K.h+1&&out<1){[[-215,-300,K.h+1.05],[215,200,K.h+1.2]].forEach(([x,y,a],i)=>{const on=i?E(t,K.j,K.j+.25):E(t,K.i,K.i+.25)*(1-.55*E(t,K.j,K.j+.25)),s=spring(t,a,8,11)*(1-out)*(1+.05*on);if(s<=0)return;g.save();g.translate(x,y);g.scale(s,s);glow(0,0,430,i?'#6fe0c6':'#ffb870',.12+.33*on);ov(0,0,268,268,i?'#6fe0c6':'#ffb870');g.beginPath();g.arc(0,0,252,0,7);g.clip();
   if(!i){g.fillStyle=lin(0,-250,0,250,'#414a96','#6d74c4');g.fillRect(-260,-260,520,520);rc(-260,150,520,120,'#3a3a78');g.translate(-372,150);g.scale(.47,.47);bed();const L=lie(t);yass(L,()=>blanket(690,0,t*2));g.setTransform(g.getTransform());for(let k=0;k<3;k++){const u=(t*.5+k/3)%1;tx('z',600+120*u+20*Math.sin(u*8),-430-190*u,70+50*u,al('#ffffff',.9*Math.sin(P*u)))}}
   else{g.fillStyle=lin(0,-250,0,250,'#8edbe8','#fff0c8');g.fillRect(-260,-260,520,520);ov(130,-120,52,52,'#fff6cf');const d=(t-K.h)*330;for(let k=0;k<6;k++){const hx=((k*170-d*.12)%1020+1020)%1020-380;ov(hx,190,150,110,'#7ccfa4')}rc(-260,168,520,100,'#3f9f78');for(let k=0;k<7;k++)rc(((k*120-d*.5)%840+840)%840-380,196,60,9,'#6fc79a',4);g.translate(-15,172);g.scale(.47,.47);const S=205,w=walkPose(1e3+0,0,1,0,0);const F=walkFeet(d,S),ph=d/S*P,sw=Math.cos(ph)*.42,q=stand(0);q.a=.08;q.hy=-370+5*Math.cos(2*ph+.6);[q.fx1,q.fy1,q.fa1]=F[0];[q.fx2,q.fy2,q.fa2]=F[1];q.fx1-=d;q.fx2-=d;q.xn=10-Math.sin(sw)*235;q.yn=q.hy+22-10*Math.abs(sw);q.xf=50+Math.sin(sw)*235;q.yf=q.hy+20;q.f={sm:1,lx:.4};shadow(0,2,110,.25);yass(q)}
   g.restore();g.globalAlpha=(1-out)*(.35+.65*on);tx(i?'Rester':'Rester',i?-255:275,y-34,64,'#fff',{s:0});tx(i?'actif':'au lit',i?-255:275,y+36,72,i?'#6fe0c6':'#ffb870');g.globalAlpha=1})}
 // constellation
 const ci=E(t,K.k1,K.k1+.7),co=E(t,K.k3+2.75,K.k3+3.2);if(ci>0&&co<1){g.save();g.globalAlpha=1-co;const sq=E5(t,K.k3+.15,K.k3+.95)-E5(t,K.k3+1.05,K.k3+1.75),up=E5(t,K.k3+1.15,K.k3+2);const oy=40,pv=[0,-60+190*sq+oy],nk=[0,pv[1]-330+20*sq],J={};
  for(const s of[-1,1]){const hp=[s*62,pv[1]+22],ft=[s*(78+34*sq),385+oy];const kn=ik(hp[0],hp[1],ft[0],ft[1],218,212,s>0?-1:1),sd=[s*122,nk[1]+34],hd=[s*lp(lp(165,92,Math.max(sq,up)),88,up),lp(lp(pv[1]+45,350+oy,sq),nk[1]-190,up)],el=ik(sd[0],sd[1],hd[0],hd[1],168,160,s>0?-1:1);J[s]={hp,ft,kn:[kn[0],kn[1]],sd,el:[el[0],el[1]],hd:[el[2],el[3]]}}
  const line=(a,b,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(...a);g.lineTo(lp(a[0],b[0],ci),lp(a[1],b[1],ci));g.stroke()};
  const segs=[];for(const s of[-1,1]){const j=J[s];segs.push([nk,j.sd,70],[j.sd,j.el,62],[j.el,j.hd,50],[pv,j.hp,90],[j.hp,j.kn,88],[j.kn,j.ft,62])}
  g.save();const off=.16*ci;g.globalAlpha=(1-co);const body='#4f63bd';g.save();g.globalAlpha=.55*ci*(1-co);
  sh(body,`M-125 ${nk[1]+10}C-60 ${nk[1]-22} 60 ${nk[1]-22} 125 ${nk[1]+10}C150 ${nk[1]+90} 95 ${pv[1]-90} 105 ${pv[1]+40}L-105 ${pv[1]+40}C-95 ${pv[1]-90}-150 ${nk[1]+90}-125 ${nk[1]+10}Z`);segs.forEach(([a,b,w])=>line(a,b,w,body));ov(0,nk[1]-105,72,86,body);g.restore();
  segs.forEach(([a,b])=>line(a,b,4,'#dfe8ff'));for(let i=0;i<6;i++){const y=lp(nk[1],pv[1],i/5);line([0,y],[0,lp(nk[1],pv[1],Math.min(1,(i+1)/5))],4,'#dfe8ff')}
  g.strokeStyle='#dfe8ff';g.lineWidth=4;g.beginPath();g.ellipse(0,nk[1]-105,72,86,0,0,7*ci);g.stroke();
  const pts=[nk,pv,[0,nk[1]-191]];for(const s of[-1,1])pts.push(...Object.values(J[s]));for(let i=1;i<5;i++)pts.push([0,lp(nk[1],pv[1],i/5)]);pts.forEach((q,i)=>{const z=(.75+.25*Math.sin(t*5+i*2))*ci;glow(q[0],q[1],46,'#bcd4ff',.8*z);ov(q[0],q[1],8*ci,8*ci,'#fff')});g.restore();
  // douleur : baisse un peu, ne disparaît pas
  const less=E(t,K.k2+1.6,K.k2+3),R=lp(175,118,less),lum=[0,pv[1]-62],pu=1+.09*Math.sin(t*7);glow(lum[0],lum[1],R*pu*1.25,'#ff4a3d',lp(1,.72,less)*ci);ov(lum[0],lum[1],R*.3*pu*ci,R*.24*pu*ci,'#ffb09a');
  // sciatique barrée
  const sc=E(t,K.k1+1.45,K.k1+1.75)*(1-E(t,K.k2+.1,K.k2+.5));if(sc>0){const j=J[1];g.save();g.globalAlpha=sc;g.setLineDash([20,16]);g.lineDashOffset=-t*60;st('#ff8a7a',`M20 ${pv[1]-20}Q${j.hp[0]+30} ${j.hp[1]+30} ${j.kn[0]} ${j.kn[1]}L${j.ft[0]} ${j.ft[1]}`,12);g.setLineDash([]);const c=spring(t,K.k1+1.75);if(c>0){g.translate(j.kn[0],j.kn[1]-50);g.scale(c,c);ov(0,0,62,62,'#fff');g.lineCap='round';st('#e8402f','M-26-26L26 26M26-26L-26 26',18)}g.restore()}
  // caisse
  const bx=E(t,K.k3,K.k3+.4);if(bx>0){const y=(J[1].hd[1]+J[-1].hd[1])/2,yy=t<K.k3+.95?350+oy:y;g.globalAlpha=bx*(1-co);rc(-86,yy-62,172,124,'#ffd15c',16);rc(-86,yy-62,172,34,'#ffe9a8',16);rc(-26,yy-20,52,14,'#c98a2c',7);g.globalAlpha=1-co}
  g.restore();
  const l=(s,x,y,a,b,bg,c,z=50)=>{const k=spring(t,a)*(1-E(t,b,b+.2));pill(s,x,y,z,bg,c,k)};
  l('Mal de dos récent',0,-622,K.k1+.15,K.k2+.2,'#ff6b52','#fff',58);l('sans sciatique',285,250,K.k1+1.6,K.k2+.2,'#fff','#d23b2c',44);
  l('Rester actif',0,-622,K.k2+.5,K.k3+2.7,'#6fe0c6','#12204a',62);l('un peu moins mal',-270,60,K.k2+2.55,K.k3+.2,'#fff','#12204a',44);l('gestes plus faciles',245,-90,K.k3+.6,K.k3+2.7,'#ffd15c','#3a2300',48)}
 const sr=E(t,K.g+.6,K.g+1)*(1-E(t,K.k3+2.6,K.k3+3));if(sr>0){g.globalAlpha=sr*.85;tx('Revue Cochrane, 2010  ·  bénéfice moyen modeste',0,-725,34,'#cfdcff')}g.globalAlpha=1;g.restore()}
// ---------- caméra ----------
let KEY;
function cams(){const K=T;KEY=[[0,690,-430,1.42],[K.b+1.4,700,-420,1.52],[K.c,700,-420,1.52],[K.c+.35,735,-420,1.72],[K.c+1.3,735,-420,1.78],[K.d+.05,735,-420,1.78],[K.d+1.45,3640,-560,1.75],[K.e-.15,3660,-560,1.86],[K.e+.55,640,-440,1.5],[K.e+1.9,600,-430,1.62],[K.f+.3,590,-410,1.9],[K.f+1.2,590,-410,1.95],[K.g+.25,620,-2830,.98],[K.k3+2.6,620,-2830,1.03],[K.l+.25,700,-390,1.35],[K.m,760,-390,1.32],[K.m+1.7,1180,-385,1.3],[K.n+.05,1230,-380,1.3],[K.n+.55,1462,-105,2.9],[K.n+1.5,1466,-105,3.05],[K.o+.1,1340,-370,1.3],[K.o+1.2,1500,-385,1.22],[K.p+.4,1610,-385,1.18]]}
function cam(t){const K=T;if(t>=K.p+.4){const A=act(t),fx=A.p.hx,F=fx+lp(100,60,E(t,K.q1,K.q1+1));let x=lp(1610,F,E(t,K.p+.4,K.p+1.3)),y=-385,z=1.18;const s=E(t,K.q1,K.q1+1)*(1-E(t,K.r,K.r+1.1));z+=.17*s;y+=-35*s;const c=E(t,K.s-.1,K.s+.9);z+=.5*c;y-=130*c;x+=50*c;
  const e=E5(t,K.t+1.6,END-1);x=lp(x,2250,e);y=lp(y,-1500,e);z=Math.exp(lp(Math.log(z),Math.log(.222),e));return[x,y,z]}
 let i=0;while(i<KEY.length-2&&t>=KEY[i+1][0])i++;const a=KEY[i],b=KEY[i+1],k=E5(t,a[0],b[0]);return[lp(a[1],b[1],k)+3*Math.sin(t*.9),lp(a[2],b[2],k)+3*Math.sin(t*1.3),Math.exp(lp(Math.log(a[3]),Math.log(b[3]),k))]}
let grain,stars;
function world(t){const [cx,cy,z]=cam(t),d=day(t);const s=skyc(t);
 // ciel
 const hz=lerpY=>960+(lerpY-cy)*z;g.fillStyle=lin(0,Math.min(hz(-3600),-10),0,Math.max(hz(100),10),s[0],s[0],s[1],s[2]);g.fillRect(0,0,W,H);
 const sa=cl(1-d*1.5);if(sa>0)for(let i=0;i<150;i++){const x=(rnd(i)*1500-(cx-600)*.06*z+3000)%1500-200,y=((rnd(i+500)*2600-(cy+2900)*.35)%2600+2600)%2600-300;const q=(.4+.6*Math.abs(Math.sin(t*1.3+i)))*sa;ov(x,y,1.2+2.6*rnd(i+90),1.2+2.6*rnd(i+90),al('#ffffff',q))}
 g.save();g.translate(540,960);g.scale(z,z);g.translate(-cx,-cy);const v=[cx-560/z,cx+560/z];
 const inHouse=cy>-1900||z<.6;
 if(cy<-1500&&t<T.l+.3)sky2(t);
 if(inHouse){
  // soleil final et sol
  if(t>T.t){const e=E(t,T.t+1.6,END);glow(3300,-1300-900*e,2300,'#ffcf70',.5*e);ov(3300,-1300-900*e,330*e,330*e,'#fff0b0');for(let i=0;i<5;i++)ov(400+i*1000+30*t,-3000-300*rnd(i),420,90,al('#ffffff',.5*e))}
  rc(-9000,60,22000,9000,mixc('#141737','#63b985',E(t,T.t+1.6,T.t+2.8)));for(let i=0;i<40;i++)ov(-3000+i*260,130+500*rnd(i),40+50*rnd(i+9),14,'rgba(255,255,255,.05)');
   if(t>T.t+1.5){const q=E(t,T.t+1.6,T.t+2.8);for(let i=0;i<26;i++){const x=-900+i*270+90*rnd(i),y=320+1900*rnd(i+20),r=60+70*rnd(i+5);ov(x,y,r*2.2,r*.5,al('#8fdca0',.35*q));if(i%2){for(let k=0;k<3;k++)ov(x+k*46-40,y-26-14*(k%2),13,13,al(['#ffd15c','#ff8a6b','#ffffff'][(i+k)%3],q))}}}
 // toit
  sh('#7a3f4e','M-160-1130L4660-1130L4380-1420L120-1420Z');for(let i=0;i<4;i++)rc(-100+i*70,-1150-i*70,4700-i*140,14,'rgba(255,200,170,.18)');rc(3900,-1620,190,260,'#a35a55');rc(3880,-1640,230,34,'#c77a68');
  g.save();g.beginPath();g.rect(-60,-1150,4620,1214);g.clip();
  house(t,v);bed();const A=act(t);
  if(!(t>T.s+.68)){steam(CUP[0],CUP[1]-84,t);cupD(CUP[0],CUP[1])}
  if(t>T.m+1)shadow(A.p.hx+ (A.p.hy>-300?120:20),-2,A.p.hy>-300?170:120,.35);
  const onBed=t<T.o-.1;
  if(!onBed)blanket(690,1,0);
  const loc=yass(A.p,onBed?()=>blanket(A.edge,A.off,t*2):null,t>T.s+.68?()=>{cupD(...A.cup)}:null);
  if(t>T.s+.68)steam(A.cup[0],A.cup[1]-80,t,.6*(1-E(t,T.t+.1,T.t+.4))+.6*E(t,T.t+1.6,T.t+2));
  // ambiance lumineuse : nuit froide -> matin chaud
  g.save();g.globalCompositeOperation='multiply';const L=g.createLinearGradient(-60,0,4560,0);const co=mixc('#a3a8ee','#fff0dc',d*1.1);L.addColorStop(0,co);L.addColorStop(.37,co);L.addColorStop(.5,mixc('#c3aad6','#fff3e2',d*1.1));L.addColorStop(.63,mixc('#c9a2ac','#fff4e2',d));L.addColorStop(.66,mixc('#ffd9ae','#fff8ea',d));L.addColorStop(1,mixc('#ffcf9c','#fff6e4',d));g.fillStyle=L;g.fillRect(-60,-1150,4620,1214);
  g.fillStyle=lin(0,-1080,0,-600,'rgba(70,50,120,.35)','rgba(255,255,255,0)');g.fillRect(0,-1080,4500,480);g.restore();
  // rais de soleil
  g.save();g.globalCompositeOperation='screen';for(const [x,a] of[[870,lp(.1,.27,d)],[3770,lp(.1,.32,d)]])for(let k=0;k<2;k++){const w=170,x0=x+k*190,D=x<2000?1:-1,o=D*lp(420,300,d);g.fillStyle=lin(0,-900,0,0,al('#ffd79a',a),al('#ffd79a',a*.15));g.beginPath();g.moveTo(x0,-890);g.lineTo(x0+w,-890);g.lineTo(x0+w+o,-10);g.lineTo(x0+o,-10);g.fill()}
  for(let i=0;i<70;i++){const x=i<35?900+rnd(i)*700:3500+rnd(i)*700,y=-80-((rnd(i+40)*800+t*9*(1+rnd(i)))%820);ov(x+16*Math.sin(t*.7+i),y,2.6,2.6,al('#ffeab8',.55*Math.abs(Math.sin(t*.8+i*3))))}
  if(d<.4){glow(260,-400,900,'#ffb765',.42*(1-d*2.4))}g.restore();
  g.restore();
  // fumet
  const nose=loc(110,-330);let ra=0,rev=1,to=[700,-470];if(t>T.d-.1&&t<T.e+.9){ra=E(t,T.d,T.d+.3)*(1-E(t,T.e+.4,T.e+.9));}
  if(t>T.k3+2.6&&t<T.s+.3){ra=.9*E(t,T.l,T.l+.5)*(1-E(t,T.s-.5,T.s+.2));to=[Math.min(nose[0]+60,3500),nose[1]]}
  ribbon(to[0],to[1],t,ra,rev);
 }
 g.restore();return[cx,cy,z]}
function overlay(t){const K=T;
 // titre d'ouverture : là dès la première image
 const o=1-E(t,K.c-.25,K.c-.02);if(o>0){g.save();g.globalAlpha=o;g.translate(540,330-60*(1-o));const b=1+.02*Math.sin(t*3);g.scale(b,b);tx('MAL AU DOS ?',0,0,170,'#fff',{max:960,s:34,r:-.03});g.restore();g.globalAlpha=1}
 if(t<K.c){const k=t<.05?1:1;g.globalAlpha=o;pill('ON RESTE AU LIT ?',540,505,74,'#ffd15c','#2a1a00',k*(1+.03*Math.sin(t*3+1)),-.03);g.globalAlpha=1}
 const L=(s,x,y,z,a,b,bg,c,r)=>pill(s,x,y,z,bg,c,spring(t,a)*(1-E(t,b,b+.18)),r);
 L('Problème n° 1 : son dos',540,330,66,K.c+.12,K.d+.1,'#ff5a45','#fff',-.03);
 L('Problème n° 2 : son café',540,330,66,K.d+1.15,K.e-.05,'#ffd15c','#2a1a00',.025);
 L('AU LIT ?',330,330,86,K.e+1.05,K.g-.35,'#5a68d8','#fff',-.05);L('DEBOUT ?',735,470,86,K.f+.5,K.g-.35,'#6fe0c6','#12204a',.04);
 L('À ton rythme',540,320,84,K.l+.3,K.m+1.5,'#6fe0c6','#12204a',-.025);
 L('Trop dur ?',330,320,78,K.q1+.35,K.r-.1,'#ff5a45','#fff',-.04);L('Fais moins',735,450,78,K.q2+.1,K.r-.1,'#6fe0c6','#12204a',.03);
 L('Sans forcer',540,320,84,K.r+4.0,K.s-.1,'#6fe0c6','#12204a',-.025);
 const e=E(t,END-1.7,END-1.2);if(e>0){g.globalAlpha=e;tx('Bouge à ton rythme.',540,430-30*(1-e),104,'#fff',{max:940,s:26,sc:'#23305f'});g.globalAlpha=1}
}
function caps(t){const K=T;
 // sous-titres mot à mot
 const ks=Object.keys(K);let cur=null;for(const k of ks)if(t>=K[k]-.05)cur=k;const lim=PH[cur]?PH[cur][1]+.45:0;
 if(cur&&t<lim){const ws=WD.filter(w=>w[0]==cur),z=72;g.font=`${z}px Bri`;const sp=20;const ms=ws.map(q=>g.measureText(q[1]).width+sp),tot=ms.reduce((a,b)=>a+b,0),nr=Math.ceil(tot/930),tg=tot/nr;let rows=[[]],w=0;ws.forEach((q,i)=>{const m=ms[i];if(w+m*.5>tg&&rows.length<nr){rows.push([]);w=0}rows.at(-1).push([q,m-sp]);w+=m});if(rows.length>2){const c=rows.findIndex(r=>r.some(([q])=>{const i=WD.indexOf(q);return t<(WD[i+1]?WD[i+1][2]:99)-.03}));const c2=c<0?rows.length-1:c;const s0=c2-c2%2;rows=rows.slice(s0,s0+2)}
  rows.forEach((r,ri)=>{const tw=r.reduce((a,b)=>a+b[1]+sp,-sp),kz=Math.min(1,1000/tw);g.save();g.translate(540,0);g.scale(kz,1);g.translate(-540,0);let x=540-tw/2;const y=1570+ri*90-(rows.length-1)*45;for(const [q,m] of r){const i=WD.indexOf(q),nx=WD[i+1]&&WD[i+1][0]==cur?WD[i+1][2]:lim,on=t>=q[2]-.03&&t<nx-.03,said=t>=q[2]-.03,p=on?1+.1*Math.exp(-9*(t-q[2]+.03)):1;g.save();g.translate(x+m/2,y);g.scale(p,p);tx(q[1],0,0,z,on?'#ffd15c':said?'#ffffff':'rgba(255,255,255,.62)',{s:20});g.restore();x+=m+sp}g.restore()})}
}
let PH,cv,tmp;
async function init(j){PH=j.ph;WD=j.words;T={};for(const k in PH)T[k]=PH[k][0];END=j.end;cams();const f=new FontFace('Bri','url(brand.ttf)');await f.load();document.fonts.add(f);
 cv=document.querySelector('canvas');cv.width=W;cv.height=H;X=cv.getContext('2d',{willReadFrequently:true});g=X;g.lineCap='round';g.lineJoin='round';
 tmp=new OffscreenCanvas(W,H);const n=new OffscreenCanvas(256,256),q=n.getContext('2d'),im=q.createImageData(256,256);let sd=12345;const mb=()=>{sd=sd+0x6D2B79F5|0;let z=Math.imul(sd^sd>>>15,1|sd);z=z+Math.imul(z^z>>>7,61|z)^z;return((z^z>>>14)>>>0)/4294967296};for(let i=0;i<65536;i++){const v=mb()*255;im.data.set([v,v,v,13],i*4)}q.putImageData(im,0,0);grain=n}
function draw(n){const t=n/30;g=X;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 // flou de mouvement seulement quand la caméra file
 const a=cam(t),b=cam(t+1/30),v=Math.hypot(b[0]-a[0],b[1]-a[1])*a[2],S=v>2600?1:v>260?5:v>90?3:1;
 if(S==1)world(t);else{const m=tmp.getContext('2d');for(let i=0;i<S;i++){g=X;world(t+(i/S)*.6/30);m.globalAlpha=1/(i+1);m.drawImage(cv,0,0)}X.drawImage(tmp,0,0)}
 g=X;g.fillStyle=(()=>{const q=g.createRadialGradient(540,900,700,540,960,1250);q.addColorStop(0,'rgba(10,8,40,0)');q.addColorStop(1,'rgba(10,8,40,.42)');return q})();g.fillRect(0,0,W,H);
 g.save();g.globalCompositeOperation='overlay';g.fillStyle=g.createPattern(grain,'repeat');g.translate(rnd(n)*256-256,rnd(n+7)*256-256);g.fillRect(0,0,W+256,H+256);g.restore();
 overlay(t);caps(t);return 1}
