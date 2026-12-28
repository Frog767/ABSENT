const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!row||!actions[row[1]])throw Error('Inactive '+label);return actions[row[1]]}
 const foe=p=>({p,home:p.slice(),id:0,hp:2,angle:0,alert:5.5,visiblePlayer:true,wait:0,seen:null})
 create(true,true);start(true,true);g.p=[-8,10.05];g.grace=90;g.foes=[foe([-8,14])];g.scrap=3;g.parts=2
 const b=g.free;if(shelterQuiet())throw Error('Pressure fixture invalid')
 garageShutterMenu();if(actions[1])throw Error('Construction allowed under threat')
 b.garageShutter={installed:true,closed:false,placement:'garage-v2'};const s=b.garageShutter,at=b.minutes;garageShutterMenu();pick('Lower shutter')()
 if(!s.closed||clear(-8,11.19)||b.minutes!==at+1||g.scrap!==3||g.parts!==2||!g.foes[0].sound)throw Error('Defensive closure failed or bypassed physical cost/noise')
 pick('Raise shutter')();if(s.closed||!clear(-8,11.19)||b.minutes!==at+2)throw Error('Escape latch unavailable during pressure')
 g.foes=[foe([-8,11.19])];garageShutterMenu();if(!ui.innerHTML.includes('Step clear of threshold')||actions[1])throw Error('Occupied closure permitted')
 g.foes=[foe([-8,14])];g.cool=.2;garageShutterMenu();if(!ui.innerHTML.includes('Finish your current action')||actions[1])throw Error('Combat action permitted operation')
 g.cool=0;garageShutterMenu();const stale=pick('Lower shutter');g.p=[-8,8];stale();if(s.closed||!ui.innerHTML.includes('Approach shutter'))throw Error('Stale remote operation allowed')
 g.p=[-8,10.05];g.foes=[];garageShutterMenu();const stale2=pick('Lower shutter');s.closed=true;const time=b.minutes;stale2();if(!s.closed||b.minutes!==time)throw Error('Stale inverse toggle applied')
 create(true);start(true);g.p=[-8,10.05];g.foes=[foe([-8,14])];g.free.garageShutter={installed:true,closed:true,placement:'garage-v2'};garageShutterMenu();if(actions[1])throw Error('Legacy safety changed')
 console.log('Close Behind: actual pressured installed latch, finite time/noise, construction restriction, occupied and combat/distance/stale guards and legacy parity passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
