const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-8.4];g.foes=[];g.grace=90;g.food=8;g.water=8;b.store.food=0;b.store.water=0;cursor=-1
 const mesh=()=>{v=[];dinerSharedStockArt(b);return v.slice()}
 if(mesh().length)throw Error('Pack stock leaked into shared art')
 quality=1;b.store.food=1;const tin=mesh();b.store.food=0;b.store.water=1;const bottle=mesh();if(!tin.length||!bottle.length||JSON.stringify(tin)===JSON.stringify(bottle))throw Error('Distinct actual stock art missing')
 b.store.food=3;b.store.water=3;const high=mesh(),raw=JSON.stringify(g);if(high.length!==(tin.length+bottle.length)*3)throw Error('Full sample cap')
 b.store.food=30;b.store.water=30;if(mesh().length!==high.length)throw Error('Unbounded art')
 quality=.5;if(mesh().length!==(tin.length+bottle.length)*2)throw Error('Reduced cap')
 quality=1;b.store.food=3;b.store.water=3;const before=mesh().length;const at=b.minutes;manualLockerTake(b,'water',1,()=>{},()=>{},true);if(b.store.water!==2||g.water!==9||b.minutes!==at||mesh().length!==before-bottle.length)throw Error('Actual transfer not reflected')
 const snapshot=JSON.stringify(g),random=seed;mesh();if(JSON.stringify(g)!==snapshot||seed!==random)throw Error('Mesh mutated state')
 create(true);start(true);v=[];dinerSharedStockArt();if(v.length)throw Error('Legacy art changed')
 console.log('What Is Left: distinct actual tabletop tins and clean bottles, bounded full/reduced samples, actual locker transfer, no pack leak, state/RNG or legacy changes passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
