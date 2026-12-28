const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,9];g.foes=[];g.cool=g.evade=0;g.scrap=1;g.parts=1;b.store.scrap=2;b.stock[2]={scrap:3,parts:2}
 if(fieldHomeMaterials())throw Error('Unrecorded remote base disclosed')
 b.stock[0]={food:0,water:0};const before=JSON.stringify(g),q=fieldHomeMaterials();if(q.local||q.materials[0].need!==6||q.materials[0].missing!==5||q.materials[0].other!==3||q.materials[0].afterLocker!==3)throw Error('Incorrect recorded remote project')
 firstDayPlan();action('Review home materials')();if(!ui.innerHTML.includes('Remote record')||ui.innerHTML.includes('Review shared locker')||JSON.stringify(g)!==before)throw Error('Remote review changed state or offered transfer')
 const stale=action('Find recorded scrap metal');g.scrap++;b.stock[2].scrap--;stale();if(mode!=='pack'||!ui.innerHTML.includes('Other recorded 2'))throw Error('Stale remote stock')
 action('Find recorded scrap metal')();if(!ui.innerHTML.includes('Supply ledger')||!ui.innerHTML.toLowerCase().includes('garage'))throw Error('Existing actual ledger inaccessible')
 fieldHomeMaterialsMenu();const danger=action('Find recorded scrap metal');g.foes=[{p:g.p.slice(),hp:1}];danger();if(mode!=='pack'||ui.innerHTML.includes('Review home materials'))throw Error('Unsafe review')
 g.foes=[];g.p=[-8,-7.1];fieldHomeMaterialsMenu();if(!ui.innerHTML.includes('Review shared locker')||ui.innerHTML.includes('Remote record'))throw Error('Local options unavailable')
 const local=action('Review shared locker');g.p=[-8,9];local();if(mode!=='pack'||ui.innerHTML.includes('Review shared locker'))throw Error('Stale local locker action leaked remotely')
 b.filter=true;b.security={condition:3,door:{closed:true,wear:0}};if(fieldHomeMaterials())throw Error('Finished projects still shown')
 create(true);start(true);if(fieldHomeMaterials())throw Error('Legacy budget leak')
 console.log('Salvage With Purpose: actual remote recorded budget, no unvisited disclosure, no remote transfer, stale/danger/local guard and completed projects.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
