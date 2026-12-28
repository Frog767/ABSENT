const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.p=[20,20]
 const b=g.free,wet=Array.from({length:96},(_,i)=>i*30).find(t=>groundMoistureAt(t)>.65),dry=Array.from({length:96},(_,i)=>i*30).find(t=>groundMoistureAt(t)<.35);if(wet==null||dry==null)throw Error('Weather sample unavailable')
 b.minutes=wet;g.t=1;clearMudTraces(g);const raw=JSON.stringify(g),prior=seed
 recordMudTrace(g.p,0,0);recordMudTrace(g.p,0,1)
 if(mudTraces.length!==2||!(mudTraces[0].x<mudTraces[1].x)||JSON.stringify(g)!==raw||seed!==prior)throw Error('Actual foot alternation or visual-only state')
 recordMudTrace([0,0],0,0);recordMudTrace([-8,-8],0,0);if(mudTraces.length!==2)throw Error('Road/interior trace')
 for(let i=0;i<30;i++)recordMudTrace(g.p,0,i);if(mudTraces.length!==18)throw Error('Trace cap')
 cursor=-1;v=[];cx=20;cz=20;co=1;si=0;offset=0;cw=390;scale=32;quality=.5;drawMudTraces();if(v.length!==8*12*18)throw Error('Reduced mesh cap '+v.length)
 v=[];quality=1;drawMudTraces();if(v.length!==18*12*18)throw Error('Full mesh cap '+v.length)
 g.t+=13;pruneMudTraces();if(mudTraces.length)throw Error('Real time expiry')
 g.t=20;b.minutes=dry;recordMudTrace(g.p,0,1);if(mudTraces.length)throw Error('Dry footprint')
 b.minutes=wet;recordMudTrace(g.p,0,1);b.minutes+=30;pruneMudTraces();if(mudTraces.length)throw Error('Time skip expiry')
 create(true);start(true);recordMudTrace([20,20],0,1);if(mudTraces.length)throw Error('Legacy trace')
 console.log('Muddy Footfalls: actual weather/natural-ground guards, alternating soles, fixed caps/mesh, no RNG or saved changes, expiry and legacy.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
