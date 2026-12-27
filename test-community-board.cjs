const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.p=[-8,-8];g.foes=[];g.grace=60;const b=g.free
 b.minutes=500;b.len={work:false};b.dee={arrives:530,maintenance:true};b.rhea={work:true};b.noel={work:true};b.rations={enabled:true};b.store.food=1;b.store.water=2;b.store.scrap=1
 const f=communityDashFacts(b);if(JSON.stringify(f)!==JSON.stringify({home:4,road:1,need:5,shortFood:4,shortWater:3}))throw Error('Incorrect real dashboard '+JSON.stringify(f))
 const intact=JSON.stringify(b);communityMenu();if(JSON.stringify(b)!==intact||!ui.innerHTML.includes('Missing meals / water')||!ui.innerHTML.includes('4/3')||!ui.innerHTML.includes('Noel')||!ui.innerHTML.includes('Current work check')||!ui.innerHTML.includes('Breakfast forecast'))throw Error('Dashboard mutated or lost information')
 create(true);start(true);g.p=[-8,-8];g.foes=[];communityMenu();if(ui.innerHTML.includes('Missing meals / water')||!ui.innerHTML.includes('How community routines work'))throw Error('Legacy altered')
 console.log('Community Board: actual present/travelling counts, real future breakfasts and shortages, scoped roster/duties/records, read-only and legacy unchanged passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
