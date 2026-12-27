const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const lib="vm.runInContext(fs.readFileSync('vendor/shift-tools-v1.js','utf8'),ctx)"
const test=String.raw`{
 create(true);start(true);g.foes=[];g.p=[-8,-7.1];const b=g.free;b.nextRain=99999;b.helped=true;g.scrap=3
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error(label+' unavailable');actions[row[1]]()}
 function reset(at,portions,due,enabled){b.minutes=at-1;b.bed={crop:'lettuce',stage:3,portions,due,tend:true};b.gardenTable=enabled;b.store={food:0,water:4,scrap:3,parts:0,kits:0};b.len={work:false};b.dee={maintenance:false};b.rations={enabled:false};b.trip=null;b.kit.items={};b.shiftNotes=[]}
 reset(480,4,600,false);gardenTableMenu();pick('Enable garden breakfast');if(!b.gardenTable||b.bed.portions!==4||b.store.scrap!==3)throw Error('switch mutated food')
 const snap=tableForecast(b);if(snap.garden!==2||snap.fresh!==2||snap.rows.some(r=>!r.food))throw Error('forecast ripe tray')
 advanceField(1);if(!b.len.food||!b.dee.food||b.bed.crop||b.store.food!==0||b.store.scrap!==3||b.store.water!==2||g.scrap!==3)throw Error('garden first, no scrap')
 reset(1920,4,1920,true);if(tableForecast(b).garden!==0)throw Error('expired tray forecast')
 advanceField(1);if(b.len.food||b.dee.food||b.bed.crop||b.store.scrap!==3)throw Error('expiry cut before meal')
 reset(3360,4,3500,false);advanceField(1);if(!b.len.food||b.dee.food||b.store.scrap!==2||b.bed.portions!==2)throw Error('old preserve order')
 reset(4800,4,4900,true);b.kit.items.roll={type:'roll',place:freshShelf,until:4850};const f=tableForecast(b);if(f.shelf!==1||f.garden!==2||f.fresh!==3)throw Error('shelf and garden counts')
 advanceField(1);if(!b.len.food||!b.dee.food||b.bed.crop||b.store.scrap!==2||b.store.food!==1)throw Error('shelf first and surplus preservation')
 b.minutes=5000;b.bed={crop:'pea',stage:1,due:6000};if(gardenMealCount(b)!==0)throw Error('unripe counted')
 save();menu();actions[0]();if(!g.free.gardenTable)throw Error('garden policy did not save')
 console.log('Morning Harvest: direct ripe meals, original preservation default, shelf priority, future spoilage, post-meal surplus preservation, real inventory and reload passed')
}`
new Function('require','console',prefix+'\n'+lib+'\nrun('+JSON.stringify(test)+')')(require,console)
