const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit;g.foes=[];g.grace=80;g.food=3;g.water=2;g.scrap=4;g.kits=1;g.parts=1;b.packGoals={water:2}
 k.items={small:{type:'satchel',place:'pack',left:4},large:{type:'frame',place:'pack',left:80},broken:{type:'daypack',place:'pack',left:0},weapon:{type:'bar',place:'pack',left:2},cloth:{type:'cloth',place:'pack',left:0},stored:{type:'frame',place:'cellar-shelf',left:80}};k.slots={Back:'small',Main:'weapon'};recalcKit()
 const rows=packWeightRows(),condition=packMaintenanceRows(),options=packCapacityOptions()
 if(rows.reduce((n,q)=>n+q.weight,0)!==loadUnits()||rows[0].key!=='scrap'||rows.find(q=>q.key==='water').goal!==2||rows.some(q=>q.id==='stored'))throw Error('Actual weight review wrong')
 if(!condition[0].critical||condition[0].slot!=='Back'&&condition[0].slot!=='Main'||condition.some(q=>q.id==='stored')||condition.find(q=>q.id==='broken').ratio!==0)throw Error('Actual condition sort wrong')
 if(options[0].id!=='small'||options.find(q=>q.id==='large').capacity!==18||options.find(q=>q.id==='broken').capacity!==5||options.find(q=>q.id==='broken').usable)throw Error('Actual capacity options wrong')
 const before=loadUnits(),choose=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);actions[row[1]]()}
 fieldPack();choose('Pack review');choose('Backpack · Frame pack');g.scrap++;choose('Equip this backpack');if(k.slots.Back!=='small')throw Error('Stale load quote applied');g.scrap--;packReviewCapacityQuote(options.find(q=>q.id==='large'));choose('Equip this backpack')
 if(k.slots.Back!=='large'||kitCapacity()!==18||loadUnits()!==before||k.items.small.place!=='pack')throw Error('Actual equip changed ownership/load')
 packReviewMenu();choose('Condition · Canvas pack');if(!ui.innerHTML.includes('Repair · 1 scrap'))throw Error('Original repair action inaccessible')
 choose('Back');if(!ui.innerHTML.includes('Pack review'))throw Error('Direct return failed')
 save();menu();choose('Continue sandbox');if(g.free.kit.slots.Back!=='large'||g.free.kit.items.small.place!=='pack')throw Error('Save equipment lost')
 create(true);start(true);fieldPack();if(ui.innerHTML.includes('Pack review'))throw Error('Legacy leaked')
 console.log('Pack Check: actual load total and goals, durable item order, stale capacity confirmation, retained bag, direct repair navigation and save passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
