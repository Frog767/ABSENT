const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 const prepare=()=>{create(true,true);start(true,true);g.p=[-8,-8.4];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;g.cool=g.evade=0;const b=g.free;b.minutes=479;b.nextRain=900;b.filter=true;b.filterUsed=12;b.security={condition:1,door:{closed:true,wear:0}};b.len={guard:true};b.store.food=1;b.store.water=1;b.store.scrap=0;advanceField(1);return b}
 let b=prepare(),before=JSON.stringify(g),p=securityNightProjection(b,1320);if(!guardReady(b)||p.guard!==1||b.len.done!=='Checked perimeter'||b.security.guardDay!==1)throw Error('Actual morning guard missing')
 dutyConversation();if(!ui.innerHTML.includes('Today’s completed watch is still recorded')||JSON.stringify(g)!==before)throw Error('Completed shift explanation or read-only changed')
 tap('Assign Len to maintenance');if(!b.len.maintenance||b.len.guard||!guardReady(b)||securityNightProjection(b,1320).guard!==1||b.filterUsed!==12||b.len.done!=='Checked perimeter')throw Error('Future assignment revoked actual current guard')
 b.minutes=1260;if(lenAtHome().animation!=='watch-lookout')throw Error('Actual completed evening lookout revoked');const tonight=securityNightProjection(b,1320);advanceField(60);if(b.security.condition!==tonight.condition||b.security.lastNight!==1)throw Error('Original actual night outcome differs')
 b.store.food=1;b.store.water=1;advanceField(600);if(b.len.day!==2||b.len.done!=='Cleaned rain filter'||b.filterUsed||guardReady(b)||securityNightProjection(b,2760).guard)throw Error('Next maintenance double-credited guard')
 dutyConversation();tap('Take the watch.');if(guardReady(b)||securityNightProjection(b,2760).guard)throw Error('Changing assignment invented next guard')
 b=prepare();communityMenu();tap('Ask Len to leave');tap('Say goodbye');if(b.len||b.security.guardDay||guardReady(b)||securityNightProjection(b,1320).guard)throw Error('Departed resident kept credit')
 create(true);start(true);b=g.free;b.minutes=480;b.len={guard:false,day:1,food:true,water:true,done:'Checked perimeter'};b.security={condition:1,guardDay:1};if(guardReady(b))throw Error('Legacy reassignment changed')
 console.log('Completed Shift: real original completed guard remains after next assignment, exact actual night and next maintenance only, departure and no invented guard, legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
