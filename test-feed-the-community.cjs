const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 const set=(food=15,water=2)=>{create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;const b=g.free;b.minutes=479;b.nextRain=1080;b.helped=true;b.roundsOn=true;b.rations={enabled:true};b.len={work:false};b.dee={maintenance:false};b.rhea={work:false};b.noel={work:false};b.inez={work:false};b.store.food=food;b.store.water=water;b.store.kits=0;return b}
 let b=set();const before=JSON.stringify(g);supplyBoard();if(!ui.innerHTML.includes('Next breakfast priority')||JSON.stringify(g)!==before)throw Error('Readout mutated state');action('Next breakfast')();if(b.order!=='table'||b.trip||b.store.food!==15||b.store.water!==2)throw Error('Selection dispatched')
 const q=communityTableRunPlan(b);if(q.need!==6||q.shortWater!==4||q.spare.food!==9||q.target!=='water'||q.source!=='food')throw Error('Actual table preview '+JSON.stringify(q))
 const pack=[g.food,g.water];advanceField(1)
 if(b.trip?.item!=='water'||b.trip.n!==4||b.trip.back!==570||b.store.food!==8||b.store.water!==0||g.food!==pack[0]||g.water!==pack[1])throw Error('Actual morning dispatch '+JSON.stringify({trip:b.trip,stock:b.store}))
 const prior=JSON.stringify(b.store);morningRound();if(JSON.stringify(b.store)!==prior)throw Error('Duplicate trip')
 advanceField(90);if(b.trip||b.store.water!==4||b.juneLastReturn?.item!=='water'||b.juneLastReturn?.n!==4||b.juneFoodReserve!=null)throw Error('Actual renewable delivery')
 save();menu();actions[0]();if(g.free.order!=='table'||g.free.store.water!==4)throw Error('Order not persisted')
 b=set(12,2);b.order='table';advanceField(1);if(b.trip||b.store.food!==6||b.store.water!==0)throw Error('No-spare table ration spent')
 b=set(15,10);b.order='table';b.workReserves={water:5};g.hp=2;b.juneMedicalReserve=0;const exhausted=communityTableRunPlan(b);if(exhausted.plan||!exhausted.reason.includes('exhausted'))throw Error('Exhausted urgent route spent')
 b=set(15,2);b.order='table';g.hp=2;b.juneMedicalReserve=0;advanceField(1);if(b.trip?.item!=='water'||b.store.food!==8||b.juneMedicalReserve!==0)throw Error('Exhausted medical route fallback')
 b=set(15,2);b.order='table';g.hp=2;advanceField(1);if(b.trip?.item!=='kits'||b.store.food!==8||b.juneMedicalReserve!==12)throw Error('Available medical route not first')
 b=set(3,9);b.order='table';b.workReserves={water:5};const protectedWater=communityTableRunPlan(b);if(protectedWater.plan||protectedWater.spare.water!==0||protectedWater.protectedStock.water!==11)throw Error('Explicit work reserve was protected incorrectly')
 b=set(5,10);b.order='table';b.kit.items.testFresh={type:'roll',place:freshShelf,left:0,until:2000};const fresh=communityTableRunPlan(b);if(fresh.shortFood!==0||fresh.protectedStock.food!==5)throw Error('Actual edible shared food ignored')
 create(true);start(true);g.free.order='table';if(supplyOrder(g.free)!==supplyOrders.balanced)throw Error('Legacy order leaked');supplyBoard();if(ui.innerHTML.includes('Next breakfast priority'))throw Error('Legacy UI leaked')
 console.log('Feed the Community: actual opt-in, six breakfasts, protected surplus dispatch and exact renewable return, no spare, medical finite fallback, edible food/work reserve, persisted order and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
