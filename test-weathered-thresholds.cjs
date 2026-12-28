const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);let old=v,oldSeed=seed;cursor=-1
 const detail=countyBarrierDetail,mesh=(x,z,axis,h,wear,kind)=>{v=[];detail(x,z,axis,h,wear,kind);return v.slice()}
 for(const [axis,h,kind] of [['x',2.13,'door'],['z',2.13,'door'],['z',1.77,'hatch'],['z',2.32,'hatch']]){
  let previous=0;for(const wear of [0,1,2]){
   const m=mesh(10,20,axis,h,wear,kind);if(m.length<3000||m.length>4800||m.length<=previous||m.some(n=>!Number.isFinite(n)))throw Error('Unbounded or missing damage mesh '+m.length)
   if(JSON.stringify(m)!==JSON.stringify(mesh(10,20,axis,h,wear,kind)))throw Error('Nonpersistent art')
   let faces=new Set();for(let i=0;i<m.length;i+=6){const u=axis==='x'?m[i]-10:m[i+1]-20,n=axis==='x'?m[i+1]-20:m[i]-10;if(Math.abs(u)>.77||Math.abs(n)>.13||m[i+2]<.24||m[i+2]>h+.001)throw Error('Art overhangs leaf or opening');faces.add(Math.sign(n))}
   if(faces.size!==2)throw Error('Both faces not shown')
   previous=m.length
  }
 }
 const hard=r=>{let out=[];v=[];drawCountyRoom(r,(...p)=>out.push(p));return out}
 for(const site of [1,6,8]){const r=countyRoomAt(site);for(const state of [{closed:true,wear:0},{closed:true,wear:2},{closed:false,wear:2},{closed:false,wear:3}]){
  (g.free.countyDoors??={})[site]=state;if(countyHatchPoint(r))(g.free.countyHatches??={})[site]={open:false,wear:2}
  countyBarrierDetail=()=>{};const before=hard(r);countyBarrierDetail=detail;const after=hard(r)
  if(JSON.stringify(before)!==JSON.stringify(after)||!after.length)throw Error('Existing physical collision changed')
 }}
 if(seed!==oldSeed||Object.keys(g.free.countyInteriors||{}).length)throw Error('Art mutated world RNG or stock')
 v=old
 console.log('Weathered Thresholds: deterministic bounded bilateral hardware and saved wear, actual original collision callback and no loot or RNG changes passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
