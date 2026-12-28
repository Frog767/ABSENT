const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-8.4];g.foes=[];g.grace=90;g.hunger=90;g.thirst=20;g.food=1;g.water=1;const b=g.free;b.filter=true;b.security={condition:1,door:{closed:true,wear:0}};b.len={work:true};const raw=JSON.stringify(g)
 fieldPack();if(!row('Field brief'))throw Error('Original Field tab entry missing');tap('Field brief');if(!ui.innerHTML.includes('compact-field-brief')||!ui.innerHTML.includes('Suggested next step')||!ui.innerHTML.includes('Eat or drink')||!row('Eat one sealed meal')||!row('Full field plan')||ui.innerHTML.includes('<h3>Where you are</h3>')||JSON.stringify(g)!==raw)throw Error('Compact actual priority/action/record altered')
 const compactLength=ui.innerHTML.length;tap('Full field plan');if(!ui.innerHTML.includes('<h3>Where you are</h3>')||!row('Brief view')||ui.innerHTML.length<=compactLength||JSON.stringify(g)!==raw)throw Error('Full original plan not preserved')
 tap('Brief view');tap('Eat one sealed meal');if(g.food!==0||g.hunger!==25||!ui.innerHTML.includes('compact-field-brief'))throw Error('Original priority action or compact return changed')
 create(true);start(true);fieldPack();if(row('Field brief'))throw Error('Legacy new brief leaked')
 console.log('Field Brief: original actual priority and guarded action, compact/full views no state change, existing Pack Field entry and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
