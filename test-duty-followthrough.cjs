const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 function grounds(){
  create(true,true);start(true,true);g.p=[-8,-7];cx=-8;cz=-7;g.foes=[];stream();const b=g.free;b.patrolKey=patrolKey();b.security={condition:3,door:{closed:false,wear:0}};b.len={maintenance:true,restRota:true,workStreak:1};b.store.food=4;b.store.water=4;b.store.scrap=3;b.minutes=479
  const f={p:[-8,-18],home:[-8,-18],angle:0,hp:0,id:0,wait:0,alert:0};g.foes=[f];seedCorpse(f);rememberPatrol();advanceField(1)
  if(!b.groundsTask||b.groundsTask.worker!=='Len'||b.len.workStreak!==1||b.len.rotaPendingDay!==dayNumber())throw Error('Len counted actual job before route completed')
  residentRestPlanning();if(!ui.innerHTML.includes('Grounds duty awaiting completion'))throw Error('Pending rota not visible')
  return b
 }
 let b=grounds();const before=JSON.stringify(shiftRows(b));advanceField(b.groundsTask.finish-b.minutes)
 if(b.len.workStreak!==2||b.len.rotaPendingDay||b.len.done!=='Cleared one body'||JSON.stringify(shiftRows(b))!==before)throw Error('Len completed route not counted, or morning record changed')
 shiftNotesMenu();if(!ui.innerHTML.includes('Latest grounds update')||!ui.innerHTML.includes('cleared one recorded body'))throw Error('Latest actual work note missing')
 b=grounds();b.security.door.closed=true;advanceField(b.groundsTask.finish-b.minutes);if(b.len.workStreak!==0||b.len.rotaPendingDay||b.len.done!=='Grounds duty interrupted')throw Error('Len interruption counted')
 b.store.food=20;b.store.water=20;b.store.parts=5;b.store.scrap=5;for(const key of ['rhea','noel','inez'])b[key]={work:true,restRota:true,workStreak:2};b.len.restRota=true;b.len.workStreak=2
 const state=JSON.stringify(b);const rows=specialistReadinessRows(b);if(rows.length!==3||rows.some(r=>!r.next.startsWith('Scheduled rest')))throw Error('Readiness differs from actual rota')
 specialistReadinessMenu();if(!ui.innerHTML.includes('Scheduled rest after two completed shifts')||state!==JSON.stringify(b))throw Error('Readiness mutated resources')
 communityMenu();if(!ui.innerHTML.includes('Scheduled rest after two completed shifts')||ui.innerHTML.includes('[object Object]'))throw Error('Duties view stale')
 console.log('Duty Follow-through: Len actual completed/interrupted route, immutable morning receipt, due specialist rest forecast and real latest outcome passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
