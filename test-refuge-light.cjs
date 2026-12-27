const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(1),k=b.kit
 g.p=[r.x-.8,r.z-2.82];g.foes=[];g.grace=80;g.hunger=0;g.thirst=0;g.scrap=2;g.parts=2;k.items.roadLampBattery={type:'lampBattery',place:'pack',left:0};recalcKit();countyDoorWrite(r,true,0);const clock=b.minutes
 const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!e||!actions[e[1]])throw Error('Missing '+label);actions[e[1]]()}
 countyLampMenu(r);choose('Fit wall lamp');const lamp=b.countyLamps[1]
 if(!lamp||g.scrap!==1||g.parts!==1||b.minutes!==clock+15||countyLampLeft(lamp))throw Error('Actual lamp build or free charge')
 choose('Fit spare lamp battery');if(k.items.roadLampBattery||countyLampLeft(lamp)!==120||countyLampOn(lamp))throw Error('Actual battery fit or switch state')
 choose('Switch lamp on');if(!countyLampOn(lamp)||countyRefugeLightInfo().lamp[3]!==1)throw Error('No actual light source')
 advanceField(15);countyLampMenu(r);choose('Switch lamp off');if(countyLampLeft(lamp)!==105||countyRefugeLightInfo().lamp[3]!==0)throw Error('Switch not preserving charge')
 advanceField(20);if(countyLampLeft(lamp)!==105)throw Error('Stopped lamp drained')
 countyLampMenu(r);choose('Switch lamp on');b.countyStoves={1:{until:b.minutes+60}};const lighting=countyRefugeLightInfo();if(lighting.lamp[3]<=0||lighting.heat[3]<=0||lighting.room[0]!==r.x||lighting.room[1]!==r.z)throw Error('Local light/heat shader sources wrong')
 g.p=[0,0];if(countyRefugeLightInfo().lamp[3]||countyRefugeLightInfo().heat[3])throw Error('Light leaked to remote sector')
 advanceField(106);if(countyLampLeft(lamp)!==0||countyLampOn(lamp))throw Error('Elapsed charge not expired while away')
 save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]();if(!g.free.countyLamps[1]||countyLampLeft(g.free.countyLamps[1])||g.free.countyLamps[2])throw Error('Lamp persisted incorrectly')
 console.log('Refuge Light: actual finite installation and battery, switch charge conservation, actual local shader inputs, remote no leak and save expiry passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
