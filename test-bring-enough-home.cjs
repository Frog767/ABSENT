const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,9];g.foes=[];g.cool=g.evade=0;g.hunger=g.thirst=10;g.food=g.water=3;b.minutes=1000;b.len={work:true};b.dee={maintenance:true};b.store.food=0;b.store.water=1;b.stock[0]={food:1};b.stock[5]={water:2};b.kit.items.private={type:'roll',place:'pack',until:9999,left:0};recalcKit()
 const before=JSON.stringify(g),q=firstDayFacts().table;if(q.need!==2||q.shortFood!==2||q.shortWater!==1)throw Error('Incorrect actual remote table quote '+JSON.stringify(q))
 firstDayPlan();if(!ui.innerHTML.includes('Remote stock record')||!ui.innerHTML.includes('Projected shortage · 2 meal / 1 bottle')||ui.innerHTML.includes('Review shared breakfast')||ui.innerHTML.includes('Open shared locker')||JSON.stringify(g)!==before)throw Error('Remote record or ownership changed')
 const stale=action('Find recorded meals for Red Pine');b.store.food=1;stale();if(mode!=='pack'||!ui.innerHTML.includes('Projected shortage · 1 meal / 1 bottle'))throw Error('Stale table opened ledger')
 action('Find recorded meals for Red Pine')();if(!ui.innerHTML.includes('Supply ledger')||!ui.innerHTML.includes('Pantry'))throw Error('Known actual meal ledger unavailable')
 firstDayPlan();const danger=action('Find recorded clean water for Red Pine');g.foes=[{p:g.p.slice(),hp:1}];danger();if(mode!=='pack'||ui.innerHTML.includes('Find recorded clean water for Red Pine'))throw Error('Unsafe remote review')
 g.foes=[];g.p=[-8,-7.1];firstDayPlan();if(ui.innerHTML.includes('Remote stock record')||ui.innerHTML.includes('Find recorded meals for Red Pine')||!ui.innerHTML.includes('Review shared breakfast'))throw Error('Local breakfast controls regress')
 g.p=[-8,9];b.store.food=2;b.store.water=2;firstDayPlan();if(ui.innerHTML.includes('Find recorded meals for Red Pine')||ui.innerHTML.includes('Find recorded clean water for Red Pine')||!ui.innerHTML.includes('Current shared stock covers this table'))throw Error('Covered table still suggests shortages')
 b.cellarSession={};if(firstDayFacts().table)throw Error('Underground table leaked')
 create(true);start(true);if(ui.innerHTML.includes('Next shared breakfast'))throw Error('Legacy table leaked')
 console.log('Bring Enough Home: exact remote scheduled residents and actual stock, no pack food counted, read-only guarded known ledger, local/remote/danger/legacy.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
