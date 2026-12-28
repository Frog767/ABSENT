const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(1),k=b.kit
 g.p=[r.x+.5,r.z+.12];g.foes=[];g.grace=80;g.hunger=0;g.thirst=0;g.scrap=3;g.parts=2;g.water=3;b.wetness=80
 k.items.rkFuel={type:'fuel',place:'pack',left:0};k.items.rkFish={type:'fishRaw',place:'pack',left:0,until:b.minutes+180};recalcKit()
 countyDoorWrite(r,true,0);const clock=b.minutes
 const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));if(!e||!actions[e[1]])throw Error('Missing '+label);actions[e[1]]()}
 countyStoveMenu(r);choose('Fit road stove');if(!b.countyStoves?.[1]||g.scrap!==1||g.parts!==1||b.minutes!==clock+25)throw Error('Actual stove fit failed')
 countyStoveMenu(r);choose('Start stove');if(k.items.rkFuel||countyStoveLeft(r)!==90||shelterHeatUntil()!==b.minutes+90)throw Error('Actual fuel cost or heat wrong')
 const heat=b.countyStoves[1].until;countyDoorWrite(r,false,0);if(shelterHeatUntil()!==0||countyStovePowered(r,1))throw Error('Unsecured stove heat or cooking allowed');countyDoorWrite(r,true,0)
 countyStoveMenu(r);choose('Prepare fish');const cook=skillMinutes('cooking',20);choose('Cook fish')
 if(k.items.rkFish.type!=='fishCooked'||g.water!==2||Math.abs(countyStoveLeft(r)-(90-cook))>1e-7||k.items.rkFish.warmUntil<=b.minutes)throw Error('Actual fish cooking or fuel time wrong')
 const oldWet=clothingWetness();countyStoveMenu(r);choose('Dry clothing');choose('Dry clothing · 20 min')
 if(clothingWetness()>=oldWet||b.countyStoves[1].until!==heat)throw Error('Drying not actual or heat created')
 g.p=[0,0];if(countyStovePowered(r,1)||shelterHeatUntil())throw Error('Remote cooking or heat')
 advanceField(100);if(countyStoveLeft(r)!==0||b.countyStoves?.[2])throw Error('Fuel not expired or leaked rooms')
 save();menu();const cont=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[cont[1]]();if(!g.free.countyStoves[1]||countyStoveLeft(r)!==0||g.free.kit.items.rkFish.type!=='fishCooked')throw Error('Saved stove or food lost')
 console.log('Road Kitchen: actual local fit, finite fuel, secured heat, real fish preparation and drying, remote rejection and saved expiry passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
