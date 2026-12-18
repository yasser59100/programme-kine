      // Dans anatUpdate, à la suite des segments de chaque bras. Prévoir 23 os.
      var scale3 = P(LEN.shX/.17,LEN.shY/.52,.98);
      var sc3 = P(k*.018,1.401,.036), ac3 = P(k*.154,1.416,-.037);
      var sg3 = k>0?17:18, cl3 = sg3+2;
      // Conserver le centre huméral commun avec le bras.
      anchor(sg3,S,world(am.sh),rot(am.gird),scale3);
      var pivot3 = world(am.gird);
      var tip3 = ac3.clone().applyMatrix4(bones[sg3].matrix);
      var src3 = ac3.clone().sub(sc3), dst3 = tip3.sub(pivot3);
      var q3 = rot(am.gird);
      var fix3 = new T.Quaternion().setFromUnitVectors(src3.clone().normalize().applyQuaternion(q3),dst3.clone().normalize());
      anchor(cl3,sc3,pivot3,fix3.multiply(q3),dst3.length()/src3.length());
      // Substituts de test en attendant la colonne segmentée.
      anchor(21,pelv,world(R.pelvis),rot(R.pelvis).slerp(rot(R.spine),.5),scale3);
      anchor(22,pelv,world(R.pelvis),rot(R.spine),scale3);
