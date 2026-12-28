const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-8.4];g.foes=[];g.scrap=0;g.parts=0;const b=g.free;b.filter=true;b.security={condition:1,door:{closed:true,wear:0}};b.packGoals={scrap:1,parts:2,water:5,food:3}
 const raw=JSON.stringify(g),facts=fieldRainExpansionFacts(),q=projectPackGoalQuote(b,facts.materials)
 if(!q.changed||q.rows[0].after!==3||q.rows[1].after!==2||q.added!==8||JSON.stringify(g)!==raw)throw Error('Actual project minimum/high existing goal/load wrong '+JSON.stringify(q))
 fieldRainExpansionMenu();tap('Review pack goals for catchment');if(!ui.innerHTML.includes('Goal 1 → 3')||!ui.innerHTML.includes('Goal 2 → 2')||JSON.stringify(g)!==raw)throw Error('Project quote not read-only')
 const stale=row('Apply project pack goals');b.packGoals.scrap=5;stale();if(b.packGoals.scrap!==5||b.packGoals.parts!==2||g.scrap||g.parts)throw Error('Stale goal lowered')
 b.packGoals.scrap=1;fieldRainExpansionMenu();tap('Review pack goals for catchment');const built=row('Apply project pack goals');b.rainCatchment=true;built();if(b.packGoals.scrap!==1||b.packGoals.parts!==2)throw Error('Completed project stale goal accepted')
 b.rainCatchment=false;fieldRainExpansionMenu();tap('Review pack goals for catchment');const at=b.minutes;tap('Apply project pack goals');if(b.packGoals.scrap!==3||b.packGoals.parts!==2||b.packGoals.water!==5||b.packGoals.food!==3||b.minutes!==at||g.scrap||g.parts||!ui.innerHTML.includes('Pack goals'))throw Error('Actual goals or resources changed incorrectly')
 fieldBaseSafetyMenu();tap('Review pack goals for current repairs');if(row('Apply project pack goals'))throw Error('Smaller repair requirement offered to overwrite higher goal')
 save();menu();tap('Continue sandbox');if(g.free.packGoals.scrap!==3||g.free.packGoals.parts!==2||g.free.packGoals.water!==5)throw Error('Saved project goals changed')
 create(true);start(true);if(projectPackGoalQuote(g.free,[{key:'scrap',need:3}]))throw Error('Legacy project goals leaked')
 console.log('Pack for the Build: exact actual project goals, higher and other targets preserved, no time/stock/automatic collection, stale goal/completed project and save passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
