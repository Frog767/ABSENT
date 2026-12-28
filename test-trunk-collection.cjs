const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-6];g.foes=[];g.grace=80;b.helped=true;b.lastRun=-1;b.store.food=4;b.store.water=4;b.store.scrap=1
 const site=Object.keys(wreckDefs).map(Number)[0],p=wreckPoint(site);b.wreckTrunks={[site]:{stock:{scrap:3,food:4},fuel:true}}
 const choose=(label)=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));if(!r)throw Error('Missing '+label);actions[r[1]]()}
 countyCourierMenu();choose(districts[site][2]+' · Abandoned trunk');if(wreckCourierLimit(site,'scrap')!==2||wreckCourierLimit(site,'fuel')!==0)throw Error('Capacity or fuel eligibility wrong')
 choose('Request scrap');const now=b.minutes;choose('Send June · spare meal')
 const t=b.trip;if(!t||t.source!=='wreck'||t.pickup!==now+Math.ceil(Math.hypot(...p)/90)+10||b.store.food!==3||b.wreckTrunks[site].stock.scrap!==3||!b.wreckTrunks[site].fuel)throw Error('Actual start/cost/pickup wrong')
 b.wreckTrunks[site].stock.scrap=1;advanceField(t.pickup-b.minutes-1);if(t.picked||b.wreckTrunks[site].stock.scrap!==1)throw Error('Early collection')
 advanceField(1);if(!t.picked||t.n!==1||b.wreckTrunks[site].stock.scrap!==0||b.store.scrap!==1)throw Error('Exact pickup incorrect')
 advanceField(t.back-b.minutes);if(b.trip||b.store.scrap!==2||!b.wreckTrunks[site].fuel)throw Error('Actual home delivery/fuel wrong')
 if(countyCourierReady())throw Error('Daily run limit failed')
 save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]()
 if(g.free.store.scrap!==2||g.free.wreckTrunks[site].stock.scrap!==0||!g.free.wreckTrunks[site].fuel)throw Error('Saved ownership incorrect')
 create(true);start(true);if(countyCourierReady())throw Error('Legacy new trip leaked')
 console.log('Trunk Collection: known inspected trunk, finite carry, real spare ration, precise later collection and delivery, saved fuel and daily limit passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
