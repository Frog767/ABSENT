const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-7.1];g.foes=[];g.cool=g.evade=0;g.food=g.water=3;g.hunger=g.thirst=10;b.stock[0]={food:0,water:0};b.minutes=479;b.filter=true;b.helped=false;b.len={work:true};b.dee={maintenance:true};b.store.food=0;b.store.water=1
 const k=b.kit;k.items.fresh={type:'roll',place:freshShelf,until:510,left:0};k.items.stale={type:'roll',place:freshShelf,until:480,left:0};k.items.private={type:'roll',place:'pack',until:999,left:0};recalcKit()
 const q=firstDayFacts().table,raw=JSON.stringify(g);if(q.need!==2||q.fresh!==1||q.shortFood!==1||q.shortWater!==1||firstDayFacts().priority!=='Review community supplies')throw Error('Wrong actual coverage '+JSON.stringify(q))
 firstDayPlan();if(!ui.innerHTML.includes('Next shared breakfast')||!ui.innerHTML.includes('Projected shortage · 1 meal / 1 bottle')||JSON.stringify(g)!==raw)throw Error('Preview mutated or wrong shortage')
 const stale=action('Review shared breakfast');b.store.food=1;stale();if(mode!=='pack'||!ui.innerHTML.includes('Projected shortage · 0 meal / 1 bottle'))throw Error('Stale quote opened forecast')
 b.store.food=0;firstDayPlan();const unsafe=action('Review shared breakfast');g.foes=[{p:g.p.slice(),hp:1}];unsafe();if(mode!=='pack'||ui.innerHTML.includes('Review shared breakfast'))throw Error('Unsafe forecast shortcut')
 g.foes=[];g.p=[0,0];firstDayPlan();if(!ui.innerHTML.includes('Remote stock record')||ui.innerHTML.includes('Review shared breakfast'))throw Error('Remote record or local-control boundary wrong')
 g.p=[-8,-7.1];firstDayPlan();const before=JSON.stringify(g);action('Review shared breakfast')();if(!ui.innerHTML.includes('Breakfast forecast')||JSON.stringify(g)!==before)throw Error('Original forecast mutated world')
 create(true);start(true);if(ui.innerHTML.includes('Next shared breakfast'))throw Error('Legacy table card leaked')
 console.log('Count Every Breakfast: actual scheduled coverage, fresh expiry/private ownership, no June permission prerequisite, danger/remote/stale guard and read-only original forecast.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
