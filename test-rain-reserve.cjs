const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const press=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text);actions[row[1]]()}
 create(true,true);start(true,true);g.p=[-8,-7];cx=-8;cz=-7;g.foes=[];g.grace=60;stream()
 const b=g.free,s=b.store;g.scrap=10;b.filter=true;b.rainCatchment=true;b.nextRain=b.minutes+300;let t=b.minutes
 waterStation();press('Fit covered reserve');if(rainReserveCount(b)||g.scrap!==7||b.minutes!==t+30)throw Error('Reserve build resources/time')
 b.filterUsed=11;s.water=0;b.minutes=b.nextRain-1
 const q=rainReserveQuote(b);if(q.clean!==1||q.raw!==2||q.lost)throw Error('Quote mismatch')
 advanceField(1);if(s.water!==1||rainReserveCount(b)!==2||filterLeft(b)!==0)throw Error('Overflow not conserved')
 b.minutes=b.nextRain-1;b.rainReserve.count=5;advanceField(1);if(s.water!==1||rainReserveCount(b)!==6)throw Error('Cap or clean duplicate')
 waterStation();press('Clean filter');const pack=g.water,pre=s.water;t=b.minutes;press('Treat stored 3')
 if(s.water!==pre+3||g.water!==pack||rainReserveCount(b)!==3||filterLeft(b)!==9||b.minutes!==t+45)throw Error('Actual clean stock/cost/time mismatch')
 b.len={maintenance:true};b.dee=null;b.rations={enabled:false};s.food=2;s.water=2;b.minutes=(dayNumber())*1440+479
 const plan=maintenancePlan(b);if(plan.kind!=='reserveWater')throw Error('Scarce locker no water priority')
 advanceField(1);if(s.water!==2||s.food!==1||rainReserveCount(b)!==2||filterLeft(b)!==8||b.len.done!=='Treated stored rain water')throw Error('One fed resident job conservation')
 save();menu();press('Continue sandbox');if(rainReserveCount()!==2||g.free.store.water!==2)throw Error('Reserve not saved')
 create(true);start(true);const legacy=g.free;legacy.filter=true;legacy.filterUsed=12;legacy.rainReserve={count:0};legacy.minutes=legacy.nextRain-1;advanceField(1);if(rainReserveCount(legacy)||treatReservePortion(legacy))throw Error('Legacy rules changed')
 console.log('Rain Reserve: finite construction, exact overflow/capacity, batch treatment timing/stock, fed resident shared treatment, persistence and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
