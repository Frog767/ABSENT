const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 const eq=(a,b)=>Math.abs(a-b)<1e-6
 create(true,true);start(true,true);g.foes=[];g.grace=90;const b=g.free
 b.penny={joined:true,follow:false,lastFood:b.minutes,lastWater:b.minutes};g.dog=[18,4.98]
 const needs=countyDogNeeds(b);if(needs.hunger||needs.thirst||b.penny.needs)throw Error('Older bonded save retroactive need')
 const food=g.food,water=g.water,store=JSON.stringify(b.store),pos=g.dog.slice(),before=b.minutes
 const forecast=countyDogNeedsAfter(b,360);advanceField(360)
 if(!eq(countyDogNeeds().hunger,forecast.hunger)||!eq(countyDogNeeds().thirst,forecast.thirst)||!eq(forecast.hunger,16.2)||!eq(forecast.thirst,27)||g.food!==food||g.water!==water||JSON.stringify(b.store)!==store||JSON.stringify(g.dog)!==JSON.stringify(pos))throw Error('Waiting dog elapsed needs or auto-consumption')
 g.p=[18,4];countyPennyMenu();if(!ui.innerHTML.includes('16%')||!ui.innerHTML.includes('27%'))throw Error('Current needs not rendered')
 pick('Offer one tinned meal')();if(g.food!==food-1||countyDogNeeds().hunger!==0||b.minutes!==before+365||countyDogOfferReady('food'))throw Error('Finite actual meal')
 pick('Offer one clean bottle')();if(g.water!==water-1||countyDogNeeds().thirst!==0||!eq(countyDogNeeds().hunger,.225)||b.minutes!==before+370)throw Error('Finite actual water')
 if(!eq(countyDogNeedsAfter(b,60).hunger,2.925)||!timePreview(60).includes('Penny · Hunger 3% · Thirst 5%'))throw Error('Future forecast mismatch')
 b.penny.needs={hunger:82,thirst:81};if(countyDogPace()!==3.4)throw Error('High needs pace')
 b.penny.follow=true;g.p=[18,1];const old=g.dog.slice();advanceDog(.1);if(dist(g.dog,old)>.341||dist(g.dog,old)<.01)throw Error('Actual slower movement not applied')
 save();menu();actions[0]();if(countyDogNeeds().hunger!==82||countyDogNeeds().thirst!==81)throw Error('Needs save missing')
 create(true);start(true);g.free.penny={joined:true,needs:{hunger:100,thirst:100}};advanceField(10);if(g.free.penny.needs.hunger!==100||countyDogPosition())throw Error('Legacy companion changed')
 console.log('Water for Two: older save no backfill, remote elapsed needs, explicit finite care, forecast, actual pace and persistent values passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
