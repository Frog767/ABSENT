const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const setup=(food,water,kits,order,medical,meals,hp=3,county=true)=>{
  create(true,county);start(true,county);g.foes=[];g.p=[-8,-7.1];g.hp=hp
  const b=g.free;b.minutes=480;b.lastRun=0;b.helped=true;b.roundsOn=true;b.store={food,water,kits,scrap:0,parts:0};b.order=order;b.juneMedicalReserve=medical;b.juneFoodReserve=meals
  return b
 }
 let b=setup(3,0,0,'food',12,0);morningRound()
 if(b.trip?.item!=='water'||b.trip.back!==570||b.store.food!==2||b.store.water!==0||b.juneFoodReserve!==0)throw Error('Food fallback did not select renewable shortage')
 advanceField(90);if(b.store.water!==3||b.juneLastReturn.item!=='water'||b.juneFoodReserve!==0)throw Error('Wrong actual fallback delivery')
 b=setup(0,3,0,'balanced',0,36,2);morningRound()
 if(b.trip?.item!=='food'||b.store.water!==2||!b.trip.foodRoute||b.juneFoodReserve!==36)throw Error('Medical fallback did not select food shortage')
 advanceField(90);if(b.store.food!==3||b.juneFoodReserve!==33||b.juneMedicalReserve!==0)throw Error('Fallback bypassed finite food stock')
 b=setup(0,3,0,'food',0,0,2);morningRound();if(b.trip||b.store.water!==3||b.lastRun!==0)throw Error('Both exhausted wasted a ration')
 b=setup(2,2,0,'kits',0,36,2);morningRound();if(b.trip||b.store.food!==2||b.store.water!==2)throw Error('No genuine shortage: wasted ration')
 b=setup(3,0,0,'food',12,0,2);morningRound();if(b.trip?.item!=='kits'||!b.trip.medicalRoute)throw Error('Nondepleted urgent priority changed')
 b=setup(3,0,0,'food',0,0,3,false);morningRound();if(b.trip?.item!=='food'||b.trip.foodRoute)throw Error('Legacy fallback changed')
 console.log('Another Way Home: genuine renewable/finite fallback, actual receipt and reserve, exhausted/adequate guards, standard urgent and legacy priority unchanged.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
