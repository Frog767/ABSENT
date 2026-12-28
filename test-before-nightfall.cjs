const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=(label,required=true)=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));if(!row||required&&!actions[row[1]]||!required&&actions[row[1]])throw Error('Unexpected '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-7.1];g.foes=[];g.cool=0;g.evade=0;g.grace=80;g.food=4;g.water=4;g.scrap=3;b.store.scrap=2;g.hunger=10;g.thirst=10;b.stock[0]={food:0,water:0,kits:0,parts:0,scrap:0};b.minutes=1260;b.nextRain=2520;b.filter=true;b.filterUsed=0;b.security={condition:1,fence:{condition:0},door:{closed:true,wear:2}}
 const q=fieldBaseSafetyFacts(),night=securityNightProjection(b,1320),original=JSON.stringify(g)
 if(!q.local||!q.quiet||!q.critical||q.at!==1320||q.watchAfter!==night.condition||q.fenceAfter!==night.fence||q.door.after!==night.doorAwayWear||q.loss!==night.loss||q.pressure!==night.pressure)throw Error('Incorrect night projection '+JSON.stringify(q))
 if(firstDayFacts().priority!=='Review base safety')throw Error('Critical safety did not take priority')
 firstDayPlan();action('Review Red Pine safety')();if(!ui.innerHTML.includes('Before nightfall')||JSON.stringify(g)!==original)throw Error('Review changed state')
 const stale=action('Open local perimeter watch');g.p=[districts[2][0],districts[2][1]];g.foes=[];stale();if(!ui.innerHTML.includes('Remote watch record')||ui.innerHTML.includes('Open local perimeter watch'))throw Error('Remote local guard bypass')
 const remote=JSON.stringify(g);action('Review county return')();if(JSON.stringify(g)!==remote||!ui.innerHTML.includes('Travel now'))throw Error('Route review travelled')
 // Compare actual offscreen timed pressure, including the existing door wear.
 const actualQuote=fieldBaseSafetyFacts();advanceField(actualQuote.at-b.minutes);if(b.security.condition!==actualQuote.watchAfter||b.security.fence.condition!==actualQuote.fenceAfter||b.security.door.wear!==actualQuote.door.after)throw Error('Actual timed night differed from record')
 g.p=[-8,-7.1];g.foes=[];g.hunger=10;g.thirst=10;g.cool=0;g.evade=0;fieldBaseSafetyMenu();const local=action('Open local perimeter watch');g.foes=[{p:g.p.slice(),hp:1}];local();action('Nearby danger',false);g.foes=[];fieldBaseSafetyMenu();action('Open local perimeter watch')();const before={time:b.minutes,scrap:g.scrap,watch:b.security.condition,store:b.store.scrap};action('Repair perimeter')();if(b.security.condition!==before.watch+1||g.scrap!==before.scrap-1||b.minutes!==before.time+15||b.store.scrap!==before.store)throw Error('Existing repair ownership/time wrong')
 g.hunger=80;if(firstDayFacts().priority!=='Eat or drink')throw Error('Safety suppressed personal survival priority')
 save();menu();actions[0]();if(!fieldBaseSafetyFacts()||g.free.security.condition!==before.watch+1||g.scrap!==before.scrap-1)throw Error('Saved actual repair lost')
 create(true);start(true);g.free.security={condition:1};if(fieldBaseSafetyFacts())throw Error('Legacy changed')
 console.log('Before Nightfall: exact existing timed night and remote away door forecast, personal priority, read-only stale/danger guards, real repair ownership/time and save/legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
