const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 const prepare=()=>{create(true,true);start(true,true);g.p=[-8,-8.4];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=15;g.cool=g.evade=0;g.hunger=30;g.thirst=80;g.stam=25;const b=g.free;b.minutes=900;b.nextRain=1080;b.filter=true;b.filterUsed=2;b.store.water=0;b.security={condition:1,door:{closed:true,wear:0}};b.fatigue=10;return b}
 let b=prepare(),stock=()=>JSON.stringify({minute:b.minutes,water:b.store.water,filter:b.filterUsed,hunger:g.hunger,thirst:g.thirst,fatigue:b.fatigue,needs:b.needStrain,stamina:g.stam,grace:g.grace,record:b.homeSleepLog||null,watch:b.security.condition,door:redPineDoorState()})
 // The same original clock, patrol, grace and safety operation on each hour.
 const original=patrolRefresh;let steps=[];patrolRefresh=()=>{steps.push(b.minutes);original()}
 const before=JSON.stringify(g),choices=homeWaitSlots(b,true);if(!choices.some(q=>q.delta===180&&q.title==='Evening rain')||!choices.some(q=>q.delta===240)||homeWaitSlots(b).some(q=>q.delta>60)||JSON.stringify(g)!==before)throw Error('Extended exact event, original short or read-only options wrong')
 homeWaitMenu();tap('Wait 240 minutes');if(!ui.innerHTML.includes('Hourly safety rechecks')||!ui.innerHTML.includes('Serious deprivation')||JSON.stringify(g)!==before)throw Error('Read-only long quote')
 tap('Wait awake until');const actual=stock();if(steps.join(',')!=='960,1020,1080,1140'||b.store.water!==2||b.filterUsed!==4||g.thirst!==100||b.homeSleepLog||g.stam>25||b.minutes!==1140)throw Error('Long clock/supply/sleep '+actual)
 b=prepare();steps=[];for(let i=0;i<4;i++){if(homeWaitReason(b))throw Error('Fixture unsafe');advanceField(60,1,false,false);g.grace=Math.max(0,g.grace-60);patrolRefresh()}if(stock()!==actual)throw Error('Long operation diverged from original repeated waits '+stock()+' / '+actual)
 b=prepare();steps=[];let parts=[];const af=advanceField;advanceField=(part,...args)=>{parts.push(part);af(part,...args)};const f=homeWaitAdvance(b,120.5);advanceField=af;if(f.elapsed!==120.5||parts.some(n=>n<1||n>60)||parts.length!==3)throw Error('Subminute event became walking '+JSON.stringify({f,parts}))
 b=prepare();steps=[];patrolRefresh=()=>{steps.push(b.minutes);original();if(steps.length===2)redPineDoorWrite(false,0)}
 homeWaitMenu();tap('Wait 240 minutes');tap('Wait awake until');if(b.minutes!==1020||steps.length!==2||b.store.water||!ui.innerHTML.includes('Wait interrupted')||!ui.innerHTML.includes('120 of 240'))throw Error('Unsafe interruption did not stop exactly')
 patrolRefresh=original;b=prepare();homeWaitMenu();tap('Wait 240 minutes');const stale=row('Wait awake until');b.minutes++;stale();if(b.minutes!==901)throw Error('Stale long quote passed')
 redPineDoorWrite(false,0);if(homeWaitAdvance(b,120).elapsed||b.minutes!==901)throw Error('Unsafe direct advance passed')
 create(true);start(true);if(homeWaitSlots(g.free,true).length)throw Error('Legacy changed')
 console.log('Watch the Hours: exact repeated original awake clock and patrol parity, scheduled rain, fractional event, deprivation/no sleep, stale and actual interrupted door checks passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
