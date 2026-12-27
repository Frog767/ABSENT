const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.p=[-8,-7];g.foes=[];cx=g.p[0];cz=g.p[1];stream()
 const b=g.free,stock=[g.food,g.water,b.minutes,JSON.stringify(b.store)],points=[];let prior=null,walking=0,still=0
 for(let i=0;i<=1300;i++){
  g.t=i/100;const a=juneAtHome();if(!a||!clear(...a.p))throw Error('Blocked visual route '+g.t)
  if(prior){if(dist(prior.p,a.p)>.02||Math.abs(angleGap(a.angle,prior.angle))>.05)throw Error('Discontinuous route or turn '+g.t)}
  if(a.walk>0){walking++;if(a.animation)throw Error('Walking gesture')}else still++
  points.push(a.p.join(','));prior=a
 }
 if(walking<200||still<900||new Set(points).size<100)throw Error('No genuine pauses or movement')
 g.t=1.8;const a=juneAtHome(),neutral=poseRig(false,null,0,a.p[0],a.angle,a.stride,null),work=poseRig(false,null,0,a.p[0],a.angle,a.stride,a.animation)
 if(!a.animation||JSON.stringify(neutral.slice(0,11))!==JSON.stringify(work.slice(0,11))||JSON.stringify(neutral.slice(11))===JSON.stringify(work.slice(11)))throw Error('Idle gesture is not isolated to real right arm')
 g.t=0;const first=juneAtHome();if(JSON.stringify(poseRig(false,null,0,first.p[0],first.angle,0,first.animation))!==JSON.stringify(poseRig(false,null,0,first.p[0],first.angle,0,null)))throw Error('Starts abruptly')
 b.trip={};if(juneAtHome())throw Error('Duplicated offsite resident');delete b.trip
 if(JSON.stringify([g.food,g.water,b.minutes,JSON.stringify(b.store)])!==JSON.stringify(stock))throw Error('Visual actor mutated resources or time')
 create(true);start(true);if(juneAtHome())throw Error('Changed old survival')
 console.log('Quiet Morning: 1301 actual clear path samples, bounded continuous route/turn, still/stride timing, isolated real idle arm and unchanged stock/legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
