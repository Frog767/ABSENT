const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit,r=countyRoomAt(2);g.foes=[];g.grace=80;g.p=[r.x+1.75,r.z-.05];cx=g.p[0];cz=g.p[1];stream()
 const f=countyRoomFocus(),stock=countyInteriorStock(f);if(f.n!==2||stock.parts!==1)throw Error('Known fixture missing')
 k.items={bag:{type:'daypack',place:'pack',left:60},countyPackGear:{type:'cloth',place:countyGearPlace(2,2),left:0}};k.slots={Back:'bag'};recalcKit();Object.assign(g,{scrap:3,food:4,water:2,parts:0,kits:0});b.packGoals={scrap:1,food:2}
 if(!countyGoalAccess(f,stock,b))throw Error('Actual fixture access missing')
 const q=countyGoalQuote(f,stock,'store');if(q.total!==2||q.afterStorage!==4||q.rows.find(r=>r.key==='scrap').move!==1||q.rows.find(r=>r.key==='food').move!==1)throw Error('Exact goal and capacity incorrect')
 b.packGoals.food=4;countyGoalCommit(f,stock,b,q);if(stock.scrap||g.scrap!==3)throw Error('Stale quote applied')
 b.packGoals.food=2;g.p=[0,0];countyGoalCommit(f,stock,b,q);if(stock.scrap||g.scrap!==3)throw Error('Remote quote applied')
 g.p=[r.x+1.75,r.z-.05];countyGoalCommit(f,stock,b,q);if(g.scrap!==2||g.food!==3||stock.scrap!==1||stock.food!==1||stock.parts!==1)throw Error('Actual store ownership wrong')
 g.scrap=g.food=0;const refill=countyGoalQuote(f,stock,'take');if(refill.total!==2||refill.afterStorage!==1)throw Error('Actual refill quote wrong')
 countyGoalCommit(f,stock,b,refill);if(g.scrap!==1||g.food!==1||stock.scrap||stock.food||stock.parts!==1||k.items.countyPackGear.place!==countyGearPlace(2,2))throw Error('Exact refill or gear ownership wrong')
 save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]()
 if(g.scrap!==1||g.food!==1||g.free.countyInteriors[2][2].parts!==1)throw Error('Save lost actual stock')
 create(true);start(true);if(countyGoalAccess(f,stock,g.free))throw Error('Legacy county goal transfer leaked')
 console.log('County Pack: shared actual goal quote, independent fixture capacity and existing gear, exact store/refill and stale/remote/save guard passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
