const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]}
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(6);g.p=[r.x,r.front-1.2];cx=g.p[0];cz=g.p[1];stream();g.grace=90;g.cool=g.evade=0;g.foes=[{p:[g.p[0]+3,g.p[1]],hp:2,visiblePlayer:true,alert:3}];
 const q=countyBlockedRoad(),before={minute:b.minutes,p:g.p.slice(),hp:g.hp,food:g.food,water:g.water,foes:JSON.stringify(g.foes)};if(!q||q.site!==6||q.distance<4||q.point[0]!==districts[6][0]||q.point[1]!==districts[6][1])throw Error('Actual marked road not mapped district')
 travel(0);if(!ui.innerHTML.includes('No time to leave')||!ui.innerHTML.includes('Break sight')||!row('Mark local road')||row('Travel now'))throw Error('Original travel guard missing')
 let stale=row('Mark local road');g.foes=[];stale();if(g.pin!=null||!row('Travel now')||b.minutes!==before.minute)throw Error('Stale pursuit shortcut bypassed review')
 g.foes=[{p:[g.p[0]+3,g.p[1]],hp:2,visiblePlayer:true,alert:3}];g.pin=2;travel(0);row('Mark local road')();if(g.pin!==6||JSON.stringify(g.p)!==JSON.stringify(before.p)||g.hp!==before.hp||g.food!==before.food||g.water!==before.water||b.minutes!==before.minute||!underPressure())throw Error('Bearing moved survivor or cleared threat')
 travel(0);if(row('Travel now'))throw Error('Bearing bypassed pursuit');g.cool=1;travel(0);if(!ui.innerHTML.includes('Finish your current action'))throw Error('Current action reason missing')
 g.cool=0;g.foes=[];if(countyBlockedRoad())throw Error('Quiet state falsely blocked');g.p=[0,0];g.cool=1;travel(0);if(row('Mark local road')||row('Travel now'))throw Error('Remote bearing available')
 create(true);start(true);g.cool=1;travel(0);if(!ui.innerHTML.includes('No time to leave')||row('Mark local road'))throw Error('Legacy route changed')
 console.log('Break Contact: actual mapped district road only, unchanged original pursuit, stale/remote/action/legacy guards, no time or travel movement passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
