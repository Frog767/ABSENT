const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`')).replace('vm.runInContext(src,ctx)',"vm.runInContext(fs.readFileSync('vendor/shift-tools-v1.js','utf8'),ctx);vm.runInContext(src,ctx)")
const test=String.raw`{
 const at=(x,z)=>{g.p=[x,z];cx=x;cz=z;g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()}
 create(true,true);start(true,true);const b=g.free,s=b.store
 at(-512,256);b.security={condition:0,door:{closed:true,wear:2}}
 b.minutes=1319;const before=JSON.stringify(b.security),p=securityNightProjection(b,1320)
 if(!p.doorExposed||p.doorAwayWear!==3||JSON.stringify(b.security)!==before)throw Error('Read-only away forecast')
 advanceField(1);if(redPineDoorState().wear!==3||!redPineDoorState().closed)throw Error('Away check did not damage exposed door')
 securityNight();if(redPineDoorState().wear!==3)throw Error('Duplicate night check')
 at(-8,-7);b.minutes=1440+1319;advanceField(1);if(redPineDoorState().wear!==3)throw Error('Invented impact at loaded base')
 at(-512,256);b.minutes=2880+1319;advanceField(1);if(!redPineDoorState().broken||redPineDoorState().closed)throw Error('Away check failed to break worn door')
 b.len={maintenance:true};b.dee={maintenance:true};s.food=4;s.water=4;s.scrap=2;b.workReserves={scrap:1};b.minutes=4320+479
 if(redPineDoorMaintenancePlan(b))throw Error('Would spend protected reserve')
 s.scrap=3;const plan=maintenancePlan(b);if(plan.kind!=='door'||plan.cost!==2)throw Error('Broken entrance not eligible')
 advanceField(1);if(redPineDoorState().broken||redPineDoorState().closed||s.scrap!==1||s.food!==2||s.water!==2||b.len.done!=='Restored diner door'||b.dee.done!=='Maintenance checked · no eligible job')throw Error('Resident ownership, breakfast, duplicate task or restore')
 const row=shiftRows(b).find(q=>q.name==='Len'&&q.day===dayNumber());if(row?.scrapUsed!==2)throw Error('Shift record missing real scrap')
 b.security.door={closed:true,wear:2};b.minutes=5760+479;s.food=4;s.water=4;s.scrap=2
 at(-8,-7);advanceField(1);if(redPineDoorState().wear||!redPineDoorState().closed||s.scrap!==1||b.len.done!=='Repaired diner door')throw Error('Repair must retain shut state and last reserve')
 b.dee.done='Repaired reinforced fence';b.minutes=5760+535
 if(lenAtHome().p[1]>=redPineDoorPoint[1]||deeAtHome().p[1]>=redPineDoorPoint[1])throw Error('Resident visual crossed closed entrance')
 b.security.door.wear=3;at(-8,-7);g.foes=[{p:[-8,-4.3],hp:2,id:0}];if(redPineDoorMaintenancePlan(b))throw Error('Unsafe active repair allowed')
 g.foes=[];save();menu();const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[r[1]]()
 if(!redPineDoorState().closed||redPineDoorState().wear!==3||shiftRows().length<2)throw Error('Home watch state lost')
 console.log('Home Watch: read-only forecast, exactly-once remote pressure, active base isolation, finite shared-reserve resident repair, shift records, shut-door actor movement and persistence passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
