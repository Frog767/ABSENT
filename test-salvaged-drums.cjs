const fs=require('fs'),assert=require('assert'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const source=JSON.parse(fs.readFileSync('tools/rain-collector/source-metadata.json','utf8')).Barrel_02,report=JSON.parse(fs.readFileSync('tools/rain-collector/rain-collector-report.json','utf8')).Barrel_02
assert.equal(source.license,'CC0-1.0');assert.equal(source.gltf.md5,report.sourceMD5);assert.equal(report.trianglesBefore,2688);assert.equal(report.trianglesAfter,420);assert.ok(report.maxRelativeError<.02)
const test=String.raw`{
 create(true,true);start(true,true);g.p=[-8,-8.4];quality=1;const b=g.free;b.filter=true;b.filterUsed=0;const prev=v,raw=JSON.stringify(g),oldSeed=seed,m=ABSENTRainCollector.Barrel_02
 if(m.f.length!==420||m.v.length!==357||!m.f.every(f=>f.slice(0,3).every(i=>Number.isInteger(i)&&i>=0&&i<m.v.length)))throw Error('Asset geometry invalid')
 v=[];if(!rainCollectorModel(-10.15,-4.59,.35,.94)||v.length!==420*18)throw Error('Exact near full model draw')
 const mesh=v.slice(),cached=[...rainCollectorFitCache.values()][0]
 for(let i=0;i<mesh.length;i+=6)if(!Number.isFinite(mesh[i])||Math.abs(mesh[i]+10.15)>.35*1.03+1e-5||Math.abs(mesh[i+1]+4.59)>.35*1.03+1e-5||mesh[i+2]<.12-1e-6||mesh[i+2]>1.10+1e-6)throw Error('Model escaped original drum bounds')
 v=[];rainCollectorModel(-10.15,-4.59,.35,.94);if(JSON.stringify(v)!==JSON.stringify(mesh)||[...rainCollectorFitCache.values()][0]!==cached)throw Error('Cached exact geometry mismatch')
 quality=.65;v=[];if(rainCollectorModel(-10.15,-4.59,.35,.94)||v.length)throw Error('Reduced model draw leaked')
 dinerRainCollectorArt(b);const reduced=v.slice();quality=1;g.p=[25,25];v=[];if(rainCollectorModel(-10.15,-4.59,.35,.94)||v.length)throw Error('Far model leaked');dinerRainCollectorArt(b);if(JSON.stringify(v)!==JSON.stringify(reduced))throw Error('Original fallback not identical')
 g.p=[-8,-8.4];v=[];dinerRainCollectorArt(b);const installed=v.slice();b.filterUsed=12;v=[];dinerRainCollectorArt(b);if(v.length<=installed.length)throw Error('Real filter wear lost');b.filterUsed=0;b.rainCatchment=true;v=[];dinerRainCollectorArt(b);const expanded=v.slice();if(expanded.length<=installed.length||expanded.length>26000||rainCollectorFitCache.size>4)throw Error('Actual expansion budget')
 b.rainCatchment=false;delete b.rainCatchment;if(JSON.stringify(g)!==raw||seed!==oldSeed)throw Error('Art mutated real state');v=prev
 console.log('Salvaged Drums: verified source mesh, exact fitted full bounds/cache, unchanged reduced/far fallback, actual filter/expansion, bounded art and no gameplay state passed.',{installed:installed.length,expanded:expanded.length,reduced:reduced.length})
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
