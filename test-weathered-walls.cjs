const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,old=v,hold=cursor,oldSeed=seed;cursor=-1
 const meshFor=(r,cut,reveal)=>{v=[];countyFacadeTrim(r,cut,reveal);if(v.length<1200||v.length>15000||v.some(q=>!Number.isFinite(q)))throw Error('Facade mesh budget '+r.site+' '+v.length);for(let i=0;i<v.length;i+=6){if(Math.abs(v[i]-r.x)>2.8||Math.abs(v[i+1]-r.z)>4.75||v[i+2]<.23||v[i+2]>3.4)throw Error('Facade geometry escaped actual shallow shell')}return v.slice()}
 const variants=[]
 for(let site=1;site<=8;site++){
  const r=countyRoomAt(site),a=meshFor(r,!r.roofed,false),c=meshFor(r,!r.roofed,false)
  if(JSON.stringify(a)!==JSON.stringify(c))throw Error('Nondeterministic weathering')
  variants.push(JSON.stringify(a.map((q,i)=>i%6===0?Math.round((q-r.x)*1000):i%6===1?Math.round((q-r.z)*1000):q)))
  const profile=countyFacadeProfile(r,true,true);if(profile.roof||profile.right!==.54||profile.back!==.72)throw Error('Cutaway roof/reveal mismatch')
  meshFor(r,true,true)
 }
 if(new Set(variants).size!==8||seed!==oldSeed)throw Error('Facade material/shape repetition or RNG mutation')
 const damaged=countyRoomAt(3),before=meshFor(damaged,true,false);(b.countyRoofs??={})[3]=true
 const patched=countyRoomAt(3),after=meshFor(patched,false,false);if(!countyFacadeProfile(patched,false,false).roof||after.length<=before.length)throw Error('Actual repaired roof did not gain gutter')
 if(Object.keys(b.countyWater||{}).length||Object.keys(b.countyInteriors||{}).length)throw Error('Facade created stock')
 v=old;cursor=hold
 console.log('Weathered Walls: eight distinct deterministic material and facade meshes within existing shell budget, actual cutaway, damaged/repaired roof, no water, loot or RNG changes passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
