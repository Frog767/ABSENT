const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;b.minutes=720;g.foes=[];g.grace=80;g.hp=2;b.injuries=['arm'];b.bleedOpen=[true];b.bleedWrapUntil=[0];g.quiet=true;g.run=false;g.noise=0;g.lure=null;walking=false
 const rural=[];for(let x=-12;x<=12;x++)for(let z=-12;z<=12;z++){const h=[128*x,128*z];if(Math.hypot(...h)>=192)rural.push(h)}
 const rarities=rural.filter(home=>countyRareTracker({id:3,home}));if(rarities.length<rural.length*.05||rarities.length>rural.length*.15||countyRareTracker({id:3,home:[9,17]})||countyRareTracker({id:0,home:rarities[0]}))throw Error('Rarity or starting-town guard')
 const w=countyWindAt(b.minutes),normalRange=2.4+3.8*w.strength,rareRange=3.4+5.4*w.strength,d=(normalRange+rareRange)/2
 const p=[[0,20],[20,0],[0,-20],[20,20],[-20,0],[24,20]].find(p=>{const q=[p[0]+w.x*d,p[1]+w.z*d];return clear(...p)&&clear(...q)&&!rainCoveredPoint(p)&&!rainCoveredPoint(q)&&sight(p,q)})
 if(!p)throw Error('No physical open wind fixture');g.p=p
 const q=[p[0]+w.x*d,p[1]+w.z*d],f={p:q.slice(),home:rarities[0].slice(),id:3,hp:2,angle:Math.atan2(-w.x,-w.z),alert:0,wait:0,react:0,wind:0,charge:0};g.foes=[f]
 const ordinary={...f,home:[9,17]};const found=countyScentObservation(f)
 if(countyScentObservation(ordinary)||!found||Math.abs(found.range-rareRange)>.00001||dist(found.estimate,p)<.1)throw Error('Actual bounded scent reach or coarse observation')
 infected(f,.025);if(!f.scentTracking||!f.checking||f.visiblePlayer||dist(f.seen,p)<.1)throw Error('Rare actual investigation missing')
 f.react=0;const old=f.p.slice();infected(f,.1);if(dist(old,f.p)>.246||f.visiblePlayer||f.wind)throw Error('Rare investigated via magical attack')
 const snap=recordFoes()[0];if(!countyRareTracker(snap))throw Error('Persisted home lost trait')
 f.p=[p[0]-w.x*d,p[1]-w.z*d];if(countyScentObservation(f))throw Error('Upwind rare scent')
 f.p=q.slice();b.bleedWrapUntil=[b.minutes+90];if(countyScentObservation(f))throw Error('Wrapped rare scent')
 b.bleedWrapUntil=[0];g.p=[-8,-7.1];if(countyScentObservation(f))throw Error('Sheltered rare scent')
 create(true);start(true);if(countyRareTracker(f)||countyScentObservation(f))throw Error('Legacy rare subtype')
 console.log('The Rare Scent: deterministic rural rarity '+rarities.length+'/'+rural.length+', actual bounded coarse observation, retained wound/wind/cover/legacy guards and persisted home passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
