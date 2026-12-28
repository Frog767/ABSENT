const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.free.penny={joined:true,follow:false};g.dog=[18,4.98]
 const before=JSON.stringify([g.p,g.dog,g.food,g.water,g.free.minutes])
 fieldPack();const html=ui.innerHTML
 const field=html.match(/class="tab-panel choice-block field-tab"[^>]*>([\s\S]*?)<\/div><\/div>/)?.[1]
 const more=html.match(/class="tab-panel choice-block more-tab"[^>]*>([\s\S]*?)<\/div><\/div>/)?.[1]
 if(!field||!more||!field.includes('Penny · Waiting')||!field.includes('Journal')||!field.includes('First day plan')||!field.includes('Supply ledger')||!field.includes('Pack goals')||more.includes('Journal')||!more.includes('Controls &amp; settings')&&!more.includes('Controls & settings')||!more.includes('Field skills')||!more.includes('Save and exit'))throw Error('Pack tabs not grouped correctly '+JSON.stringify({field,more}))
 if(JSON.stringify([g.p,g.dog,g.food,g.water,g.free.minutes])!==before)throw Error('Pack grouping mutated simulation')
 create(true);start(true);fieldPack();if(ui.innerHTML.includes('field-tab'))throw Error('Legacy pack layout changed')
 console.log('Field Kit: dedicated county planning/companion groups, More system actions preserved, no state mutation and legacy layout passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
