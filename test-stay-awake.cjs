const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-8.4];g.foes=[];g.grace=15;g.cool=g.evade=0;g.hunger=12;g.thirst=95;g.food=g.water=0;g.stam=25;const b=g.free;b.minutes=1020;b.nextRain=1080;b.filter=true;b.filterUsed=2;b.store.water=0;b.security={condition:0,door:{closed:true,wear:0}};b.fatigue=10
 const before=JSON.stringify(g);if(homeRestReason(null,60)!=='Eat or drink first'||homeWaitReason(b)||homeWaitSlots(b).at(-1).title!=='Wait 60 minutes / Evening rain')throw Error('Original blocked sleep or awake event missing')
 homeWaitMenu();tap('Wait 60 minutes');if(JSON.stringify(g)!==before||!ui.innerHTML.includes('Serious deprivation')||!ui.innerHTML.includes('water-shortage strain'))throw Error('Read-only consequence quote wrong')
 const stale=row('Wait awake until');b.minutes++;stale();if(b.minutes!==1021||g.thirst!==95||b.store.water)throw Error('Stale wait accepted');b.minutes=1020
 homeWaitMenu();tap('Wait 60 minutes');const unsafe=row('Wait awake until');redPineDoorWrite(false,0);unsafe();if(b.minutes!==1020||b.store.water)throw Error('Open entrance wait accepted');redPineDoorWrite(true,0)
 homeWaitMenu();tap('Wait 60 minutes');const remote=row('Wait awake until');g.p=[30,30];remote();if(b.minutes!==1020||b.store.water)throw Error('Remote wait accepted');g.p=[-8,-8.4]
 homeWaitMenu();tap('Wait 60 minutes');const danger=row('Wait awake until');g.cool=1;danger();if(b.minutes!==1020||b.store.water)throw Error('Danger wait accepted');g.cool=0
 homeWaitMenu();tap('Wait 60 minutes');tap('Wait awake until');if(b.minutes!==1080||b.store.water!==2||b.filterUsed!==4||g.thirst!==100||b.fatigue<=10||b.needStrain.water<=0||g.stam>25||g.grace!==0||b.homeSleepLog||g.water||g.food)throw Error('Actual time/rain/strain or rest benefit wrong '+JSON.stringify({minute:b.minutes,water:b.store.water,fatigue:b.fatigue,strain:b.needStrain,stam:g.stam,grace:g.grace}))
 create(true);start(true);if(!homeWaitReason(g.free)||homeWaitSlots().length)throw Error('Legacy changed')
 console.log('Stay Awake: actual blocked sleep, guarded explicit awake wait, exact scheduled rain, real deprivation/strain/fatigue, no sleep or stamina benefit, stale/door/remote/danger and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
