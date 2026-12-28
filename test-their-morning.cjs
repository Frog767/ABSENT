const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const lib="vm.runInContext(fs.readFileSync('vendor/shift-tools-v1.js','utf8'),ctx)"
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-8.4];g.foes=[];g.grace=90;const b=g.free;b.minutes=9119;b.nextRain=9720;b.bed={crop:'cress',stage:2,portions:2,due:10200};b.gardenTable=true;b.len={work:true,day:6,food:true,water:true,missed:0};b.dee={maintenance:true,day:6,food:true,water:true,missed:3};b.rhea={arrives:9500};b.store.food=0;b.store.water=1;b.store.scrap=0
 advanceField(1);const q=fieldResidentMorningFacts(b),len=q.find(r=>r.id==='len'),dee=q.find(r=>r.id==='dee'),old=JSON.stringify(g)
 if(!len||len.day!==7||!len.food||!len.water||len.outcome!=='Planted cress'||len.missed!==0||!dee?.departed||dee.day!==7||dee.food||dee.water||q.some(r=>r.id==='rhea')||JSON.stringify(g)!==old)throw Error('Actual last resident morning not reflected '+JSON.stringify(q))
 firstDayPlan();if(!ui.innerHTML.includes('Last recorded resident mornings')||!ui.innerHTML.includes('Planted cress')||!ui.innerHTML.includes('Left after')||!row('Review resident shift notes'))throw Error('Actual shift shortcut missing')
 tap('Review resident shift notes');if(!ui.innerHTML.includes('Resident shift notes')||!row('Back to field plan'))throw Error('Original shift history route broken');tap('Back to field plan')
 g.p=districts[1].slice(0,2);g.foes=[];cx=g.p[0];cz=g.p[1];stream();const remote=JSON.stringify(g);firstDayPlan();tap('Review resident shift notes');tap('Back to field plan');if(JSON.stringify(g)!==remote||!ui.innerHTML.includes('Planted cress'))throw Error('Remote review changed state or lost actual outcome')
 save();menu();actions[0]();if(!fieldResidentMorningFacts().some(q=>q.id==='len'&&q.outcome==='Planted cress'))throw Error('Actual morning record not saved')
 g.free.minutes=10560;if(fieldResidentMorningFacts().some(r=>r.departed))throw Error('Stale departure repeatedly displayed')
 create(true);start(true);if(fieldResidentMorningFacts().length)throw Error('Legacy altered')
 console.log('Their Morning: true last breakfast/duty, actual departure only on its day, arriving excluded, remote read-only shift history and save passed.')
}`
new Function('require','console',prefix+'\n'+lib+'\nrun('+JSON.stringify(test)+')')(require,console)
