const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.p=[-8,-18.6];cx=-8;cz=-18.6;g.foes=[];g.grace=60;stream();g.free.patrolKey=patrolKey()
 const b=g.free;b.security={condition:3,door:{closed:true,wear:0}}
 const body={p:[-8,-18.9],home:[-8,-18.9],hp:0,id:0,angle:0,wait:0,alert:0,seen:null};g.foes=[body];seedCorpse(body);body.corpse.searched=true
 const old={p:[-9,-18],home:[-9,-18],hp:0,id:1,angle:0};g.foes.push(old)
 if(redPineGroundBodies().length!==1)throw Error('Old dead body was counted')
 const before=securityNightProjection(b,1320);if(before.bodyCount!==1||before.bodyPressure!==1)throw Error('Physical body did not add conditional pressure')
 beginBodyDrag(body);if(!bodyDrag)throw Error('Cannot start drag')
 for(let i=0;i<13;i++){const prev=g.p.slice();movePlayer(0,-.12);stepBodyDrag(prev,g.p)}
 releaseBodyDrag(false)
 if(redPineGroundBodies().length!==0||dist(body.p,[-8,-8])<redPineGroundRadius)throw Error('Cleared body still counts')
 const after=securityNightProjection(b,1320);if(after.bodyPressure||after.pressure!==before.pressure-1)throw Error('Cleanup did not reduce real forecast')
 // A second body left close should be known while away, but no phantom
 // duplication or disclosure of live infected.
 body.p=[-8,-18];const two={p:[-9,-18],home:[-9,-18],hp:0,id:2,angle:0,wait:0};g.foes=[body,two];seedCorpse(two);rememberPatrol()
 if(redPineGroundBodies().length!==2||securityNightProjection(b,1320).bodyPressure!==1)throw Error('Pressure must be capped')
 g.p=[-512,256];cx=-512;cz=256;stream();persistentSpawn()
 if(redPineGroundBodies().length!==2)throw Error('Away ledger lost actual corpses')
 const snapshot=JSON.stringify(b);redPineGrounds();if(!ui.innerHTML.includes('2')||JSON.stringify(b)!==snapshot)throw Error('Grounds summary mutates state')
 securityNight(true);if(!b.security.report.includes('Recorded bodies'))throw Error('Actual night report omitted body pressure')
 create(true);start(true);if(redPineGroundBodies().length)throw Error('Legacy grounds mutated')
 console.log('Clear Grounds: real locations only, capped pressure, actual drag cleanup changes forecast, saved offscreen data, read-only summary and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
