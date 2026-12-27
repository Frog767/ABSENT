const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const fixture=String.raw`
create(true);start(true);g.foes.forEach(f=>f.hp=0);g.p=[-8,-7.1]
const b=g.free;b.len={work:false,guard:false};b.store={food:8,water:8,scrap:3,parts:0,kits:0};b.filter=true;b.filterUsed=11;b.security={condition:2,fence:{condition:0}};b.hygiene={bin:true,refuse:2};b.minutes=479
const pick=prefix=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix)&&actions[r[1]]);if(!row)throw Error('Unavailable '+prefix);actions[row[1]]()}
communityMenu();pick('Assign Len to maintenance');if(!b.len.maintenance||b.len.guard||b.len.work)throw Error('role assignment')
advanceField(1);if(b.filterUsed!==0||b.security.fence.condition!==0||b.hygiene.refuse!==2||b.store.food!==7||b.store.water!==7||b.store.scrap!==3||b.len.done!=='Cleaned rain filter')throw Error('filter priority / breakfast')
advanceField(1440);if(b.security.fence.condition!==1||b.store.scrap!==2||b.len.done!=='Repaired reinforced fence')throw Error('fence accounting')
b.store.scrap=1;b.hygiene.refuse=2;advanceField(1440);if(b.store.scrap!==1||b.hygiene.refuse||b.len.done!=='Cleared refuse station')throw Error('reserve / refuse')
const saved=b.len.maintenance;save();menu();actions[0]();if(!saved||!g.free.len.maintenance)throw Error('reload')
const f=g.free;f.store.food=0;f.filterUsed=12;advanceField(1440);if(f.filterUsed!==12||f.len.done)throw Error('no breakfast no maintenance')
g.p=[-8,-7.1];g.foes.forEach(x=>x.hp=0);communityMenu();pick('End maintenance shift');if(f.len.maintenance||f.len.work||f.len.guard)throw Error('rest')
console.log('Maintenance role: finite breakfast, filter/fence/refuse priority, protected reserve, missed breakfast and save/reload passed')
`
new Function('require','console',prefix+'\nrun('+JSON.stringify(fixture)+')')(require,console)
