const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const load="vm.runInContext(fs.readFileSync('vendor/shift-tools-v1.js','utf8'),ctx)"
const test=String.raw`{
create(true);start(true);g.foes.forEach(f=>f.hp=0);g.p=[-8,-7.1]
const b=g.free;b.len={maintenance:true};b.store={food:8,water:8,scrap:3,parts:0,kits:0};b.security={condition:2,fence:{condition:0}};b.minutes=479
if(optionalWorkReserve(b,'scrap')!==1||maintenancePlan(b).kind!=='fence')throw Error('legacy default')
const pick=prefix=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix)&&actions[r[1]]);if(!row)throw Error('Unavailable '+prefix);actions[row[1]]()}
workReserveMenu();pick('Raise scrap');pick('Raise scrap');if(optionalWorkReserve(b,'scrap')!==3||maintenancePlan(b).kind!=='rest')throw Error('reserve selection')
advanceField(1);if(b.store.scrap!==3||b.security.fence.condition!==0||b.store.food!==7||b.store.water!==7)throw Error('optional job reserve or breakfast')
b.store.scrap=4;advanceField(1440);if(b.store.scrap!==3||b.security.fence.condition!==1)throw Error('surplus spend')
b.len.maintenance=false;b.len.work=true;b.bed={crop:'lettuce',stage:1};b.workReserves.water=5;b.store.water=6;advanceField(1440);if(b.store.water!==5||b.bed.due)throw Error('gardening uses only surplus after breakfast')
save();menu();actions[0]();if(optionalWorkReserve(g.free,'scrap')!==3||optionalWorkReserve(g.free,'water')!==5)throw Error('reserve reload')
console.log('Configurable native optional-work reserve respects breakfast, maintenance, crop irrigation and old defaults; persists.')
}`
new Function('require','console',prefix+'\n'+load+'\nrun('+JSON.stringify(test)+')')(require,console)
