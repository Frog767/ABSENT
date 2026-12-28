const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const raw=JSON.stringify(g),oldSeed=seed
 const get=day=>countySeasonTerrain(day),autumn=get(1),winter=get(90),spring=get(185),summer=get(275)
 if(!(spring.ground[1]>winter.ground[1]&&summer.ground[0]>spring.ground[0]&&autumn.leaf[0]>spring.leaf[0]))throw Error('Season contrast')
 let prev=null
 for(let d=1;d<=740;d++){
  const q=get(d),now=[...q.ground,...q.leaf];if(now.some(v=>!Number.isFinite(v)||v<.79||v>1.16))throw Error('Bounded color range')
  if(prev&&now.some((v,i)=>Math.abs(v-prev[i])>.02))throw Error('Abrupt calendar change '+d)
  prev=now
 }
 if(JSON.stringify(get(1))!==JSON.stringify(autumn)||JSON.stringify(g)!==raw||seed!==oldSeed)throw Error('Calendar visual changed game state')
 if(!ABSENTWorldShaders.fragment.includes('seasonGroundTone')||!ABSENTWorldShaders.fragment.includes('seasonLeafTone')||!ABSENTWorldShaders.fragment.includes('surfaceKind>63.5&&surfaceKind<64.5'))throw Error('No actual shader material guard')
 if(!countyGroundTransition())throw Error('County terrain disabled')
 create(true);start(true);if(countyGroundTransition()||neutralSeasonTerrain.ground.some(v=>v!==1)||neutralSeasonTerrain.leaf.some(v=>v!==1))throw Error('Legacy should be neutral')
 console.log('Seasonal Earth: bounded gradual calendar, deterministic tone, explicit outdoor material tags, legacy neutral and no game state/RNG changes passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
