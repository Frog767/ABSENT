const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(1);g.p=[r.x,r.z];cx=r.x;cz=r.z;stream();g.foes=[];g.grace=90;g.hunger=g.thirst=10;g.food=g.water=1;countyDoorWrite(r,true,0);b.minutes=479.724675;b.nextRain=1080;b.len={work:true};b.store.food=b.store.water=1;
 const options=countyShortRestOptions(b),q=options.find(q=>q.minutes===1);if(!q||q.label!=='Rest through Red Pine breakfast · 1 min'||options.some(q=>q.minutes<1||q.minutes>60))throw Error('Minimum rest not preserved')
 const before=JSON.stringify(g);countyRoomMenu(r);tap('Rest through Red Pine breakfast');if(!ui.innerHTML.includes('Recorded during this rest · Red Pine breakfast')||!row('Rest here')||JSON.stringify(g)!==before)throw Error('Quote inaccurate')
 const stale=row('Rest here');b.minutes+=.01;stale();if(b.len.food)throw Error('Stale fractional rest committed');b.minutes=479.724675;countyRoomMenu(r);tap('Rest through Red Pine breakfast');tap('Rest here');if(Math.abs(b.minutes-480.724675)>1e-7||!b.len.food||!b.len.water||b.store.food||b.store.water||g.food!==1||g.water!==1||Math.abs(g.hunger-10-hungerRate)>1e-7||Math.abs(g.thirst-10-thirstRate)>1e-7)throw Error('Minimum actual clock, costs or breakfast changed')
 b.minutes=1079.9;b.nextRain=1080;countyRoomMenu(r);tap('Rest through Evening rain');let old=row('Rest here');b.nextRain=1080.9;b.trip={back:1080.05,item:'water',n:1};old();if(Math.abs(b.minutes-1079.9)>1e-7)throw Error('Stale event identity accepted')
 b.minutes=1050;b.nextRain=1080;delete b.trip;countyRoomMenu(r);tap('Rest 30 min');if(!ui.innerHTML.includes('Recorded during this rest · Evening rain'))throw Error('Coincident event omitted from confirmation')
 console.log('One Minute More: sub-minute event, unchanged original minimum, exact costs, stale time and changed event guards, coincident fixed option passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
