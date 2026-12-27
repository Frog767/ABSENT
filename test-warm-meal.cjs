const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit;g.foes=[];g.grace=80;g.p=[-8,-6];g.food=1;g.water=1;g.hunger=80;b.coldStrain=40
 k.items.warmProduce={type:'produce',crop:'lettuce',place:'pack',left:0,until:b.minutes+100};recalcKit()
 prepareHotPotAt(()=>true,()=>{},'Actual fixture');const ids=kitIds('pack').filter(id=>k.items[id].type==='stew')
 if(ids.length!==2||g.food||g.water||k.items.warmProduce||ids.some(id=>warmFoodLeft(k.items[id])!==45))throw Error('Actual recipe or warmth wrong')
 const before=b.coldStrain;const first=k.items[ids[0]];if(!kitHint(first).includes('Warm 45m')||!kitUse(ids[0])||Math.abs(b.coldStrain-(before-8))>1e-8)throw Error('Exact actual warming effect wrong')
 advanceField(45);const cold=b.coldStrain;g.hunger=50;if(warmFoodLeft(k.items[ids[1]])||!kitUse(ids[1])||Math.abs(b.coldStrain-cold)>1e-8)throw Error('Cold leftover granted heat')
 k.items.hotFish={type:'fishCooked',place:'pack',left:0,until:b.minutes+200,warmUntil:b.minutes+45};recalcKit();kitMove('hotFish',coldShelf);if(warmFoodLeft(k.items.hotFish)||k.items.hotFish.warmUntil)throw Error('Stored chilled meal retained heat')
 k.items.warmSave={type:'stew',place:'pack',left:0,until:b.minutes+80,warmUntil:b.minutes+30};recalcKit();save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]()
 if(warmFoodLeft(g.free.kit.items.warmSave)!==30)throw Error('Saved warm interval wrong')
 create(true);start(true);g.free.kit.items.legacyMeal={type:'stew',place:'pack',left:0,until:g.free.minutes+80,warmUntil:g.free.minutes+45};if(warmFoodLeft(g.free.kit.items.legacyMeal))throw Error('Legacy warmth leaked')
 console.log('Warm Meal: actual meal recipe, exact finite heat interval, genuine consumption and bounded relief, chilled meal and offline legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
