const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=p=>{g.p=p;cx=p[0];cz=p[1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()}
 create(true,true);start(true,true);const b=g.free,k=b.kit;at([8,8]);rummage(3);const t=b.minutes;choose('Take field flashlight');const lamp=k.items.relayFlashlight;if(!lamp||lamp.charge!==120||b.minutes!==t+8||!b.flashlightFound)throw Error('Finite flashlight find wrong')
 at([8,-8]);rummage(1);choose('Search spare lamp battery');if(lampBatteryIds().length!==1)throw Error('Finite battery find')
 if(!toggleFlashlight('relayFlashlight')||!activeFlashlight())throw Error('Switch failed')
 g.night=true;g.quiet=true;if(infectedSightRange()!==8.4)throw Error('Real night light exposure wrong')
 const now=b.minutes;advanceField(30);if(lamp.charge!==90||b.minutes!==now+30)throw Error('Charge/time mismatch')
 const visual=flashlightVisual(1);if(visual.ranges.some(r=>!Number.isFinite(r)||r<.5||r>8)||visual.strength!==1)throw Error('Invalid light ranges')
 if(replaceFlashBattery('relayFlashlight'))throw Error('Nonempty charge replaced')
 advanceField(90);if(activeFlashlight()||lamp.charge!==0||b.flashlightOn)throw Error('Exact discharge failed')
 if(!replaceFlashBattery('relayFlashlight')||lamp.charge!==120||lampBatteryIds().length!==0||activeFlashlight())throw Error('Battery replacement or off state incorrect')
 toggleFlashlight('relayFlashlight');const id=groundPile();kitMove('relayFlashlight',id);if(activeFlashlight()||b.flashlightOn)throw Error('Dropped light stayed active')
 kitMove('relayFlashlight','pack');toggleFlashlight('relayFlashlight');save();menu();choose('Continue sandbox');if(!activeFlashlight()||flashlightCharge(activeFlashlight())!==120)throw Error('Saved active charge lost')
 create(true);start(true);at([8,8]);rummage(3);if(ui.innerHTML.includes('Take field flashlight')||infectedSightRange()!==(g.quiet?5.3:12.8))throw Error('Legacy changed')
 console.log('Field Lamp: finite physical flashlight and battery finds, exact charge/time depletion, night visibility tradeoff, clipped light ranges, real replacement/drop and save passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
