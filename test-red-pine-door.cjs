const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const press=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 const at=z=>{g.p=[-8,z];cx=-8;cz=z;g.foes=[];g.cool=0;g.evade=0;g.grace=60;stream()}
 const [x,z]=redPineDoorPoint
 create(true,true);start(true,true);at(-7);g.scrap=12;g.parts=3
 if(redPineDoorState()||!clear(x,z))throw Error('Default opening changed')
 securityMenu();press('Build watch post');let time=g.free.minutes,metal=g.scrap,fuses=g.parts
 press('Fit diner door');if(!redPineDoorState()||redPineDoorState().closed||g.scrap!==metal-2||g.parts!==fuses-1||g.free.minutes!==time+35||!clear(x,z))throw Error('Door build ownership/time/default')
 at(z-1.2);if(fieldVerb()!=='Diner door')throw Error('Missing physical interaction')
 fieldAction();press('Close diner door');if(clear(x,z)||sight([x,z-1.2],[x,z+1.2]))throw Error('Shut doorway lacks collision or sight block')
 at(z+1.2);fieldAction();press('Open diner door');if(!clear(x,z)||!sight([x,z-1.2],[x,z+1.2]))throw Error('Open doorway still blocked')
 at(z);fieldAction();if(!ui.innerHTML.includes('Step clear to close')||actions[1])throw Error('Can trap player')
 at(z-1.2);const blocker={p:[x,z],hp:2,id:0,alert:0,home:[x,z],angle:0,wait:0};g.foes=[blocker];fieldAction();if(!ui.innerHTML.includes('Step clear to close')||actions[1])throw Error('Can trap infected')
 g.foes=[];fieldAction();press('Close diner door')
 const f={p:[x,z+1.02],home:[x,z+5],angle:0,hp:2,id:0,wait:0,alert:0,seen:null};g.foes=[f]
 if(redPineDoorBreach(f,2)||redPineDoorState().wear)throw Error('Blind creature breaches')
 f.alert=5.5;f.seen=[x,z+4];if(redPineDoorBreach(f,2)||redPineDoorState().wear)throw Error('Same side target wrongly breaches')
 f.seen=g.p.slice();for(let i=0;i<9;i++)infected(f,.1)
 if(redPineDoorState().wear!==1||clear(x,z))throw Error('Observed breach failed')
 at(z-1.2);time=g.free.minutes;metal=g.scrap;fieldAction();press('Repair diner door')
 if(redPineDoorState().wear||g.scrap!==metal-1||g.free.minutes!==time+15||clear(x,z))throw Error('Repair did not preserve closure/consume resources')
 f.p=[x,z+1.02];f.alert=5.5;f.seen=g.p.slice();f.react=f.wait=f.dinerPound=0;g.foes=[f]
 for(let i=0;i<36;i++)infected(f,.1)
 if(!redPineDoorState().broken||!clear(x,z))throw Error('Door did not break')
 at(z+1.2);fieldAction();if(ui.innerHTML.includes('Restore diner door'))throw Error('Outside unmanned restoration')
 at(z-1.2);time=g.free.minutes;metal=g.scrap;fieldAction();press('Restore diner door')
 if(redPineDoorState().broken||redPineDoorState().closed||g.scrap!==metal-2||g.free.minutes!==time+30)throw Error('Restore cost/state')
 fieldAction();press('Close diner door');save();menu();press('Continue sandbox');at(z-1.2)
 if(!redPineDoorState().closed||clear(x,z))throw Error('Door state not saved')
 create(true);start(true);g.free.security={door:{closed:true,wear:0}};at(z-1.2);if(redPineDoorState()||redPineDoorNear()||!clear(x,z))throw Error('Legacy doorway changed')
 console.log('Red Pine door: finite build, actual movement/sight, both-side access, no occupied closing, observed infected damage, timed repair/rebuild, persistence and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
