const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.foes=[];g.grace=80;g.hunger=g.thirst=0
 if(hudUrgentStatus())throw Error('Healthy HUD clutter')
 g.hp=2;b.injuries=['arm'];b.bleedOpen=[true];b.bleedWrapUntil=[0];g.thirst=90
 if(hudUrgentStatus()?.name!=='Bleeding · First aid')throw Error('Urgent priority wrong')
 play();urgentHUDAction();if(mode!=='care'||panelTabs['pack-shell']!==2)throw Error('No direct first aid')
 b.bleedWrapUntil[0]=b.minutes+8;if(hudUrgentStatus()?.name!=='Wrap expiring · First aid')throw Error('Expiry warning missing')
 g.hp=3;b.injuries=[];b.bleedOpen=[];b.bleedWrapUntil=[];g.thirst=96;play();hud()
 if(hudUrgentStatus()?.name!=='Needs critical · Field plan'||$('staminaLimit').hidden||$('staminaLimit').style.left!==needLimits().cap+'%')throw Error('Actual stamina cap marker absent')
 const before=g.stam;urgentHUDAction();if(mode!=='pack'||panelTabs['pack-shell']!==2||g.stam!==before||(!ui.innerHTML.includes('Field brief')||!ui.innerHTML.includes('Full field plan')))throw Error('No direct critical Field plan or stamina changed')
 g.thirst=0;play();hud();if(hudUrgentStatus()||!$('staminaLimit').hidden)throw Error('Healthy status failed to clear')
 create(true);start(true);g.thirst=99;if(hudUrgentStatus())throw Error('Legacy HUD changed')
 console.log('Know Your Limits: actual urgent order, direct care/critical Field plan routes, current cap marker, healthy and legacy hidden passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
