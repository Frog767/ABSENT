const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 const prepare=()=>{create(true,true);start(true,true);g.p=[-8,-8.4];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;g.cool=g.evade=0;const b=g.free;b.minutes=100;b.len={work:true};b.store.food=0;b.store.water=1;g.water=0;g.food=0;b.helped=true;return b}
 let b=prepare(),raw=JSON.stringify(g),q=ordinaryOutingPlan('water',true,'mixed',b,false,true);if(!q||q.n!==1||q.kind!=='mixed-supply'||ordinaryOutingPlan('water',true,'mixed',b)||JSON.stringify(g)!==raw)throw Error('Explicit vs automatic last bottle or read-only')
 // Direct shared calculation is exactly the post-withdrawal carried plan.
 for(const item of ['food','water'])for(const target of [null,'food','water','kits','mixed']){b.store.food=2;b.store.water=3;const plan=ordinaryOutingPlan(item,true,target,b,false,true);b.store[item]--;g[item]++;const expected=ordinaryOutingPlan(item,false,target,b);g[item]--;b.store[item]++;if(JSON.stringify(plan)!==JSON.stringify(expected))throw Error('Direct original manual plan differs '+item+' '+target)}
 b.store.food=0;b.store.water=1;raw=JSON.stringify(g);diner();tap('Send June from shared stock');tap('Review shared clean bottle');tap('Choose supply objective');tap('Find one meal and one bottle');if(!ui.innerHTML.includes('Shared ration review')||!ui.innerHTML.includes('protected stock')||JSON.stringify(g)!==raw)throw Error('Actual protected quote missing or mutating')
 const stale=row('Use protected shared clean bottle');b.store.water=2;stale();if(b.trip||b.store.water!==2||g.water)throw Error('Stale shared dispatch accepted');b.store.water=1;juneRunQuote('water','mixed',true)
 const trust=g.trust,at=b.minutes,left=countyFoodRouteLeft(b);tap('Use protected shared clean bottle');if(b.store.water||g.water||g.food||!b.trip||b.trip.kind!=='mixed-supply'||b.trip.back!==at+135||b.minutes!==at||g.trust!==trust+1||b.lastRun!==dayNumber()||countyFoodRouteLeft(b)!==left)throw Error('Exact manual payment/trust/day/stock wrong')
 if(ordinaryOutingPlan('water',true,'mixed',b,false,true))throw Error('Duplicate daily trip allowed')
 advanceField(135);if(b.trip||b.store.water!==1||b.store.food!==1||countyFoodRouteLeft(b)!==left-1||!b.juneLastReturn.mixed||g.water||g.food)throw Error('Actual original finite return wrong')
 b=prepare();b.juneFoodReserve=0;juneRunQuote('water','mixed',true);if(row('Use protected shared clean bottle')||b.trip||b.store.water!==1)throw Error('Exhausted trip paid')
 b=prepare();juneRunQuote('water','mixed',true);const unsafe=row('Use protected shared clean bottle');g.cool=1;unsafe();if(b.trip||b.store.water!==1)throw Error('Unsafe direct dispatch accepted')
 create(true);start(true);g.free.store.water=1;if(ordinaryOutingPlan('water',true,'mixed',g.free,false,true))throw Error('Legacy direct route leaked')
 console.log('Shared Dispatch: exact carried-equivalent plan and protected explicit cost, original trust/day/finite return, stale/unsafe/exhausted and automatic last-ration/legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
