const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];g.food=1;g.water=1;g.hunger=20;g.thirst=20;const b=g.free;b.minutes=3000;b.nextRain=3960;b.stock[0]={food:0,water:0};b.filter=true;b.filterUsed=12;b.bed={crop:'cress',stage:2,portions:2,due:3050};b.helped=true
 fieldPack();if(!ui.innerHTML.includes('>Field plan<')||ui.innerHTML.includes('>First day plan<'))throw Error('Later day plan absent')
 const initial=JSON.stringify(g);firstDayPlan();if(firstDayFacts().priority!=='Harvest before spoilage'||JSON.stringify(g)!==initial)throw Error('Imminent crop priority')
 action('Open kitchen garden')();if(!ui.innerHTML.includes('Kitchen garden')||JSON.stringify(g)!==initial)throw Error('Garden shortcut consumed')
 b.bed.due=4000;firstDayPlan();if(firstDayFacts().priority!=='Clean the rain filter')throw Error('Clogged filter priority');const raw=JSON.stringify(g);action('Open water station')();if(!ui.innerHTML.includes('Water station')||JSON.stringify(g)!==raw)throw Error('Station shortcut cleaned prematurely')
 g.water=0;b.store.water=2;firstDayPlan();if(firstDayFacts().priority!=='Check the shared locker')throw Error('Actual pack shortage priority');const lockerBefore=JSON.stringify(g);action('Open shared locker')();if(!ui.innerHTML.includes('Shared locker')||JSON.stringify(g)!==lockerBefore)throw Error('Locker shortcut transferred')
 g.water=1;b.store.water=0;b.filterUsed=0;b.bed={};b.rations={enabled:true};firstDayPlan();if(firstDayFacts().priority!=='Review community supplies')throw Error('Actual breakfast shortage priority');const stale=action('Open supply board');g.p=[12,12];stale();if(ui.innerHTML.includes('Open supply board')||b.store.water)throw Error('Remote stale local action')
 create(true);start(true);fieldPack();if(ui.innerHTML.includes('>Field plan<'))throw Error('Legacy plan leaked')
 console.log('The Road After Dawn: ongoing Day 3, exact local crop/filter/locker/breakfast priorities and no automatic changes; stale remote and legacy guards.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
