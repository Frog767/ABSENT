const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-7.1];g.foes=[];g.cool=g.evade=0;g.food=g.water=3;g.hunger=g.thirst=10;g.scrap=4;g.parts=1;b.stock[0]={food:0,water:0};b.filter=true
 const q=fieldEntranceProject(),raw=JSON.stringify(g),minute=b.minutes;if(q.door||q.watch||q.scrap!==4||q.fuse!==1||q.minutes!==65||firstDayFacts().priority!=='Review entrance protection')throw Error('Initial actual requirements wrong '+JSON.stringify(q))
 firstDayPlan();if(!ui.innerHTML.includes('No fitted door')||!ui.innerHTML.includes('Remaining work'))throw Error('Missing exposed entrance')
 const stale=action('Review entrance protection');g.scrap=3;stale();if(mode!=='pack'||b.security)throw Error('Stale project preview opened or built');g.scrap=4
 firstDayPlan();const danger=action('Review entrance protection');g.foes=[{p:g.p.slice(),hp:1}];danger();if(mode!=='pack'||ui.innerHTML.includes('Review entrance protection')||b.security)throw Error('Unsafe review');g.foes=[]
 g.p=[0,0];firstDayPlan();if(ui.innerHTML.includes('Red Pine entrance')||ui.innerHTML.includes('Review entrance protection'))throw Error('Remote project exposed');g.p=[-8,-7.1]
 firstDayPlan();action('Review entrance protection')();if(JSON.stringify(g)!==raw||!ui.innerHTML.includes('Build watch post'))throw Error('Preview changed stock')
 action('Build watch post')();if(g.scrap!==2||g.parts!==1||b.minutes!==minute+30||!b.security||b.security.door)throw Error('Existing watch build altered')
 firstDayPlan();const mid=fieldEntranceProject();if(mid.scrap!==2||mid.minutes!==35||!mid.watch||mid.door)throw Error('Remaining actual requirements wrong')
 action('Review entrance protection')();action('Fit diner door')();if(g.scrap!==0||g.parts!==0||b.minutes!==minute+65||!b.security.door||b.security.door.closed)throw Error('Existing real door install changed')
 firstDayPlan();if(ui.innerHTML.includes('No fitted door')||ui.innerHTML.includes('Review entrance protection'))throw Error('Completed project still advertised')
 create(true);start(true);if(fieldEntranceProject())throw Error('Legacy project leaked')
 console.log('A Roof Is Not a Lock: exact existing watch/door costs, stale/local/danger guard, read-only quote, explicit actual construction, door initially open, legacy.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
