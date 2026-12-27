const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);let variants=[],old=v,oldSeed=seed;cursor=-1
 for(let site=1;site<=8;site++){
  const r=countyRoomAt(site);v=[];countyRoomFinish(r)
  if(v.length<600||v.length>4500||v.some(q=>!Number.isFinite(q)))throw Error('Invalid room finish mesh '+site+' '+v.length)
  for(let i=0;i<v.length;i+=6)if(Math.abs(v[i]-r.x)>2.45||Math.abs(v[i+1]-r.z)>4.35||v[i+2]<.24||v[i+2]>.261)throw Error('Finish protrudes into world or above floor')
  variants.push(JSON.stringify(v.map((q,i)=>i%6>=3?q:0)))
  const first=JSON.stringify(v);v=[];countyRoomFinish(r);if(first!==JSON.stringify(v))throw Error('Room finish changes on revisit')
 }
 if(new Set(variants).size!==8||seed!==oldSeed||Object.keys(g.free.countyInteriors||{}).length)throw Error('Room finish not unique or changed game state')
 v=old
 console.log('Lived-in Rooms: eight genuine original bounded floor meshes with actual materials, no collision, loot or RNG change passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
