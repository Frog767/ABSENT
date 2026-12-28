const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=p=>{g.p=p;cx=p[0];cz=p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()}
 create(true,true);start(true,true);g.water=10;g.scrap=5;const b=g.free,d=countyContactWindow(8),room=countyRoomAt(8);b.minutes=(d.first-1)*1440+600;at([room.x+.82,room.z-2.14]);fieldAction();choose('Share 1 clean water');choose('Trade 1 clean water');choose('Discuss joining Red Pine');choose('Agree to meet again')
 const rec=b.countyContacts[8];if(!rec.invited||rec.waitUntil!==dayNumber()+3||b.noel)throw Error('Invitation prematurely creates resident')
 choose('Leave');at([-8,8.1]);b.kit.items.noelTest={type:'cloth',place:'pack',left:0};const cloth=clothIds().length;recalcKit();mechanicSupport();const t=b.minutes;choose('Fit garage berth');if(!b.garageCot||b.minutes!==t+25||g.scrap!==3||clothIds().length!==cloth-1)throw Error('Berth cost mismatch')
 at([room.x+.82,room.z-2.14]);fieldAction();choose('Invite Noel to garage');choose('Confirm invitation')
 if(!b.noel?.arrives||!rec.recruited||countyContactActor())throw Error('Recruit not real / duplicate contact')
 advanceField(119);if(!b.noel.arrives)throw Error('Early arrival');advanceField(1);if(b.noel.arrives)throw Error('Arrival not processed')
 at([-8,8]);if(!noelAtHome())throw Error('Missing home actor');at([-8,-8])
 b.vehicle={roadReady:true,site:0,fuel:800,condition:45};b.store.food=6;b.store.water=6;b.store.scrap=8;b.rations={enabled:true};b.len={work:false};b.dee={maintenance:false};b.rhea={work:false};b.minutes=dayNumber()*1440+479
 if(tableForecast(b).rows.map(q=>q.name).join(',')!=='June,Len,Dee,Rhea,Noel')throw Error('Forecast excludes or misorders resident')
 advanceField(1)
 if(b.store.food!==1||b.store.water!==1||b.store.scrap!==7||b.vehicle.condition!==70||b.vehicle.fuel!==800||b.noelNotes.at(-1).scrap!==1)throw Error('Breakfast/work not finite: '+JSON.stringify({s:b.store,m:b.vehicle,r:b.noel}))
 noelWork();if(b.vehicle.condition!==70)throw Error('Duplicate work')
 b.vehicle.site=3;if(!noelPlan(b).includes('not parked'))throw Error('Remote repair');b.vehicle.site=0
 b.patrolKey=patrolKey(vehiclePoint);g.foes=[{hp:3,p:vehiclePoint.slice()}];if(!noelPlan(b).includes('Infected'))throw Error('Unsafe repair');g.foes=[]
 b.vehicle.condition=76;if(!noelPlan(b).includes('75%'))throw Error('Unneeded repair');b.vehicle.condition=70
 b.store.scrap=optionalWorkReserve(b,'scrap');if(!noelPlan(b).includes('reserve'))throw Error('Reserve ignored');b.store.scrap=8
 mechanicSupport();choose('Mechanic shift records');if(!ui.innerHTML.includes('Repaired sedan'))throw Error('Shift invisible')
 for(let i=0;i<4;i++){b.store.food=0;b.store.water=0;b.minutes=dayNumber()*1440+479;advanceField(1)}
 if(b.noel||!rec.departed||!b.noelNotes.at(-1).outcome.includes('Left')||b.vehicle.condition!==70)throw Error('Shortage did not cause departure')
 save();menu();choose('Continue sandbox');if(g.free.noel||!g.free.garageCot||!g.free.countyContacts[8].recruited||g.free.noelNotes.length!==5)throw Error('Community record lost or resident revived')
 create(true);start(true);at([-8,-8]);diner();if(ui.innerHTML.includes('Mechanic support')||g.free.noel)throw Error('Legacy resident leaked')
 console.log('Garage crew: two-step recruitment, cloth and scrap cost, actual delayed arrival, physical presence, fifth ordered breakfast, reserve/parking/safety, finite sedan condition, departure and persistence passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
