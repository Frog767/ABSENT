const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(1),k=b.kit
 g.p=[r.x-.65,r.z-1.75];g.foes=[];g.grace=80;g.hunger=0;g.thirst=0;b.fatigue=75;b.wetness=70;b.coldStrain=35;b.minutes=240
 countyDoorWrite(r,true,0);if(!countySleepReason(r,b,120).includes('cot'))throw Error('Cot requirement missing');b.countyCots={1:true}
 const choices=countySleepOptions(b);if(!choices.some(o=>o.minutes===120&&o.label.includes('dawn'))||choices.some(o=>o.label.includes('dusk')))throw Error('Dawn alarm wrong')
 const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));if(!e||!actions[e[1]])throw Error('Missing '+label);actions[e[1]]()}
 countySleepMenu(r);choose('Sleep 2 hours');const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith('Sleep now'));const stale=actions[e[1]]
 b.minutes=241;stale();if(b.countySleepLog||b.minutes!==241)throw Error('Stale alarm changed clock')
 b.minutes=240;const before=countySleepVitals(b);countySleepMenu(r);choose('Sleep 2 hours');choose('Sleep now')
 const log=b.countySleepLog[1],after=countySleepVitals(b)
 if(b.minutes!==360||log.start!==240||log.end!==360||after.fatigue>=before.fatigue||after.hunger<=before.hunger||after.thirst<=before.thirst||JSON.stringify(log.before)!==JSON.stringify(before)||JSON.stringify(log.after)!==JSON.stringify(after))throw Error('Actual sleep or summary wrong')
 if(!ui.innerHTML.includes('How you woke')||!ui.innerHTML.includes('120 min elapsed')||b.countySleepLog[2])throw Error('Local summary missing or leaked')
 save();menu();const cont=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[cont[1]]();if(g.free.countySleepLog[1].end!==360||g.free.countySleepLog[2])throw Error('Sleep record lost')
 console.log('Long Road Rest: actual cot prerequisite, correct dawn alarm, stale rejection, elapsed needs and vitals, independent saved summary passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
