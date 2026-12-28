const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-8.4];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=15;g.cool=g.evade=0;g.hunger=30;g.thirst=95;g.stam=25;const b=g.free;b.minutes=900;b.nextRain=1080;b.filter=true;b.filterUsed=2;b.store.water=0;b.security={condition:1,door:{closed:true,wear:0}};b.bed={crop:'cress',stage:0,due:1080}
 const before=JSON.stringify(g),q=homeNextEvent();if(q.at!==1080||q.delta!==180||q.title!=='Evening rain / Check soil'||q.slot.delta!==180||q.reason||JSON.stringify(g)!==before)throw Error('Actual simultaneous next event wrong '+JSON.stringify(q))
 diner();if(!ui.innerHTML.includes('Next scheduled')||!ui.innerHTML.includes('Evening rain / Check soil')||!row('Review next event')||JSON.stringify(g)!==before)throw Error('Rest tab direct control absent')
 const stale=row('Review next event');b.nextRain=1081;stale();if(b.minutes!==900||g.thirst!==95||!ui.innerHTML.includes('Next scheduled'))throw Error('Stale next event accepted');b.nextRain=1080;diner()
 tap('Review next event');if(!ui.innerHTML.includes('Serious deprivation')||!ui.innerHTML.includes('Hourly safety rechecks')||JSON.stringify(g)!==before)throw Error('Direct original cost quote wrong')
 const unsafe=row('Wait awake until');redPineDoorWrite(false,0);unsafe();if(b.minutes!==900||b.store.water)throw Error('Unsafe direct quote progressed');redPineDoorWrite(true,0);diner();tap('Review next event');tap('Wait awake until')
 if(b.minutes!==1080||b.store.water!==2||b.filterUsed!==4||b.bed.stage!==1||b.bed.due!==1560||g.thirst!==100||b.homeSleepLog||g.stam>25)throw Error('Direct original event time/rain/growth/wake parity')
 b.minutes=900;b.nextRain=1600;b.bed.due=1600;const late=homeNextEvent();if(late.at!==1320||late.slot||homeNextEventRow().length)throw Error('Beyond four-hours offered')
 b.nextRain=1050;g.p=[30,30];if(!homeNextEvent().reason||homeNextEventRow()[0][1])throw Error('Remote direct wait enabled')
 create(true);start(true);if(homeNextEvent()||homeWaitEvents().length)throw Error('Legacy altered')
 console.log('Next at Home: actual simultaneous event and direct Rest action, stale/unsafe/remote/long limits, original rain/growth/no sleep parity passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
