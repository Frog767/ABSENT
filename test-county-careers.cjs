const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);$('sandboxCareer').selectedIndex=2;start(true,true);g.foes=[];g.cool=0;g.evade=0
 if(career()[0]!=='Store worker'||skillCount('scavenging')!==0||skillFactor('scavenging')!==.9)throw Error('background actual familiarity')
 g.p=points[1].slice(0,2);stream();g.foes=[];startSearch(1)
 if(!scouting||Math.abs(scouting.seconds-1.45*.9)>1e-8)throw Error('search speed')
 g.t+=2;checkSearch();if(skillCount('scavenging')!==1||mode!=='loot')throw Error('real completed search')
 play();g.foes=[];startSearch(1);g.t+=2;checkSearch();if(skillCount('scavenging')!==1)throw Error('repeat exploit')
 play();g.foes=[];g.p=points[2].slice(0,2);startSearch(2);g.p[0]+=1;g.t+=2;checkSearch();if(skillCount('scavenging')!==1)throw Error('cancelled search gained')
 g.free.career='garden';g.p=[-8,-7.1];stream();g.foes=[];g.grace=0;g.free.bed={crop:'beans',portions:2,due:g.free.minutes+100}
 // choose an actual crop ID from existing definitions
 g.free.bed.crop=Object.keys(seeds)[0];const before=g.free.minutes;harvestCarry()
 if(skillCount('gardening')!==1||g.free.minutes-before!==9||g.free.bed.portions!==1)throw Error('finite harvest and time')
 save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]()
 if(career()[0]!=='Gardener'||skillCount('gardening')!==1||skillCount('scavenging')!==1)throw Error('saved career or progress')
 create(true);start(true);if(Object.keys(availableSkills()).length!==3||skillExperience('scavenging')!==0)throw Error('legacy skill menu changed')
 console.log('Actual distinct search practice, cancelled/repeated searches, finite skilled garden harvest, separate career persistence and legacy parity passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
