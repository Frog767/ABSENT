const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;b.minutes=720;g.foes=[];g.grace=80;g.hp=2;b.injuries=['arm'];b.bleedOpen=[true];b.bleedWrapUntil=[0];g.quiet=true;g.run=false;g.noise=0;g.lure=null;walking=false
 const w=countyWindAt(b.minutes),before=JSON.stringify(w);countyWindAt(3240);if(JSON.stringify(countyWindAt(b.minutes))!==before||Math.abs(Math.hypot(w.x,w.z)-1)>1e-9||w.strength<0||w.strength>1)throw Error('Wind not deterministic unit vector')
 const p=[[0,20],[20,0],[0,-20],[20,20],[-20,0]].find(p=>{const q=[p[0]+w.x*2.5,p[1]+w.z*2.5];return clear(...p)&&clear(...q)&&!rainCoveredPoint(p)&&!rainCoveredPoint(q)&&sight(p,q)})
 if(!p)throw Error('No clear wind fixture')
 g.p=p;const q=[p[0]+w.x*2.5,p[1]+w.z*2.5],f={p:q.slice(),home:q.slice(),id:0,hp:2,angle:Math.atan2(-w.x,-w.z),alert:0,wait:0,react:0,wind:0,charge:0};g.foes=[f]
 const scent=countyScentObservation(f);if(!scent||dist(scent.estimate,p)<.1||!clear(...scent.estimate))throw Error('Scent estimate invalid')
 infected(f,.025);if(!f.scentTracking||!f.checking||f.visiblePlayer||dist(f.seen,p)<.1)throw Error('Actual scent observation failed')
 f.p=[p[0]-w.x*2.5,p[1]-w.z*2.5];if(countyScentObservation(f))throw Error('Upwind scent')
 f.p=q.slice();b.bleedWrapUntil=[b.minutes+90];if(countyScentObservation(f))throw Error('Wrapped wound scent')
 b.bleedWrapUntil=[0];g.p=[-8,-7.1];if(countyScentObservation(f))throw Error('Roofed scent')
 g.p=p;f.p=q.slice();f.angle=Math.atan2(w.x,w.z);f.wait=f.react=0;infected(f,.025);if(!f.visiblePlayer||f.scentTracking||dist(f.seen,p)>1e-8)throw Error('Direct sight priority changed')
 f.p=q.slice();f.angle=Math.atan2(-w.x,-w.z);f.alert=0;f.react=f.wait=0;f.sound=[p[0]+1,p[1]];infected(f,.025);if(f.scentTracking||dist(f.seen,[p[0]+1,p[1]])>1e-8)throw Error('Discrete sound priority changed')
 nutritionMenu();if(!ui.innerHTML.includes('Wind toward')||!ui.innerHTML.includes('Active bleeding may be noticed'))throw Error('Weather readout missing')
 create(true);start(true);if(countyWindText()||countyScentObservation(f))throw Error('Legacy wind/scent changed')
 console.log('Downwind: deterministic clock wind, bounded outdoor scent, coarse observation, wrapped/upwind/sheltered rejection, exact sight/discrete priority, legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
