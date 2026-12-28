const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];g.grace=90;g.cool=g.evade=0;g.hunger=26;g.thirst=95;g.food=g.water=0;const b=g.free;b.minutes=10560;b.nextRain=11160;b.filter=true;b.filterUsed=7;b.store.food=1;b.store.water=0;b.gardenTable=true;b.len={work:true,day:8,food:true,water:true};b.bed={crop:'cress',stage:2,portions:1,due:11650}
 const raw=JSON.stringify(g),q=fieldGardenPortionQuote(b)
 if(!q||q.portions!==1||q.thirstAfter!==83||q.hungerAfter!==0||q.beforeLimit!==47||q.afterLimit!==161||q.water.minutes!==90||q.water.meal!=='shared'||!q.water.affordable||JSON.stringify(g)!==raw)throw Error('Actual one-portion survival quote wrong '+JSON.stringify(q))
 if(firstDayFacts().nextLocal!=='garden')throw Error('Urgent real garden not surfaced')
 firstDayPlan();if(!row('Open kitchen garden')||!ui.innerHTML.includes('If you send June for spring water now'))throw Error('Original kitchen and conditional route missing')
 const stale=row('Open kitchen garden');g.p=[30,30];stale();if(mode==='kitchen'||fieldGardenPortionQuote(b))throw Error('Remote garden permitted')
 g.p=[-8,-7.1];g.cool=1;if(fieldGardenPortionQuote(b))throw Error('Unsafe local garden quote');g.cool=0
 b.bed.due=b.minutes;if(fieldGardenPortionQuote(b))throw Error('Expired crop quote');b.bed.due=12001
 b.store.food=0;b.bed.portions=2;let t=fieldGardenPortionQuote(b);if(t.gardenBefore!==1||t.gardenAfter!==0||t.shortBefore!==0||t.shortAfter!==1||t.water.affordable)throw Error('Table tradeoff or late rain wrong '+JSON.stringify(t))
 b.trip={item:'water',back:b.minutes+80,n:3};t=fieldGardenPortionQuote(b);if(t.water.minutes!==80||!t.water.affordable||!t.water.kind.startsWith('June is due'))throw Error('Actual active trip wrong')
 b.trip=null;b.store.food=1;b.bed.portions=1;g.food=1;t=fieldGardenPortionQuote(b);if(t.water.meal!=='carried')throw Error('Carried cost not distinguished');g.food=0
 b.store.water=1;if(fieldGardenPortionQuote(b).water!==null)throw Error('Existing water ignored');b.store.water=0
 kitchen();if(!ui.innerHTML.includes('One ripe portion'))throw Error('Kitchen preview missing');tap('Eat fresh');if(g.thirst!==83||g.hunger||b.bed.crop||b.minutes!==10560||b.store.food!==1)throw Error('Original actual consumption changed')
 create(true);start(true);if(fieldGardenPortionQuote())throw Error('Legacy altered')
 console.log('One Ripe Portion: actual personal and table effects, active and hypothetical clean-water intervals, finite crop, remote/unsafe/expired and legacy guards passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
