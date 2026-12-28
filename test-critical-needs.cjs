const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-7.1];g.foes=[];g.grace=60;g.cool=g.evade=0;g.food=3;g.water=2;g.kits=0;g.hp=2;b.injuries=['arm'];b.bleedOpen=[false];b.bleedWrapUntil=[0];g.hunger=65;g.thirst=92
 if(hudUrgentStatus()?.name!=='Needs critical · Field plan'||firstDayFacts().priority!=='Eat or drink')throw Error('Stable injury incorrectly blocked critical needs')
 const initial=JSON.stringify(g);urgentHUDAction();if((!ui.innerHTML.includes('Field brief')||!ui.innerHTML.includes('Full field plan'))||JSON.stringify(g)!==initial)throw Error('Urgent shortcut mutated supply or time')
 const stale=action('Drink one clean bottle');g.foes=[{hp:1,p:g.p.slice()}];stale();if(g.water!==2||g.thirst!==92||!ui.innerHTML.includes('Make distance'))throw Error('Danger bypass')
 g.foes=[];urgentHUDAction();const t=b.minutes;action('Drink one clean bottle')();if(g.water!==1||g.thirst!==27||b.minutes!==t||g.hp!==2||b.injuries[0]!=='arm')throw Error('Consumption changed time or stable injury')
 firstDayPlan();if(firstDayFacts().priority!=='Check your condition')throw Error('Stable injury ignored after critical need');const before=JSON.stringify(g);action('Review known dressings')();if(!ui.innerHTML.includes('Supply ledger')||!ui.innerHTML.includes('Dressings')||JSON.stringify(g)!==before)throw Error('Known dressings changed state')
 g.thirst=95;b.bleedOpen=[true];b.bleedWrapUntil=[b.minutes+8];if(firstDayFacts().priority!=='Check your condition'||hudUrgentStatus()?.name!=='Wrap expiring · First aid')throw Error('Expiring wrap lost priority')
 b.bleedWrapUntil=[0];if(firstDayFacts().priority!=='Check your condition'||hudUrgentStatus()?.name!=='Bleeding · First aid')throw Error('Bleeding lost priority')
 create(true);start(true);g.thirst=97;if(hudUrgentStatus())throw Error('Legacy changed')
 console.log('Critical Needs: direct read-only HUD plan, critical need before stable injury, acute wrap/bleeding priority, blocked danger, exact drink and known dressings ledger passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
