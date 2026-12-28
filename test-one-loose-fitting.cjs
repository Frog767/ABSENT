const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-8.4];g.foes=[];g.grace=90;g.cool=g.evade=0;g.hunger=g.thirst=10;g.scrap=0;const b=g.free,k=b.kit
 if(pantryFittingsQuote())throw Error('Unsearched pantry revealed')
 b.stock[0]={food:0,water:0};if(kitIds('t0').length&&pantryFittingsQuote())throw Error('Individual uncollected gear ignored')
 for(const id of kitIds('t0'))k.items[id].place='pack';k.items.salvageHammer={type:'hammer',place:'pack',left:10};recalcKit()
 const q=pantryFittingsQuote(),raw=JSON.stringify(g);if(!q||!q.local||!q.afford||!q.id)throw Error('Actual empty cupboard quote missing')
 firstDayPlan();if(!row('Review pantry fitting'))throw Error('Local review missing');tap('Review pantry fitting');if(JSON.stringify(g)!==raw)throw Error('Review mutated state')
 const stale=row('Recover one scrap');b.minutes++;stale();if(g.scrap||b.pantryFittingsSalvaged)throw Error('Stale clock accepted')
 const at=b.minutes;pantryFittingsMenu();const remote=row('Recover one scrap');g.p=[30,30];remote();if(g.scrap||b.pantryFittingsSalvaged)throw Error('Remote salvage');g.p=[-8,-8.4]
 pantryFittingsMenu();const unsafe=row('Recover one scrap');g.cool=1;unsafe();if(g.scrap||b.pantryFittingsSalvaged)throw Error('Danger salvage');g.cool=0
 pantryFittingsMenu();const stock=row('Recover one scrap');b.stock[0].food=1;stock();if(g.scrap||b.pantryFittingsSalvaged)throw Error('Refilled pantry accepted');b.stock[0].food=0
 pantryFittingsMenu();const moved=row('Recover one scrap'),tool=pantryFittingsQuote().id,left=k.items[tool].left;k.items[tool].place='other';moved();if(g.scrap||b.pantryFittingsSalvaged)throw Error('Moved tool accepted');k.items[tool].place='pack';recalcKit()
 g.thirst=99;pantryFittingsMenu();if(row('Recover one scrap'))throw Error('Insufficient needs allowed work');g.thirst=10
 rummage(0);tap('Review pantry fitting');tap('Recover one scrap');if(g.scrap!==1||k.items[tool].left!==left-1||!b.pantryFittingsSalvaged||b.minutes!==at+20||b.stock[0].food||b.stock[0].water||pantryFittingsQuote())throw Error('Actual fitting cost or repeated stock wrong')
 save();menu();tap('Continue sandbox');if(!g.free.pantryFittingsSalvaged||g.scrap!==1||pantryFittingsQuote())throw Error('Finite exhaustion not persisted')
 create(true);start(true);if(pantryFittingsQuote())throw Error('Legacy altered')
 console.log('One Loose Fitting: actual inspected empty pantry, no gear or ordinary stock refill, original tool wear/time, finite one scrap, stale/unsafe/remote/needs guard and persisted exhaustion passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
