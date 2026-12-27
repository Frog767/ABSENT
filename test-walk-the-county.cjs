const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.foes=[];g.grace=80;g.p=[0,0];g.food=2;g.water=2;g.hunger=40;g.thirst=40;g.stam=100;b.fatigue=0
 const normal=countyWalkPlan(7,'normal'),careful=countyWalkPlan(7,'careful'),hurry=countyWalkPlan(7,'hurry')
 if(normal.minutes!==Math.ceil(dist(g.p,districts[7])/90)||careful.minutes<=normal.minutes||hurry.minutes>=normal.minutes||careful.effort>=1||hurry.effort<=1||!hurry.staminaCost)throw Error('Incorrect actual route paces')
 const choose=label=>{const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!e||!actions[e[1]])throw Error('Missing '+label);actions[e[1]]()}
 const clock=b.minutes;travel(1);choose('Prepare carried provisions');choose('Eat one carried meal');choose('Drink one clean bottle');if(g.food!==1||g.water!==1||g.hunger||g.thirst||b.minutes!==clock||dist(g.p,[0,0]))throw Error('Prep changed ownership, time or route')
 choose('Back to route');const stale=actions[1];g.p=[1,0];stale();if(b.minutes!==clock||dist(g.p,[1,0]))throw Error('Stale route committed')
 countyWalkMenu(1,false,'careful');const p=countyWalkPlan(1,'careful');choose('Travel now');if(b.minutes!==clock+p.minutes||here().site!==1||g.hunger<=0||g.thirst<=0)throw Error('Actual careful movement/time/needs wrong')
 g.foes=[];g.grace=80;g.stam=100;b.fatigue=0;const tStart=b.minutes,q=countyWalkPlan(2,'hurry');countyWalkMenu(2,false,'hurry');choose('Travel now')
 if(b.minutes!==tStart+q.minutes||here().site!==2||g.stam>100-q.staminaCost+1e-7)throw Error('Actual hurried movement/stamina wrong')
 g.foes=[];g.stam=2;countyWalkMenu(1,false,'hurry');if(actions[1]||!ui.innerHTML.includes('Too exhausted to hurry'))throw Error('Exhausted travel allowed')
 save();menu();const cont=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[cont[1]]();if(here().site!==2||g.food!==1||g.water!==1)throw Error('Saved route ownership wrong')
 console.log('Walk the County: actual differentiated route time/effort, exact prep ownership, stale route, hurried stamina/exhaustion and offline destination passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
