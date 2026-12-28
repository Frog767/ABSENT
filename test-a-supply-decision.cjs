const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];g.water=2
 const b=g.free,initial=JSON.stringify([g.water,g.food,b.minutes,b.store,g.trust,b.trip||null]),plan=ordinaryOutingPlan('water')
 diner();pick('Give June water')();if(!ui.innerHTML.includes('Orchard')||!ui.innerHTML.includes(clockLabel(plan.back))||!ui.innerHTML.includes('2 × tinned meal'))throw Error('Authoritative preview mismatch')
 if(initial!==JSON.stringify([g.water,g.food,b.minutes,b.store,g.trust,b.trip||null]))throw Error('Preview spent supplies')
 pick('Back to diner')();if(initial!==JSON.stringify([g.water,g.food,b.minutes,b.store,g.trust,b.trip||null]))throw Error('Cancellation changed state')
 pick('Give June water')();const stale=pick('Give one clean bottle');g.hp=2;stale();if(g.water!==2||b.trip||!ui.innerHTML.includes('Mercy Field'))throw Error('Changed health accepted stale route '+ui.innerHTML.slice(0,700))
 const replanned=ordinaryOutingPlan('water');pick('Give one clean bottle')();if(g.water!==1||JSON.stringify(b.trip)!==JSON.stringify(replanned)||b.minutes!==JSON.parse(initial)[2])throw Error('Actual cost or plan mismatch')
 advanceField(b.trip.back-b.minutes);if(!b.juneLastReturn||b.juneLastReturn.item!==replanned.item||b.juneLastReturn.n!==replanned.n)throw Error('Actual receipt not same')
 create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[{p:[-8,-6],hp:2}];g.water=2;juneRunQuote('water');if(!ui.innerHTML.includes('Clear nearby danger')||g.free.trip||g.water!==2)throw Error('Unsafe confirmation')
 create(true);start(true);g.foes=[];g.p=[-8,-7.1];g.water=2;diner();pick('Give June water')();if(!g.free.trip||g.water!==1)throw Error('Legacy direct action changed')
 console.log('A Supply Decision: exact shared projection, finite explicit commit, cancellation, stale wound change, actual delivered receipt, safety and legacy direct action passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
