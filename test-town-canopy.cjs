const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 if(seed!==665545630||townFoliageCounts.pine!==180||townFoliageCounts.oak!==61)throw Error('Changed deterministic town distribution')
 const n=land.n+oldGrove.n+townGrove.n
 if(n!==150024||n>=226605||!townGrove.n||!oldGrove.n)throw Error('Town mesh budget: '+n)
 v=[];oakSprite(4,6,8,0,0)
 const red=v.filter((_,j)=>j%6===3)
 if(red.slice(0,12).some(x=>x!==58*4+.5)||red.slice(12).some(x=>Math.floor(x/4)!==63))throw Error('Deciduous material or trunk missing')
 v=[];oakSprite(4,6,8,0,1);if(v[3]!==59*4+.5)throw Error('Second sprite missing');v=[]
 create(true,true);start(true,true)
 const blocks=districts.map(([x,z])=>buildCell(x/64,z/64).blocks)
 console.log('Town canopy: 241 grounded trees, same RNG state, current static vertices 226605 -> '+n+', distinct material tags and native county obstacles.')
 JSON.stringify(blocks)
}`
const out=new Function('require','console',prefix+'\nreturn run('+JSON.stringify(test)+')')(require,console)
if(process.env.ABSENT_OLD_BLOCKS&&out!==fs.readFileSync(process.env.ABSENT_OLD_BLOCKS,'utf8'))throw Error('County obstacle layout changed')
