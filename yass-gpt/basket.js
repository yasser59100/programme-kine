// À placer dans la portée de shoePart, avant la création des jambes.
function construireBasketYass(T, ankle, toe, side, M) {
  // Profils transversaux en mm : z, demi-largeur, haut de la tige, bas de semelle.
  var sections = [
    [-87,0,-42,-81],[-84,21,-20,-87],[-74,37,0,-90],[-56,47,8,-90],
    [-33,49,5,-90],[-10,47,1,-87],[15,45,2,-84],[35,45,3,-84],
    [55,48,-4,-87],[75,52,-15,-90],[95,55,-27,-90],[105,56,-32,-90],
    [115,56,-36,-90],[125,56,-39,-90],[135,55,-41,-90],[153,52,-43,-89],
    [172,44,-46,-86],[185,32,-49,-82],[193,19,-54,-77],[197,0,-61,-70]
  ];
  var layers = [M.sole,M.shoes,M.trim].map(function(){return {p:[],f:[]};});
  function loft(layer,rows) {
    var n=rows[0].length, base=layer.p.length/3;
    rows.forEach(function(row,i){
      row.forEach(function(v,j){
        layer.p.push(v[0]*.001,v[1]*.001,v[2]*.001);
        if(!i)return;
        var a=base+(i-1)*n+j,b=base+(i-1)*n+(j+1)%n;
        layer.f.push(a,b,a+n,b,b+n,a+n);
      });
    });
  }
  function surface(layer,fn) {
    loft(layers[layer],sections.map(function(s){
      var z=s[0], w=s[1], h=s[2], y=s[3];
      var shift=-side*Math.max(0,z-125)*.12;
      return fn(w,h,y,z).map(function(p){return [shift+p[0],p[1],z];});
    }));
  }
  surface(0,function(w,h,y,z){
    var top=Math.max(-65,y+14);
    return [[w,top-4],[w*.94,top],[-w*.94,top],[-w,top-4],[-w*.98,y+4],
            [-w*.86,y],[w*.86,y],[w*.98,y+4]];
  });
  surface(1,function(w,h,y){
    var b=Math.max(-67,y+12), ring=[];
    for(var j=0;j<=12;j++){
      var a=Math.PI*j/12;
      ring.push([.94*w*Math.cos(a),b+(h-b)*Math.pow(Math.sin(a),.72)]);
    }
    return ring;
  });
  surface(2,function(w,h,y){
    return [[w*.984,y+4],[-w*.984,y+4],[-w*.88,y-.05],[w*.88,y-.05]];
  });
  // Languette rembourrée et lacets croisés.
  loft(layers[1],[[16,0,14],[24,7,17],[36,10,23],[55,0,24],[75,-11,24],[95,-23,22],[105,-30,17]].map(function(s){
    var z=s[0],h=s[1],w=s[2];
    return [[w,h-6,z],[0,h,z],[-w,h-6,z],[-w,h-16,z],[w,h-16,z]];
  }));
  function cord(layer,p,q,r){
    var a=new T.Vector3().fromArray(p),b=new T.Vector3().fromArray(q);
    var d=b.clone().sub(a).normalize(),u=new T.Vector3(0,1,0);
    if(Math.abs(d.y)>.9)u.set(1,0,0);
    u.cross(d).normalize();
    var v=d.clone().cross(u);
    loft(layers[layer],[a,a,b,b].map(function(c,i){
      var row=[];
      for(var j=0;j<6;j++){
        var angle=j*Math.PI/3,k=i===0||i===3?0:r;
        row.push(c.clone().addScaledVector(u,k*Math.cos(angle)).addScaledVector(v,k*Math.sin(angle)).toArray());
      }
      return row;
    }));
  }
  [-1,1].forEach(function(s){
    for(var j=0;j<4;j++){
      var z=39+13*j,h=10-(z-36)*.55;
      var mid=[0,h-1+s, z+6];
      cord(2,[s*26,h-9,z],mid,2.05);
      cord(2,mid,[-s*26,h-16,z+12],2.05);
    }
    // Bande latérale, du talon à la base du laçage.
    loft(layers[2],[[-76,32,-29],[-55,43,-38],[-32,46,-45],[0,44,-50],[35,43,-54],[58,45,-50],[85,48,-42],[95,49,-40]].map(function(p){
      var z=p[0],x=p[1],y=p[2],w=z===95?1:5;
      var row=[[x+1,y+w],[x-7,y+w],[x-7,y-w],[x+2,y-w]].map(function(v){return [v[0]*s,v[1],z];}); return s<0?row.reverse():row;
    }));
  });
  // Bourrelet de cheville autour du bas de jambe.
  var collar=[];
  for(var k=0;k<=24;k++){
    var a=k*Math.PI/12,row=[];
    for(var b=0;b<8;b++){
      var angle=b*Math.PI/4;
      row.push([(37+5*Math.cos(angle))*Math.cos(a),
                3+6*Math.sin(angle)-3*Math.sin(a),(41+5*Math.cos(angle))*Math.sin(a)-17]);
    }
    collar.push(row);
  }
  loft(layers[0],collar);
  var stem=25+6*side, tip=25-6*side;
  var center=[46*side,-51,stem];
  cord(1,[46*side,-61,stem],[46*side,-41,stem],2);
  cord(1,center,[46*side,-42,tip],2);
  cord(1,center,[46*side,-60,tip],2);
  return layers.map(function(l,i){
    var g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(l.p,3));
    g.setIndex(l.f);
    return shoePart(g,[1,1,1],[0,0,0],[M.sole,M.shoes,M.trim][i],ankle,toe);
  });
}
