const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const before=JSON.stringify(g),initial=seed
 for(const thicket of [false,true])for(const a of [0,1.91,4.4]){
  cursor=-1;v=[];countyScrub(642,11,-.04,1.2,a,thicket);const mesh=v.slice()
  if(mesh.length!==(thicket?132:44)*18||mesh.some(n=>!Number.isFinite(n)))throw Error('Fixed mesh budget')
  const colors=new Set()
  for(let i=0;i<mesh.length;i+=6){
   if(Math.hypot(mesh[i]-642,mesh[i+1]-11)>.61||mesh[i+2]<-.04||mesh[i+2]>1.2||(Math.floor(mesh[i+3]/4)!==64||[mesh[i+3]-256,mesh[i+4],mesh[i+5]].some(c=>c<0||c>.55)))throw Error('Scrub footprint/color')
   colors.add(mesh.slice(i+3,i+6).join(','))
  }
  if(colors.size<12)throw Error('Flat foliage color')
  v=[];countyScrub(642,11,-.04,1.2,a,thicket);if(JSON.stringify(v)!==JSON.stringify(mesh))throw Error('Nondeterministic mesh')
 }
 if(seed!==initial||JSON.stringify(g)!==before)throw Error('Visual mesh altered RNG or state')
 const original=countyScrub,old=(x,z,y,s,a,t)=>importedProp(t?'bushThicket':'bushRound',x,z,y,s,a)
 for(const [i,j] of [[10,0],[-10,0],[1,0],[-2,3]]){
  let calls=[];countyScrub=(...q)=>{calls.push(q);original(...q)}
  const newer=buildCell(i,j);const actual=JSON.stringify(calls);calls=[]
  countyScrub=(...q)=>{calls.push(q);old(...q)}
  const prior=buildCell(i,j)
  if(!calls.length||JSON.stringify(calls)!==actual||JSON.stringify(newer.blocks)!==JSON.stringify(prior.blocks)||newer.model.n!==prior.model.n||seed!==initial)throw Error('Cell footprint/triangle/placement changed '+i+','+j)
 }
 countyScrub=original;create(true);start(true);countyScrub=()=>{throw Error('Legacy scrub changed')};buildCell(10,0);countyScrub=original
 console.log('Underbrush: actual County cell blocker and placement parity, fixed 44/132 triangles, deterministic folded geometry and unchanged legacy/RNG passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
