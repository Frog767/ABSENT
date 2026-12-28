const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);g.foes=[];g.p=[-8,-7.1];const b=g.free;b.helped=true;b.juneMedicalReserve=3;b.stock[1]={kits:3}
 diner();panelTabs['base-shell']=1;diner();const before=JSON.stringify([g.p,g.kits,b.minutes,b.store,b.stock,b.order||null,b.juneMedicalReserve])
 pick('Supply board')();if(!ui.innerHTML.includes('3 / 12 dressings')||!ui.innerHTML.includes('Find known dressings')||!ui.innerHTML.includes('Back to diner'))throw Error('Actual direct board absent')
 pick('Find known dressings')();if(!ui.innerHTML.includes('Filter · Dressings · Selected')||!ui.innerHTML.includes('3 dressing'))throw Error('Known dressing filter absent '+ui.innerHTML.slice(0,800))
 if(before!==JSON.stringify([g.p,g.kits,b.minutes,b.store,b.stock,b.order||null,b.juneMedicalReserve]))throw Error('Read-only medical ledger moved actual state')
 pick('Back')();pick('Back to diner')();if(panelTabs['base-shell']!==1)throw Error('People return not preserved')
 b.juneMedicalReserve=0;pick('Supply board')();if(!ui.innerHTML.includes('0 / 12 dressings')||!ui.innerHTML.includes('Exhausted; no ration is spent'))throw Error('Exhausted status absent')
 create(true);start(true);g.free.helped=true;g.p=[-8,-7.1];diner();if(ui.innerHTML.includes('Supply board'))throw Error('Legacy direct route changed')
 console.log('Medical Route Ledger: actual finite current reserve and known dressing filtering, no read-side stock/time/order changes, direct return, exhaustion and legacy guards passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
