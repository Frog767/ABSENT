const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-7.1];g.foes=[];g.grace=90;g.hunger=g.thirst=95;g.food=g.water=2;const now=b.minutes
 const find=label=>{const it=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));return it&&actions[it[1]]},tap=label=>{const action=find(label);if(!action)throw Error('Missing '+label);action()}
 alarm();tap('Eight hours');if(find('Sleep until'))throw Error('Unaffordable alarm active')
 const stale=find('Eat before sleep');tap('Eat before sleep');tap('Drink before sleep')
 if(g.food!==1||g.water!==1||g.hunger!==30||g.thirst!==30||b.minutes!==now||mode!=='alarm'||b.homeSleepLog)throw Error('Home prep wrong')
 tap('Eight hours');if(!find('Sleep until'))throw Error('Home alarm did not recalculate')
 g.p=[30,30];stale();if(g.food!==1||b.minutes!==now)throw Error('Remote stale home meal')
 const h=firHomes[0];g.p=[-22,h.z];g.foes=[];b.safehouse=h.id;const hs=firState(h);hs.door=hs.window=false;g.hunger=95;g.thirst=30;alarm(h);tap('Eat before sleep');if(g.food!==0||g.hunger!==30||b.minutes!==now)throw Error('Home prep failed')
 const r=countyRoomAt(1);g.p=[r.x-.65,r.z-1.75];g.foes=[];b.countyCots={1:true};countyDoorWrite(r,true,0);g.food=g.water=1;g.hunger=g.thirst=95
 countySleepMenu(r);if(find('Sleep 2 hours'))throw Error('Unaffordable cot sleep')
 const oldDrink=find('Drink before sleep');tap('Eat before sleep');tap('Drink before sleep')
 if(g.food||g.water||g.hunger!==30||g.thirst!==30||b.minutes!==now||!find('Sleep 2 hours')||b.countySleepLog)throw Error('Cot prep did not recalculate')
 g.water=1;countyDoorWrite(r,false,0);oldDrink();if(g.water!==1)throw Error('Unsafe stale cot prep')
 console.log('Rest Prep: home and refuge real finite meals/water, exact unchanged clock, reevaluated alarms and stale/remote/danger rejection passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
