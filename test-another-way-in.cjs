const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);const b=g.free;g.p=districts[2].slice(0,2);stream();g.foes=[];g.grace=90;g.cool=g.evade=0;const q=currentCountyCrate(),snapshot=JSON.stringify({found:g.found,stock:b.stock,food:g.food,water:g.water,at:b.minutes,p:g.p})
 const routes=countyCrateApproaches(q),normal=countyCrateApproach(q);if(routes.length<2||JSON.stringify(normal.p)!==JSON.stringify(routes[0].p)||normal.score!==routes[0].score)throw Error('Original default or alternate missing')
 if(new Set(routes.map(r=>r.side)).size!==routes.length||routes.some(r=>r.steps.slice(1).some(p=>!clear(...p))||dist(r.p,q.p)>=2.35||dist(r.p,q.p)<1.1))throw Error('Alternate physical route invalid')
 let backed=0;const back=()=>{backed++};countyCrateApproachMenu(q.site,q.key,back,'Back');if(!ui.innerHTML.includes('Choose crate approach')||JSON.stringify({found:g.found,stock:b.stock,food:g.food,water:g.water,at:b.minutes,p:g.p})!==snapshot)throw Error('Review mutated state')
 const alt=routes.find(r=>r.side!==routes[0].side),label='Mark '+countyCrateSide(alt.side)+' approach'
 const stale=row(label);b.minutes++;stale();if(b.supplyBearing||!backed)throw Error('Stale clock marked')
 countyCrateApproachMenu(q.site,q.key,back,'Back');tap(label);if(!validCountyCrateBearing()||JSON.stringify(b.supplyBearing.p)!==JSON.stringify(alt.p)||!path.length)throw Error('Selected actual side not retained')
 const saved=JSON.stringify(b.supplyBearing),stock=JSON.stringify({found:g.found,food:g.food,water:g.water,stock:b.stock});path=[];restoreCountyCrateBearing();if(!path.length||JSON.stringify(b.supplyBearing)!==saved)throw Error('Selected route restore')
 markCountyCrate(q.site,q.key,99);if(JSON.stringify(b.supplyBearing)!==saved)throw Error('Invalid side destroyed existing mark')
 countyCrateApproachMenu(q.site,q.key,back,'Back');const remote=row(label);g.p=districts[3].slice(0,2);stream();remote();if(JSON.stringify(b.supplyBearing)!==saved)throw Error('Remote stale selection')
 g.p=districts[2].slice(0,2);stream();g.foes=[];countyCrateApproachMenu(q.site,q.key,back,'Back');const pressure=row(label);g.cool=1;pressure();if(JSON.stringify(b.supplyBearing)!==saved)throw Error('Pressure selection')
 if(JSON.stringify({found:g.found,food:g.food,water:g.water,stock:b.stock})!==stock)throw Error('Route creates stock')
 create(true);start(true);if(countyCrateApproaches().length)throw Error('Legacy route')
 console.log('Another Way In: actual alternate mapped geometry, original default, selected bearing, no stock or travel, stale/remote/pursuit and invalid-side guards, legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
