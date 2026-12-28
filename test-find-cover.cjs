const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=(label,enabled=true)=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));if(!row||enabled&&!actions[row[1]]||!enabled&&actions[row[1]])throw Error('Unexpected '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(1);b.countyVisits={1:true};g.p=[r.x,r.front-4.5];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.cool=0;g.evade=0;g.grace=60;g.food=3;g.water=3;g.hunger=10;g.thirst=10;b.minutes=730;b.coldStrain=60;b.fatigue=5;b.wetness=70
 const q=fieldShelterChoices();if(q[0].site!==1||!q[0].local||!q.some(x=>x.id==='base')||q.some(x=>x.kind==='region'&&x.site!==1)||weatherSheltered())throw Error('Known-only distance '+JSON.stringify(q))
 if(firstDayFacts().priority!=='Find shelter')throw Error('Daylight cold shelter priority')
 const before=JSON.stringify(g),stock=JSON.stringify(b.store),pos=JSON.stringify(g.p),at=b.minutes
 firstDayPlan();action('Review known shelters')();if(!ui.innerHTML.includes('Find cover')||JSON.stringify(g)!==before)throw Error('Read-only list mutated game')
 const mark=action('Mark approach');delete b.countyVisits[1];mark();if(b.roomBearing||ui.innerHTML.includes(r.name))throw Error('Unknown stale refuge marked')
 b.countyVisits[1]=true;fieldShelterMenu();const danger=action('Mark approach');g.foes=[{hp:1,p:g.p.slice()}];danger();if(b.roomBearing)throw Error('Danger bypass');action('Mark approach',false)
 g.foes=[];fieldShelterMenu();action('Mark approach')();if(b.roomBearing!==1||JSON.stringify(g.p)!==pos||b.minutes!==at||JSON.stringify(b.store)!==stock)throw Error('Actual local marking moved')
 fieldShelterMenu();action('Review county route · Red Pine')();if(!ui.innerHTML.includes('Travel now')||JSON.stringify(g.p)!==pos||b.minutes!==at||JSON.stringify(b.store)!==stock)throw Error('Route review auto travelled')
 g.p=[-8,-3.5];cx=g.p[0];cz=g.p[1];stream();g.foes=[];b.coldStrain=60;firstDayPlan();if(firstDayFacts().priority!=='Find shelter')throw Error('Local cold priority');action('Review known shelters')();action('Mark approach · Red Pine')();if(b.localWalk!=='point-0')throw Error('Marked actual diner walk')
 create(true);start(true);if(fieldShelterChoices().length)throw Error('Legacy shelter list leaked')
 console.log('Find Cover: nearest genuinely known roofed refuge, daylight cold, read-only list, stale/danger guards, actual local/remote route and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
