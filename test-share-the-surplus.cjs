const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-7.1];g.foes=[];g.cool=g.evade=0;g.food=2;g.water=1;g.hunger=g.thirst=10;b.minutes=600;b.filter=true;b.stock[0]={food:0,water:0};b.len={work:true};b.store.food=0;b.store.water=1;b.packGoals={food:1,water:1}
 const before=JSON.stringify(g),q=breakfastBasketQuote();if(q.tins!==1||q.water!==0||q.afterFood!==0)throw Error('Wrong actual basket')
 firstDayPlan();const stale=action('Review breakfast basket');if(JSON.stringify(g)!==before)throw Error('Plan changed stock')
 g.food=1;stale();if(mode!=='pack'||ui.innerHTML.includes('Review breakfast basket'))throw Error('Stale basket offered transfer')
 g.food=2;firstDayPlan();action('Review breakfast basket')();if(!ui.innerHTML.includes('Prepare breakfast basket')||!ui.innerHTML.includes('Back to field plan')||JSON.stringify(g)!==before)throw Error('Direct review changed ownership')
 const cancel=action('Share planned breakfast supplies');g.foes=[{p:g.p.slice(),hp:1}];cancel();if(g.food!==2||b.store.food!==0)throw Error('Unsafe sharing')
 g.foes=[];firstDayPlan();action('Review breakfast basket')();action('Share planned breakfast supplies')();if(g.food!==1||g.water!==1||b.store.food!==1||b.store.water!==1||b.minutes!==600||tableForecast(b).shortFood)throw Error('Existing transfer cost/ownership changed')
 action('Back to field plan')();if(mode!=='pack'||ui.innerHTML.includes('Review breakfast basket'))throw Error('Return/covered plan wrong')
 b.store.food=0;g.food=2;g.p=[8,9];firstDayPlan();if(ui.innerHTML.includes('Review breakfast basket'))throw Error('Remote transfer shortcut leaked')
 create(true);start(true);firstDayPlan();if(ui.innerHTML.includes('Review breakfast basket'))throw Error('Legacy basket shortcut leaked')
 console.log('Share the Surplus: guarded direct original breakfast basket review, finite pack goals, explicit transfer, stale/danger/remote/legacy and local return.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
