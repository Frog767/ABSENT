const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-8];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;g.cool=g.evade=0;g.hunger=g.thirst=10;g.food=g.water=1;b.minutes=479.724675;b.nextRain=1080;b.len={work:true};b.store.food=b.store.water=1;
 alarm();if(!row('Morning check (within one minute)'))throw Error('Imminent home event omitted');tap('Morning check (within one minute)');if(!ui.innerHTML.includes('minimum one game minute')||!row('Sleep until'))throw Error('Home imminent confirmation inaccurate')
 let stale=row('Sleep until');b.minutes+=.01;stale();if(b.len.food)throw Error('Stale home alarm ran');b.minutes=479.724675;alarm();tap('Morning check (within one minute)');tap('Sleep until');const rec=b.homeSleepLog.diner;
 if(Math.abs(b.minutes-480.724675)>1e-7||!b.len.food||!b.len.water||b.store.food||b.store.water||g.food!==1||g.water!==1||Math.abs(g.hunger-10-hungerRate)>1e-8||Math.abs(g.thirst-10-thirstRate)>1e-8||Math.abs(rec.end-rec.start-1)>1e-7)throw Error('Actual home clock, costs or breakfast changed')
 b.minutes=1079.9;b.nextRain=1080;g.thirst=100;alarm();tap('Evening rain (within one minute)');if(row('Sleep until')||!ui.innerHTML.includes('Eat or drink first'))throw Error('Needs bypassed');g.thirst=10;g.foes=[{p:[-8,-7],hp:2}];alarm();tap('Evening rain (within one minute)');if(row('Sleep until')||!ui.innerHTML.includes('Too dangerous to sleep'))throw Error('Active danger bypassed')
 create(true);start(true);g.p=[-8,-8];g.foes=[];g.free.minutes=479.724675;g.free.len={work:true};alarm();if(ui.innerHTML.includes('within one minute'))throw Error('Classic survival alarm changed')
 console.log('Home Alarm Minute: actual imminent home breakfast, original one-minute floor, stale time, costs, needs, danger and classic isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
