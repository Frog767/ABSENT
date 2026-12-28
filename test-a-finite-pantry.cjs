const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];g.water=2;const b=g.free
 if(b.juneFoodReserve!=null||countyFoodRouteLeft(b)!==36)throw Error('Retroactive usage')
 const p=ordinaryOutingPlan('water',false,'food');if(p.n!==2||!p.foodRoute||b.juneFoodReserve!=null)throw Error('Read-only food quote wrote stock')
 juneRunQuote('water','food');if(!ui.innerHTML.includes('36 sealed meals remaining'))throw Error('Reserve preview missing');pick('Give one clean bottle')();if(b.juneFoodReserve!==36||g.water!==1)throw Error('Actual departure charged reserve prematurely')
 advanceField(p.back-b.minutes);if(b.juneFoodReserve!==34||b.store.food!==2||b.juneLastReturn.n!==2)throw Error('Finite actual delivery accounting')
 b.minutes=1440+1080;b.lastRun=0;b.porch=true;b.juneFoodReserve=1;g.water=2;const last=ordinaryOutingPlan('water',false,'food');if(last.n!==1)throw Error('Last reserve not capped')
 startOuting('water',false,'food');advanceField(last.back-b.minutes);if(b.juneFoodReserve!==0||b.store.food!==3||b.juneLastReturn.n!==1)throw Error('Porch bonus exceeded reserve')
 b.minutes=3*1440+480;b.lastRun=0;g.water=2;juneRunQuote('water','food');if(!ui.innerHTML.includes('Food route exhausted')||g.water!==2||b.trip)throw Error('Exhausted quote cost resources')
 b.roundsOn=true;b.helped=true;b.order='food';b.store.food=0;b.store.water=2;morningRound();if(b.trip||b.store.food!==0||b.store.water!==2)throw Error('Morning wasted a ration')
 startOuting('water',false,'water');if(!b.trip||b.trip.item!=='water'||b.trip.foodRoute)throw Error('Other ordinary route wrongly limited')
 create(true,true);start(true,true);g.foes=[];g.free.trip={item:'food',n:2,back:g.free.minutes+10,place:'the orchard'};advanceField(10);if(g.free.store.food!==2||g.free.juneFoodReserve!=null)throw Error('Pre-update in-flight route retroactively limited')
 create(true);start(true);g.water=2;g.free.store.food=0;startOuting('water');if(g.free.trip.foodRoute||g.free.juneFoodReserve!=null)throw Error('Legacy reserve introduced')
 console.log('A Finite Pantry: exact immutable old in-flight delivery, read-only new reserve, finite departure/return, capped porch bonus, depleted no-ration guard, other routes and legacy preserved.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
