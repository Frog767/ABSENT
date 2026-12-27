const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.grace=80;g.p=[-8,-7.1];const b=g.free,k=b.kit
 b.dee={maintenance:true};for(const key of ['rhea','noel','inez'])b[key]={work:true}
 b.store={food:40,water:40,scrap:20,parts:0,kits:0};b.filter=true;b.rhea.priority=5;b.vehicle={roadReady:true,site:0,condition:30};b.patrolKey=patrolKey();b.coldReserve={shared:true}
 const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!e||!actions[e[1]])throw Error('Missing '+label);actions[e[1]]()}
 residentRestPlanning();for(const name of ['Dee','Rhea','Noel','Inez'])choose('Enable '+name+' rest rota')
 function day(i){
  b.minutes=(i-1)*1440+479;b.nextRain=(i-1)*1440+1080;b.filterUsed=12;b.vehicle.condition=30;b.mech={installed:true,until:b.minutes+60}
  k.items['cloth'+i]={type:'cloth',place:medicalClothPlace,left:0};k.items['fruit'+i]={type:'apple',place:freshShelf,left:0,until:b.minutes+120};recalcKit()
  const before={food:b.store.food,water:b.store.water,scrap:b.store.scrap,kits:b.store.kits}
  advanceField(1);return before
 }
 for(const n of [1,2]){
  const before=day(n)
  if([b.dee,b.rhea,b.noel,b.inez].some(r=>r.workStreak!==n)||b.dee.done!=='Cleaned rain filter'||b.rhea.done!=='Prepared one dressing'||!b.noel.done.startsWith('Repaired sedan')||!b.inez.done.startsWith('Chilled one')||b.store.food!==before.food-4||b.store.water!==before.water-5||b.store.scrap!==before.scrap-1)throw Error('Real shift not counted '+n+' '+JSON.stringify([b.dee,b.rhea,b.noel,b.inez]))
 }
 const before=day(3)
 if([b.dee,b.rhea,b.noel,b.inez].some(r=>r.workStreak!==0||r.done!=='Scheduled rest')||b.filterUsed!==12||b.vehicle.condition!==30||b.store.food!==before.food-4||b.store.water!==before.water-4||b.store.scrap!==before.scrap||b.store.kits!==before.kits||k.items.fruit3.place!==freshShelf)throw Error('Rest day consumed optional stock')
 day(4);if([b.dee,b.rhea,b.noel,b.inez].some(r=>r.workStreak!==1))throw Error('Did not return to work')
 const snapshot=JSON.stringify([b.dee,b.rhea,b.noel,b.inez].map(r=>[r.restRota,r.workStreak]));save();menu();actions.find(Boolean)();if(JSON.stringify([g.free.dee,g.free.rhea,g.free.noel,g.free.inez].map(r=>[r.restRota,r.workStreak]))!==snapshot)throw Error('Rest rota persistence')
 function grounds(){
  create(true,true);start(true,true);g.p=[-8,-7];cx=-8;cz=-7;g.foes=[];stream();const b=g.free;b.patrolKey=patrolKey();b.security={condition:3,door:{closed:false,wear:0}};b.dee={maintenance:true,restRota:true,workStreak:1};b.store.food=4;b.store.water=4;b.store.scrap=3;b.minutes=479
  const f={p:[-8,-18],home:[-8,-18],angle:0,hp:0,id:0,wait:0,alert:0};g.foes=[f];seedCorpse(f);rememberPatrol();advanceField(1)
  if(!b.groundsTask||b.groundsTask.worker!=='Dee'||b.dee.workStreak!==1||b.dee.rotaPendingDay!==dayNumber())throw Error('Delayed duty counted early')
  return b
 }
 let z=grounds();advanceField(z.groundsTask.finish-z.minutes);if(z.dee.workStreak!==2||z.dee.rotaPendingDay||z.dee.done!=='Cleared one body')throw Error('Completed duty not counted')
 z=grounds();z.security.door.closed=true;advanceField(z.groundsTask.finish-z.minutes);if(z.dee.workStreak!==0||z.dee.rotaPendingDay||z.dee.done!=='Grounds duty interrupted')throw Error('Interrupted duty counted')
 console.log('Rest Planning: four actual independent cycles, exact meal and work conservation, return, save and actual delayed grounds completion/abort passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
