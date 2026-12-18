// Extrait de build() dans index.html. Utilise les variables locales du moteur Three.js.
    var head = group(spine, 0, 0.72, 0);
    
    // Visage vivant : yeux qui clignent, sourcils qui bougent, bouche qui suit la voix et qui sourit (animés dans frame())
    var FACE = { eyes: [], brows: [], open: 0, smile: 0.35, brow: 0, frown: 0, goal: { smile: 0.35, brow: 0, frown: 0 }, until: 0, blinkAt: 0, blink: 0 };
    [-1, 1].forEach(function (side) {
      var ear = ball(0.03, M.skin, head); ear.position.set(side * 0.112, 0, -0.005); ear.scale.set(0.45, 1, 0.8);
      var eye = ball(0.013, M.eyes, head); eye.position.set(side * 0.04, 0.018, 0.108); FACE.eyes.push(eye);
      var brow = mesh(new T.BoxGeometry(0.042, 0.009, 0.012), M.hair, head);
      brow.position.set(side * 0.041, 0.047, 0.11); brow.rotation.z = side * -0.12; brow.userData.side = side; FACE.brows.push(brow);
      mesh(new T.BoxGeometry(0.01, 0.06, 0.03), M.hair, head).position.set(side * 0.104, -0.002, 0.03);
    });
    var nose = ball(0.019, M.skin, head); nose.position.set(0, -0.008, 0.12); nose.scale.set(0.8, 1, 1.1);
    // Scalp coordinates: azimuth from forehead, elevation above ears.
    {
      const pi=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs;
      function smooth(a,b,t){const f=Math.max(0,Math.min(1,(t-a)/(b-a)));return f*f*(3-2*f)}
      function scalp(a,h){
        const az=abs(a),front=cos(a),x=sin(a)*cos(h),z=front*cos(h),y=sin(h);
        const line=.615-.068*smooth(.25,.91,az)-.57*smooth(.93,1.08,az)+.012*sin(a*8);
        const temple=1-smooth(1.34,1.88,az);
        const nape=smooth(2.04,2.88,az);
        const ear=.22*Math.exp(-((az-1.6)**2)/.085);
        const bottom=-.025+ear-.37*smooth(1.7,2.22,az)-.29*nape;
        const fade=smooth(bottom,bottom+.14+.26*temple+.47*nape,h);
        const hair=smooth(line-.035-.84*smooth(1.61,2.2,az),line+.018-.84*smooth(1.61,2.2,az),h)*fade;
        const cheek=-.253-.042*smooth(.08,.38,az)+.114*smooth(.38,1.05,az)+.225*smooth(1.05,1.28,az);
        const jaw=1.38-.12*smooth(-.15,-.65,h)+.4*smooth(-.75,-1.34,h);
        const beard=smooth(cheek+.023,cheek-.036,h)*smooth(jaw+.045,jaw-.05,az)
           *smooth(.013,-.367-.17*smooth(.63,1.28,az),h)*(.98-.29*smooth(.62,1.4,az));
        const density=Math.max(hair,beard);
        const wave=x+.21*z+.038*sin(9*z+2*x)+.024*sin(17*x-5*z);
        const flow=.62*sin(wave*38+3*z)+.27*sin(wave*83)+.18*sin(wave*127);
        const crest=smooth(.39,.91,y)*smooth(.34,.89,h)*(.98+.08*z-.16*x);
        const radius=.00017+(.0038+.010*crest)*hair+.0014*crest*flow+.0045*beard;
        const chin=smooth(-.21,-.74,h)*smooth(.36,.86,front)*smooth(-1.57,-1.23,h);
        const crown=smooth(.04,.81,y);
        const rear=smooth(.26,-.77,z);
        const sides=smooth(.07,.55,y);
        const width=.1104+radius+.012*smooth(-.04,.46,y)+.011*crown;
        const depth=.12+radius+rear*(.006+.012*smooth(-.58,.42,y))+.004*crown;
        const backSweep=.014*smooth(-.12,1,y)+.003*rear*smooth(-.52,.38,y);
        return {p:[width*x-.003*crest,(.1296+radius)*y+crest*.010+.003*sides*rear,depth*z+.006*crest+.011*chin-backSweep],density,crest,flow,wave,beard};
      }
      let seed=127;
      // Tapered locks following the curved surface, all in one mesh.
      const strands=[],tones=[],triangles=[];
      function lock(lon,start,length,width,height,tone,drift,phase){
        const root=strands.length/3,steps=17;
        for(let l=0;l<=steps;l++){
          const t=l/steps, p=start+t*length, bell=sin(pi*t);
          const mid=lon+drift*t+.044*sin(pi*t+phase)+.095*sin(2.6*p+.34);
          for(let k=0;k<=4;k++){
            const u=(k-2)*.5,b=mid+u*width*(.03+.97*bell**.55);
            const x=sin(b),y=cos(p)*cos(b),z=sin(p)*cos(b);
            const sample=scalp(Math.atan2(x,z),Math.asin(y));
            const offset=(height*(1-u*u)*bell**.65+.00065*bell)*smooth(.56,.97,sample.density)-.00044;
            strands.push(sample.p[0]+x*offset,sample.p[1]+y*offset,sample.p[2]+z*offset);
            const shade=tone*(.72+.35*bell+.17*(1-u*u));
            tones.push(.034*shade,.016*shade,.009*shade);
            const m=root+l*5+k;
            if(l&&k)triangles.push(m-6,m-1,m,m-6,m,m-5);
          }
        }
      }
      for(let j=0;j<4;j++)for(let i=0;i<18;i++){
        const lon=(i-8.5)*.117+(rand()-.5)*.056;
        const start=-1.52+.55*j+.16*rand();
        const length=Math.min(.74+.24*rand(),.99-start-.075*rand());
        const drift=-.08-.11*rand(),phase=rand()*2.2;
        lock(lon,start,length,.078+.025*rand(),.0025+.0038*rand(),.8+.65*rand(),drift,phase);
        for(let k=0;k<4;k++)lock(lon+.036*(k-1.5),start+.035,length*.96,.011+.009*rand(),.004+.0028*rand(),.72+1.35*rand(),drift,phase);
      }
      const locks=new T.BufferGeometry();
      locks.setAttribute('position',new T.Float32BufferAttribute(strands,3));
      locks.setAttribute('color',new T.Float32BufferAttribute(tones,3));
      locks.setIndex(triangles);locks.computeVertexNormals();
      mesh(locks,new T.MeshStandardMaterial({vertexColors:true,roughness:.72,side:T.DoubleSide}),head);
      const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
      const ctx=canvas.getContext('2d'),im=ctx.createImageData(1024,512);
      
      function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
      const angle=u=>(2*u-1)*pi,elev=v=>pi*(v-.5);
      for(let j=0;j<512;j++)for(let i=0;i<1024;i++){
        const {density:d,crest,flow,wave}=scalp(angle((i+.5)/1024),elev(1-(j+.5)/512));
        const grit=(rand()+rand()-1)*(16*d+105*d*(1-d));
        const strand=crest*(5*flow+3*sin(wave*338)+2*sin(wave*481));
        const k=(j*1024+i)*4;
        im.data[k]=176-134*d+grit+strand;im.data[k+1]=122-94*d+grit*.84+strand*.75;im.data[k+2]=82-61*d+grit*.62+strand*.57;im.data[k+3]=255;
      }
      ctx.putImageData(im,0,0);
      const tex=new T.CanvasTexture(canvas);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;tex.wrapS=T.RepeatWrapping;
      const nx=224,ny=136,geo=new T.PlaneGeometry(1,1,nx,ny),pos=geo.attributes.position;
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
        const v=1-j/ny;
        pos.setXYZ(j*(nx+1)+i,...scalp(angle(i/nx),elev(v)).p)
      }
      geo.computeVertexNormals();
      const no=geo.attributes.normal,tmp=new T.Vector3(),v2=new T.Vector3();
      for(let j=0;j<=ny;j++){
        const k=j*(nx+1);
        tmp.fromBufferAttribute(no,k).add(v2.fromBufferAttribute(no,k+nx)).normalize();
        for(const n of [k,k+nx])no.setXYZ(n,tmp.x,tmp.y,tmp.z)
      }
      mesh(geo,new T.MeshStandardMaterial({map:tex,roughness:.89}),head);
    }
    mesh(new T.BoxGeometry(0.05, 0.012, 0.012), M.hair, head).position.set(0, -0.036, 0.121);
    // bouche : intérieur sombre qui s'ouvre, lèvre du bas qui descend, coins qui remontent quand Yass sourit
    var mouth = group(head, 0, -0.054, 0.121);
    var inner = ball(0.012, M.mouth, mouth); inner.scale.set(1.25, 0.05, 0.4); inner.position.set(0, -0.003, 0.0015);
    var teeth = mesh(new T.BoxGeometry(0.015, 0.0035, 0.004), M.white, mouth); teeth.position.set(0, -0.0012, 0.004); teeth.visible = false;
    var lipU = mesh(new T.BoxGeometry(0.021, 0.0062, 0.011), M.lips, mouth); lipU.position.z = 0.003;
    var lipD = mesh(new T.BoxGeometry(0.019, 0.0058, 0.011), M.lips, mouth); lipD.position.set(0, -0.002, 0.003);
    var corners = [-1, 1].map(function (side) { var c = mesh(new T.BoxGeometry(0.009, 0.0055, 0.011), M.lips, mouth); c.position.set(side * 0.0135, 0, 0.0025); c.userData.side = side; return c; });
    FACE.teeth = teeth;
    FACE.inner = inner; FACE.lipU = lipU; FACE.lipD = lipD; FACE.corners = corners;

    
var oval; if(modern){
 head.scale.setScalar(1.055);
 M.pants.color.copy(lin('#192d48'));
 M.trim.color.copy(lin(AVATAR.print));
 rim.intensity=1.25;
 var warm=mat('#42281f'), chestnut=mat('#382119'), iris=mat('#794023'), dark=mat('#160f15');
 oval=function(parent,m,x,y,z,a,b,c,r=0){
 let o=ball(1,m,parent);o.position.set(x,y,z);o.scale.set(a,b,c);o.rotation.z=r;return o}
 head.children.filter(o=>o.material===M.hair&&o.geometry.type==='BoxGeometry').forEach(o=>o.visible=false)
 nose.scale.set(.68,.76,.76);
 mouth.scale.set(1.55,1.22,1);
 for(let i=0;i<2;i++){
 let k=i?1:-1,e=FACE.eyes[i],b=FACE.brows[i];
 b.visible=true;b.geometry=new T.SphereGeometry(1,24,12);b.scale.set(.023,.005,.006);
 e.material=M.eyes;
 const moustache=new T.CatmullRomCurve3([[0,-.033,.119],[.011,-.033,.119],[.022,-.035,.117],[.03,-.038,.114],[.036,-.041,.111]].map(([x,y,z])=>new T.Vector3(k*x,y,z)));
 mesh(new T.TubeGeometry(moustache,24,.0058,12,false),M.hair,head);

 oval(head,mat('#914933'),k*.118,0,.009,.005,.016,.007);
 }
}
