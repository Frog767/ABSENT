const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=(label,enabled=true)=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));if(!row||enabled&&!actions[row[1]]||!enabled&&actions[row[1]])throw Error('Unexpected action '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;g.food=3;g.water=2;g.scrap=3;const b=g.free;b.filter=true;b.bed={crop:'cress',stage:0};b.gardenWater={hose:true};b.store.water=3;b.rations={enabled:true};b.len={work:true};b.dee={maintenance:true};b.workReserves={water:2}
 const q=gardenHoseQuote(b);if(q.breakfast!==3||q.work!==2||q.shortBefore!==2||q.shortAfter!==3)throw Error('Protected stock quote '+JSON.stringify(q))
 gardenWaterMenu();const before=JSON.stringify(g);action('Review protected hose water')();if(!ui.innerHTML.includes('Water the garden from protected stock?')||JSON.stringify(g)!==before)throw Error('Quote auto watered')
 action('Back without watering')();if(JSON.stringify(g)!==before)throw Error('Cancel changed stock')
 action('Review protected hose water')();b.store.water=4;action('Water garden anyway')();if(b.store.water!==4||b.bed.due||!ui.innerHTML.includes('Garden water'))throw Error('Stale quote consumed')
 action('Review protected hose water')();const at=b.minutes,pack=g.water;action('Water garden anyway')();if(b.store.water!==3||g.water!==pack||b.minutes!==at||b.bed.due!==at+480)throw Error('Explicit protected hose accounting')
 b.bed.due=null;b.store.water=7;gardenWaterMenu();action('Water through hose')();if(b.store.water!==6||!b.bed.due)throw Error('Ordinary spare watering changed')
 b.bed.due=null;b.store.water=1;gardenWaterMenu();action('Water through hose',false);if(gardenHoseQuote(b))throw Error('Last bottle floor')
 b.store.water=3;gardenWaterMenu();action('Review protected hose water')();g.foes=[{hp:1,p:g.p.slice()}];action('Water garden anyway')();if(b.store.water!==3||b.bed.due)throw Error('Danger bypass')
 g.foes=[];b.bed={};kitchen();const stalePlant=action('Plant cress');g.p=[12,12];stalePlant();if(b.bed.crop)throw Error('Remote planting')
 g.p=[-8,-7.1];kitchen();action('Plant cress')();if(b.bed.crop!=='cress')throw Error('Valid planting')
 kitchen();const staleWater=action('Water tray');b.minutes++;staleWater();if(b.bed.due||g.water!==2)throw Error('Stale stage water used')
 b.bed={crop:'cress',stage:2,portions:2,due:b.minutes+100};g.hunger=70;g.thirst=70;kitchen();const staleEat=action('Eat fresh');b.bed={crop:'pea',stage:3,portions:4,due:b.minutes+100};staleEat();if(b.bed.portions!==4||g.hunger!==70)throw Error('Wrong crop consumed')
 action('Eat fresh')();if(b.bed.portions!==3||g.hunger!==15||g.thirst!==58)throw Error('Actual crop use changed')
 b.bed={crop:'cress',stage:0};b.store.water=6;b.workReserves={};b.rations={};delete b.len;delete b.dee;gardenWaterMenu();action('Water through hose')();save();menu();actions[0]();if(g.free.store.water!==5||!g.free.bed.due)throw Error('Offline saved irrigation')
 console.log('Water for the Table: real breakfast/work shortage, cancel/stale/danger, explicit one-bottle hose, last floor, remote/stale crop guards, valid crop and save passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
