const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.p=[-8,-6.2];g.grace=90;g.cool=g.evade=0;const b=g.free;b.minutes=900;b.security={condition:1,door:{closed:true,wear:0}};clock=100;sound=false;mode='play'
 const f={id:0,hp:2,p:[-8,-3.4],home:[-8,-3.4],alert:0,motion:Math.PI-.05,paceBlend:0},far={id:1,hp:2,p:[-8,12],alert:0},inner={id:2,hp:2,p:[-8,-7.4],alert:0}
 g.foes=[f,far,inner]
 if(entranceSoundCue())throw Error('Silent nearby actor became a cue')
 fx('tread',far);fx('tread',inner);fx('tread',{...f});if(entranceSoundCue())throw Error('Far, indoor or non-world actor leaked')
 const raw=JSON.stringify(g),old=entranceSoundMemory
 fx('tread',f);if(!entranceSoundCue().includes('footsteps')||JSON.stringify(g)!==raw||!entranceSoundMemory||entranceSoundMemory===old)throw Error('Muting or actual audio state changed')
 if(Object.keys(entranceSoundMemory).sort().join(',')!=='at,door,kind,minute,owner')throw Error('Actor identity or position retained')
 redPineDoorMenu();if(!ui.innerHTML.includes('Recent exterior footsteps')||!ui.innerHTML.includes('Quiet does not establish safety')||!ui.innerHTML.includes('Open diner door')||JSON.stringify(g)!==raw)throw Error('Original menu/guard/state altered')
 mode='play';clock=107;if(entranceSoundCue())throw Error('Stale sound persists')
 infectedStride(f,-8,-3.5,.1);if(!entranceSoundCue().includes('footsteps'))throw Error('Actual stride transition did not emit readout')
 b.minutes+=5;if(entranceSoundCue())throw Error('Elapsed field time did not expire')
 fx('snarl',f);if(!entranceSoundCue().includes('movement'))throw Error('Actual movement cue missing')
 redPineDoorWrite(false,0);if(entranceSoundCue()||entranceSoundMemory)throw Error('Open door retained cue')
 redPineDoorWrite(true,0);if(entranceSoundCue())throw Error('Closed again retained cue')
 fx('tread',f);if(!entranceSoundCue())throw Error('Fresh cue did not restore')
 create(true,true);start(true,true);if(entranceSoundCue())throw Error('Changed survivor retained old sound')
 create(true);start(true);if(entranceSoundCue())throw Error('Legacy cue leaked')
 console.log('Listen at the Door: actual stride/attenuation boundary, muted events, silent/far/indoor exclusion, no actor position/identity or state change, expiry/door/owner and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
