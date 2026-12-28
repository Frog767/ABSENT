const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-8.4];g.foes=[];g.cool=g.evade=0;g.grace=90;b.filter=true;b.filterUsed=0;b.minutes=8200;b.nextRain=8280;b.stock[2]={scrap:2,parts:1};b.store.scrap=1;b.store.parts=0;g.scrap=1;g.parts=0;const old=JSON.stringify(g),q=fieldRainExpansionFacts(b)
 if(!q.local||q.ready||q.materials[0].missing!==2||q.materials[0].other!==2||q.materials[0].locker!==1||q.materials[1].missing!==1||q.added!==5||!q.finishesBeforeRain||q.oldClean!==2||q.newClean!==3||JSON.stringify(g)!==old)throw Error('Expansion material/clock quote failed')
 fieldRainExpansionMenu(play);if(!row('Find recorded scrap metal')||!row('Review shared locker')||!row('Open water station upgrades'))throw Error('Existing real access missing')
 g.p=[20,10];fieldRainExpansionMenu(play);if(row('Open water station upgrades')||row('Review shared locker')||!row('Find recorded scrap metal'))throw Error('Remote project access failed')
 g.p=[-8,-8.4];b.minutes=8235;if(fieldRainExpansionFacts(b).finishesBeforeRain||fieldRainExpansionFacts(b).newClean!==2)throw Error('Exact same-minute rain uses old catchment')
 b.minutes=8234.99;if(!fieldRainExpansionFacts(b).finishesBeforeRain||fieldRainExpansionFacts(b).newClean!==3)throw Error('Before-boundary forecast wrong')
 b.filterUsed=11;if(fieldRainExpansionFacts(b).newClean!==1)throw Error('Finite capacity ignored')
 b.filterUsed=0;g.scrap=3;g.parts=1;fieldRainExpansionMenu(play);const stale=row('Open water station upgrades');g.cool=1;stale();if(mode==='rounds')throw Error('Unsafe outdated review accepted');g.cool=0
 b.minutes=8235;fieldRainExpansionMenu(play);tap('Open water station upgrades');tap('Expand rain catchment');tap('Fit expanded catchment');if(!b.rainCatchment||b.minutes!==8280||b.store.water!==2||b.filterUsed!==2||g.scrap!==0||g.parts!==0||fieldRainExpansionFacts(b))throw Error('Original exact upgrade work/rain parity failed')
 create(true);start(true);g.free.filter=true;if(fieldRainExpansionFacts())throw Error('Legacy altered')
 console.log('Room for Rain: exact optional material and load, finite next-rain timing, stale/remote safeguards and actual original construction parity passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
