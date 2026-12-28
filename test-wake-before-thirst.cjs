const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-7.1];g.foes=[];g.grace=90;g.hunger=30;g.thirst=60;g.food=g.water=1;const now=b.minutes
 const find=label=>{const it=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].includes(label));return it&&actions[it[1]]},tap=label=>{const action=find(label);if(!action)throw Error('Missing '+label);action()}
 const q=homeRestNeedLimit();if(q.minutes!==238||q.need!=='thirst'||homeRestNeedLimit(50,10)||homeRestNeedLimit(90,20)||homeRestNeedLimit(0,85)||homeRestNeedLimit(NaN,1))throw Error('Need limit bounds');if(homeRestNeedLimit(80,30).need!=='hunger')throw Error('Hunger must also limit')
 alarm();const before=find('Before urgent thirst');if(!before||g.water!==1||b.minutes!==now)throw Error('Missing read-only option');before();const stale=find('Sleep until');g.thirst=65;stale();if(b.minutes!==now||mode!=='alarm')throw Error('Stale quote accepted');g.thirst=60;alarm();tap('Before urgent thirst');const remote=find('Sleep until');g.p=[30,30];remote();if(b.minutes!==now)throw Error('Remote rest accepted');g.p=[-8,-7.1];alarm();tap('Before urgent thirst');tap('Sleep until');if(Math.abs(b.minutes-now-238)>1e-6||!(g.thirst<85&&g.thirst>84)||g.water!==1||g.food!==1)throw Error('Exact physical rest changed stock or rate');if(!b.homeSleepLog?.diner)throw Error('Missing real sleep record')
 console.log('Wake Before Thirst: original exact costs, optional urgent need threshold, finite stock, stale and remote guard passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
