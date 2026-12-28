const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const i=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(x=>x[2].startsWith(label));if(!i||!actions[+i[1]])throw Error('Missing '+label);return actions[+i[1]]}
 create(true,true);start(true,true);g.foes=[];g.grace=90
 const b=g.free,k=b.kit,id='dinerChairLeg';firstDayPlan();if(ui.innerHTML.includes('Ready Chair leg'))throw Error('Unowned action')
 k.items[id].place='pack';recalcKit();firstDayPlan();const begin=[b.minutes,k.weight,g.food,g.water,g.scrap,g.parts,k.items[id].left]
 const stale=pick('Ready Chair leg');g.foes=[{p:g.p.slice(),hp:2}];stale();if(readyWeapon()||ui.innerHTML.includes('Ready Chair leg'))throw Error('Dangerous stale ready action')
 g.foes=[];firstDayPlan();pick('Ready Chair leg')();if(readyWeapon()!==k.items[id]||mode!=='pack'||!ui.innerHTML.includes('Field plan')||ui.innerHTML.includes('Ready Chair leg')||JSON.stringify(begin)!==JSON.stringify([b.minutes,k.weight,g.food,g.water,g.scrap,g.parts,k.items[id].left]))throw Error('Ready action changed stock/time/return')
 unclip(id);k.items.testBlade={type:'blade',place:'pack',left:4};recalcKit();firstDayPlan();if(ui.innerHTML.includes('Ready Chair leg')||!ui.innerHTML.includes('Choose held tool'))throw Error('Multiple tools should be explicit choice')
 pick('Choose held tool')();if(!ui.innerHTML.includes('Back to field plan'))throw Error('Missing chooser return');pick('Equip Kitchen knife')();if(readyWeapon()!==k.items.testBlade||!ui.innerHTML.includes('Field plan')||ui.innerHTML.includes('Choose held tool'))throw Error('Chooser failed to return or kept replacing main')
 unclip('testBlade');firstDayPlan();pick('Choose held tool')();const choose=pick('Equip Kitchen knife');g.foes=[{p:g.p.slice(),hp:2}];choose();if(readyWeapon()||!ui.innerHTML.includes('Make distance'))throw Error('Stale chooser bypassed safety')
 g.foes=[];delete k.items.testBlade;k.items[id].left=0;firstDayPlan();if(ui.innerHTML.includes('Ready Chair leg')||ui.innerHTML.includes('Choose held tool'))throw Error('Broken item offered')
 create(true);start(true);fieldPack();if(ui.innerHTML.includes('Ready Chair leg'))throw Error('Legacy shortcut leaked')
 console.log('Ready in Hand: actual single/multiple equipment, ownership/safety guards, no time/stock, stable plan return, broken and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
