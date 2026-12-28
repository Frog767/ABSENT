const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 const prepare=()=>{create(true,true);start(true,true);g.p=[-8,-8.4];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;g.cool=g.evade=0;const b=g.free;b.minutes=400;b.nextRain=430;b.filter=true;b.filterUsed=8;b.security={condition:1,door:{closed:true,wear:0}};b.len={guard:true};b.store.food=1;b.store.water=1;b.store.scrap=0;return b}
 let b=prepare(),before=JSON.stringify(g),q=lenMaintenanceDutyQuote(b);if(q.left!==4||q.atLeft!==2||q.ifClean!==12||!q.rainBefore||q.kind!=='filter'||q.current==='Clean rain filter'||JSON.stringify(g)!==before)throw Error('Actual before-breakfast rain/clean forecast '+JSON.stringify(q))
 dutyConversation();if(!ui.innerHTML.includes('Maintenance instead')||!ui.innerHTML.includes('existing filter first')||JSON.stringify(g)!==before)throw Error('Original read-only conversation missing')
 tap('Assign Len to maintenance');if(!b.len.maintenance||b.len.guard||b.len.work||b.security.guardDay||b.filterUsed!==8||b.store.water!==1||b.minutes!==400)throw Error('Assignment did real work early')
 advanceField(80);if(b.len.done!=='Cleaned rain filter'||b.filterUsed!==0||b.store.water!==2||b.store.food!==0||b.security.guardDay)throw Error('Actual original rain/clean order or free stock wrong')
 b=prepare();b.store.food=0;dutyConversation();tap('Assign Len to maintenance');advanceField(80);if(b.filterUsed!==10||b.len.food||!b.len.water||b.security.guardDay)throw Error('Incomplete breakfast cleaned filter')
 b=prepare();b.nextRain=900;b.filterUsed=12;b.len.restRota=true;b.len.workStreak=2;q=lenMaintenanceDutyQuote(b);if(!q.rota||q.atLeft!==0||q.ifClean!==12)throw Error('Rest and existing clog forecast')
 dutyConversation();tap('Assign Len to maintenance');advanceField(80);if(b.filterUsed!==12||b.len.done!=='Scheduled rest'||b.security.guardDay)throw Error('Rest rota did maintenance')
 b=prepare();communityMenu();tap('Assign Len to maintenance');if(!b.len.maintenance||b.len.guard||b.len.work)throw Error('Existing assignment changed');tap('End maintenance shift');if(b.len.maintenance||b.len.guard||b.len.work)throw Error('Existing off assignment changed')
 dutyConversation();const unsafe=row('Assign Len to maintenance');g.cool=1;unsafe();if(b.len.maintenance)throw Error('Unsafe assignment changed')
 create(true);start(true);if(lenMaintenanceDutyQuote())throw Error('Legacy preview leaked')
 console.log('Keep it Running: original current priority/recorded rain before breakfast, actual clean order and no extra resources, incomplete meal/rest, original assignment controls and safety passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
