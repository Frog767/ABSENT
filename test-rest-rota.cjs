const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const load="vm.runInContext(fs.readFileSync('vendor/shift-tools-v1.js','utf8'),ctx)"
const test=String.raw`{
create(true);start(true);g.foes.forEach(f=>f.hp=0);g.p=[-8,-7.1]
const b=g.free;b.len={maintenance:true};b.store={food:9,water:9,scrap:5,parts:0,kits:0};b.filter=true;b.filterUsed=12;b.minutes=479
const pick=prefix=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(prefix)&&actions[r[1]]);if(!row)throw Error('Unavailable '+prefix);actions[row[1]]()}
communityMenu();pick('Enable rest rota');if(!b.len.restRota||residentWorkStreak(b.len)!==0)throw Error('rota selection')
advanceField(1);if(b.len.done!=='Cleaned rain filter'||b.len.workStreak!==1)throw Error('day one')
b.filterUsed=12;advanceField(1440);if(b.len.done!=='Cleaned rain filter'||b.len.workStreak!==2)throw Error('day two')
b.filterUsed=12;advanceField(1440);if(b.len.done!=='Scheduled rest'||b.filterUsed!==12||b.len.workStreak!==0||b.store.food!==6)throw Error('scheduled rest uses meal only')
if(shiftRows().at(-1).outcome!=='Scheduled rest')throw Error('saved shift note')
advanceField(1440);if(b.len.done!=='Cleaned rain filter'||b.len.workStreak!==1)throw Error('returns to work')
save();menu();actions[0]();if(!g.free.len.restRota||g.free.len.workStreak!==1)throw Error('persistence')
g.p=[-8,-7.1];g.foes.forEach(f=>f.hp=0);communityMenu();pick('Disable rest rota');if(g.free.len.restRota||g.free.len.workStreak!==undefined)throw Error('disabled')
console.log('Opt-in resident rest rota, actual two shifts then rest, meal accounting, next-day work, saved record and explicit disable passed')
}`
new Function('require','console',prefix+'\n'+load+'\nrun('+JSON.stringify(test)+')')(require,console)
