const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.p=[20,20];g.grace=90;g.noise=0;const b=g.free,wet=Array.from({length:96},(_,i)=>i*30).find(t=>groundMoistureAt(t)>.65),dry=Array.from({length:96},(_,i)=>i*30).find(t=>groundMoistureAt(t)<.35)
 b.minutes=wet;g.t=1;clearMudTraces(g);const raw=JSON.stringify(g),prior=seed
 const f={p:[20,21.4],id:0,motion:0,paceBlend:0,angle:0}
 infectedStride(f,20,20.5,.3);if(!mudTraces.length||mudTraces[0].kind!=='infected'||g.noise!==0||JSON.stringify(g)!==raw||seed!==prior)throw Error('Actual visible contact or cosmetic state')
 recordMudTrace(g.p,0,1);if(mudTraces.at(-1).kind!=='player')throw Error('Original trace unavailable')
 let mark=mudTraces[0];cursor=-1;v=[];mudPrintMesh(mark,0);let foeMesh=v.slice();v=[];mudPrintMesh({...mark,kind:'player'},0);if(foeMesh.length!==v.length||JSON.stringify(foeMesh)===JSON.stringify(v))throw Error('Same budget but distinct geometry missing')
 const count=mudTraces.length;recordMudTrace([0,0],0,1,'infected');recordMudTrace([50,50],0,1,'infected');if(mudTraces.length!==count)throw Error('Road or distant trace')
 g.p=[-8,-8.4];let hidden=null;for(let x=-19;x<=3&&!hidden;x+=.5)for(let z=-19;z<=3;z+=.5)if(dist(g.p,[x,z])<12&&countyNaturalGround([x,z])>.9&&!sight(g.p,[x,z])){hidden=[x,z];break}
 if(!hidden)throw Error('No actual occluded natural point');recordMudTrace(hidden,0,1,'infected');if(mudTraces.length!==count)throw Error('Hidden infected trace')
 g.p=[20,20];for(let i=0;i<30;i++)recordMudTrace(g.p,0,i,i%2?'infected':'player');if(mudTraces.length!==18)throw Error('Shared trace cap')
 cursor=-1;v=[];cx=20;cz=20;co=1;si=0;offset=0;cw=390;scale=32;quality=.5;drawMudTraces();if(v.length!==8*12*18)throw Error('Reduced budget '+v.length)
 v=[];quality=1;drawMudTraces();if(v.length!==18*12*18)throw Error('Full budget '+v.length)
 g.t+=13;pruneMudTraces();if(mudTraces.length)throw Error('Expiry')
 b.minutes=dry;recordMudTrace(g.p,0,1,'infected');if(mudTraces.length)throw Error('Dry ground')
 create(true);start(true);recordMudTrace([20,20],0,1,'infected');if(mudTraces.length)throw Error('Legacy trace')
 console.log('Tracks in the Rain: actual visible infected stride, distinct same-budget print geometry, no hidden/distant/dry/road marks, original player traces, shared caps/expiry/state and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
