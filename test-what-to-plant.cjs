const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=(label,enabled=true)=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));if(!row||enabled&&!actions[row[1]]||!enabled&&actions[row[1]])throw Error('Unexpected '+label);return actions[row[1]]}
 const set=()=>{create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;g.water=5;const b=g.free;b.bed={};b.minutes=500;b.nextRain=1080;return b}
 let b=set(),raw=JSON.stringify(g),rows=gardenCropPlan(b)
 if(rows.length!==3||rows[0].earliest!==1460||rows[0].rainOnly!==3000||rows[1].earliest!==2660||rows[1].rainOnly!==4680||rows[2].earliest!==2300||rows[2].rainOnly!==4560||JSON.stringify(g)!==raw)throw Error('Crop date comparison '+JSON.stringify(rows))
 kitchen();action('Compare crops')();if(!ui.innerHTML.includes('Compare crops')||JSON.stringify(g)!==raw)throw Error('Preview auto planted')
 const stale=action('Plant lettuce');b.minutes++;stale();if(b.bed.crop)throw Error('Stale crop action')
 g.p=[12,12];gardenCropPlanMenu();action('Plant cress',false);g.p=[-8,-7.1];gardenCropPlanMenu();const startMinute=b.minutes;action('Plant lettuce')();if(b.bed.crop!=='lettuce'||b.bed.stage!==0||b.bed.due||b.minutes!==startMinute||g.water!==5)throw Error('Actual local plant cost')
 for(const id of ['cress','pea','lettuce']){
  b=set();const q=gardenCropPlan(b).find(r=>r.id===id);gardenCropPlanMenu();action('Plant '+q.name.toLowerCase())();advanceField(q.rainOnly-b.minutes)
  if(b.bed.portions!==q.portions||b.bed.due!==q.rainOnly+1440||g.water!==5)throw Error('Actual rain-only parity '+id)
  b=set();const p=gardenCropPlan(b).find(r=>r.id===id);plantGardenCrop(b,b.bed,id)
  for(let i=0;i<p.stages;i++){wetBed();advanceField(p.interval)}
  if(b.minutes!==p.earliest||b.bed.portions!==p.portions||g.water!==5-p.stages)throw Error('Actual earliest parity '+id)
 }
 create(true);start(true);g.free.bed={};kitchen();if(ui.innerHTML.includes('Compare crops'))throw Error('Legacy action leaked')
 console.log('What to Plant: actual dry comparison, all three rain-only/earliest crop times, remote/stale and explicit no-cost planting, legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
