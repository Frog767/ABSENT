const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const original=countyInfectedWear,raw=JSON.stringify(g),seedBefore=seed
 for(let variant=0;variant<4;variant++){
  const tone=[0x734438,0x444b3d,0x4d5155,0x71604d][variant]
  countyInfectedWear=()=>false;const old=costume(tone,false,true,variant,false),farOld=costume(tone,false,true,variant,true),heroOld=costume(paint[g.coat],true,false,0,false)
  countyInfectedWear=original;const modern=costume(tone,false,true,variant,false),far=costume(tone,false,true,variant,true),hero=costume(paint[g.coat],true,false,0,false)
  if(old.points.length-modern.points.length!==56||old.indices.length-modern.indices.length!==360||modern.points.some(p=>p.some(n=>!Number.isFinite(n)))||modern.indices.some(i=>i<0||i>=modern.points.length))throw Error('Actual mesh count '+variant)
  if(JSON.stringify(far.points)!==JSON.stringify(farOld.points)||JSON.stringify(far.indices)!==JSON.stringify(farOld.indices)||JSON.stringify(hero.points)!==JSON.stringify(heroOld.points)||JSON.stringify(hero.indices)!==JSON.stringify(heroOld.indices))throw Error('Far / hero changed')
  const again=costume(tone,false,true,variant,false);if(JSON.stringify(again.points)!==JSON.stringify(modern.points)||JSON.stringify(again.indices)!==JSON.stringify(modern.indices))throw Error('Nondeterministic cloth')
 }
 if(JSON.stringify(g)!==raw||seed!==seedBefore||!person.toString().includes('countyInfectedWear(walker,far)'))throw Error('Visual state or mode cache')
 create(true);start(true);if(countyInfectedWear(true,false))throw Error('Legacy wear leaked')
 console.log('Worn Threads: four actual infected mesh reductions, finite topology, deterministic palette, exact far/hero/legacy and cache mode passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
