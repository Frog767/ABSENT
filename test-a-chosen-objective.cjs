const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];g.water=2;const b=g.free
 if(ordinaryOutingPlan('water').item!=='food'||ordinaryOutingPlan('water',false,'water').item!=='water')throw Error('Suggested or chosen objective wrong')
 const initial=JSON.stringify([g.food,g.water,b.minutes,b.store,b.trip||null,g.trust])
 juneRunQuote('water');pick('Choose supply objective')();if(!ui.innerHTML.includes('Find meals')||!ui.innerHTML.includes('Find clean water')||!ui.innerHTML.includes('Find dressings'))throw Error('Objective choices absent')
 pick('Find clean water')();const plan=ordinaryOutingPlan('water',false,'water');if(!ui.innerHTML.includes('Chosen objective')||!ui.innerHTML.includes('2 × clean water')||initial!==JSON.stringify([g.food,g.water,b.minutes,b.store,b.trip||null,g.trust]))throw Error('Choice cost or preview wrong')
 pick('Choose supply objective')();pick('Use suggested objective')();if(!ui.innerHTML.includes('2 × tinned meal')||g.water!==2||b.trip)throw Error('Suggested reset changed state')
 pick('Choose supply objective')();pick('Find clean water')();pick('Give one clean bottle')();if(g.water!==1||JSON.stringify(b.trip)!==JSON.stringify(plan)||b.minutes!==JSON.parse(initial)[2])throw Error('Explicit chosen objective not committed')
 advanceField(plan.back-b.minutes);if(b.store.water!==2||b.juneLastReturn.item!=='water'||b.juneLastReturn.n!==2)throw Error('Chosen real returned stock mismatch')
 create(true,true);start(true,true);g.hp=2;g.free.store.kits=0;if(ordinaryOutingPlan('water').item!=='kits'||ordinaryOutingPlan('water',false,'food').item!=='food')throw Error('Wounded suggested/explicit policy')
 create(true);start(true);g.hp=3;g.water=2;if(ordinaryOutingPlan('water',false,'water').item!=='food')throw Error('Legacy target altered behavior');g.free.store.water=2;if(ordinaryOutingPlan('water',true,'water').item!=='water')throw Error('Existing morning objective changed')
 console.log('A Chosen Objective: actual suggested and explicit plans, no selection cost, reset, finite confirmation, chosen delivery and old morning/legacy rules passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
