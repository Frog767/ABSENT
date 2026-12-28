const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label+' '+mode);a()}
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(1),k=b.kit
 g.p=[r.x+.5,r.z+.12];g.foes=[];g.grace=80;g.cool=g.evade=0;g.hunger=0;g.thirst=70;g.scrap=3;g.parts=2;g.water=0
 k.items.rkFuel={type:'fuel',place:'pack',left:0};k.items.rawA={type:'raw',place:'pack',left:0};k.items.rawB={type:'raw',place:'pack',left:0};recalcKit();countyDoorWrite(r,true,0)
 countyStoveMenu(r);tap('Fit road stove');tap('Start stove')
 const before=b.minutes,heat=b.countyStoves[1].until,raw=rawBottles().length
 tap('Heat one untreated portion');const stale=row('Heat one untreated portion');b.minutes+=1;stale();if(rawBottles().length!==raw||g.water)throw Error('Stale clock accepted')
 tap('Heat one untreated portion');const unsafe=row('Heat one untreated portion');countyDoorWrite(r,false,0);unsafe();if(rawBottles().length!==raw||g.water)throw Error('Open road shelter accepted');countyDoorWrite(r,true,0)
 countyStoveMenu(r);tap('Heat one untreated portion');const remote=row('Heat one untreated portion');g.p=[0,0];remote();if(rawBottles().length!==raw||g.water)throw Error('Remote road cooking accepted');g.p=[r.x+.5,r.z+.12]
 countyStoveMenu(r);tap('Heat one untreated portion');const moved=row('Heat one untreated portion'),id=rawBottles()[0];k.items[id].place='other';moved();if(g.water||k.items[id].place!=='other')throw Error('Moved raw accepted');k.items[id].place='pack'
 countyStoveMenu(r);tap('Heat one untreated portion');tap('Heat one untreated portion');if(g.water!==1||rawBottles().length!==raw-1||b.minutes!==before+21||b.countyStoves[1].until!==heat||countyStoveLeft(r)!==69||fuelIds().length)throw Error('Actual road treatment wrong')
 b.countyStoves[1].until=b.minutes+19;countyStoveMenu(r);if(row('Heat one untreated portion'))throw Error('Insufficient heat accepted')
 const h=firHomes[0],s=firState(h);g.p=[-23.25,h.z-1.3];g.foes=[];g.cool=g.evade=0;s.door=s.window=s.locked=false;b.safehouse=h.id;s.stove={until:b.minutes+20};houseStoveMenu(h)
 const t=b.minutes;tap('Heat one untreated portion');tap('Heat one untreated portion');if(g.water!==2||rawBottles().length||b.minutes!==t+20||houseStoveLeft(h))throw Error('Actual house treatment or exact heat expiry wrong')
 create(true);start(true);if(stoveWaterReady(()=>true))throw Error('Legacy changed')
 console.log('Water at the Stove: actual finite road fuel, raw-to-clean conversion and exact heat/time, stale source/clock, unsafe/remote/insufficient rejection and house expiry passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
