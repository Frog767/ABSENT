const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const before=seed,counts=[],signatures=[]
 for(let i=0;i<4;i++){
  const pair=[]
  for(const far of [false,true]){
   const m=costume([0x734438,0x444b3d,0x4d5155,0x71604d][i],false,true,i,far)
   if(!m.points.length||m.points.length>2200||m.indices.length>14000||m.points.some(p=>p.length!==9||p.some(n=>!Number.isFinite(n)))||m.indices.some(j=>j<0||j>=m.points.length))throw Error('Invalid outfit mesh '+i+' '+far+' '+m.points.length)
   pair.push([m.points.length,m.indices.length]);signatures.push(JSON.stringify(m.points.slice(0,60)))
  }
  if(pair[1][0]>=pair[0][0])throw Error('Far mesh not reduced');counts.push(pair)
 }
 if(new Set(signatures).size!==8||seed!==before)throw Error('Outfits not distinct or changed RNG')
 const hero=costume(0xf4a24b,true,false,0,false),friendly=costume(0x8a7557,false,false,0,false)
 console.log('Worn Identities: four distinct near/far mesh profiles, valid bounded geometry, original deterministic seed and unchanged hero/resident fixture.')
 JSON.stringify([hero.points,hero.indices,friendly.points,friendly.indices])
}`
const out=new Function('require','console',prefix+'\nreturn run('+JSON.stringify(test)+')')(require,console)
if(process.env.ABSENT_OLD_WARDROBE&&out!==fs.readFileSync(process.env.ABSENT_OLD_WARDROBE,'utf8'))throw Error('Hero or friendly mesh changed')
