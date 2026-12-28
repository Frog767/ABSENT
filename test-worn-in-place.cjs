const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const surfaces=sites.map(([x,z,n])=>townInteriorSurface(n))
 if(new Set(surfaces.map(s=>s.floor)).size!==4||surfaces[0].floor!==MAT.wornTile||surfaces[3].floor!==MAT.wornConcrete)throw Error('Town floors not distinct')
 create(true,true);start(true,true)
 const prior=seed,raw=JSON.stringify(g.free),calls=[]
 for(const [x,z,n] of sites){
  const rows=[];townInteriorFinish(x,z,n,(...args)=>rows.push(args))
  if(rows.length!==9||rows.slice(0,2).some(r=>r[2]!==2.501||r[7]!==0))throw Error('Incorrect matte cap')
  if(rows.slice(4).some(r=>r[2]>.225||r[5]>.008))throw Error('Raised obstruction at entrance')
  if(rows.some(r=>!r.every(Number.isFinite)))throw Error('Nonfinite geometry')
  calls.push(...rows)
 }
 if(seed!==prior||JSON.stringify(g.free)!==raw)throw Error('Visual finish mutated procedural world or save')
 if(!clear(-8,-4.9)||!clear(-8,-6.9))throw Error('Existing diner entrance became blocked')
 console.log('Worn in Place: four original material palettes, 36 bounded static finish pieces, matte top, low mat, unchanged RNG, save and entrance collision.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
