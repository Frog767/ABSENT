const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 const prepare=()=>{create(true,true);start(true,true);g.p=[-8,-8.4];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;g.cool=g.evade=0;const b=g.free;b.minutes=500;b.nextRain=1080;b.bed={crop:'cress',stage:0};b.gardenWater={bucket:true,caught:2};b.kit.items.testCan={type:'wateringCan',place:'pack',left:0,water:0};recalcKit();g.water=0;b.store.water=1;return b}
 let b=prepare(),before=JSON.stringify(g),q=gardenDirectCatchQuote();if(q.id!=='testCan'||q.caught!==2||q.minutes!==5||JSON.stringify(g)!==before)throw Error('Actual direct quote wrong')
 gardenWaterMenu();const stale=row('Fill one');b.kit.items.testCan.place='other';stale();if(b.minutes!==500||b.gardenWater.caught!==2||b.bed.due)throw Error('Moved can accepted');b.kit.items.testCan.place='pack'
 gardenWaterMenu();const unsafe=row('Fill one');g.cool=1;unsafe();if(b.minutes!==500||b.gardenWater.caught!==2)throw Error('Unsafe watering accepted');g.cool=0;gardenWaterMenu()
 tap('Fill one');if(b.minutes!==505||b.bed.due!==985||b.gardenWater.caught!==1||b.kit.items.testCan.water!==0||g.water||b.store.water!==1||row('Fill one'))throw Error('Actual original irrigation cost/ownership wrong')
 b=prepare();b.minutes=1078;b.nextRain=1080;b.bed.stage=1;b.gardenWater.caught=1;gardenWaterMenu();tap('Fill one');if(b.minutes!==1083||b.bed.due!==1560||b.gardenWater.caught!==1||b.kit.items.testCan.water!==1||g.water||b.store.water!==1)throw Error('Actual rain-overlap should retain one filled portion '+JSON.stringify({bed:b.bed,catch:b.gardenWater,can:b.kit.items.testCan}))
 save();menu();tap('Continue sandbox');if(g.free.kit.items.testCan.water!==1||g.free.gardenWater.caught!==1||g.free.bed.due!==1560)throw Error('Saved owned irrigation changed')
 create(true);start(true);if(gardenDirectCatchQuote())throw Error('Legacy altered')
 console.log('One Watering: exact five-minute original fill and water, owned irrigation only, actual rain overlap retains one portion, stale/unsafe, persisted and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
