const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=prefix=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix)&&actions[r[1]]);if(!row)throw Error('Missing '+prefix);return actions[row[1]]}
 create(true,true);start(true,true);g.foes=[];g.grace=60;g.p=[-8,-7.1];g.hunger=g.thirst=0;g.water=6;const b=g.free,k=b.kit;b.career='none';b.skills={workbench:4}
 for(let i=0;i<6;i++)k.items['batch-cloth'+i]={type:'cloth',place:'pack',left:0};recalcKit()
 if(!benchAccess(0)||benchBatchMinutes(20,3)!==56)throw Error('Preview is not exact')
 const snapshot=()=>[g.kits,g.water,clothIds().length,b.minutes,skillCount('workbench')]
 let before=snapshot();workbench(0);action('Craft batch')();const stale=action('Make 3 dressings')
 if(JSON.stringify(snapshot())!==JSON.stringify(before))throw Error('Opening batch spent resources')
 g.p=[0,0];stale();if(JSON.stringify(snapshot())!==JSON.stringify(before))throw Error('Stale batch consumed resources')
 g.p=[-8,-7.1];workbench(0);action('Craft batch')();action('Make 3 dressings')()
 const after=[before[0]+3,before[1]-3,before[2]-3,before[3]+56,before[4]+3];if(JSON.stringify(snapshot())!==JSON.stringify(after))throw Error('Incorrect batch '+snapshot())
 k.items.satchel.left=1;workbench(0);const patch=action('Patch fully · canvas pack');before=snapshot();patch()
 if(k.items.satchel.left!==patterns.satchel[3]||JSON.stringify(snapshot())!==JSON.stringify([before[0],before[1],before[2]-2,before[3]+18,before[4]+2]))throw Error('Full patch not conserved')
 workbench(0);if(ui.innerHTML.includes('Patch fully · canvas pack'))throw Error('Full repair still offered')
 save();menu();action('Continue sandbox')();if(g.free.kit.items.satchel.left!==patterns.satchel[3]||skillCount('workbench')!==9||g.kits!==after[0])throw Error('Batch save lost')
 console.log('Work in Batches: exact skill-threshold minutes, original finite materials, no pre-spend, stale access, two original patches and saved state passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
