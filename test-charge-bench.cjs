const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 create(true,true);start(true,true);const b=g.free,k=b.kit;g.p=[-8,-8];g.foes=[];g.grace=80;g.scrap=4;g.parts=3;b.mech={installed:true,until:b.minutes+80};k.items.emptyLamp={type:'flashlight',place:'pack',left:0,charge:0};k.items.spare={type:'lampBattery',place:'pack',left:0};recalcKit()
 const t=b.minutes;mechMenu();choose('Lamp charging bench');choose('Fit lamp charging bench');if(!b.mech.lampCharger||g.scrap!==2||g.parts!==2||b.minutes!==t+25||powerLeft()!==55)throw Error('Finite fitting wrong')
 choose('Charge field flashlight');if(!ui.innerHTML.includes('0 → 120 min')||!ui.innerHTML.includes('55 → 10 min'))throw Error('Recharge quote wrong')
 choose('Charge field flashlight');if(b.minutes!==t+70||powerLeft()!==10||flashlightCharge(k.items.emptyLamp)!==120||lampBatteryIds().length!==1||activeFlashlight())throw Error('Actual charge/material/heat wrong')
 if(lampRechargeReady('emptyLamp'))throw Error('Charging nonempty lamp');k.items.emptyLamp.charge=0;if(lampRechargeReady('emptyLamp'))throw Error('Insufficient power allowed')
 b.mech.until=b.minutes+60;g.p=[-23,-8];if(lampRechargeReady('emptyLamp'))throw Error('Remote charge allowed')
 g.p=[-8,-8];save();menu();choose('Continue sandbox');if(!g.free.mech.lampCharger||lampBatteryIds().length!==1)throw Error('Saved bench or spare lost')
 create(true);start(true);g.p=[-8,-8];g.foes=[];g.free.mech={installed:true,until:g.free.minutes+80};mechMenu();if(ui.innerHTML.includes('Lamp charging bench'))throw Error('Legacy changed')
 console.log('Charge Bench: finite physical fitting, exact power/time quote, real discharged lamp recharge, no spare or fuel creation, insufficient/remote rejection and saved bench passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
