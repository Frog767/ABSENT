const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;g.food=3;g.water=3;g.kits=2;g.hunger=75;g.thirst=80;const b=g.free;b.stock[0]={food:0,water:0};b.minutes=3000;b.nextRain=3960
 g.hp=2;b.injuries=['arm'];b.bleedOpen=[true];firstDayPlan();if(firstDayFacts().priority!=='Check your condition')throw Error('Wound priority')
 const raw=JSON.stringify(g);action('Open first aid')();if(!ui.innerHTML.includes('Condition')||JSON.stringify(g)!==raw)throw Error('First aid auto treated')
 g.hp=3;b.injuries=[];b.bleedOpen=[];firstDayPlan();if(firstDayFacts().priority!=='Eat or drink')throw Error('Needs not priority')
 const stale=action('Drink one clean bottle'),before=g.water;g.foes=[{hp:1,p:g.p.slice()}];stale();if(g.water!==before||firstDayFacts().priority!=='Make distance'||ui.innerHTML.includes('Drink one clean bottle'))throw Error('Danger bypass')
 g.foes=[];firstDayPlan();const startMinute=b.minutes,stock=JSON.stringify(b.store);action('Drink one clean bottle')();if(g.water!==2||g.thirst!==15||g.food!==3||g.hunger!==75||!ui.innerHTML.includes('Field plan'))throw Error('Direct drink not exact')
 action('Eat one sealed meal')();if(g.food!==2||g.hunger!==10||g.thirst!==15||g.water!==2||b.minutes!==startMinute||JSON.stringify(b.store)!==stock||!ui.innerHTML.includes('Field plan'))throw Error('Direct eat not exact')
 g.water=0;g.thirst=76;firstDayPlan();action('Review known supplies')();if(!ui.innerHTML.includes('Supply ledger')||g.water)throw Error('Need supply readout')
 b.store.water=2;firstDayPlan();const local=JSON.stringify(g);action('Review shared locker')();if(!ui.innerHTML.includes('Shared locker')||JSON.stringify(g)!==local)throw Error('Local severe shortage transferred silently');b.store.water=0
 g.water=2;g.thirst=20;g.hunger=20;b.fatigue=80;firstDayPlan();if(firstDayFacts().priority!=='Rest when safe')throw Error('Rest priority')
 const rest=JSON.stringify(g);action('Review sleep and alarm')();if(!ui.innerHTML.includes('Set an alarm')||JSON.stringify(g)!==rest)throw Error('Opened rest auto slept')
 const room=countyRoomAt(1);if(!room?.roofed)throw Error('Expected roofed refuge');g.p=countyCotPoint(room);cx=g.p[0];cz=g.p[1];stream();g.foes=[];b.countyCots={[room.site]:true};firstDayPlan();if(firstDayFacts().priority!=='Rest when safe')throw Error('Road rest priority');const road=JSON.stringify(g);action('Review local shelter rest')();if(!ui.innerHTML.includes('Set an alarm')||JSON.stringify(g)!==road)throw Error('Road cot direct route')
 g.p=[-8,-7.1];cx=g.p[0];cz=g.p[1];stream();g.foes=[];b.fatigue=5;b.len={work:true};b.dee={maintenance:true};b.rhea={work:true};b.noel={work:true};b.inez={arrives:b.minutes+30,work:true};diner()
 if(!ui.innerHTML.includes('<small>Residents</small><strong>5</strong>')||!ui.innerHTML.includes('Community · 5 residents'))throw Error('Resident count while travelling')
 b.inez={work:true};diner();if(!ui.innerHTML.includes('<small>Residents</small><strong>6</strong>')||!ui.innerHTML.includes('Community · 6 residents'))throw Error('Resident count after arrival')
 create(true);start(true);fieldPack();if(ui.innerHTML.includes('>Field plan<'))throw Error('Legacy changed')
 console.log('The Essentials: injury inside diner, safe explicit exact consumption, danger guard, known supply, rest preview and consistent five/six resident count passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
