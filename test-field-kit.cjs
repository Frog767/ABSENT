const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true);start(true);g.foes=[];g.cool=0;g.impact=0;const k=g.free.kit
 k.items.a={type:'hammer',place:'pack',left:10};k.items.b={type:'hammer',place:'pack',left:0};k.items.c={type:'hammer',place:'t0',left:10};recalcKit()
 if(!slotEligible(k.items.a,'Main')||slotEligible(k.items.b,'Main')||slotEligible(k.items.c,'Main')||slotEligible(k.items.a,'Feet'))throw Error('eligibility')
 slotPicker('Main');const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].includes('Equip Claw hammer'));if(!row||!actions[row[1]])throw Error('real picker unavailable')
 const before=g.free.kit.weight;actions[row[1]]();if(k.slots.Main!=='a'||k.items.a.place!=='pack'||k.weight!==before)throw Error('equipment transfer or ownership changed')
 slotPicker('Off hand');const stale=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].includes('Equip Claw hammer'));k.items.a.place='t0';actions[stale[1]]();if(k.slots['Off hand'])throw Error('stale selection equipped unavailable item')
 console.log('Actual compatible slot picker, broken/stored rejection, no duplicate stock, stale confirmation protection passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
