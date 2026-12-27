const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit;g.p=[0,0];g.foes=[];g.grace=80;g.hunger=90;g.thirst=90;const now=b.minutes
 const items={belt:{type:'pear',place:'pack',until:now+5},raw:{type:'fishRaw',place:'pack',until:now+10},apple:{type:'apple',place:'pack',until:now+20},roll:{type:'roll',place:'pack',until:now+30},bad1:{type:'apple',place:'pack',until:now-5},bad2:{type:'fishRaw',place:'pack',until:now-2},stored:{type:'pear',place:cellarShelfPlace,until:now-20}}
 for(const [id,o] of Object.entries(items))k.items['clock'+id]={...o,left:0};k.slots.Belt='clockbelt';recalcKit()
 const choose=(label)=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!r)throw Error('Missing '+label);actions[r[1]]()}
 if(foodClockRows().map(q=>q.id).join(',')!=='clockbad1,clockbad2,clockbelt,clockraw,clockapple,clockroll')throw Error('Food clock sorting or ownership wrong')
 fieldPack();choose('Food clock');choose('Eat next');if(k.items.clockapple||!k.items.clockbelt||!k.items.clockraw||g.hunger!==70||g.thirst!==74||k.slots.Belt!=='clockbelt')throw Error('Eat next did not use exact eligible food')
 choose('Needs cooking');if(!ui.innerHTML.includes('Not ready to eat')||actions[[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Open local cooking'))[1]])throw Error('Remote cooking accessible')
 choose('Back to food clock');choose('Discard all');if(!k.items.clockbad1||!k.items.clockbad2)throw Error('Unconfirmed discard')
 // Stale quote cannot delete a food moved to a different owner/location.
 k.items.clockbad2.place=cellarShelfPlace;choose('Discard 2 spoiled portions');if(!k.items.clockbad1||!k.items.clockbad2)throw Error('Stale batch discarded food')
 k.items.clockbad2.place='pack';foodClockMenu();choose('Discard all');choose('Discard 2 spoiled portions')
 if(k.items.clockbad1||k.items.clockbad2||!k.items.clockstored||!k.items.clockraw||!k.items.clockbelt||!k.items.clockroll)throw Error('Exact discarded set wrong')
 save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]()
 if(foodClockRows().map(q=>q.id).join(',')!=='clockbelt,clockraw,clockroll')throw Error('Food clock reload wrong')
 create(true);start(true);g.free.kit.items.legacyFruit={type:'pear',place:'pack',until:g.free.minutes+10,left:0};fieldPack();if(ui.innerHTML.includes('Food clock'))throw Error('Legacy clock leaked')
 console.log('Food Clock: actual perishable order, earliest eligible eat preserving belt and raw fish, local cooking guard, explicit exact discard and reload passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
