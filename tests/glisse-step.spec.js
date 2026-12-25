const { test, expect } = require("@playwright/test");

test("glissés et marche : appuis, franchissement et retour", async ({page}) => {
  await page.goto("index.html");
  await page.waitForFunction(() => window.KineGenouEx && window.KineAvatar && KineAvatar.supports("Fente arrière glissée"));
  const errors = await page.evaluate(() => {
    const errors = new Set();
    for (const [name, foot] of [["Fente latérale glissée","R"],["Fente arrière glissée","L"]]) {
      const d = KineAvatar._def(name), other = foot === "L" ? "R" : "L";
      if (d.floorTowel.follow !== foot) errors.add(name + " : serviette");
      for (const pose of Object.values(d.poses)) {
        if (!pose.glide || pose[foot].foot.at[1] !== 0) errors.add(name + " : glisse");
        if (JSON.stringify(pose[other].foot) !== JSON.stringify(d.poses.up[other].foot)) errors.add(name + " : appui");
      }
    }
    const jump = KineAvatar._def("Saut sur la marche");
    let time = 0, prev = jump.sampleJump(0), touched = false, firstDown = false;
    for (const st of jump.steps) {
      time += st.dur;
      if (Math.abs(jump.poses[st.pose].jumpAt-time)>1e-6) errors.add("tempo incohérent");
    }
    for (let ms=1;ms<=Math.round(time*1000);ms++) {
      const p=jump.sampleJump(ms/1000);
      for (const side of ["L","R"]) {
        const [,y,z]=p[side].foot.at;
        // Marche de 34 cm, centrée à 42 cm. Enveloppe de la semelle autour du métatarse.
        if (z+0.082>0.25 && z-0.21<0.59 && y<0.1799) errors.add("pied dans la marche");
        if (Math.abs(y-prev[side].foot.at[1])>0.003) errors.add("rupture verticale");
      }
      const l=p.L.foot.at[1], r=p.R.foot.at[1];
      if (Math.abs(l-.18)<1e-5 && Math.abs(r-.18)<1e-5) touched=true;
      if (touched && Math.abs(r)<1e-5 && l>.17) firstDown=true;
      prev=p;
    }
    if (!firstDown) errors.add("descente non alternée");
    for (const key of ["L","R","LA","RA","pelvis"]) {
      const a=jump.poses.floor[key], b=jump.poses.back[key];
      const round=(_,v)=>typeof v==="number"?Math.round(v*10000):v;
      if (JSON.stringify(a,round)!==JSON.stringify(b,round)) errors.add("retour "+key);
    }
    return [...errors];
  });
  expect(errors).toEqual([]);
});
