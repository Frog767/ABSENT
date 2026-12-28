const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];const b=g.free
 if(!dinerRestReadout().includes('No sleep recorded here yet')||b.homeSleepLog)throw Error('Invented past sleep')
 g.hunger=20;g.thirst=30;b.fatigue=45;b.tension=20;const before=JSON.stringify([g.hunger,g.thirst,b.fatigue,b.minutes,g.food,g.water])
 panelTabs['base-shell']=3;diner();if(!ui.innerHTML.includes('Current personal condition')||!ui.innerHTML.includes('45%')||ui.innerHTML.includes('Last sleep summary'))throw Error('Actual needs or old-record guard missing')
 if(before!==JSON.stringify([g.hunger,g.thirst,b.fatigue,b.minutes,g.food,g.water]))throw Error('Readout changed simulation')
 const started=b.minutes;takeRest(60);const record=b.homeSleepLog.diner
 if(!validHomeRestRecord(record)||record.end-started!==60||!dinerRestReadout().includes('Last sleep · 60 min'))throw Error('Actual wake record missing')
 const post=JSON.stringify([g.hunger,g.thirst,b.fatigue,b.minutes,g.food,g.water])
 panelTabs['base-shell']=3;diner();pick('Last sleep summary')();if(!ui.innerHTML.includes('How you woke')||!ui.innerHTML.includes('60 min slept'))throw Error('Direct actual summary missing')
 pick('Back to diner')();if(panelTabs['base-shell']!==3||post!==JSON.stringify([g.hunger,g.thirst,b.fatigue,b.minutes,g.food,g.water]))throw Error('Direct return or simulation mutated')
 save();menu();actions[0]();g.foes=[];if(!dinerRestReadout().includes('Last sleep · 60 min'))throw Error('Saved record not read')
 create(true);start(true);diner();if(ui.innerHTML.includes('Current personal condition'))throw Error('Legacy diner changed')
 console.log('A Restful Shelter: actual current needs, no fake last sleep, finite real rest, direct saved summary and same-tab return, unchanged simulation and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
