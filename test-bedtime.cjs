const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.foes=[];g.grace=90;g.p=[-8,-7.1];g.hunger=5;g.thirst=70;b.fatigue=80;g.stam=23
 function pick(label){let re=new RegExp('data-i="([0-9]+)"[^>]*>[^<]*'+label);let m=ui.innerHTML.match(re);if(!m)throw Error('Missing '+label);if(!actions[m[1]])throw Error('Blocked '+label);actions[m[1]]()}
 alarm();if(!ui.innerHTML.includes('Short nap')||!ui.innerHTML.includes('60 min')||!ui.innerHTML.includes('480 min · Eat or drink first'))throw Error('Alarm readiness not visible')
 pick('Short nap');const stale=actions[1],old=b.minutes;b.minutes++;stale();if(b.minutes!==old+1||b.homeSleepLog)throw Error('Stale alarm moved world')
 alarm();pick('Short nap');g.p=[20,20];actions[1]();if(b.minutes!==old+1||b.homeSleepLog)throw Error('Remote rest allowed')
 g.p=[-8,-7.1];g.foes=[];alarm();pick('Short nap');const before=homeRestVitals(),started=b.minutes;actions[1]();const r=b.homeSleepLog.diner
 if(!r||r.start!==started||r.end!==started+60||JSON.stringify(r.before)!==JSON.stringify(before)||JSON.stringify(r.after)!==JSON.stringify(homeRestVitals())||r.after.fatigue>=r.before.fatigue||r.after.thirst<=r.before.thirst)throw Error('Wake record wrong')
 alarm();pick('Last sleep summary');if(!ui.innerHTML.includes('How you woke')||!ui.innerHTML.includes('60 min slept'))throw Error('Wake summary missing')
 const h=firHomes[0];g.p=[-22,h.z];g.foes=[];b.safehouse=h.id;const hs=firState(h);hs.door=hs.window=false;g.hunger=g.thirst=0
 alarm(h);if(ui.innerHTML.includes('Last sleep summary'))throw Error('Other home inherited record')
 pick('Short nap');actions[1]();if(!b.homeSleepLog[homeRestKey(h)]||JSON.stringify(b.homeSleepLog.diner)!==JSON.stringify(r))throw Error('Independent house record missing')
 const snapshot=JSON.stringify(b.homeSleepLog);save();menu();actions.find(Boolean)()
 if(JSON.stringify(g.free.homeSleepLog)!==snapshot)throw Error('Home sleep log failed reload')
 create(true);start(true);g.foes=[];takeRest(60);if(g.free.homeSleepLog)throw Error('Legacy rest created county record')
 console.log('Bedtime: duration, blocked needs, stale and remote rejection, real sleep record, summary, reload and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
