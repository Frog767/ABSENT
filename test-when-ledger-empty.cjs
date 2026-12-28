const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-8];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;g.cool=g.evade=0;g.hunger=75;g.thirst=89;g.food=g.water=0;b.stock={0:{food:0,water:0},2:{scrap:1,parts:1}};b.store.food=b.store.water=0
 const before=JSON.stringify(g),places=fieldUnsearchedTownLandmarks();if(!places.some(q=>q.name==='Clinic')||places.some(q=>q.name==='Red Pine Diner'||q.name==='Garage')||places.some(q=>q.amounts||q.items||q.food||q.water)||JSON.stringify(g)!==before)throw Error('Unsearched map read leaked known or hidden stock')
 firstDayPlan();tap('Review known supplies');if(!ui.innerHTML.includes('Clean water · Selected')||!ui.innerHTML.includes('No recorded units here')||!row('Inspect · Unsearched'))throw Error('Urgent resource fallback missing')
 tap('Inspect · Unsearched');if(!ui.innerHTML.includes('No food, water, materials or safety is promised')||!row('Mark Clinic'))throw Error('Unsearched route promise or missing map')
 let stale=row('Mark Clinic');b.stock[1]={water:0};stale();if(g.free.localWalk==='point-1')throw Error('Stale search accepted')
 delete b.stock[1];fieldUnsearchedTownMenu(()=>{});const time=b.minutes,food=g.food,water=g.water;tap('Mark Clinic');if(b.localWalk!=='point-1'||b.minutes!==time||g.food!==food||g.water!==water||Object.hasOwn(b.stock,1))throw Error('Marker moved player or created stock')
 g.p=[-8,-8];g.foes=[{p:[-8,-7],hp:2}];fieldUnsearchedTownMenu(()=>{});if(row('Mark Clinic'))throw Error('Unsafe direct mark enabled');g.foes=[];g.p=districts[1].slice(0,2);if(fieldUnsearchedTownLandmarks().length)throw Error('Remote town inspection leaked')
 create(true);start(true);if(fieldUnsearchedTownLandmarks().length)throw Error('Legacy changed')
 console.log('When the Ledger Is Empty: relevant urgent filter, unknown mapped places only, exact local stale and pressure guard, original movement/stock unchanged.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
