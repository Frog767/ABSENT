const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-8.4];g.foes=[];g.grace=90;g.hunger=100;g.thirst=95;g.food=0;g.water=0;const b=g.free;b.store.food=0;b.store.water=2;delete b.stock[0];b.filter=true;b.bed={crop:'cress',stage:1,due:b.minutes+480}
 const q=fieldBriefProvisionFacts(firstDayFacts(),b);if(!q.food||!q.water||q.pantry!==null||q.sharedFood||q.sharedWater!==2||q.fresh||q.ripe)throw Error('Actual unsearched pantry/wet crop/stock wrong')
 const before=JSON.stringify(g);urgentHUDAction();if(!ui.innerHTML.includes('Field brief')||!ui.innerHTML.includes('Full field plan')||!ui.innerHTML.includes('Known food now · shared 0 meals · pantry unsearched · fresh shared 0 · ripe tray 0')||!ui.innerHTML.includes('Known clean bottles · shared 2 · pantry unsearched')||JSON.stringify(g)!==before)throw Error('Urgent compact known statement changed state')
 tap('Full field plan');if(!ui.innerHTML.includes('<h3>Where you are</h3>')||ui.innerHTML.includes('Known food now')||JSON.stringify(g)!==before)throw Error('Full original plan changed')
 b.stock[0]={food:0,water:0};b.bed={crop:'cress',stage:1,portions:2,due:b.minutes+480};b.kit.items.testFresh={type:'roll',place:freshShelf,until:b.minutes+90,left:1}
 const ripe=fieldBriefProvisionFacts(firstDayFacts(),b);if(ripe.pantry.food||ripe.pantry.water||ripe.fresh!==1||ripe.ripe!==2)throw Error('Recorded ripe/fresh actual counts')
 g.food=1;g.water=1;if(fieldBriefProvisionFacts(firstDayFacts(),b))throw Error('Unneeded local inventory')
 g.food=0;g.water=0;g.p=[15,15];if(fieldBriefProvisionFacts(firstDayFacts(),b))throw Error('Remote local supplies leaked')
 g.p=[-8,-8.4];g.foes=[{hp:1,p:g.p.slice()}];if(fieldBriefProvisionFacts(firstDayFacts(),b))throw Error('Busy local supplies treated accessible')
 g.foes=[];g.food=1;const raw=JSON.stringify(g);urgentHUDAction();if(!row('Eat one sealed meal')||JSON.stringify(g)!==raw)throw Error('Original actual action missing')
 tap('Eat one sealed meal');if(g.food!==0||g.hunger!==35||!ui.innerHTML.includes('Field brief'))throw Error('Original guarded action/callback changed')
 create(true);start(true);if(hudUrgentStatus()||fieldBriefProvisionFacts({dinerHere:true,quiet:true},g.free))throw Error('Legacy changed')
 console.log('Pocket Provisions: actual urgent compact default, unknown/known pantry, shared and ripe/fresh facts, no remote/danger leak, original full toggle and guarded action passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
