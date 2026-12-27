const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 function press(text){const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text));if(!row||typeof actions[row[1]]!=='function')throw Error('Missing action '+text);actions[row[1]]()}
 create(true,true);start(true,true);g.foes=[];g.p=[-3,-12];g.grace=60;g.scrap=5;g.parts=2
 g.free.kit.items['test-pump']={type:'tirePump',place:'pack',left:3};g.free.kit.items['test-fuel']={type:'fuel',place:'pack',left:0};g.free.kit.items['test-fuel-b']={type:'fuel',place:'pack',left:0};recalcKit()
 vehicleMenu();press('Inspect stranded vehicle');press('Mark tire serviced');let t=g.free.minutes;press('Restore engine')
 let m=g.free.vehicle;if(!m.roadReady||m.condition!==100||m.fuel!==0||g.scrap!==3||g.parts!==1||g.free.minutes-t!==35)throw Error('Engine cost/clock')
 if(vehicleQuote(1).ready)throw Error('Travel without fuel')
 press('Refuel');if(fuelIds().length!==1||m.fuel!==3000)throw Error('Fuel consumption')
 press('Refuel');if(fuelIds().length||m.fuel!==6000)throw Error('Second fuel consumption')
 const q=vehicleQuote(1);const old=vehiclePosition();t=g.free.minutes;press('Choose road destination');press('Orchard');press('Drive to Orchard')
 m=g.free.vehicle;if(vehicleSite()!==1||m.fuel!==6000-q.distance||m.condition!==100-q.wear||g.free.minutes-t!==q.minutes||!vehicleNear()||!clear(...g.p)||clear(...vehiclePosition())||!clear(...old))throw Error('Travel position, collision or accounting')
 g.foes=[];g.cool=0;g.evade=0;vehicleMenu();press('Service engine');if(m.condition!==100||g.scrap!==2)throw Error('Repair accounting')
 const parked=vehiclePosition();g.foes=[];travel(0);press('Travel now');if(vehicleNear()||vehicleSite()!==1||vehiclePosition().some((x,i)=>x!==parked[i])||vehicleQuote(2).ready)throw Error('Walking moved car or allowed remote travel')
 save();menu();press('Continue sandbox');if(vehicleSite()!==1||g.free.vehicle.fuel!==6000-q.distance)throw Error('Vehicle save')
 for(let i=0;i<districts.length;i++){
  const p=vehicleParking(i);g.free.vehicle.site=i;g.p=[p[0]-1.65,p[1]];cx=g.p[0];cz=g.p[1];stream()
  if(!clear(...g.p)||!vehicleNear()||clear(...p))throw Error('Parking collision site '+i+' at '+g.p)
 }
 create(true);start(true);g.p=[-3,-12];g.foes=[];g.free.vehicle={roadReady:true,site:4,checked:true,tireReady:true,fuel:6000,condition:100};vehicleMenu()
 if(vehicleSite()||vehicleQuote(1)||!vehicleNear()||!ui.innerHTML.includes('Vehicles are not drivable yet'))throw Error('Legacy vehicle altered')
 console.log('Roadworthy: finite repair, fuel, route timing and wear, physical unique sedan across all nine sites, remote rejection, save and legacy preservation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
