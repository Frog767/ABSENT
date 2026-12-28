const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));if(!row||!actions[row[1]])throw Error('Missing '+label);return actions[row[1]]}
 const take=label=>action(label)()
 create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];const b=g.free;b.helped=true;b.rations={enabled:true};b.store.food=2;b.store.water=3;g.food=0;g.water=0
 const trust=g.trust,at=b.minutes;locker();take('Take tinned meal');if(g.food!==1||b.store.food!==1||ui.innerHTML.includes('Take protected stock?'))throw Error('Spare withdrawal not immediate')
 locker();take('Take tinned meal');if(g.food!==1||b.store.food!==1||!ui.innerHTML.includes('Take protected stock?'))throw Error('Protected single moved prematurely')
 take('Back without taking');if(g.food!==1||b.store.food!==1)throw Error('Cancel moved stock')
 take('Take tinned meal');take('Take anyway');if(g.food!==2||b.store.food!==0||g.trust!==trust||b.minutes!==at)throw Error('Explicit override wrong')
 b.workReserves={water:2};lockerQuantity('water','take',2);take('Take 2 clean water');if(!ui.innerHTML.includes('Your chosen optional work reserve · 2')||b.store.water!==3||g.water!==0)throw Error('Batch warning missing')
 const stale=action('Take anyway');b.store.water=4;stale();if(b.store.water!==4||g.water!==0||!ui.innerHTML.includes('Take clean water'))throw Error('Stale quote transferred')
 lockerQuantity('water','take',2);take('Take 2 clean water');take('Take anyway');if(b.store.water!==2||g.water!==2||b.minutes!==at)throw Error('Batch override wrong')
 b.store.water=1;b.workReserves={};b.rations.enabled=false;locker();take('Take clean water');if(b.store.water||g.water!==3||ui.innerHTML.includes('Take protected stock?'))throw Error('Default reserve alone caused warning')
 b.rations.enabled=true;b.store.food=1;locker();take('Take tinned meal');const remote=action('Take anyway');g.p=[12,12];remote();if(b.store.food!==1||g.food!==2)throw Error('Remote confirmed take')
 create(true);start(true);g.p=[-8,-7.1];g.free.rations={enabled:true};g.free.store.food=1;const older=g.food;locker();take('Take tinned meal');if(g.food!==older+1||g.free.store.food)throw Error('Legacy changed')
 console.log('A Shared Decision: exact spare/single/batch/cancel/override/stale/remote/default/legacy ownership, no trust/time tax.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
