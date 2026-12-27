const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 create(true,true);start(true,true);const b=g.free;b.vehicle={checked:true,tireReady:true,roadReady:true,site:0,fuel:6000,condition:100};g.p=[-3,-12];g.foes=[];g.grace=80;const m=b.vehicle,q=vehicleQuote(1),t=b.minutes
 if(vehicleRecordedDistance()!==0||vehicleTripRows().length||!vehicleReturnQuote(q).possible)throw Error('Old mileage invented or return quote bad')
 vehicleRoadConfirm(1);if(!ui.innerHTML.includes('Same-route return estimate')||!ui.innerHTML.includes('Current resources cover'))throw Error('Round-trip quote absent')
 choose('Drive to Orchard');const row=vehicleTripRows()[0];if(!row||row.distance!==q.distance||row.fuel!==q.fuel||row.wear!==q.wear||row.at!==t+q.minutes||vehicleRecordedDistance()!==q.distance||m.site!==1)throw Error('Actual first drive mismatch')
 g.foes=[];g.grace=80;let back=vehicleQuote(0);m.fuel=back.fuel;m.condition=back.wear;back=vehicleQuote(0);if(!back.ready||vehicleReturnQuote(back).possible)throw Error('One-way condition should remain possible')
 vehicleRoadConfirm(0);if(!ui.innerHTML.includes('A return would need more fuel or service'))throw Error('One-way warning absent');choose('Drive to Four Corners')
 if(vehicleTripRows().length!==2||vehicleRecordedDistance()!==q.distance+back.distance||m.fuel!==0||m.condition!==0)throw Error('Actual round trip record wrong')
 vehicleLogMenu();if(!ui.innerHTML.includes('Road notebook')||!ui.innerHTML.includes('Recent actual trips'))throw Error('Log not visible')
 save();menu();choose('Continue sandbox');if(vehicleTripRows().length!==2||vehicleRecordedDistance()!==q.distance+back.distance)throw Error('Log lost')
 for(let i=0;i<20;i++)recordVehicleTrip(g.free.vehicle,q,g.free.minutes+i);if(vehicleTripRows().length!==16||vehicleRecordedDistance()!==q.distance*21+back.distance)throw Error('Bound or cumulative mileage wrong')
 create(true);start(true);g.p=[-3,-12];g.foes=[];vehicleMenu();if(ui.innerHTML.includes('Road notebook'))throw Error('Legacy changed')
 console.log('Road Notebook: exact same-route reserve estimate, allowed one-way trip, actual two-drive fuel/wear/time/distance records, bounded history and saved mileage passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
