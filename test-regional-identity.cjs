const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);let counts=[]
 for(let site=1;site<=8;site++){
  const r=countyRoomAt(site),old=v;cursor=-1;v=[];countyIdentity(r,true,true)
  const local=v.length;if(!local||v.some(n=>!Number.isFinite(n)))throw Error('Invalid regional room detail '+site)
  v=[];countyIdentity(r,false,false);if(v.length<=local)throw Error('Exterior facade missing '+site)
  counts.push(local);v=old
 }
 if(new Set(counts).size<4)throw Error('Regional identities too similar')
 if(Object.keys(g.free.countyInteriors||{}).length)throw Error('Decorative prop created resources')
 console.log('Regional Identity: eight finite local original detail meshes and exterior facade, no actual loot stock creation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
