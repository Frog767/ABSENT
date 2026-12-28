const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-7.1];g.foes=[];g.cool=g.evade=0;g.hunger=g.thirst=10;g.food=g.water=3;b.minutes=600;b.stock[0]={food:0,water:0};b.filter=true;b.store.food=3;b.store.water=3;b.helped=false;b.len={arrives:690};b.dee={arrives:2020}
 const q=fieldArrivalFacts(b),raw=JSON.stringify(g);if(q.length!==2||q[0].name!=='Len'||q[0].remaining!==90||q[0].breakfast!==1920||q[1].breakfast!==3360)throw Error('Actual arrival/first breakfast wrong '+JSON.stringify(q))
 if(firstDayFacts().priority!=='Review expected arrivals')throw Error('Arrival priority not surfaced '+firstDayFacts().priority)
 firstDayPlan();if(!ui.innerHTML.includes('Expected arrivals')||!ui.innerHTML.includes('Len · 90 min')||!ui.innerHTML.includes('First breakfast · D2 · 08:00')||JSON.stringify(g)!==raw)throw Error('Arrival card mutated or missed timing')
 const stale=action('Review arrival alarm');b.minutes++;stale();if(mode!=='pack'||!ui.innerHTML.includes('Len · 89 min'))throw Error('Stale timing opened alarm')
 b.minutes=600;firstDayPlan();const unsafe=action('Review arrival alarm');g.foes=[{hp:1,p:g.p.slice()}];unsafe();if(mode!=='pack'||!ui.innerHTML.includes('Nearby danger makes sleeping unsafe')||!ui.innerHTML.includes('Make distance'))throw Error('Unsafe alarm opened')
 g.foes=[];g.p=[0,0];firstDayPlan();if(!ui.innerHTML.includes('Expected arrivals')||ui.innerHTML.includes('Review arrival alarm'))throw Error('Remote alarm available')
 g.p=[-8,-7.1];b.store.food=0;b.store.water=0;firstDayPlan();if(firstDayFacts().priority!=='Review community supplies')throw Error('New resident shortage not identified without June')
 b.store.food=b.store.water=3;firstDayPlan();action('Review arrival alarm')();if(!ui.innerHTML.includes('Len arrives')||b.minutes!==600||b.len.arrives!==690)throw Error('Open alarm changed world')
 action('Len arrives')();action('Sleep until')();if(b.minutes!==690||b.len.arrives||!b.len||fieldArrivalFacts().length!==1)throw Error('Original arrival sleep rule changed');g.foes=[];firstDayPlan();if(!ui.innerHTML.includes('outside the eight-hour alarm window')||!ui.innerHTML.includes('Review sleep and alarms')||ui.innerHTML.includes('Review arrival alarm'))throw Error('Long pending wait falsely offered arrival alarm')
 create(true);start(true);if(fieldArrivalFacts().length)throw Error('Legacy exposed arrival card')
 console.log('Someone on the Way: actual accepted timing/first breakfast, remote and danger guards, stale refresh, priority, explicit original alarm and arrival, legacy.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
