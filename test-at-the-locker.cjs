const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;g.food=1;g.water=0;g.hunger=20;g.thirst=80;const b=g.free;b.minutes=600;b.nextRain=1080;b.rations={enabled:true};b.len={work:false};b.store.water=2;b.store.food=1
 const q=fieldSharedProvisionQuote(b,'water'),before=JSON.stringify(g);if(!q||q.shortBefore!==0||q.shortAfter!==1||q.afterNeed!==15)throw Error('Water reserve quote')
 firstDayPlan();action('Review protected · one shared bottle')();if(!ui.innerHTML.includes('Drink protected stock?')||JSON.stringify(g)!==before)throw Error('Protected review auto used water')
 action('Back without consuming')();if(JSON.stringify(g)!==before)throw Error('Cancelled protected use changed state')
 action('Review protected · one shared bottle')();b.store.water=3;action('Drink one shared bottle anyway')();if(b.store.water!==3||g.thirst!==80||g.water!==0)throw Error('Stale confirm used changed stock')
 const old=action('Drink one shared bottle');b.store.water=2;old();if(b.store.water!==2||g.thirst!==80||!ui.innerHTML.includes('Review protected'))throw Error('Stale direct use bypassed quote')
 b.store.water=3;firstDayPlan();const at=b.minutes;action('Drink one shared bottle')();if(b.store.water!==2||g.thirst!==15||g.water!==0||b.minutes!==at||b.nutrition.water<=0||!ui.innerHTML.includes('Field plan'))throw Error('Direct shared water accounting')
 g.food=0;g.hunger=80;b.store.food=1;firstDayPlan();const meal=fieldSharedProvisionQuote(b,'food');if(!meal||meal.shortAfter<=meal.shortBefore)throw Error('Protected meal quote')
 action('Review protected · one shared meal')();action('Eat one shared meal anyway')();if(b.store.food!==0||g.food!==0||g.hunger!==15||b.minutes!==at||b.nutrition.kcal<=0)throw Error('Explicit shared meal accounting')
 g.thirst=80;b.store.water=3;firstDayPlan();const danger=action('Drink one shared bottle');g.foes=[{hp:1,p:g.p.slice()}];danger();if(b.store.water!==3||g.thirst!==80)throw Error('Danger bypass')
 g.foes=[];g.p=[12,12];if(fieldSharedProvisionQuote(b,'water'))throw Error('Remote shared use')
 g.p=[-8,-7.1];firstDayPlan();action('Drink one shared bottle')();save();menu();actions[0]();if(g.free.store.water!==2||g.water!==0||Math.floor(g.thirst)!==15)throw Error('Shared use save')
 create(true);start(true);if(fieldSharedProvisionQuote(g.free,'water'))throw Error('Legacy direct use leaked')
 console.log('At the Locker: actual urgent local direct intake, same protected warning, cancel/stale/danger/remote guards, exact needs and stocks, saved and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
