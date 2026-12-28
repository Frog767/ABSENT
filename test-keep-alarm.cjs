const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];g.grace=90;g.cool=g.evade=0;g.hunger=g.thirst=95;g.food=1;g.water=0;const b=g.free;b.minutes=800;b.nextRain=1080;b.store.water=3
 alarm();tap('Evening rain');if(row('Sleep until')||!row('Eat before sleep')||!row('Drink spare locker water'))throw Error('Original blocked quote')
 tap('Eat before sleep');if(g.food||g.hunger!==30||b.minutes!==800||!ui.innerHTML.includes('<h2>Evening rain</h2>')||row('Sleep until'))throw Error('Fixed event lost after meal')
 tap('Drink spare locker water');if(b.store.water!==2||g.thirst!==30||b.minutes!==800||!ui.innerHTML.includes('<h2>Evening rain</h2>')||!row('Sleep until'))throw Error('Fixed event lost after water')
 const remote=row('Sleep until');g.p=[30,30];remote();if(b.minutes!==800||b.homeSleepLog)throw Error('Remote event allowed')
 g.p=[-8,-7.1];alarm();tap('Evening rain');tap('Sleep until');if(b.minutes!==1080||b.homeSleepLog.diner.end!==1080||b.store.water!==2||g.food||g.water)throw Error('Exact original alarm changed')
 g.hunger=30;g.thirst=60;g.water=1;alarm();tap('Before urgent thirst');tap('Drink before sleep');if(!ui.innerHTML.includes('<h2>Set an alarm</h2>')||g.water||g.thirst||b.minutes!==1080)throw Error('Needs-based alarm not recalculated')
 g.thirst=70;g.water=1;alarm();tap('Four hours');const stale=row('Drink before sleep');b.minutes+=1;stale();if(g.water!==1||g.thirst!==70)throw Error('Stale-clock prep accepted')
 alarm();tap('Four hours');const unsafe=row('Drink before sleep');g.cool=1;unsafe();if(g.water!==1||g.thirst!==70)throw Error('Dangerous prep accepted')
 g.cool=0;g.water=0;g.thirst=70;b.rations={enabled:true};b.helped=true;b.store.water=2;alarm();tap('Four hours');if(row('Drink spare locker water')||!ui.innerHTML.includes('Locker water reserved'))throw Error('Protected shared stock available')
 console.log('Keep the Alarm: fixed event preserved after actual finite meal and shared spare bottle, exact sleep, dynamic needs recalculation, protected reserve and stale/remote/danger guards passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
