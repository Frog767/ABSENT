const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.foes=[];g.grace=80;g.cool=g.evade=0;g.p=[-8,-7.1];g.hunger=g.thirst=10;g.food=g.water=2
 const k=b.kit;k.items.dinerChairLeg.place='pack';k.items.hammer.place='pack';k.items.hammer.left=13;k.items.blade.place='pack';k.items.blade.left=0;fitItem('dinerChairLeg','Main');recalcKit()
 const old=JSON.stringify(k.items),raw=JSON.stringify(g),before=b.minutes,load=loadUnits(),facts=fieldToolFacts(b)
 if(facts.length!==3||facts[0].name!=='Chair leg'||facts[0].slot!=='Main'||facts.find(x=>x.id==='hammer').left!==13||facts.find(x=>x.id==='blade').ready)throw Error('Tool facts wrong '+JSON.stringify(facts))
 firstDayPlan();if(!ui.innerHTML.includes('Chair leg · 5/5'))throw Error('Missing current tool condition');action('Review held tools')();if(!ui.innerHTML.includes('Review held tools')||!ui.innerHTML.includes('13/18')||!ui.innerHTML.includes('Broken or currently unavailable')||JSON.stringify(g)!==raw)throw Error('Review mutated or omitted condition')
 const stale=action('Equip Claw hammer');k.items.hammer.left=12;stale();if(k.slots.Main!=='dinerChairLeg')throw Error('Stale gear quote applied');k.items.hammer.left=13
 firstDayPlan();action('Review held tools')();const danger=action('Equip Claw hammer');g.foes=[{p:g.p.slice(),hp:1}];danger();if(k.slots.Main!=='dinerChairLeg'||!ui.innerHTML.includes('Make distance'))throw Error('Unsafe tool swap');g.foes=[]
 firstDayPlan();action('Review held tools')();action('Equip Claw hammer')();if(k.slots.Main!=='hammer'||JSON.stringify(k.items)!==old||loadUnits()!==load||b.minutes!==before||g.food!==2||g.water!==2)throw Error('Equip changed stock, load, time or old item')
 action('Back to field plan')();if(!ui.innerHTML.includes('Claw hammer · 13/18'))throw Error('New tool condition missing')
 create(true);start(true);if(fieldToolFacts().length)throw Error('Legacy exposed tool review')
 console.log('Check Your Kit: actual carried condition and location, explicit swap, stale and danger guards, no stock/time/ownership mutation, legacy unchanged.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
