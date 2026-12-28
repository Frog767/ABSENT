const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const press=title=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(title)&&actions[r[1]]);if(!row)throw Error('Missing '+title);actions[row[1]]()}
 create(true,true);start(true,true);g.p=[-8,10.05];g.grace=90
 const actor=(p,id)=>({p,home:p.slice(),id,hp:2,angle:0,alert:0,wait:0,seen:null,way:[0,0]})
 const near=actor([-8,18],0),wall=actor([-8,4],1),far=actor([-8,24],2),dead=actor([-8,17],3);dead.hp=0;g.foes=[near,wall,far,dead]
 g.free.garageShutter={installed:true,closed:false,placement:'garage-v2'}
 const before=g.free.minutes,metal=g.scrap,parts=g.parts;const oldSound=sound;sound=false
 garageShutterMenu();press('Lower shutter')
 if(!g.free.garageShutter.closed||g.free.minutes!==before+1||g.scrap!==metal||g.parts!==parts||!near.sound||wall.sound||far.sound||dead.sound||near.way!==null||g.noise!==0)throw Error('Actual shutter event hearing, cost or mute parity')
 const cue=near.sound.slice();if(cue[0]!==-8||Math.abs(cue[1]-11.81)>.00001||JSON.stringify(cue)===JSON.stringify(g.p)||sight(wall.p,[-8,10.57]))throw Error('Wrong source or wall fixture')
 infected(near,.01);if(JSON.stringify(near.seen)!==JSON.stringify(cue)||near.alert<6||!near.checking)throw Error('AI did not investigate heard threshold')
 g.foes=[];g.p=[-8,11.19];g.free.garageShutter.closed=false;garageShutterMenu();if(!ui.innerHTML.includes('Step clear of threshold')||actions[1])throw Error('Unsafe toggle unexpectedly allowed')
 create(true);start(true);const f=actor([-8,18],0);g.foes=[f];garageShutterNoise(true);if(f.sound)throw Error('Legacy event changed');sound=oldSound
 console.log('Metal in the Quiet: physical shutter toggle, actual heard threshold, wall muffling, far/dead exclusion, real AI investigation, mute invariance and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
