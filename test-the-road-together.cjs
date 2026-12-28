const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);g.foes=[];g.p=[18,7.6];g.dog=[18,4.98];const b=g.free
 b.penny={joined:true,follow:true,needs:{hunger:0,thirst:0}}
 if(dist(g.p,g.dog)>=4.5||countyDogTravelReady()||countyDogJourneyStatus()!=='separated')throw Error('Road through solid wall')
 const dog=g.dog.slice(),origin=g.p.slice();travel(1);if(!ui.innerHTML.includes('clear physical approach'))throw Error('Separated quote absent')
 const commit=pick('Travel without Penny');g.dog=[18,7.8];commit();if(dist(g.p,origin)>.01||!ui.innerHTML.includes('will join the trip'))throw Error('Stale walking quote accepted')
 g.dog=dog.slice();travel(1);pick('Travel without Penny')();if(here().site!==1||b.penny.follow||JSON.stringify(g.dog)!==JSON.stringify(dog))throw Error('Separated road animal teleported')
 g.foes=[];travel(0);pick('Travel without Penny')();g.foes=[];g.p=[-3,-12];g.dog=[-3,-11];b.penny.follow=true
 b.vehicle={checked:true,tireReady:true,roadReady:true,fuel:6000,condition:100,site:0}
 if(!countyDogTravelReady())throw Error('Visible travelling dog not eligible')
 const quote=vehicleQuote(1),fuel=b.vehicle.fuel;vehicleRoadConfirm(1);if(!ui.innerHTML.includes('will join the trip'))throw Error('Sedan companion quote absent')
 b.penny.follow=false;vehicleDrive(quote);if(vehicleSite()!==0||b.vehicle.fuel!==fuel)throw Error('Stale sedan quote accepted')
 vehicleRoadConfirm(1);if(!ui.innerHTML.includes('leaves her there'))throw Error('Waiting sedan quote absent')
 pick('Drive to '+districts[1][2]+' without Penny')();if(vehicleSite()!==1||b.penny.follow||JSON.stringify(g.dog)!==JSON.stringify([-3,-11]))throw Error('Waiting sedan dog moved')
 console.log('The Road Together: physical wall denial, stale walking/vehicle departure guard, explicit quote outcomes and actual no-teleport travel passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
