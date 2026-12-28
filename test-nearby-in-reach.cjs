const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-6.05];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;g.cool=g.evade=0;b.security={condition:2,door:{closed:true,wear:0}};play()
 const before=JSON.stringify([g.p,b.minutes,g.food,g.water,b.security]);if(fieldVerb()!=='Diner door'||fieldLocalChoices().length<2||actions[12]!==quickNearbyAction)throw Error('Original default or shortcut missing')
 quickNearbyAction();if(!ui.innerHTML.includes('Nearby choices')||!row('Diner door')||!row('Diner')||JSON.stringify([g.p,b.minutes,g.food,g.water,b.security])!==before)throw Error('Shortcut altered original action or state')
 const alt=row('Diner');g.foes=[{p:g.p.slice(),hp:2,visiblePlayer:true}];alt();if(mode!=='play'||ui.innerHTML.includes('The diner'))throw Error('Danger/stale direct choice ran')
 g.foes=[];play();quickNearbyAction();const home=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2]==='Diner');if(!home)throw Error('Actual Diner alternative missing');actions[home[1]]();if(!ui.innerHTML.includes('The diner')||JSON.stringify([g.p,b.minutes,g.food,g.water,b.security])!==before)throw Error('Original physical alternative changed')
 g.p=[0,0];play();quickNearbyAction();if(mode!=='play')throw Error('One action opened shortcut')
 create(true);start(true);play();quickNearbyAction();if(mode!=='play'||ui.innerHTML.includes('id="nearbyQuick"'))throw Error('Legacy HUD changed')
 console.log('Nearby in Reach: original default, explicit actual overlap shortcut and alternative, stale danger and legacy guards, unchanged time and stock passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
