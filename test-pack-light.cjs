const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.foes=[];g.grace=80;g.cool=g.evade=0;g.p=[-8,-7.1];b.stock[0]={food:0,water:0};b.filter=true;b.filterUsed=0;g.food=4;g.water=4;g.scrap=1;g.hunger=g.thirst=10;b.kit.items.daypack.place='pack';recalcKit()
 const q=firstDayFacts().cargo,raw=JSON.stringify(g);if(!q.excess||q.capacity!==9||q.larger?.id!=='daypack'||q.larger.capacity!==13||q.larger.excess!==0||firstDayFacts().priority!=='Review heavy pack')throw Error('Real carried capacity not detected '+JSON.stringify(q))
 firstDayPlan();if(!ui.innerHTML.includes('Heavy by '+q.excess))throw Error('Field plan lacked overload');action('Review pack weight')();if(!ui.innerHTML.includes('Pack review')||JSON.stringify(g)!==raw)throw Error('Pack review mutated ownership')
 firstDayPlan();const stale=action('Review larger backpack');g.foes=[{p:g.p.slice(),hp:1}];stale();if(b.kit.slots.Back!=='satchel'||!ui.innerHTML.includes('Make distance'))throw Error('Danger bypass');g.foes=[];firstDayPlan();action('Review larger backpack')();if(!ui.innerHTML.includes('Equip Trail pack?')||JSON.stringify(g)!==raw)throw Error('Preview equipped automatically')
 action('Equip this backpack')();if(b.kit.slots.Back!=='daypack'||b.kit.items.satchel.place!=='pack'||kitCapacity()!==13||loadUnits()!==q.load||g.food!==4||g.water!==4||g.scrap!==1||b.minutes!==432)throw Error('Existing equip changed ownership/load/time')
 g.food+=5;g.thirst=92;firstDayPlan();if(firstDayFacts().priority!=='Eat or drink')throw Error('Pack weight suppressed critical need');g.thirst=10;firstDayPlan();const quote=JSON.stringify(g);action('Review locker for storage')();if(!ui.innerHTML.includes('Shared locker')||JSON.stringify(g)!==quote)throw Error('Storage review moved stock')
 create(true);start(true);if(isCountySandbox())throw Error('Legacy test wrong');fieldPack();if(ui.innerHTML.includes('Review pack weight'))throw Error('Legacy changed')
 console.log('Pack Light: actual load/capacity, larger carried bag, danger/stale guards, no auto-equip/storage, exact existing equip and essential priority passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
