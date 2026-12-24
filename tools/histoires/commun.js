const V_VOISIN={hair:'#b9b3b0',haL:'#dcd8d4',brd:'#8f8987',tee:'#ffc95e',teD:'#e09a3a',K:'#ffc95e',pan:'#6d5a4c',paD:'#4d3f37',paL:'#8a7463',nob:1,skin:'#f0bd94',skD:'#cf9068',skL:'#ffd9b5'};
const V_KINE={hair:'#7a3f26',haL:'#a8623e',tee:'#5fd6b8',teD:'#36a58d',K:'#ffffff',pan:'#f4f2ee',paD:'#c9c8d2',paL:'#ffffff',nob:1,pony:1,skin:'#c98a5e',skD:'#a56a42',skL:'#e2ab7c'};
const flat=()=>0;
function gait(x0,d,S,w,gy=flat){const x=x0+d,F=walkFeet(d+S*.5,S).map(q=>[q[0]+x0-S*.5,q[1],q[2]]),ph=(d/S+.5)*P,s=stand(x),sw=Math.cos(ph)*(.3+S/1700)*w,h0=-(27+Math.sqrt(355*355-S*S*.25))+4;
 const g0=gy(x),o={...s,hy:lp(-383,h0,w)-6*w*Math.cos(2*ph+.6)*-1+g0,a:.03+.05*w,ha:-.03*w+.02*Math.sin(2*ph)*w};const L=k=>lp(k?s.fx2:s.fx1,F[k][0],w);
 o.fx1=L(0);o.fy1=lp(-27,F[0][1],w)+gy(o.fx1);o.fa1=F[0][2]*w;o.fx2=L(1);o.fy2=lp(-27,F[1][1],w)+gy(o.fx2);o.fa2=F[1][2]*w;const sl=Math.atan2(gy(x+60)-gy(x-60),120);o.fa1+=sl;o.fa2+=sl;o.hy+=Math.abs(sl)*40;o.a-=sl*.25;
 const sx=x+16,sy=o.hy-210;o.xn=sx-6-Math.sin(sw)*235;o.yn=sy+232*Math.cos(sw)+5-18*Math.max(0,-sw);o.xf=sx+34+Math.sin(sw)*235;o.yf=sy+232*Math.cos(sw)-18*Math.max(0,sw);return o}
function move(t,m,gy){const D=m.x1-m.x0,d=trap(t,m.a,m.b,D,m.r||.4),S=m.S||205,e=Math.min(cl(d/(S*.6)),cl((D-d)/(S*.6)));return gait(m.x0,d,S,e*e*(3-2*e),gy)}
const shift=(p,dy)=>({...p,hy:p.hy+dy,fy1:p.fy1+dy,fy2:p.fy2+dy,yn:p.yn+dy,yf:p.yf+dy});
function flip(x,k,fn){g.save();g.translate(x,0);g.scale(k,1);g.translate(-x,0);fn();g.restore()}
// ---- chien ----
function dog(x,y,d,t,o={}){const {w=1,happy=1,leash=0,ha=0,rear=0,tint=0}=o;g.save();g.translate(x,y);
 const S=112,F=walkFeet(d+S*.5,S),c1='#fff4e4',c2='#e9d3bd',br='#c8753a',bd='#a35a28';const bob=4*Math.sin(d/S*2*P)*w+2*Math.sin(t*6)*(1-w);
 g.save();g.translate(-70,-60);g.rotate(-rear);g.translate(70,60);const by=-128+bob;
 const leg=(ax,k,far)=>{let fx=lp(ax,F[k][0]-d+S*.5-S*.5+ax,w),fy=lp(-10,F[k][1]*.6+6,w);if(rear&&ax>0){fx=ax+36+10*Math.sin(t*16+k*2);fy=-70+12*Math.sin(t*16+k*3)}const q=ik(ax,by+22,fx,fy-6,62,60,ax>0?1:-1);cap(ax,by+18,far?22:25,q[0],q[1],14,far?c2:(ax<0?br:c1));cap(q[0],q[1],14,q[2],q[3],12,far?c2:c1);ov(q[2]+7,q[3]+5,18,11,far?c2:c1)};
 leg(-62,1,1);leg(66,0,1);
 // queue
 const wg=Math.sin(t*17)*.45*happy;g.save();g.translate(-104,by-18);g.rotate(-.5+wg);g.lineCap='round';st(br,'M0 0C-26-18-40-52-28-92',21);st(c1,'M-34-62C-34-72-32-84-28-92',17);g.restore();
 cap(-70,by,46,62,by-6,51,c1);sh(br,`M-114 ${by-6}C-112 ${by-60}-40 ${by-58} 0 ${by-52}C24 ${by-44} 20 ${by-6}-10 ${by-2}C-44 ${by+6}-60 ${by+34}-88 ${by+38}C-108 ${by+30}-116 ${by+12}-114 ${by-6}Z`);cap(-50,by+34,10,50,by+34,12,al(c2,.8));
 leg(-74,0,0);leg(54,1,0);
 // tête
 g.save();g.translate(96,by-50);g.rotate(ha+.03*Math.sin(t*3));cap(-26,34,38,10,-6,36,c1);rc(-46,18,64,17,'#36c5a5',8);ov(-8,38,10,10,'#ffd15c');
 ov(20,-34,56,52,c1);sh(br,'M-34-38C-34-84 16-94 40-82C44-62 40-30 22-16C-8-10-34-16-34-38Z');sh(c1,'M34-86C46-84 56-70 52-40L38-36C40-56 40-72 34-86Z');
 cap(56,-18,27,86,-14,21,c1);ov(104,-24,13,11,'#2a1a1a');ov(100,-28,4,3,'#fff');
 const mo=happy>.5?.6+.4*Math.abs(Math.sin(t*8)):0;if(mo){sh('#7a2c2c','M58 4C72 14 88 12 96 0C94 20 66 24 58 4Z');sh('#ff8a8a',`M70 9C70 ${20+12*mo} 88 ${22+12*mo} 88 6Z`)}else st('#6b3a2a','M62 4C74 10 86 8 96 0',5);
 const b=blinkDog(t);b?ov(36,-40,8,2.5,'#2a1a1a'):(ov(36,-42,8.5,11,'#2a1a1a'),ov(39,-46,3,3.6,'#fff'));
 const er=.12*Math.sin(d/S*2*P+1)*w+.08*Math.sin(t*5);g.save();g.translate(-14,-66);g.rotate(er);sh(bd,'M-8-4C-40 0-50 48-32 74C-12 84 10 50 14 10C14-4 4-8-8-4Z');g.restore();
 if(leash){g.lineCap='round';st('#36c5a5',`M84 4C70 60 ${40+8*Math.sin(t*5)} 74 34 40C30 6 74-2 90 4`,9)}
 g.restore();g.restore();g.restore()}
const blinkDog=t=>(t%2.7)<.1;
function lead(x0,y0,x1,y1){const m=(x0+x1)/2;st('#36c5a5',`M${x0} ${y0}Q${m} ${Math.max(y0,y1)+46} ${x1} ${y1}`,7)}
// ---- décor extérieur ----
function tree(x,y,s,t,c=['#3f9f78','#57b98a','#7ad09c'],k=0){g.save();g.translate(x,y);g.scale(s,s);rc(-16,-300,32,300,'#7a4a3c',8);rc(4,-300,12,300,'#5d3540',6);const w=8*Math.sin(t*1.1+x);ov(-70+w,-350,120,110,c[0]);ov(80+w,-370,125,118,c[0]);ov(w,-460,150,130,c[1]);ov(-40+w,-490,80,64,c[2]);ov(-90+w,-380,56,44,al(c[2],.7));g.restore()}
function bush(x,y,s,c='#3f9f78',c2='#57b98a'){ov(x-50*s,y-28*s,56*s,46*s,c);ov(x+50*s,y-30*s,60*s,48*s,c);ov(x,y-50*s,64*s,58*s,c2)}
function lamp(x,y,on){rc(x-7,y-560,14,560,'#2f3358',5);rc(x-20,y-26,40,26,'#2f3358',6);rc(x-7,y-566,86,12,'#2f3358',6);sh('#2f3358',`M${x+46} ${y-556}L${x+104} ${y-556}L${x+92} ${y-582}L${x+58} ${y-582}Z`);ov(x+75,y-550,24,11,on>.3?'#ffeab0':'#e8e4da')}
function lampL(x,y,on){if(on>.02){glow(x+75,y-540,330,'#ffc56e',.5*on);g.save();g.globalCompositeOperation='screen';g.fillStyle=lin(0,y-545,0,y,al('#ffcf85',.3*on),al('#ffcf85',.04*on));g.beginPath();g.moveTo(x+55,y-545);g.lineTo(x+95,y-545);g.lineTo(x+240,y);g.lineTo(x-90,y);g.fill();g.restore()}}
function facade(i,x,w,h,night,shop){const col=['#f2b58f','#8fa8dd','#f5dca6','#d98f86','#9fcfc0','#c7a6d6'][i%6],dk=['#d3906c','#6d86c0','#d8b777','#b86c68','#74ab9b','#a280b5'][i%6];rc(x,-h,w,h,col);rc(x,-h,34,h,al(dk,.5));rc(x-12,-h-24,w+24,30,dk,6);
 const n=Math.max(2,Math.floor(w/150)),m=Math.floor((h-330)/190);for(let a=0;a<n;a++)for(let b=0;b<m;b++){const wx=x+(w/n)*(a+.5)-42,wy=-h+60+b*190,lit=rnd(i*31+a*7+b*3)<.62;rc(wx-9,wy-9,102,136,'#fff6e8',8);rc(wx,wy,84,118,lit?mixc('#7fb4d8','#ffd98a',night):mixc('#8fc3e2','#3c4478',night),4);rc(wx+39,wy,6,118,'#fff6e8');rc(wx-16,wy+127,116,14,dk,5);if(rnd(i*5+a+b)>.6)for(let q=0;q<4;q++)ov(wx+10+q*21,wy+120,14,12,q%2?'#ff8a6b':'#57b98a')}
 if(shop){rc(x+30,-270,w-60,270,'#4a3a68',10);rc(x+48,-240,w-96,170,mixc('#a9dcec','#ffd98a',night),6);for(let q=0;q<Math.floor((w-40)/60);q++)sh(q%2?'#fff6e8':shop,`M${x+20+q*60}-330L${x+80+q*60}-330L${x+80+q*60}-262A30 26 0 0 1 ${x+20+q*60}-262Z`)}
 else{rc(x+w/2-62,-250,124,250,dk,10);rc(x+w/2-48,-236,96,236,'#4a3a68',8);ov(x+w/2+30,-120,7,7,'#ffd98a')}}
const PAL=[]; // [t, haut, milieu, bas, teinte, nuit]
function pal(t){let i=0;while(i<PAL.length-2&&t>=PAL[i+1][0])i++;const a=PAL[i],b=PAL[i+1],k=E(t,a[0],b[0]);return{s:[mixc(a[1],b[1],k),mixc(a[2],b[2],k),mixc(a[3],b[3],k)],m:mixc(a[4],b[4],k),n:lp(a[5],b[5],k)}}
function starsBg(sa,cx,cy,z,t){if(sa>.02)for(let i=0;i<170;i++){const x=(rnd(i)*1500-cx*.04*z+90000)%1500-200,y=((rnd(i+500)*2600-(cy+2900)*.35)%2600+2600)%2600-300;const q=(.4+.6*Math.abs(Math.sin(t*1.3+i)))*sa,r=1.2+2.6*rnd(i+90);ov(x,y,r,r,al('#ffffff',q))}}
function cloud(x,y,s,a=.8){g.save();g.globalAlpha*=a;ov(x,y,130*s,34*s,'#fff');ov(x-40*s,y-24*s,54*s,40*s,'#fff');ov(x+36*s,y-32*s,66*s,50*s,'#fff');g.restore()}
function para(f,cx,fn){g.save();g.translate(cx*(1-f),0);fn(cx*f);g.restore()}
function city(cx,f,base,c,n,h=360){para(f,cx,q=>{const a=Math.floor((q-1700)/120),b=Math.ceil((q+1700)/120);for(let i=a;i<b;i++){const H=h*(.35+.65*rnd(i+77));rc(i*120,base-H,114,H+80,c);for(let j=0;j<8;j++)if(rnd(i*9+j)>.45)rc(i*120+18+(j%3)*30,base-H+20+(j/3|0)*38,15,20,al('#ffd98a',.15+.75*n))}})}
function hills(cx,f,base,c,h=200,k=.0021){para(f,cx,q=>{g.beginPath();g.moveTo(q-2600,base+400);for(let x=q-2600;x<=q+2600;x+=50)g.lineTo(x,base-h*(.5+.5*Math.sin(x*k)*Math.cos(x*k*.43+1)));g.lineTo(q+2600,base+400);g.fillStyle=c;g.fill()})}
function confetti(t,a,x,y){const u=t-a;if(u<0||u>3)return;for(let i=0;i<90;i++){const an=-P/2+(rnd(i)-.5)*2.1,v=700+900*rnd(i+9),px=x+Math.cos(an)*v*u*.62,py=y+Math.sin(an)*v*u+900*u*u*.75;g.save();g.translate(px,py);g.rotate(u*6*(rnd(i+3)-.5)+i);g.globalAlpha=cl(3-u);rc(-9,-6*Math.abs(Math.cos(u*7+i)),18,12*Math.abs(Math.cos(u*7+i))+1,['#ffd15c','#ff6b52','#6fe0c6','#8fa4e8','#fff'][i%5],3);g.restore()}}
const lab=(t,s,x,y,z,a,b,bg,c,r=0)=>pill(s,x,y,z,bg,c,spring(t,a)*(1-E(t,b,b+.18)),r);
const MINT='#6fe0c6',GOLD='#ffd15c',RED='#ff5a45',NAVY='#12204a',BRUN='#2a1a00';
function titre(t,b,s1,s2,y=330){const o=1-E(t,b-.23,b);if(o<=0)return;g.save();g.globalAlpha=o;g.translate(540,y-60*(1-o));const k=1+.02*Math.sin(t*3);g.scale(k,k);tx(s1,0,0,170,'#fff',{max:960,s:34,r:-.03});g.restore();g.save();g.globalAlpha=o;pill(s2,540,y+175,70,GOLD,BRUN,1+.03*Math.sin(t*3+1),-.03);g.restore()}
function fin(t,s){const e=E(t,END-1.7,END-1.2);if(e>0){g.globalAlpha=e;tx(s,540,430-30*(1-e),112,'#fff',{max:940,s:26,sc:'#23305f'});g.globalAlpha=1}}
function skyBase(t){const p=pal(t);g.fillStyle=lin(0,0,0,1500,...p.s);g.fillRect(0,0,W,H);return p}
