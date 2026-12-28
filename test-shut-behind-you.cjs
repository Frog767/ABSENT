const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=(label,required=true)=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));if(!row||required&&!actions[row[1]]||!required&&actions[row[1]])throw Error('Unexpected '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-6.1];g.foes=[];g.cool=g.evade=0;b.security={condition:3,door:{closed:false,wear:1}}
 const original=JSON.stringify(g);firstDayPlan();if(!ui.innerHTML.includes('Door open')||!ui.innerHTML.includes('3/4 impacts remaining')||!ui.innerHTML.includes('Review diner door')||JSON.stringify(g)!==original)throw Error('Missing real fitted entrance state')
 const stale=action('Review diner door');b.security.door.closed=true;stale();if(mode!=='pack'||!ui.innerHTML.includes('Door shut'))throw Error('Stale door shortcut did not refresh')
 b.security.door.closed=false;firstDayPlan();const before=JSON.stringify(g);action('Review diner door')();if(mode!=='house'||JSON.stringify(g)!==before||redPineDoorState().closed)throw Error('Review changed door before explicit action')
 action('Close diner door')();if(!redPineDoorState().closed||redPineDoorState().wear!==1)throw Error('Original close failed')
 firstDayPlan();if(!ui.innerHTML.includes('Door shut'))throw Error('Shut status missing');action('Review diner door')();action('Open diner door')();if(redPineDoorState().closed)throw Error('Original open failed')
 g.p=[-8,-5.11];firstDayPlan();if(!ui.innerHTML.includes('Stand clear of the threshold'))throw Error('Occupied threshold status missing');action('Review diner door')();action('Step clear to close',false)
 g.p=[-8,-6.1];firstDayPlan();const danger=action('Review diner door');g.foes=[{p:g.p.slice(),hp:1}];danger();if(mode!=='pack'||ui.innerHTML.includes('Review diner door'))throw Error('Unsafe door review');g.foes=[]
 g.p=[0,0];firstDayPlan();if(ui.innerHTML.includes('Red Pine entrance')||ui.innerHTML.includes('Review diner door'))throw Error('Remote opener exposed')
 g.p=[-8,-6.1];b.security.door.wear=4;firstDayPlan();if(!ui.innerHTML.includes('Door broken')||!ui.innerHTML.includes('0/4 impacts remaining'))throw Error('Real broken status missing')
 create(true);start(true);if(fieldEntranceProject())throw Error('Legacy door review')
 console.log('Shut Behind You: actual fitted open/shut/broken and occupied local state, read-only guarded review, explicit original close/open, remote/danger/legacy.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
