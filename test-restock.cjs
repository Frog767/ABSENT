const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit;g.p=[-8,-6];g.foes=[];g.grace=80
 k.items={restockBag:{type:'daypack',place:'pack',left:60}};k.slots={Back:'restockBag'};recalcKit()
 for(const key of Object.keys(goods))g[key]=0
 b.packGoals={water:5,food:5,kits:2,parts:2,scrap:5};b.store={water:6,food:6,kits:2,parts:3,scrap:8};b.rations={enabled:true};b.workReserves={water:2,scrap:3}
 const q=restockQuote(),r=Object.fromEntries(q.rows.map(r=>[r.key,r]))
 if(q.capacity!==13||q.load!==0||r.water.take!==3||r.water.reserve!==3||r.food.take!==5||r.food.reserve!==1||r.kits.take!==2||r.parts.take!==2||r.scrap.take!==0||q.total!==12||q.after!==12)throw Error('Priority, reserve or capacity wrong '+JSON.stringify(q))
 restockMenu();if(g.water||b.store.water!==6)throw Error('Quote moved stock')
 b.store.water--;restockCommit(b,q);if(g.water||b.store.water!==5)throw Error('Stale stock quote applied')
 b.store.water++;const good=restockQuote();g.p=[0,0];restockCommit(b,good);if(g.water||b.store.water!==6)throw Error('Remote quote applied')
 g.p=[-8,-6];restockCommit(b,good);if(g.water!==3||g.food!==5||g.kits!==2||g.parts!==2||g.scrap!==0||b.store.water!==3||b.store.food!==1||b.store.scrap!==8||loadUnits()!==12)throw Error('Exact transfer wrong')
 if(tableForecast(b).shortFood||tableForecast(b).shortWater)throw Error('Community breakfast not protected')
 g.parts=0;g.food=0;g.kits=0;g.water=0;b.packGoals={scrap:5};const qs=restockQuote();if(qs.rows.find(r=>r.key==='scrap').take!==5||qs.after!==10)throw Error('Scrap double load incorrect')
 // The second resupply can only move extras above actual reserve, not make new supplies.
 restockCommit(b,qs);if(g.scrap!==5||b.store.scrap!==3)throw Error('Scrap reserve or transfer incorrect')
 save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]()
 if(g.scrap!==5||g.free.store.scrap!==3||g.free.packGoals.scrap!==5)throw Error('Reload lost exact ownership')
 create(true);start(true);if(restockAccess(g.free))throw Error('Legacy restock leaked')
 console.log('Resupply: actual goal and capacity priority, breakfast/work reserves, exact stale and remote guard, double scrap load and saved ownership passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
