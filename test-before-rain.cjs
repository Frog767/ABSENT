const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-8.4];g.foes=[];g.cool=0;g.evade=0;const b=g.free;b.minutes=7792;b.nextRain=8280;b.filter=true;b.filterUsed=0;b.store.water=0;b.store.food=0;b.stock[0]={food:0,water:0};b.len={work:true,day:6,food:true,water:true,missed:0};b.security={condition:2,door:{closed:true,wear:0},lastNight:5};g.food=1;g.water=0;g.hunger=20;g.thirst=4;g.grace=90
 const old=JSON.stringify(g),q=fieldRainWaitFacts(b)
 if(!q.wait||q.directAlarm||q.clean!==2||q.remaining!==488||q.demand!==1||q.spare!==1||q.projectedShort!==0||q.hunger!==59||q.thirst!==56||firstDayFacts().priority!=='Review the coming rain'||JSON.stringify(g)!==old)throw Error('Exact near rain plan failed '+JSON.stringify(q))
 firstDayPlan();if(!row('Review a shorter home alarm')||!row('Review water outlook')||!ui.innerHTML.includes('No future bottles are owned'))throw Error('Original alarm/outlook missing')
 const stale=row('Review a shorter home alarm');g.thirst=70;stale();if(mode==='alarm'||firstDayFacts().priority!=='Eat or drink')throw Error('Urgent needs lost or stale alarm accepted')
 g.thirst=4;b.minutes=7802;const direct=fieldRainWaitFacts(b);if(!direct.wait||!direct.directAlarm)throw Error('Direct rain alarm unavailable')
 firstDayPlan();tap('Review evening rain alarm');if(mode!=='alarm'||!ui.innerHTML.includes('Evening rain')||b.store.water!==0||b.minutes!==7802)throw Error('Alarm review advanced time or granted stock')
 b.workReserves={water:1};if(fieldRainWaitFacts(b).wait)throw Error('Explicit reserve bypassed')
 b.workReserves={water:0};b.filterUsed=12;if(fieldRainWaitFacts(b).wait)throw Error('Clogged filter recommended')
 b.filterUsed=0;g.food=0;if(fieldRainWaitFacts(b).wait)throw Error('Other missing provisions ignored')
 g.food=1;b.security.door.closed=false;if(fieldRainWaitFacts(b).wait)throw Error('Unsecured door wait recommended')
 b.security.door.closed=true;b.security.condition=0;if(fieldRainWaitFacts(b).wait)throw Error('Exhausted watch wait recommended');b.security.condition=2;g.cool=1;if(fieldRainWaitFacts(b).wait)throw Error('Unsafe wait recommended')
 g.cool=0;g.p=[20,10];if(fieldRainWaitFacts(b).wait)throw Error('Remote wait recommended')
 g.p=[-8,-8.4];b.nextRain=9500;if(fieldRainWaitFacts(b).wait)throw Error('Late rain recommended')
 create(true);start(true);if(fieldRainWaitFacts())throw Error('Legacy altered')
 console.log('Before the Rain: exact conditional forecast, shorter/direct existing alarm, zero stock/time grant, urgency/work reserves/clogged/unsafe/remote/late/legacy guards passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
