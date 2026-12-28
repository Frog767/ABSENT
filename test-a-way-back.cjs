const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);g.foes=[];g.grace=90;const b=g.free
 if(fieldReturnTarget())throw Error('Return suggested inside Diner')
 g.p=[-8,-2];g.free.localWalk='point-2';restoreLocalWalk();const old=JSON.stringify(g),target=fieldReturnTarget()
 if(target.id!=='point-0'||target.name!=='Red Pine Diner'||target.direct!==5||target.marked)throw Error('Known return misplaced')
 firstDayPlan();if(!ui.innerHTML.includes('Mark return walk')||JSON.stringify(g)!==old)throw Error('Viewing changed actual state')
 const before=[g.p.slice(),b.minutes,g.food,g.water];pick('Mark return walk')();if(g.free.localWalk!=='point-0'||!path.length||JSON.stringify(before)!==JSON.stringify([g.p,b.minutes,g.food,g.water]))throw Error('Explicit route moved or changed stock')
 firstDayPlan();if(!ui.innerHTML.includes('Return guide · Marked')||ui.innerHTML.includes('Mark return walk'))throw Error('Already marked duplicate')
 g.free.localWalk='point-2';g.foes=[{p:[-8,-1.2],hp:2,alert:5}];firstDayPlan();if(!ui.innerHTML.includes('Make distance'))throw Error('Threat fixture');pick('Mark return walk')();if(g.free.localWalk!=='point-0'||dist(g.p,[-8,-2])>0)throw Error('Threat blocked return planning or moved player')
 g.foes=[];b.safehouse=0;firstDayPlan();const stale=pick('Mark return walk');b.safehouse=1;stale();if(g.free.localWalk!=='point-0'||fieldReturnTarget().id!=='house-1')throw Error('Stale target bypass')
 pick('Mark return walk')();if(g.free.localWalk!=='house-1'||localWalkTarget().label!=='17 Fir St')throw Error('Claimed approach not preferred')
 g.p=[-22,8];if(fieldReturnTarget())throw Error('Return suggested while in claimed home')
 g.p=[500,500];if(fieldReturnTarget())throw Error('Remote town route exposed')
 create(true);start(true);if(fieldReturnTarget())throw Error('Legacy return exposed')
 console.log('A Way Back: actual known return geometry, explicit route/no movement, danger planning, claimed preference, stale/remote/legacy guards passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
