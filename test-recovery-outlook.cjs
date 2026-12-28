const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-8.4];g.foes=[];g.grace=90;g.hunger=50;g.thirst=95;g.food=g.water=1;const b=g.free;b.needStrain={food:0,water:96};b.bloodLoss=85
 const raw=JSON.stringify(g),current=fieldRecoveryQuote(b,60,'current'),water=fieldRecoveryQuote(b,60,'water')
 if(current.afford||current.rest.water!==100||water.thirst!==30||!water.afford||Math.abs(water.awake.water-88.8)>1e-8||Math.abs(water.rest.water-81.6)>1e-8||water.actualCap!==36||JSON.stringify(g)!==raw)throw Error('Original shortage math/read-only wrong '+JSON.stringify(water))
 const longer=fieldRecoveryQuote(b,120,'water');if(Math.abs(longer.rest.water-67.2)>1e-8||longer.rest.cap!==58||longer.awake.cap!==36)throw Error('Longer exact recovery or needs cap wrong')
 fieldPack();tap('Shortage recovery');tap('After one carried bottle');tap('120 min');if(!ui.innerHTML.includes('Needs-only cap')||!ui.innerHTML.includes('Current stamina cap')||!ui.innerHTML.includes('Starting hunger / thirst')||JSON.stringify(g)!==raw)throw Error('Menu mutation or missing context')
 tap('Back');packConsume(g,'water',fieldPack);const actual=fieldRecoveryQuote(b,120,'current');if(g.water||g.thirst!==30||b.needStrain.water!==96||JSON.stringify(actual.rest)!==JSON.stringify(longer.rest)||g.food!==1)throw Error('Real carried drink differs from hypothesis')
 if(fieldRecoveryQuote(b,120,'water')||fieldRecoveryQuote(b,120,'both')||fieldRecoveryQuote(b,180,'current'))throw Error('Unavailable hypothesis accepted')
 create(true);start(true);if(fieldRecoveryChoices().length||fieldRecoveryQuote())throw Error('Legacy changed')
 console.log('Recovery Outlook: actual original awake/rest strain math, needs-only vs actual cap, explicit available provision hypothesis, no mutation, actual drink parity and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
