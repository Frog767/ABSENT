const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit;g.p=[-8,-7.1];g.foes=[];g.grace=80;g.hunger=0;g.thirst=0;b.minutes=479;b.nextRain=999999
 b.rations={enabled:false};b.len=undefined;b.dee=undefined;b.rhea={work:true};b.noel={work:true};b.inez={work:false};b.store={food:3,water:4,kits:0,scrap:0,parts:0};b.workReserves={water:1}
 if(rheaPlan(b).label!=='No donated cloth')throw Error('Missing cloth reason')
 k.items.workCloth={type:'cloth',place:medicalClothPlace,left:0};recalcKit()
 if(!rheaPlan(b).cloth)throw Error('Eligible current supply not recognized')
 b.store.kits=3;if(!rheaPlan(b).label.includes('target already met'))throw Error('Target reason missing');b.store.kits=0
 const before=JSON.stringify(b),rows=specialistReadinessRows(b),r=rows.find(q=>q.key==='rhea'),n=rows.find(q=>q.key==='noel'),i=rows.find(q=>q.key==='inez')
 if(rows.length!==3||r.current!=='Prepare one dressing'||r.next!=='Protected water reserve'||!r.meal||!r.water||!n.next.includes('Recheck')||i.next!=='Assigned rest'||JSON.stringify(b)!==before)throw Error('Actual readiness wrong '+JSON.stringify(rows))
 b.store.food=0;if(!specialistReadinessRows(b).every(q=>q.next.includes('incomplete breakfast')))throw Error('Food shortage did not block prediction');b.store.food=3
 communityMenu();const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!e)throw Error('Missing '+label);actions[e[1]]()};choose('Work readiness');if(!ui.innerHTML.includes('Protected water reserve')||!ui.innerHTML.includes('No shared cold cabinet'))throw Error('Board details absent')
 choose('Open Rhea support');if(!ui.innerHTML.includes('Current work check · Prepare one dressing'))throw Error('Clinic check absent')
 advanceField(1);if(b.rhea.done!=='Protected water reserve'||b.rheaNotes.at(-1).outcome!=='Protected water reserve'||!k.items.workCloth||b.store.water!==1||b.store.kits)throw Error('Actual medical reason or resource mismatch')
 const nRows=specialistReadinessRows(b);if(nRows.find(q=>q.key==='rhea').done!=='Protected water reserve')throw Error('Actual receipt not on board')
 save();menu();choose('Continue sandbox');if(g.free.rhea.done!=='Protected water reserve')throw Error('Receipt not saved')
 create(true);start(true);if(specialistReadinessRows().length)throw Error('Legacy board leaked')
 console.log('Morning Work: exact medical eligibility and actual shift receipt, specialist roster/snapshot, projected water reserve after breakfast, actual one-shift resource conservation and save passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
