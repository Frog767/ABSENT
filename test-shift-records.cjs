const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const load="vm.runInContext(fs.readFileSync('vendor/shift-tools-v1.js','utf8'),ctx)"
const test=String.raw`{
create(true);start(true);g.foes.forEach(f=>f.hp=0);g.p=[-8,-7.1]
const b=g.free;if(shiftRows().length)throw Error('invented old notes');b.len={maintenance:true};b.store={food:2,water:2,scrap:2,parts:0,kits:0};b.filter=true;b.filterUsed=12;b.security={condition:2,fence:{condition:0}};b.minutes=479
advanceField(1);const first=shiftRows()[0];if(!first||first.name!=='Len'||first.outcome!=='Cleaned rain filter'||!first.food||!first.water||first.assignment!=='Maintenance'||first.scrapUsed!==0)throw Error('actual first shift')
const id=first.id;residentMorning();if(shiftRows().length!==1||shiftRows()[0].id!==id)throw Error('duplicate')
advanceField(1440);if(shiftRows().length!==2||shiftRows()[1].id===id||shiftRows()[1].scrapUsed!==1)throw Error('next shift')
advanceField(1440);const third=shiftRows()[2];if(third.food||!third.outcome.includes('incomplete'))throw Error('shortage note')
save();menu();actions[0]();if(shiftRows().length!==3||shiftRows()[0].id!==id)throw Error('saved IDs')
for(const full of [0,1,2,4])for(const small of [0,1,2,3,7]){const r=ABSENTShiftTools.rationSummary(full,small);if(r.whole!==full+Math.floor(small/2)||r.half!==(small%2===1))throw Error('ration parity')}
for(const filter of [0,11])for(const fence of [0,2])for(const scrap of [1,3])for(const refuse of [0,2]){const job=ABSENTShiftTools.maintenance({filter:true,remaining:12-filter,fence:true,condition:fence,scrap,bin:true,refuse});const expected=filter>=10?'filter':fence<2&&scrap>1?'fence':refuse>=2?'refuse':'rest';if(job.kind!==expected)throw Error('rule priority')}
const actual=shiftRows()[0],{id:unused,...facts}=actual
const valid=ABSENTShiftTools.createRecord(facts,'stable-seed'),again=ABSENTShiftTools.createRecord(facts,'stable-seed');if(!valid.isOk()||valid.value.id!==again.value.id||ABSENTShiftTools.createRecord({...facts,day:-1},'x').isOk())throw Error('typed result or deterministic ID')
const history=Array.from({length:35},(_,i)=>ABSENTShiftTools.createRecord({...facts,day:i+1,minute:480+i*1440},'fixture').value);g.free.shiftNotes=[...history,{id:'junk'}];if(shiftRows().length!==28||shiftRows()[0].day!==8)throw Error('bounded malformed history')
g.free.shiftNotes=[];shiftNotesMenu();if(!ui.innerHTML.includes('No resident shift has been recorded'))throw Error('old save empty state')
console.log('Native recorded shift IDs, priority rules, exact half fruit pairing, typed guards, cap, shortage and reload passed')}
`
new Function('require','console',prefix+'\n'+load+'\nrun('+JSON.stringify(test)+')')(require,console)
