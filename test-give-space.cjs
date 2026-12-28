const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=(label,on=true)=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));if(!row||on&&!actions[row[1]]||!on&&actions[row[1]])throw Error('Unexpected '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;b.rounds=[1,2,3,4,5,6,7,8,0];b.minutes=600;b.nextRain=1080;g.food=5;g.water=5;g.hunger=10;g.thirst=10;g.cool=g.evade=0;g.grace=60;g.p=districts[8].slice(0,2);g.p=traveler();cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.p=traveler();watchVisitor(.001)
 const actual=traveler();g.p=actual.slice();g.foes=[{p:[actual[0]+.4,actual[1]+.4],hp:2,id:0,alert:0}];watchVisitor(.001)
 const q=roadsideWaitContact();if(!q||!q.reason||q.name!=='Len'||canTalk()||fieldVerb()!=='Give space'||roadsideMeetings().length)throw Error('Actual alarm feedback missing '+JSON.stringify({q,verb:fieldVerb(),talk:canTalk(),known:roadsideMeetings(),p:g.p}))
 const nearVisitor=g.p.slice();g.p=crate();if(fieldVerb()!=='Crate')throw Error('Closer physical crate lost priority');g.p=nearVisitor;fieldAction();action('Nearby danger',false);const started=b.minutes;g.foes=[];roadsideWaitMenu();const wait=action('Wait quietly');g.p=[actual[0]+10,actual[1]+10];wait();if(b.minutes!==started||roadsideMeetings().length)throw Error('Remote stale waiting succeeded')
 g.p=traveler();g.foes=[];roadsideWaitMenu();action('Wait quietly');const before={food:g.food,water:g.water,hunger:g.hunger,thirst:g.thirst,trust:g.trust,at:b.minutes,deals:JSON.stringify(g.deals)}
 const active=action('Wait quietly');g.foes=[{p:g.p.slice(),hp:2,id:0}];active();if(b.minutes!==before.at)throw Error('Dangerous stale wait succeeded');g.foes=[];roadsideWaitMenu();action('Wait quietly')();
 if(b.minutes!==before.at+5||g.food!==before.food||g.water!==before.water||g.trust!==before.trust||JSON.stringify(g.deals)!==before.deals||roadsideMeetings().length||Math.abs(g.hunger-before.hunger-5*hungerRate)>1e-7||Math.abs(g.thirst-before.thirst-5*thirstRate)>1e-7)throw Error('Wait changed wrong resources, clock or relationship')
 g.foes=[];g.p=traveler();if(!canTalk())throw Error('Existing physical talk unavailable after quiet');fieldAction();if(roadsideMeetings().length!==1||roadsideMeetings()[0].meeting.dealt)throw Error('Actually talking failed to record meeting');
 create(true);start(true);b.watch={site:8,calm:999};if(roadsideWaitContact())throw Error('Legacy changed')
 console.log('Give Space: real witnessed alarm, physical context, danger/stale guards, exact five-minute ordinary needs, no free trust/stock/meeting and actual later speech passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
