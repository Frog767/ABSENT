const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return row&&actions[row[1]]}
 create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];const b=g.free;g.food=0;g.water=0;g.hunger=65;g.thirst=65;b.store.food=3;b.store.water=3
 const raw=JSON.stringify(g),at=b.minutes;alarm();if(JSON.stringify(g)!==raw||!action('Eat spare locker meal')||!action('Drink spare locker water'))throw Error('Read only prep or spare rows')
 action('Eat spare locker meal')();if(b.store.food!==2||g.food||g.hunger||b.minutes!==at)throw Error('Wrong actual meal')
 action('Drink spare locker water')();if(b.store.water!==2||g.water||g.thirst||b.minutes!==at)throw Error('Wrong actual water')
 b.rations={enabled:true};b.helped=true;b.store.food=1;b.store.water=2;g.hunger=65;g.thirst=65;alarm()
 if(action('Eat spare locker meal')||action('Drink spare locker water')||!ui.innerHTML.includes('Locker meals reserved')||!ui.innerHTML.includes('Locker water reserved'))throw Error('Protected stock not enforced')
 b.store.food=2;b.store.water=3;alarm();const stale=action('Drink spare locker water');b.store.water=2;stale();if(b.store.water!==2||g.thirst!==65)throw Error('Stale reserve consumed')
 b.store.water=3;alarm();const remote=action('Drink spare locker water');g.p=[12,12];remote();if(b.store.water!==3||g.thirst!==65||action('Drink spare locker water'))throw Error('Remote action accepted')
 g.p=[-8,-7.1];g.food=1;g.water=1;alarm();if(action('Drink spare locker water')||action('Eat spare locker meal')||!action('Eat before sleep')||!action('Drink before sleep'))throw Error('Carried stock shortcut wrong')
 console.log('Rest with Reserves: exact one actual locker ration, no pack/time mutation, protected/stale/remote guards and original carried use.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
