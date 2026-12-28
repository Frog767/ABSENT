const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-8.4];g.foes=[];g.grace=90;const b=g.free;g.hunger=100;g.thirst=95;b.needStrain={water:90,food:0};b.bloodLoss=0;b.coldStrain=0;g.stam=36
 const same=(q,cap,pace)=>q.cap===cap&&q.pace===pace
 if(shortagePressureProfile()!=='standard'||!same(needLimits(),36,.76)||!same(needLimits(98,95,{water:0,food:0},0,0,'standard'),45,.8)||!same(needLimits(90,85,{water:0,food:0},0,0,'standard'),70,.92)||!same(needLimits(0,0,{water:20,food:0},0,0,'standard'),83,.96))throw Error('Original Standard exact boundaries lost')
 if(!same(needLimits(100,100,{water:90,food:0},0,0,'harsh'),25,.68)||!same(needLimits(100,100,{water:90,food:0},0,0,'accessible'),50,.84)||!same(needLimits(0,0,{water:0,food:0},75,0,'harsh'),40,.78)||!same(needLimits(0,0,{water:0,food:0},0,75,'accessible'),60,.88))throw Error('Profile applied to unrelated injury or cold')
 const before={minute:b.minutes,hunger:g.hunger,thirst:g.thirst,hp:g.hp,store:JSON.stringify(b.store),pack:[g.food,g.water,g.scrap,g.parts],cost:staminaActionState('dodge').cost};settings();tap('Shortage pressure · Standard');if(!ui.innerHTML.includes('Original Standard remains default')||!ui.innerHTML.includes('Harsh')||!ui.innerHTML.includes('Accessible'))throw Error('Profile menu missing')
 const stale=row('Harsh');g.foes=[{hp:1,p:g.p.slice()}];stale();if(shortagePressureProfile()!=='standard'||g.stam!==36)throw Error('Unsafe stale setting changed')
 g.foes=[];shortagePressureMenu();tap('Harsh');if(shortagePressureProfile()!=='harsh'||g.stam!==25||!same(needLimits(),25,.68)||!timePreview(1).includes('Max stamina 25'))throw Error('Harsh exact cap/forecast')
 tap('Accessible');if(shortagePressureProfile()!=='accessible'||g.stam!==25||!same(needLimits(),50,.84)||!timePreview(1).includes('Max stamina 50'))throw Error('Accessible granted stamina or wrong cap')
 if(JSON.stringify({minute:b.minutes,hunger:g.hunger,thirst:g.thirst,hp:g.hp,store:JSON.stringify(b.store),pack:[g.food,g.water,g.scrap,g.parts],cost:staminaActionState('dodge').cost})!==JSON.stringify(before))throw Error('Pressure changed unrelated state or action cost')
 save();menu();tap('Continue sandbox');if(shortagePressureProfile()!=='accessible'||g.stam>25||needLimits().cap!==50)throw Error('Per-save pressure did not restore')
 shortagePressureMenu();tap('Standard');if(shortagePressureProfile()!=='standard'||g.free.shortagePressure!==undefined||g.stam>25||needLimits().cap!==36)throw Error('Standard restore or free stamina')
 g.free.shortagePressure='unknown';if(shortagePressureProfile()!=='standard'||needLimits().cap!==36)throw Error('Invalid saved option not defaulted')
 create(true);start(true);g.hunger=100;g.thirst=95;g.free.shortagePressure='harsh';if(shortagePressureProfile()!=='standard'||needLimits().cap!==45)throw Error('Legacy changed')
 console.log('Shortage Pressure: exact Standard thresholds, only shortage effects, actual preview, stale danger, no stamina/time/stock/HP grant, per-save and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
