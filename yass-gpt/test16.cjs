const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm');
const f=vm.runInNewContext(fs.readFileSync('intensites16.js','utf8')+';kineLumierePhase');
const defs=JSON.parse(fs.readFileSync(process.argv[2]||'ex16.json','utf8'));
let count=0,poses=0;const hist={};
for(const [n,d] of Object.entries(defs)){
 const steps=d.steps?.length?d.steps:Object.keys(d.poses).map(pose=>({pose,kind:'hold'}));
 count+=d.steps?.length||0;poses+=steps.length;
 for(const s of steps){
 const v=f(n,d,s,false); assert.ok(v>=0&&v<=1,n);assert.equal(f(n,d,s,true),1);
 hist[v]=(hist[v]||0)+1;
 }
 assert.equal(f(n,d,{kind:'rest'}),.24)
}
for(const n of ['Nordic curl assisté','Excentrique mollet sur marche','Descente de marche sur le côté']){
 assert.ok(defs[n]);assert.ok(f(n,defs[n],{kind:'down'})>f(n,defs[n],{kind:'up'}))
}
assert.equal(f('Réception de saut stabilisée',{}, {pose:'land',kind:'down'}),1)
assert.equal(f('Plank — gainage avant-bras',{}, {pose:'hold',kind:'hold'}),.95)
console.log(Object.keys(defs).length,count,poses,hist)
