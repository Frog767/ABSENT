const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);quality=.65;const b=g.free,prev=v,oldSeed=seed,mesh=()=>{v=[];dinerRainCollectorArt(b);return v.slice()}
 if(mesh().length)throw Error('Unbuilt collector shown')
 b.filter=true;b.filterUsed=0;const before=JSON.stringify(g),clean=mesh(),same=mesh();if(!clean.length||clean.length>9000||JSON.stringify(clean)!==JSON.stringify(same)||JSON.stringify(g)!==before)throw Error('Clean deterministic bounded art failed')
 b.filterUsed=6;const worn=mesh();if(worn.length<=clean.length||JSON.stringify(worn)===JSON.stringify(clean))throw Error('Actual wear unchanged')
 b.filterUsed=12;const clogged=mesh();if(clogged.length<=worn.length||JSON.stringify(clogged)===JSON.stringify(worn))throw Error('Actual clog unchanged')
 b.filterUsed=0;if(JSON.stringify(mesh())!==JSON.stringify(clean))throw Error('Serviced filter appearance did not restore')
 b.store.water=20;if(JSON.stringify(mesh())!==JSON.stringify(clean))throw Error('Shared locker stock leaked into art')
 b.rainCatchment=true;const expanded=mesh();if(expanded.length<=clean.length||expanded.length>17000)throw Error('Expanded collector invalid')
 for(const m of [clean,worn,clogged,expanded])for(let i=0;i<m.length;i+=6)if(!Number.isFinite(m[i])||m[i]<-10.94||m[i]>-9.73||m[i+1]<-5.58||m[i+1]>-4.10||m[i+2]<.1||m[i+2]>2.92)throw Error('Art escaped original exterior strip')
 if(seed!==oldSeed||filterLeft(b)!==12||b.store.water!==20)throw Error('Art mutated gameplay')
 create(true);start(true);g.free.filter=true;v=[];dinerRainCollectorArt(g.free);if(v.length)throw Error('Legacy altered');v=prev
 console.log('A Working Collector: bounded deterministic rounded art, real wear and cleaning, actual expansion, no locker leakage or gameplay mutation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
