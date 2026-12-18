// Conserver le groupe hand de l'avant-bras, sa taille et la montre.
function construireMainYass(T, hand, side, skin) {
  function joint(parent,x,y,z) {
    var g=new T.Group();
    g.position.set(x,y,z);
    g.rotation.order='ZXY';
    parent.add(g);
    return g;
  }
  // Sections en mm, le long de -Y. Paume vers +Z.
  function forme(parent,n,rings) {
    var v=[],f=[];
    rings.forEach(function(r,i){
      for(var j=0;j<n;j++){
        var a=2*Math.PI*j/n, b=i*n+j, c=i*n+(j+1)%n;
        v.push(((r[3]||0)+r[1]*Math.cos(a))*.001,-r[0]*.001,
               ((r[4]||0)+r[2]*Math.sin(a))*.001);
        if(i) f.push(b-n,c-n,b,b,c-n,c);
      }
    });
    var g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));
    g.setIndex(f);
    g.computeVertexNormals();
    parent.add(new T.Mesh(g,skin));
  }
  forme(hand,20,[[-13,0,0],[-8,24,17],[3,27,18],[21,33,17],[40,36,14],[55,36,12],[63,33,10],[68,24,7],[70,0,0]]);
  var doigts=[], pouce;
  function chaine(x,y,z,lengths,r) {
    var parent=joint(hand,x*side*.001,-y*.001,z*.001), joints=[];
    lengths.forEach(function(l,i){
      joints.push(parent);
      var d=r*(1-.09*i), h=i===2?l-d*.78:l;
      forme(parent,10,[[-d*.8,0,0],[-d*.48,d*.83,d*.81],[0,d,d],
        [h*.48,d*.94,d*.92],[h,d*.91,d*.95],[h+d*.54,d*.7,d*.65],[h+d*.83,0,0]]);
      parent=joint(parent,0,-l*.001,0);
    });
    return joints;
  }
  doigts.push(chaine(-26,61,0,[31,20,16],9.2),chaine(-8,63,0,[34,22,17],9.4),
              chaine(10,62,0,[31,21,16],8.9),chaine(26,56,1,[25,16,14],7.8));
  pouce=chaine(-15,8,7,[31,22,18],13);
  function pose(nom) {
    var angles={
      ouverte:[5,9,5,-45,-18,8],appui:[6,0,0,-51,0,9],
      poing:[84,101,68,-7,46,0],haltere:[45,80,74,-12,46,0]
    }[nom];
    if(!angles) throw Error('Pose de main inconnue');
    var deg=Math.PI/180;
    doigts.forEach(function(d,i){
      d.forEach(function(g,j){
        g.rotation.set(-angles[j]*deg,0,j?0:side*(i-1.5)*angles[5]*deg);
      });
    });
    pouce[0].position.z=nom==="appui"?.003:.007;
    var ferme=angles[5]===0;
    pouce[0].rotation.set(-Math.abs(angles[4])*deg,0,side*angles[3]*deg);
    pouce[1].rotation.set(0,0,side*(ferme?42:15)*deg);
    pouce[2].rotation.set((ferme?24:-5)*deg,0,side*(ferme?20:8)*deg);
  }
  pose('ouverte');
  return {doigts:doigts,pouce:pouce,pose:pose,prise:new T.Vector3(0,-.055,.026)};
}
