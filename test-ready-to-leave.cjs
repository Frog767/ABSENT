const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];g.food=1;const b=g.free;b.store.food=3
 if(fieldResupplyRows().length)throw Error('No goals direct resupply')
 b.packGoals={food:3};fieldPack();panelTabs['pack-shell']=3;fieldPack();const initial=JSON.stringify([g.food,b.store.food,g.p,b.minutes])
 if(!ui.innerHTML.includes('Resupply from locker'))throw Error('Actual field shortcut missing')
 pick('Resupply from locker')();const q=restockQuote();if(q.total!==2||initial!==JSON.stringify([g.food,b.store.food,g.p,b.minutes])||!ui.innerHTML.includes('Back to pack'))throw Error('Direct read-only quote changed state')
 pick('Take 2 planned supplies')();if(g.food!==3||b.store.food!==1||fieldResupplyRows().length)throw Error('Actual conservation or met-goal guard')
 pick('Back to pack')();if(panelTabs['pack-shell']!==3||ui.innerHTML.includes('Resupply from locker'))throw Error('Same-tab return or met goal')
 b.packGoals.food=4;g.p=[0,0];if(fieldResupplyRows().length)throw Error('Remote resupply shortcut')
 create(true);start(true);if(fieldResupplyRows().length)throw Error('Legacy changed')
 console.log('Ready to Leave: actual goal/context guard, same authoritative finite quote, conserved locker and carried stock, direct same-tab return and remote denial passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
